import { Layer } from "@/lib/enums";
import type { Coordinates, EnabledLayers } from "@/types/app";

export const SKS_COORDINATES: Coordinates = {
  lat: 51.108_912_865_073_506,
  lng: 17.056_914_550_627_265,
};

export const POLAND_BOUNDS = {
  west: 14,
  south: 49,
  east: 24.2,
  north: 54.9,
};

export const SERVICE_CONFIG = {
  [Layer.Smog]: {
    stationsUrl:
      "https://api.gios.gov.pl/pjp-api/v1/rest/station/findAll?size=1000",
    airQualityUrl: "https://api.gios.gov.pl/pjp-api/v1/rest/aqindex/getIndex",
  },
  [Layer.Fires]: {
    satelliteDataUrl: "https://firms.modaps.eosdis.nasa.gov/api/area/csv",
    source: "VIIRS_NOAA20_NRT",
    /** FIRMS accepts 1–5 days */
    dayRange: 5,
  },
  [Layer.Floods]: {
    stationsUrl: "https://danepubliczne.imgw.pl/api/data/hydro/",
  },
  [Layer.Shelters]: {
    csvUrl: "https://gdziesieukryc.pl/PS_XML/punkty_schronienia.csv",
    sourceUrl: "https://gdziesieukryc.pl",
    syncIntervalMs: 7 * 24 * 60 * 60 * 1000,
  },
  [Layer.Drones]: {
    threatsUrl: "https://neptun.in.ua/api/v1/threats",
    sourceUrl: "https://neptun.in.ua/",
  },
};

/** Zoom level from which point layers return individual points instead of server-side clusters. */
export const SERVER_CLUSTERING_MAX_ZOOM = 13;
export const CLUSTER_RADIUS_PX = 60;

export const EARTH_RADIUS_KM = 6371;

export const DEFAULT_MAP_ZOOM = 14;
export const MAX_MAP_ZOOM = 20;
export const TILE_SIZE_PX = 256;
export const ENABLED_LAYERS_COOKIE_NAME = "pogotownik_enabled_layers";

export const DEFAULT_ENABLED_LAYERS: EnabledLayers = {
  [Layer.Smog]: false,
  [Layer.Fires]: false,
  [Layer.Floods]: false,
  [Layer.Shelters]: false,
  [Layer.AEDs]: false,
  [Layer.Reports]: false,
  [Layer.Drones]: false,
};

export const reportEventType = [
  { label: "Dron", value: "drone" },
  { label: "Protest", value: "protest" },
  { label: "Brak prądu", value: "no_energy" },
  { label: "Inne", value: "other" },
] as const;
