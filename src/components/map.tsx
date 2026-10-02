"use client";

import GoogleMapReact from "google-map-react";
import { AlertTriangle, Info } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { MAX_MAP_ZOOM, SERVICE_CONFIG } from "@/config/constants";
import { LAYER_CONFIG } from "@/config/layers";
import { MAP_STYLES } from "@/config/map-styles";
import { env } from "@/env";
import { useClustering } from "@/hooks/use-clustering";
import { useLayerData } from "@/hooks/use-layer-data";
import { useMap } from "@/hooks/use-map";
import type { MapHandle } from "@/hooks/use-map";
import { Layer } from "@/lib/enums";
import type { LabelledLayerLocation } from "@/types/app";

import { ClusterMarker } from "./cluster-marker";
import { LocationDetailsDialog } from "./location-details";
import { Marker, UserLocationMarker } from "./marker";
import { Spinner } from "./ui/spinner";

function StatusPill({
  tone = "default",
  children,
}: {
  tone?: "default" | "warning";
  children: ReactNode;
}) {
  return (
    <div
      className={
        tone === "warning"
          ? "pointer-events-auto flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-50/90 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm backdrop-blur-md dark:bg-amber-950/80 dark:text-amber-100"
          : "bg-background/85 text-foreground pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur-md"
      }
    >
      {children}
    </div>
  );
}

export function LayersMap() {
  const {
    center,
    zoom,
    viewport,
    setViewport,
    registerMap,
    flyTo,
    enabledLayers,
    userLocation,
    isLocating,
    locateUser,
  } = useMap();
  const { resolvedTheme } = useTheme();
  const [selected, setSelected] = useState<LabelledLayerLocation<Layer> | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { points, clusters, isFetching, failedLayers, emptyLayers } =
    useLayerData(enabledLayers, viewport);
  const items = useClustering(points, clusters, zoom, viewport?.bounds ?? null);

  useEffect(
    () => () => {
      registerMap(null);
    },
    [registerMap],
  );

  const handleSelect = useCallback((location: LabelledLayerLocation<Layer>) => {
    setSelected(location);
    setDetailsOpen(true);
  }, []);

  const options = useCallback(
    (maps: GoogleMapReact.Maps): GoogleMapReact.MapOptions => ({
      fullscreenControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      clickableIcons: false,
      gestureHandling: "greedy",
      maxZoom: MAX_MAP_ZOOM,
      zoomControlOptions: { position: maps.ControlPosition.RIGHT_BOTTOM },
      styles: resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light,
    }),
    [resolvedTheme],
  );

  const emptyNotice = useMemo(
    () =>
      emptyLayers.map((layer) =>
        LAYER_CONFIG[layer].scope === "global"
          ? `${layer}: brak aktywnych zgłoszeń`
          : `${layer}: brak w tym obszarze`,
      ),
    [emptyLayers],
  );

  return (
    <div className="absolute inset-0 h-dvh w-screen">
      <div className="pointer-events-none fixed inset-x-0 top-28 z-10 flex flex-col items-center gap-2 px-4">
        {isFetching || isLocating ? (
          <StatusPill>
            <Spinner className="size-3.5 text-blue-600" />
            {isLocating ? "Ustalanie lokalizacji…" : "Wczytywanie danych…"}
          </StatusPill>
        ) : null}
        {failedLayers.length > 0 ? (
          <StatusPill tone="warning">
            <AlertTriangle className="size-3.5" />
            Nie udało się pobrać: {failedLayers.join(", ")}
          </StatusPill>
        ) : null}
        {!isFetching && emptyNotice.length > 0 ? (
          <StatusPill>
            <Info className="text-muted-foreground size-3.5" />
            {emptyNotice.join(" · ")}
          </StatusPill>
        ) : null}
      </div>

      {enabledLayers[Layer.Drones] ? (
        <a
          href={SERVICE_CONFIG[Layer.Drones].sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="bg-background/85 text-muted-foreground hover:text-foreground fixed right-16 bottom-6 z-10 rounded-full border px-3 py-1.5 text-[11px] shadow-sm backdrop-blur-md transition-colors max-md:bottom-28"
        >
          Drony: dane OSINT{" "}
          <span className="text-foreground font-medium">NEPTUN</span>
        </a>
      ) : null}

      <GoogleMapReact
        bootstrapURLKeys={{ key: env.NEXT_PUBLIC_GOOGLE_MAPS_KEY }}
        defaultCenter={center}
        defaultZoom={zoom}
        options={options}
        yesIWantToUseGoogleMapApiInternals
        onGoogleApiLoaded={({ map }: { map: MapHandle }) => {
          registerMap(map);
          if (userLocation == null) {
            void locateUser();
          }
        }}
        onChange={({ center: newCenter, zoom: newZoom, bounds }) => {
          setViewport({
            center: newCenter,
            zoom: newZoom,
            bounds: { nw: bounds.nw, se: bounds.se },
          });
        }}
      >
        {items.map((item) =>
          item.kind === "cluster" ? (
            <ClusterMarker
              key={item.key}
              lat={item.lat}
              lng={item.lng}
              total={item.total}
              counts={item.counts}
              expansionZoom={item.expansionZoom}
              onExpand={flyTo}
            />
          ) : (
            <Marker
              key={item.key}
              lat={item.lat}
              lng={item.lng}
              location={item.location}
              onSelect={handleSelect}
            />
          ),
        )}
        {userLocation == null ? null : (
          <UserLocationMarker lat={userLocation.lat} lng={userLocation.lng} />
        )}
      </GoogleMapReact>

      <LocationDetailsDialog
        location={selected}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}
