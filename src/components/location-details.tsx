"use client";

import { Navigation } from "lucide-react";

import { useMap } from "@/hooks/use-map";
import type { Layer } from "@/lib/enums";
import { haversineDistance } from "@/lib/helpers/geography";
import { presentLocation } from "@/lib/layer-formatters";
import type { LabelledLayerLocation } from "@/types/app";

import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

function formatDistance(km: number) {
  return km < 1
    ? `${String(Math.round(km * 1000))} m od Ciebie`
    : `${km.toFixed(km < 10 ? 1 : 0).replace(".", ",")} km od Ciebie`;
}

function LocationDetailsContent({
  location,
}: {
  location: LabelledLayerLocation<Layer>;
}) {
  const { userLocation } = useMap();
  const {
    color,
    icon: Icon,
    title,
    subtitle,
    status,
    details,
    note,
    navigable,
  } = presentLocation(location);
  const distance =
    navigable === true && userLocation != null
      ? haversineDistance(userLocation, location)
      : null;

  return (
    <>
      <DialogHeader className="flex-row items-start gap-3 text-left">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
          style={{ backgroundColor: color }}
        >
          <Icon className="size-5" strokeWidth={2.25} />
        </span>
        <div className="flex min-w-0 flex-col gap-1.5 pr-6">
          <DialogTitle className="leading-snug">{title}</DialogTitle>
          {subtitle == null || subtitle === "" ? null : (
            <DialogDescription>{subtitle}</DialogDescription>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {status == null ? null : (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{
                  color,
                  backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                }}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {status}
              </span>
            )}
            {distance == null ? null : (
              <span className="text-muted-foreground text-xs">
                {formatDistance(distance)}
              </span>
            )}
          </div>
        </div>
      </DialogHeader>

      {details.length === 0 ? null : (
        <dl className="divide-border bg-muted/40 divide-y rounded-xl border text-sm">
          {details.map(({ label, value }) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 px-3.5 py-2.5"
            >
              <dt className="text-muted-foreground shrink-0">{label}</dt>
              <dd className="text-right font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {note == null ? null : (
        <p className="text-muted-foreground text-xs leading-relaxed">{note}</p>
      )}

      <DialogFooter className="gap-2">
        <DialogClose asChild>
          <Button variant="outline">Zamknij</Button>
        </DialogClose>
        {navigable === true ? (
          <Button asChild>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${String(location.lat)},${String(location.lng)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Navigation /> Wyznacz trasę
            </a>
          </Button>
        ) : null}
      </DialogFooter>
    </>
  );
}

export function LocationDetailsDialog({
  location,
  open,
  onOpenChange,
}: {
  location: LabelledLayerLocation<Layer> | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 sm:max-w-md">
        {location == null ? null : (
          <LocationDetailsContent location={location} />
        )}
      </DialogContent>
    </Dialog>
  );
}
