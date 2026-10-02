"use client";

import { Lightbulb } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useMap } from "@/hooks/use-map";
import { Layer } from "@/lib/enums";
import { LAYER_LEGENDS } from "@/lib/layer-formatters";

export function MapLegend() {
  const { enabledLayers } = useMap();
  const layers = Object.values(Layer).filter((layer) => enabledLayers[layer]);

  return (
    <Accordion type="single" collapsible>
      <AccordionItem
        value="legend-trigger"
        className="bg-background/80 dark:bg-background/70 fixed right-4 bottom-12 left-4 z-20 flex max-w-full min-w-xs flex-col rounded-xl border px-4 py-1 shadow-xl backdrop-blur-md sm:right-[unset] sm:left-6 sm:w-xs sm:max-w-xs sm:shadow-lg md:bottom-6"
      >
        <AccordionTrigger className="mx-1 flex items-center justify-between">
          <div className="text-foreground flex items-center gap-1.5 text-xs font-medium">
            <Lightbulb className="size-4" />
            <h3>Legenda</h3>
          </div>
        </AccordionTrigger>

        <AccordionContent className="max-h-[50dvh] overflow-y-auto pb-3">
          {layers.length === 0 ? (
            <p className="text-muted-foreground px-1 text-xs">
              Włącz warstwy, aby zobaczyć ich oznaczenia.
            </p>
          ) : (
            <div className="flex flex-col gap-4 px-1">
              {layers.map((layer) => (
                <section key={layer} className="flex flex-col gap-2">
                  <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                    {layer}
                  </h4>
                  <ul className="flex flex-col gap-1.5">
                    {LAYER_LEGENDS[layer].map(
                      ({ color, label, icon: Icon }) => (
                        <li key={label} className="flex items-center gap-2.5">
                          <span
                            className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-white shadow-sm ring-1 ring-black/10"
                            style={{ backgroundColor: color }}
                          >
                            <Icon
                              className="size-3 text-white"
                              strokeWidth={2.5}
                            />
                          </span>
                          <span className="text-xs">{label}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </section>
              ))}
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Liczba w kółku to grupa obiektów – kolory obwódki pokazują, z
                których warstw pochodzą. Kliknij, aby przybliżyć.
              </p>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
