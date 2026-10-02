"use client";

import { useIsFetching } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { LAYER_ICONS } from "@/config/icons";
import { layerQueryKey } from "@/hooks/use-layer-data";
import { useMap } from "@/hooks/use-map";
import type { Layer } from "@/lib/enums";
import { cn } from "@/lib/utils";
import type { SynchronousReactNode } from "@/types/helpers";

export function LayerToggle({
  layer,
  icon,
  description,
}: {
  layer: Layer;
  icon: ReactNode;
  description: SynchronousReactNode;
}) {
  const { enabledLayers, toggleLayer } = useMap();
  const isFetching = useIsFetching({ queryKey: layerQueryKey(layer) }) > 0;
  const id = `toggle-${layer.replaceAll(/\s+/g, "-").toLowerCase()}`;
  const checked = enabledLayers[layer];
  const { color } = LAYER_ICONS[layer];

  return (
    <Label
      htmlFor={id}
      className={cn(
        "hover:bg-accent/75 bg-accent flex items-start gap-3 rounded-lg border p-3 transition",
        {
          "border-blue-600 bg-blue-50 dark:border-blue-900 dark:bg-blue-950":
            checked,
        },
      )}
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={() => {
          toggleLayer(layer);
        }}
        className={cn({
          "border-blue-600 bg-blue-600 text-white dark:border-blue-700 dark:bg-blue-700":
            checked,
        })}
      />
      <div className="grid w-full gap-1.5 font-normal">
        <div className="flex w-full items-center justify-between gap-2">
          <h1 className="text-sm leading-none font-medium">{layer}</h1>
          <span
            className="flex size-6 shrink-0 items-center justify-center rounded-md"
            style={{
              color,
              backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
            }}
          >
            {checked && isFetching ? <Spinner className="size-3.5" /> : icon}
          </span>
        </div>
        <p className="text-muted-foreground text-xs text-balance">
          {description}
        </p>
      </div>
    </Label>
  );
}
