import { SERVICE_CONFIG } from "@/config/constants";
import type { LayerFetchFunction } from "@/types/app";
import type {
  NeptunThreat,
  NeptunThreatsResponse,
  ThreatType,
} from "@/types/drones";

import { fetchQuery } from "../api";
import { Layer } from "../enums";
import { destinationPoint } from "../helpers/geography";

/** Dead-reckoning limits per threat type, mirroring the NEPTUN SDK. */
const MAX_PREDICTION_MINUTES: Record<ThreatType, number> = {
  uav: 12,
  recon: 12,
  fpv: 10,
  missile: 5,
  kab: 4,
  ballistic: 1.5,
  mig31k: 6,
  unknown: 6,
};
const MAX_PREDICTION_KM: Record<ThreatType, number> = {
  uav: 18,
  recon: 12,
  fpv: 10,
  missile: 30,
  kab: 10,
  ballistic: 20,
  mig31k: 24,
  unknown: 10,
};

function predictPosition(threat: NeptunThreat, now: number) {
  const position = { lat: threat.lat, lng: threat.lon };
  if (
    threat.velocity == null ||
    threat.confirmedAt == null ||
    threat.status !== "active"
  ) {
    return position;
  }
  const minutes = (now - Date.parse(threat.confirmedAt)) / 60_000;
  if (!(minutes > 0)) {
    return position;
  }
  const distanceKm = Math.min(
    MAX_PREDICTION_KM[threat.type],
    (threat.velocity.speedKmh *
      Math.min(minutes, MAX_PREDICTION_MINUTES[threat.type])) /
      60,
  );
  return destinationPoint(position, threat.velocity.bearingDeg, distanceKm);
}

export const getDrones: LayerFetchFunction<Layer.Drones> = async () => {
  const data = await fetchQuery<NeptunThreatsResponse>(
    SERVICE_CONFIG[Layer.Drones].threatsUrl,
    {
      headers: { "User-Agent": "pogotownik.pl" },
      next: { revalidate: 10 },
    },
  );
  const now = Date.now();

  const points = data.threats
    .filter(
      (threat) => threat.status !== "resolved" && threat.areaOnly !== true,
    )
    .map((threat) => ({
      ...predictPosition(threat, now),
      meta: {
        id: threat.id,
        type: threat.type,
        region: threat.region,
        locality:
          threat.locality == null || threat.locality === threat.region
            ? null
            : threat.locality,
        heading: threat.velocity?.bearingDeg ?? threat.heading,
        speedKmh: threat.velocity?.speedKmh ?? null,
        confidence: threat.confidenceLevel,
        sourceCount: threat.sourceCount,
        groupSize:
          threat.count == null || threat.count < 2 ? null : threat.count,
        advisory: threat.advisory === true,
        stale: threat.status === "stale",
        updatedAt: threat.updatedAt,
      },
    }));

  return { points, clusters: [] };
};
