import { SERVICE_CONFIG } from "@/config/constants";
import type { LayerFetchFunction } from "@/types/app";
import type { FloodsData, StationData } from "@/types/floods";

import { fetchQuery } from "../api";
import { Layer } from "../enums";
import { parseWarsawDate } from "../helpers/transformations";

const MAX_MEASUREMENT_AGE_MS = 48 * 60 * 60 * 1000;

const parseNumber = (value: string | null) =>
  value == null ? Number.NaN : Number.parseFloat(value);

export const getFloodWarnings: LayerFetchFunction<Layer.Floods> = async () => {
  const stations = await fetchQuery<StationData[]>(
    SERVICE_CONFIG[Layer.Floods].stationsUrl,
    { next: { revalidate: 15 * 60 } },
  );

  const points = stations.flatMap((station) => {
    const lat = parseNumber(station.lat);
    const lng = parseNumber(station.lon);
    const waterLevel = parseNumber(station.stan_wody);
    const warningThreshold = parseNumber(station.stan_ostrzegawczy);
    const alarmThreshold = parseNumber(station.stan_alarmowy);
    if (
      station.stan_wody_data_pomiaru == null ||
      [lat, lng, waterLevel, warningThreshold, alarmThreshold].some(
        (value) => !Number.isFinite(value),
      ) ||
      waterLevel < warningThreshold
    ) {
      return [];
    }
    const measuredAt = parseWarsawDate(station.stan_wody_data_pomiaru);
    if (Date.now() - measuredAt.getTime() > MAX_MEASUREMENT_AGE_MS) {
      return [];
    }
    const meta: FloodsData = {
      warningLevel: waterLevel >= alarmThreshold ? 2 : 1,
      station: station.stacja,
      river: station.rzeka,
      waterLevel,
      warningThreshold,
      alarmThreshold,
      measuredAt: measuredAt.toISOString(),
    };
    return [{ lat, lng, meta }];
  });

  return { points, clusters: [] };
};
