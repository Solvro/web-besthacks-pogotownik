import { POLAND_BOUNDS, SERVICE_CONFIG } from "@/config/constants";
import { env } from "@/env";
import type { LayerFetchFunction } from "@/types/app";
import type { FireConfidence, FiresData } from "@/types/fires";

import { fetchQuery } from "../api";
import { Layer } from "../enums";
import { parseCSV } from "../helpers/csv";

const CONFIDENCE: Record<string, FireConfidence | undefined> = {
  l: "low",
  n: "nominal",
  h: "high",
};

/** Fire radiative power thresholds (MW) for the medium and high intensity levels. */
const FRP_THRESHOLDS = [5, 20];

function parseAcquisitionTime(date: string, time: string) {
  const padded = time.padStart(4, "0");
  return new Date(
    `${date}T${padded.slice(0, 2)}:${padded.slice(2)}:00Z`,
  ).toISOString();
}

export const getFireReports: LayerFetchFunction<Layer.Fires> = async () => {
  const { satelliteDataUrl, source, dayRange } = SERVICE_CONFIG[Layer.Fires];
  const area = [
    POLAND_BOUNDS.west,
    POLAND_BOUNDS.south,
    POLAND_BOUNDS.east,
    POLAND_BOUNDS.north,
  ].join(",");

  const csv = await fetchQuery<string>(
    [
      satelliteDataUrl,
      env.NASA_FIRMS_MAP_KEY,
      source,
      area,
      String(dayRange),
    ].join("/"),
    { next: { revalidate: 60 * 60 } },
    false,
  );

  if (!csv.startsWith("latitude")) {
    throw new Error(`Unexpected FIRMS response: ${csv.slice(0, 200)}`);
  }

  const points = parseCSV(csv).flatMap((row) => {
    const confidence = CONFIDENCE[row.confidence] ?? "nominal";
    if (confidence === "low") {
      return [];
    }
    const frp = Number.parseFloat(row.frp);
    const meta: FiresData = {
      intensity: (1 +
        FRP_THRESHOLDS.filter((threshold) => frp >= threshold)
          .length) as FiresData["intensity"],
      frp,
      confidence,
      satellite: row.satellite,
      isDaytime: row.daynight === "D",
      detectedAt: parseAcquisitionTime(row.acq_date, row.acq_time),
    };
    return [
      {
        lat: Number.parseFloat(row.latitude),
        lng: Number.parseFloat(row.longitude),
        meta,
      },
    ];
  });

  return { points, clusters: [] };
};
