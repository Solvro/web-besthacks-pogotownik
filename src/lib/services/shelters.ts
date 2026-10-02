import { inArray, max, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { sheltersTable } from "@/../drizzle/schema";
import { SERVER_CLUSTERING_MAX_ZOOM, SERVICE_CONFIG } from "@/config/constants";
import db from "@/db";
import type { LayerFetchFunction, LayerLocation } from "@/types/app";
import type { ShelterAvailability } from "@/types/shelters";

import { fetchQuery } from "../api";
import { Layer } from "../enums";
import { parseCSV } from "../helpers/csv";
import { clusterOnGrid, envelope } from "./clustering";

const AVAILABILITY: Record<string, ShelterAvailability | undefined> = {
  Całodobowa: "always",
  "Określone godziny": "scheduled",
  "Na żądanie": "on_demand",
};

const SYNC_LOCK_ID = 7_436_001;
const INSERT_BATCH_SIZE = 1000;
const MIN_EXPECTED_SHELTERS = 1000;
const MAX_POINTS = 5000;

const nullIfEmpty = (value: string | undefined) =>
  value == null || value.trim() === "" ? null : value.trim();

export async function syncShelters() {
  const csv = await fetchQuery<string>(
    SERVICE_CONFIG[Layer.Shelters].csvUrl,
    { cache: "no-store" },
    false,
  );

  const shelters = parseCSV(csv).flatMap((row) => {
    const lat = Number.parseFloat(row["Szerokosc geograficzna"]);
    const lng = Number.parseFloat(row["Dlugosc geograficzna"]);
    const id = nullIfEmpty(row["Identyfikator publiczny"]);
    if (id == null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return [];
    }
    return [
      {
        id,
        location: { lat, lng },
        address: nullIfEmpty(row.Adres),
        commune: nullIfEmpty(row.Gmina),
        county: nullIfEmpty(row.Powiat),
        voivodeship: nullIfEmpty(row.Wojewodztwo),
        availability: AVAILABILITY[row.Dostepnosc] ?? "on_demand",
      },
    ];
  });

  if (shelters.length < MIN_EXPECTED_SHELTERS) {
    throw new Error(
      `Shelters CSV contains only ${String(shelters.length)} valid rows, refusing to replace the data`,
    );
  }

  return db.transaction(async (tx) => {
    const lock = await tx.execute<{ locked: boolean }>(
      sql`SELECT pg_try_advisory_xact_lock(${SYNC_LOCK_ID}) AS locked`,
    );
    if (!lock.rows[0].locked) {
      return 0;
    }
    await tx.delete(sheltersTable);
    for (let index = 0; index < shelters.length; index += INSERT_BATCH_SIZE) {
      await tx
        .insert(sheltersTable)
        .values(shelters.slice(index, index + INSERT_BATCH_SIZE))
        .onConflictDoNothing();
    }
    return shelters.length;
  });
}

let pendingSync: Promise<unknown> | null = null;

async function syncIfStale() {
  const [{ lastSync }] = await db
    .select({ lastSync: max(sheltersTable.syncedAt) })
    .from(sheltersTable);
  if (
    lastSync != null &&
    Date.now() - lastSync.getTime() <
      SERVICE_CONFIG[Layer.Shelters].syncIntervalMs
  ) {
    return;
  }
  await syncShelters();
}

/** Never rejects, so it is safe to run in the background. */
export async function syncSheltersIfStale() {
  pendingSync ??= syncIfStale()
    .catch((error: unknown) => {
      console.error("Failed to sync shelters:", error);
    })
    .finally(() => {
      pendingSync = null;
    });
  return pendingSync;
}

async function selectShelters(
  where: SQL,
  limit = MAX_POINTS,
): Promise<LayerLocation<Layer.Shelters>[]> {
  const { rows } = await db.execute<{
    id: string;
    lat: number;
    lng: number;
    address: string | null;
    commune: string | null;
    county: string | null;
    voivodeship: string | null;
    availability: ShelterAvailability;
  }>(sql`
    SELECT id, ST_Y(location) AS lat, ST_X(location) AS lng,
      address, commune, county, voivodeship, availability
    FROM ${sheltersTable}
    WHERE ${where}
    LIMIT ${limit}
  `);
  return rows.map(({ lat, lng, ...meta }) => ({ lat, lng, meta }));
}

export const getShelters: LayerFetchFunction<Layer.Shelters> = async (
  viewport,
) => {
  const inViewport = sql`${sheltersTable.location} && ${envelope(viewport.bounds)}`;

  if (viewport.zoom > SERVER_CLUSTERING_MAX_ZOOM) {
    return { points: await selectShelters(inViewport), clusters: [] };
  }

  const { clusters, singleIds } = await clusterOnGrid({
    from: sql`${sheltersTable}`,
    geometry: sql`${sheltersTable.location}`,
    id: sql`${sheltersTable.id}`,
    where: inViewport,
    viewport,
  });
  const points =
    singleIds.length > 0
      ? await selectShelters(inArray(sheltersTable.id, singleIds))
      : [];
  return { points, clusters };
};
