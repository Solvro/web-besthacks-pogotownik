"use client";

import { useMemo } from "react";
import Supercluster from "supercluster";

import { MAX_MAP_ZOOM } from "@/config/constants";
import { Layer } from "@/lib/enums";
import type { Bounds, LabelledLayerLocation } from "@/types/app";

import type { LabelledLayerCluster } from "./use-layer-data";

const CLUSTER_RADIUS_PX = 80;
const CLUSTER_MAX_ZOOM = 16;
const SERVER_CLUSTER_ZOOM_STEP = 2;
const LAYERS = Object.values(Layer);

type LayerCounts = Partial<Record<Layer, number>>;

interface PointProperties {
  layer: Layer;
  weight: number;
  pointIndex: number | null;
}

export type MapItem =
  | {
      kind: "point";
      key: string;
      lat: number;
      lng: number;
      location: LabelledLayerLocation<Layer>;
    }
  | {
      kind: "cluster";
      key: string;
      lat: number;
      lng: number;
      total: number;
      counts: LayerCounts;
      expansionZoom: number;
    };

function pointKey(location: LabelledLayerLocation<Layer>) {
  const id =
    "id" in location.meta
      ? location.meta.id
      : `${location.lat.toFixed(6)},${location.lng.toFixed(6)}`;
  return `${location.layer}:${id}`;
}

export function useClustering(
  points: LabelledLayerLocation<Layer>[],
  serverClusters: LabelledLayerCluster[],
  zoom: number,
  bounds: Bounds | null,
) {
  const index = useMemo(() => {
    const cluster = new Supercluster<PointProperties, LayerCounts>({
      radius: CLUSTER_RADIUS_PX,
      maxZoom: CLUSTER_MAX_ZOOM,
      map: ({ layer, weight }) => ({ [layer]: weight }),
      reduce: (accumulated, properties) => {
        for (const layer of LAYERS) {
          const count = properties[layer];
          if (count != null) {
            accumulated[layer] = (accumulated[layer] ?? 0) + count;
          }
        }
      },
    });
    cluster.load([
      ...points.map((point, pointIndex) => ({
        type: "Feature" as const,
        properties: { layer: point.layer, weight: 1, pointIndex },
        geometry: {
          type: "Point" as const,
          coordinates: [point.lng, point.lat],
        },
      })),
      ...serverClusters.map((serverCluster) => ({
        type: "Feature" as const,
        properties: {
          layer: serverCluster.layer,
          weight: serverCluster.count,
          pointIndex: null,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [serverCluster.lng, serverCluster.lat],
        },
      })),
    ]);
    return cluster;
  }, [points, serverClusters]);

  const keys = useMemo(() => {
    const seen = new Map<string, number>();
    return points.map((point) => {
      const key = pointKey(point);
      const occurrences = seen.get(key) ?? 0;
      seen.set(key, occurrences + 1);
      return occurrences === 0 ? key : `${key}#${String(occurrences)}`;
    });
  }, [points]);

  return useMemo<MapItem[]>(() => {
    if (bounds == null) {
      return [];
    }
    const roundedZoom = Math.round(zoom);
    const features = index.getClusters(
      [bounds.nw.lng, bounds.se.lat, bounds.se.lng, bounds.nw.lat],
      roundedZoom,
    );

    return features.map((feature): MapItem => {
      const [lng, lat] = feature.geometry.coordinates;
      const { properties } = feature;

      if ("cluster" in properties) {
        const counts: LayerCounts = {};
        for (const layer of LAYERS) {
          if (properties[layer] != null) {
            counts[layer] = properties[layer];
          }
        }
        return {
          kind: "cluster",
          key: `cluster:${String(properties.cluster_id)}`,
          lat,
          lng,
          total: Object.values(counts).reduce((sum, count) => sum + count, 0),
          counts,
          expansionZoom: Math.min(
            index.getClusterExpansionZoom(properties.cluster_id),
            MAX_MAP_ZOOM,
          ),
        };
      }

      if (properties.pointIndex == null) {
        return {
          kind: "cluster",
          key: `server:${properties.layer}:${lat.toFixed(5)},${lng.toFixed(5)}`,
          lat,
          lng,
          total: properties.weight,
          counts: { [properties.layer]: properties.weight },
          expansionZoom: Math.min(
            roundedZoom + SERVER_CLUSTER_ZOOM_STEP,
            MAX_MAP_ZOOM,
          ),
        };
      }

      return {
        kind: "point",
        key: keys[properties.pointIndex],
        lat,
        lng,
        location: points[properties.pointIndex],
      };
    });
  }, [index, keys, points, bounds, zoom]);
}
