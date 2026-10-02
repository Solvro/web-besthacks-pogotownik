"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import { DEFAULT_MAP_ZOOM, SKS_COORDINATES } from "@/config/constants";
import { MapContext } from "@/hooks/use-map";
import type { MapHandle } from "@/hooks/use-map";
import type { Coordinates, Viewport } from "@/types/app";

import type { Layer } from "../enums";
import { enabledLayersStore } from "../helpers/cookies";
import { getCurrentLocation } from "../helpers/geolocation";

interface CameraTarget {
  center: Coordinates;
  zoom?: number;
}

function moveCamera(map: MapHandle, { center, zoom }: CameraTarget) {
  if (zoom != null) {
    map.setZoom(zoom);
  }
  map.panTo(center);
}

export function MapContextProvider({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const enabledLayers = useSyncExternalStore(
    enabledLayersStore.subscribe,
    enabledLayersStore.getSnapshot,
    enabledLayersStore.getServerSnapshot,
  );
  const mapRef = useRef<MapHandle | null>(null);
  const pendingTargetRef = useRef<CameraTarget | null>(null);

  const toggleLayer = useCallback((layer: Layer) => {
    const previous = enabledLayersStore.getSnapshot();
    enabledLayersStore.set({ ...previous, [layer]: !previous[layer] });
  }, []);

  const registerMap = useCallback((map: MapHandle | null) => {
    mapRef.current = map;
    if (map != null && pendingTargetRef.current != null) {
      moveCamera(map, pendingTargetRef.current);
      pendingTargetRef.current = null;
    }
  }, []);

  const flyTo = useCallback((center: Coordinates, zoom?: number) => {
    if (mapRef.current == null) {
      pendingTargetRef.current = { center, zoom };
      return;
    }
    moveCamera(mapRef.current, { center, zoom });
  }, []);

  const locateUser = useCallback(async () => {
    setIsLocating(true);
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
      flyTo(location, DEFAULT_MAP_ZOOM);
      return location;
    } catch (error) {
      console.error("Error getting current location:", error);
      return null;
    } finally {
      setIsLocating(false);
    }
  }, [flyTo]);

  const value = useMemo(
    () => ({
      enabledLayers,
      toggleLayer,
      center: viewport?.center ?? SKS_COORDINATES,
      zoom: viewport?.zoom ?? DEFAULT_MAP_ZOOM,
      viewport,
      setViewport,
      registerMap,
      flyTo,
      userLocation,
      isLocating,
      locateUser,
    }),
    [
      enabledLayers,
      toggleLayer,
      viewport,
      registerMap,
      flyTo,
      userLocation,
      isLocating,
      locateUser,
    ],
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}
