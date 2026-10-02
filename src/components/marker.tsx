import { memo } from "react";

import type { Layer } from "@/lib/enums";
import { presentLocation } from "@/lib/layer-formatters";
import { cn } from "@/lib/utils";
import type { LabelledLayerLocation } from "@/types/app";

function MarkerComponent({
  location,
  onSelect,
}: {
  lat: number;
  lng: number;
  location: LabelledLayerLocation<Layer>;
  onSelect: (location: LabelledLayerLocation<Layer>) => void;
}) {
  const {
    color,
    icon: Icon,
    title,
    heading,
    pulse,
    dimmed,
  } = presentLocation(location);

  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      onClick={() => {
        onSelect(location);
      }}
      className={cn(
        "group relative flex size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center outline-none",
        dimmed === true && "opacity-60",
      )}
    >
      {pulse === true ? (
        <span
          className="absolute inset-0 animate-ping rounded-full opacity-50"
          style={{ backgroundColor: color }}
        />
      ) : null}
      {heading == null ? null : (
        <span
          className="absolute -inset-2.5"
          style={{ transform: `rotate(${String(heading)}deg)` }}
        >
          <span
            className="absolute top-0 left-1/2 size-0 -translate-x-1/2 border-x-[5px] border-b-[7px] border-x-transparent"
            style={{ borderBottomColor: color }}
          />
        </span>
      )}
      <span
        className="relative flex size-8 items-center justify-center rounded-full border-2 border-white shadow-md ring-1 ring-black/10 transition-transform duration-150 group-hover:scale-110 group-focus-visible:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-blue-500"
        style={{ backgroundColor: color }}
      >
        <Icon className="size-4 text-white" strokeWidth={2.25} />
      </span>
    </button>
  );
}

export const Marker = memo(MarkerComponent);

export function UserLocationMarker(_props: { lat: number; lng: number }) {
  return (
    <div className="pointer-events-none relative size-5 -translate-x-1/2 -translate-y-1/2">
      <span className="absolute -inset-3 rounded-full bg-blue-500/20" />
      <span className="absolute inset-0 rounded-full border-[3px] border-white bg-blue-600 shadow-md" />
    </div>
  );
}
