import type { LayerFetchFunction } from "@/types/app";

import { Layer } from "../enums";
import { getAedsInViewport } from "./aed";
import { getDrones } from "./drones";
import { getFireReports } from "./fires";
import { getFloodWarnings } from "./floods";
import { getAllReports } from "./reports";
import { getShelters } from "./shelters";
import { getAirQuality } from "./smog";

export const LAYER_FETCH_FUNCTIONS: { [L in Layer]: LayerFetchFunction<L> } = {
  [Layer.Smog]: getAirQuality,
  [Layer.Fires]: getFireReports,
  [Layer.Floods]: getFloodWarnings,
  [Layer.Shelters]: getShelters,
  [Layer.AEDs]: getAedsInViewport,
  [Layer.Reports]: getAllReports,
  [Layer.Drones]: getDrones,
};
