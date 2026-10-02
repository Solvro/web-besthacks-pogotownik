"use client";

import { createContext, useContext } from "react";

import type { Layer } from "@/lib/enums";
import type { Coordinates, EnabledLayers, Viewport } from "@/types/app";

/** The subset of the Google Maps instance used to move the camera. */
export interface MapHandle {
  panTo: (center: Coordinates) => void;
  setZoom: (zoom: number) => void;
}

export interface MapContextValue {
  enabledLayers: EnabledLayers;
  toggleLayer: (layer: Layer) => void;
  center: Coordinates;
  zoom: number;
  /** Last settled viewport reported by the map. */
  viewport: Viewport | null;
  setViewport: (viewport: Viewport) => void;
  registerMap: (map: MapHandle | null) => void;
  flyTo: (center: Coordinates, zoom?: number) => void;
  userLocation: Coordinates | null;
  isLocating: boolean;
  locateUser: () => Promise<Coordinates | null>;
}

export const MapContext = createContext<MapContextValue | undefined>(undefined);

export function useMap() {
  const context = useContext(MapContext);
  if (context == null) {
    throw new Error("useMap must be used within a MapContextProvider");
  }
  return context;
}
