import { EARTH_RADIUS_KM, TILE_SIZE_PX } from "@/config/constants";
import type { Bounds, Coordinates } from "@/types/app";

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Returns the distance between the points in kilometres. */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lng - a.lng);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Returns the first few closest points to the target.
 * @param target The target coordinates.
 * @param points The list of points to search from.
 * @param count The number of closest points to return. Default is 20.
 * @returns An array of the closest points with their distances.
 */
export function getClosestPoints<T extends Coordinates>(
  target: Coordinates,
  points: T[],
  count = 20,
): (T & { distance: number })[] {
  return points
    .map((point) => ({
      ...point,
      distance: haversineDistance(target, point),
    }))
    .toSorted((a, b) => a.distance - b.distance)
    .slice(0, count);
}

/** Moves a point by the given distance along the initial bearing. */
export function destinationPoint(
  { lat, lng }: Coordinates,
  bearingDeg: number,
  distanceKm: number,
): Coordinates {
  const angular = distanceKm / EARTH_RADIUS_KM;
  const bearing = toRadians(bearingDeg);
  const lat1 = toRadians(lat);
  const lng1 = toRadians(lng);
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angular) +
      Math.cos(lat1) * Math.sin(angular) * Math.cos(bearing),
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearing) * Math.sin(angular) * Math.cos(lat1),
      Math.cos(angular) - Math.sin(lat1) * Math.sin(lat2),
    );
  return { lat: toDegrees(lat2), lng: ((toDegrees(lng2) + 540) % 360) - 180 };
}

export const isInBounds = ({ lat, lng }: Coordinates, { nw, se }: Bounds) =>
  lat <= nw.lat && lat >= se.lat && lng >= nw.lng && lng <= se.lng;

/** Width of a single screen pixel in degrees of longitude at the given zoom. */
export const degreesPerPixel = (zoom: number) =>
  360 / (TILE_SIZE_PX * 2 ** zoom);

/** Expands the bounds outwards to a grid of map tiles, so that small pans reuse the same request. */
export function snapBoundsToTiles({ nw, se }: Bounds, zoom: number): Bounds {
  const step = degreesPerPixel(zoom) * TILE_SIZE_PX;
  const snapDown = (value: number) => Math.floor(value / step) * step;
  const snapUp = (value: number) => Math.ceil(value / step) * step;
  return {
    nw: {
      lat: Math.min(90, snapUp(nw.lat)),
      lng: Math.max(-180, snapDown(nw.lng)),
    },
    se: {
      lat: Math.max(-90, snapDown(se.lat)),
      lng: Math.min(180, snapUp(se.lng)),
    },
  };
}
