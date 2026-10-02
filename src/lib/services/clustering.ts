import { sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { CLUSTER_RADIUS_PX } from "@/config/constants";
import db from "@/db";
import type { Bounds, LayerCluster, Viewport } from "@/types/app";

import { degreesPerPixel } from "../helpers/geography";

export const envelope = ({ nw, se }: Bounds) =>
  sql`ST_MakeEnvelope(${nw.lng}, ${se.lat}, ${se.lng}, ${nw.lat}, 4326)`;

/**
 * Groups the points matching `where` into a screen-space grid.
 * Cells with a single point are returned as ids, so the caller can fetch their details.
 */
export async function clusterOnGrid({
  from,
  geometry,
  id,
  where,
  viewport: { zoom, center },
}: {
  from: SQL;
  geometry: SQL;
  id: SQL;
  where: SQL;
  viewport: Viewport;
}) {
  const cellLng = degreesPerPixel(zoom) * CLUSTER_RADIUS_PX;
  const cellLat = cellLng * Math.cos((center.lat * Math.PI) / 180);

  const { rows } = await db.execute<{
    count: number;
    lat: number;
    lng: number;
    id: string;
  }>(sql`
    SELECT count(*)::int AS count, avg(ST_Y(g)) AS lat, avg(ST_X(g)) AS lng, min(id)::text AS id
    FROM (SELECT ${geometry} AS g, ${id} AS id FROM ${from} WHERE ${where}) AS points
    GROUP BY ST_SnapToGrid(g, ${cellLng}, ${cellLat})
  `);

  const clusters: LayerCluster[] = rows
    .filter((row) => row.count > 1)
    .map(({ lat, lng, count }) => ({ lat, lng, count }));
  return {
    clusters,
    singleIds: rows.filter((row) => row.count === 1).map((row) => row.id),
  };
}
