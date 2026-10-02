"use client";

import { keepPreviousData, useQueries } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useDebounce } from "react-use";

import { LAYER_CONFIG } from "@/config/layers";
import { Layer } from "@/lib/enums";
import { snapBoundsToTiles } from "@/lib/helpers/geography";
import type {
  EnabledLayers,
  LabelledLayerLocation,
  LayerCluster,
  LayerData,
  Viewport,
} from "@/types/app";

const VIEWPORT_DEBOUNCE_MS = 250;
const LAYERS = Object.values(Layer);

export const layerQueryKey = (layer: Layer) => ["layer", layer] as const;

export interface LabelledLayerCluster extends LayerCluster {
  layer: Layer;
}

function viewportSearchParameters(viewport: Viewport) {
  const zoom = Math.round(viewport.zoom);
  const { nw, se } = snapBoundsToTiles(viewport.bounds, zoom);
  return new URLSearchParams({
    west: nw.lng.toFixed(5),
    south: se.lat.toFixed(5),
    east: se.lng.toFixed(5),
    north: nw.lat.toFixed(5),
    zoom: String(zoom),
    lat: ((nw.lat + se.lat) / 2).toFixed(5),
    lng: ((nw.lng + se.lng) / 2).toFixed(5),
  }).toString();
}

async function fetchLayer<L extends Layer>(
  layer: L,
  searchParameters: string,
  signal: AbortSignal,
): Promise<LayerData<L>> {
  const response = await fetch(
    `/api/layers/${LAYER_CONFIG[layer].slug}?${searchParameters}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch ${layer}: ${String(response.status)}`);
  }
  return (await response.json()) as LayerData<L>;
}

export function useLayerData(
  enabledLayers: EnabledLayers,
  viewport: Viewport | null,
) {
  const [debouncedViewport, setDebouncedViewport] = useState(viewport);
  useDebounce(
    () => {
      setDebouncedViewport(viewport);
    },
    VIEWPORT_DEBOUNCE_MS,
    [viewport],
  );

  const combine = useCallback(
    (results: UseQueryResult<LayerData<Layer>>[]) => {
      const points: LabelledLayerLocation<Layer>[] = [];
      const clusters: LabelledLayerCluster[] = [];
      const failedLayers: Layer[] = [];
      const emptyLayers: Layer[] = [];
      let isFetching = false;

      for (const [index, layer] of LAYERS.entries()) {
        const result = results[index];
        if (!enabledLayers[layer]) {
          continue;
        }
        isFetching ||= result.isFetching;
        if (result.isError) {
          failedLayers.push(layer);
        }
        if (result.data == null) {
          continue;
        }
        for (const point of result.data.points) {
          points.push({ ...point, layer });
        }
        for (const cluster of result.data.clusters) {
          clusters.push({ ...cluster, layer });
        }
        if (
          result.isSuccess &&
          !result.isPlaceholderData &&
          result.data.points.length === 0 &&
          result.data.clusters.length === 0
        ) {
          emptyLayers.push(layer);
        }
      }

      return { points, clusters, isFetching, failedLayers, emptyLayers };
    },
    [enabledLayers],
  );

  return useQueries({
    queries: LAYERS.map((layer) => {
      const { scope, staleTimeMs, refetchIntervalMs } = LAYER_CONFIG[layer];
      const searchParameters =
        scope === "viewport" && debouncedViewport != null
          ? viewportSearchParameters(debouncedViewport)
          : "";
      return {
        queryKey: [...layerQueryKey(layer), searchParameters],
        queryFn: async ({ signal }: { signal: AbortSignal }) =>
          fetchLayer(layer, searchParameters, signal),
        enabled:
          enabledLayers[layer] &&
          (scope === "global" || debouncedViewport != null),
        staleTime: staleTimeMs,
        refetchInterval: refetchIntervalMs,
        placeholderData: keepPreviousData,
      };
    }),
    combine,
  });
}
