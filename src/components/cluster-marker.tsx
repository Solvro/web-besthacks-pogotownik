import { memo } from "react";

import { LAYER_ICONS } from "@/config/icons";
import { Layer } from "@/lib/enums";
import type { Coordinates } from "@/types/app";

const LAYERS = Object.values(Layer);

function formatCount(count: number) {
  if (count < 1000) {
    return String(count);
  }
  const thousands = count / 1000;
  return `${thousands < 10 ? thousands.toFixed(1).replace(".", ",") : String(Math.round(thousands))}k`;
}

/** Builds a ring whose segments show how much each layer contributes to the cluster. */
function compositionGradient(counts: Partial<Record<Layer, number>>) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  let start = 0;
  const stops = LAYERS.flatMap((layer) => {
    const count = counts[layer];
    if (count == null || count === 0) {
      return [];
    }
    const end = start + (count / total) * 360;
    const stop = `${LAYER_ICONS[layer].color} ${start.toFixed(1)}deg ${end.toFixed(1)}deg`;
    start = end;
    return [stop];
  });
  return `conic-gradient(${stops.join(", ")})`;
}

function dominantColor(counts: Partial<Record<Layer, number>>) {
  let best: Layer = LAYERS[0];
  for (const layer of LAYERS) {
    if ((counts[layer] ?? 0) > (counts[best] ?? 0)) {
      best = layer;
    }
  }
  return LAYER_ICONS[best].color;
}

function ClusterMarkerComponent({
  lat,
  lng,
  total,
  counts,
  expansionZoom,
  onExpand,
}: {
  lat: number;
  lng: number;
  total: number;
  counts: Partial<Record<Layer, number>>;
  expansionZoom: number;
  onExpand: (center: Coordinates, zoom: number) => void;
}) {
  const size = Math.round(30 + Math.min(4, Math.log10(total)) * 8);
  const color = dominantColor(counts);

  return (
    <button
      type="button"
      aria-label={`${String(total)} obiektów – przybliż`}
      onClick={() => {
        onExpand({ lat, lng }, expansionZoom);
      }}
      className="group flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full p-[3px] transition-transform duration-150 outline-none hover:scale-110 focus-visible:scale-110"
      style={{
        width: size,
        height: size,
        background: compositionGradient(counts),
        boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 18%, transparent), 0 3px 8px rgb(0 0 0 / 0.16)`,
      }}
    >
      <span className="bg-background text-foreground flex size-full items-center justify-center rounded-full text-[11px] font-bold tabular-nums">
        {formatCount(total)}
      </span>
    </button>
  );
}

export const ClusterMarker = memo(ClusterMarkerComponent);
