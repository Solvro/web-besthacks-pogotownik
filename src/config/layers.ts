import { Layer } from "@/lib/enums";

interface LayerConfig {
  slug: string;
  /** Viewport layers are fetched per visible area, global layers once for the whole country. */
  scope: "viewport" | "global";
  staleTimeMs: number;
  refetchIntervalMs?: number;
  cacheControl: string;
}

export const LAYER_CONFIG: Record<Layer, LayerConfig> = {
  [Layer.Shelters]: {
    slug: "shelters",
    scope: "viewport",
    staleTimeMs: 60 * 60 * 1000,
    cacheControl: "public, max-age=3600, stale-while-revalidate=86400",
  },
  [Layer.Drones]: {
    slug: "drones",
    scope: "global",
    staleTimeMs: 10 * 1000,
    refetchIntervalMs: 15 * 1000,
    cacheControl: "public, max-age=10, stale-while-revalidate=20",
  },
  [Layer.Smog]: {
    slug: "smog",
    scope: "viewport",
    staleTimeMs: 10 * 60 * 1000,
    cacheControl: "public, max-age=600, stale-while-revalidate=1800",
  },
  [Layer.Fires]: {
    slug: "fires",
    scope: "global",
    staleTimeMs: 30 * 60 * 1000,
    cacheControl: "public, max-age=1800, stale-while-revalidate=3600",
  },
  [Layer.Floods]: {
    slug: "floods",
    scope: "global",
    staleTimeMs: 15 * 60 * 1000,
    cacheControl: "public, max-age=900, stale-while-revalidate=1800",
  },
  [Layer.AEDs]: {
    slug: "aeds",
    scope: "viewport",
    staleTimeMs: 60 * 60 * 1000,
    cacheControl: "public, max-age=3600, stale-while-revalidate=86400",
  },
  [Layer.Reports]: {
    slug: "reports",
    scope: "global",
    staleTimeMs: 30 * 1000,
    cacheControl: "no-store",
  },
};

export const layerFromSlug = (slug: string) =>
  Object.values(Layer).find((layer) => LAYER_CONFIG[layer].slug === slug);
