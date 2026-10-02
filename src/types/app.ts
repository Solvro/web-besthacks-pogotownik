import type { LucideProps } from "lucide-react";
import type { ElementType, RefAttributes } from "react";
// eslint-disable-next-line import/no-named-as-default
import type z from "zod";

import type { Layer } from "@/lib/enums";
import type { EnabledLayersSchema } from "@/schemas";

import type { AEDsData } from "./aeds";
import type { DronesData } from "./drones";
import type { FiresData } from "./fires";
import type { FloodsData } from "./floods";
import type { UserReportMetadata } from "./reports";
import type { SheltersData } from "./shelters";
import type { AirQualityData } from "./smog";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Bounds {
  nw: Coordinates;
  se: Coordinates;
}

export interface Viewport {
  bounds: Bounds;
  zoom: number;
  center: Coordinates;
}

export interface LayerMetadata {
  [Layer.Smog]: AirQualityData;
  [Layer.Fires]: FiresData;
  [Layer.Floods]: FloodsData;
  [Layer.Shelters]: SheltersData;
  [Layer.AEDs]: AEDsData;
  [Layer.Reports]: UserReportMetadata;
  [Layer.Drones]: DronesData;
}

export interface LayerLocation<L extends Layer> extends Coordinates {
  meta: LayerMetadata[L];
}

export interface LabelledLayerLocation<L extends Layer>
  extends LayerLocation<L> {
  layer: L;
}

/** A group of points aggregated on the server, rendered as a cluster. */
export interface LayerCluster extends Coordinates {
  count: number;
}

export interface LayerData<L extends Layer> {
  points: LayerLocation<L>[];
  clusters: LayerCluster[];
}

export type IconElementType = ElementType<
  Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
>;

export type LayerFetchFunction<L extends Layer> = (
  viewport: Viewport,
) => Promise<LayerData<L>>;

export type EnabledLayers = z.infer<typeof EnabledLayersSchema>;
