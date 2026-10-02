import { inArray, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { defibrillatorsTable } from "@/../drizzle/schema";
import { SERVER_CLUSTERING_MAX_ZOOM } from "@/config/constants";
import db from "@/db";
import type { DefibrillatorWithCoords } from "@/types/aeds";
import type { LayerFetchFunction, LayerLocation } from "@/types/app";

import type { Layer } from "../enums";
import { clusterOnGrid, envelope } from "./clustering";

const MAX_POINTS = 5000;

async function selectAeds(where: SQL): Promise<LayerLocation<Layer.AEDs>[]> {
  const result = await db.execute<DefibrillatorWithCoords>(sql`
    SELECT *,
      ST_X(location::geometry) AS "Longitude",
      ST_Y(location::geometry) AS "Latitude"
    FROM ${defibrillatorsTable}
    WHERE ${where}
    LIMIT ${MAX_POINTS}
  `);

  return result.rows.map((aed) => ({
    lat: aed.Latitude,
    lng: aed.Longitude,
    meta: {
      access: aed.access,
      emergency: aed.emergency,
      level: aed.level,
      phone: aed.phone,
      emergencyPhone: aed.emergencyPhone,
      openingHours: aed.openingHours,
      indoor: aed.indoor,
      defibrillatorLocation:
        aed.defibrillatorLocation ??
        aed.defibrillatorLocationPl ??
        aed.defibrillatorLocationEn ??
        null,
    },
  }));
}

export const getAedsInViewport: LayerFetchFunction<Layer.AEDs> = async (
  viewport,
) => {
  const inViewport = sql`${defibrillatorsTable.location} && ${envelope(viewport.bounds)}::geography`;

  if (viewport.zoom > SERVER_CLUSTERING_MAX_ZOOM) {
    return { points: await selectAeds(inViewport), clusters: [] };
  }

  const { clusters, singleIds } = await clusterOnGrid({
    from: sql`${defibrillatorsTable}`,
    geometry: sql`${defibrillatorsTable.location}::geometry`,
    id: sql`${defibrillatorsTable.id}`,
    where: inViewport,
    viewport,
  });
  const points =
    singleIds.length > 0
      ? await selectAeds(inArray(defibrillatorsTable.id, singleIds.map(Number)))
      : [];
  return { points, clusters };
};
