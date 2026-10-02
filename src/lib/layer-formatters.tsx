import { Bomb, Plane, Radar, Rocket } from "lucide-react";
import Link from "next/link";

import { SERVICE_CONFIG } from "@/config/constants";
import { LAYER_ICONS, USER_REPORT_ICONS } from "@/config/icons";
import type {
  IconElementType,
  LabelledLayerLocation,
  LayerMetadata,
} from "@/types/app";
import type { ThreatType } from "@/types/drones";
import type { SynchronousReactNode } from "@/types/helpers";
import type { ShelterAvailability } from "@/types/shelters";
import { getReportLabel } from "@/utils/get-report-label";

import { Layer } from "./enums";

export interface LayerPresentation {
  color: string;
  icon: IconElementType;
  title: string;
  subtitle?: string | null;
  status?: string;
  details: { label: string; value: SynchronousReactNode }[];
  note?: SynchronousReactNode;
  /** Direction of travel in degrees, drawn as an arrow around the marker. */
  heading?: number | null;
  pulse?: boolean;
  dimmed?: boolean;
  navigable?: boolean;
}

export interface LegendEntry {
  color: string;
  icon: IconElementType;
  label: string;
}

const MISSING = (
  <span className="text-muted-foreground italic">brak danych</span>
);

const formatDate = (date: string | null | undefined) =>
  date == null
    ? MISSING
    : new Date(date).toLocaleString("pl-PL", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });

const formatOptional = (value: string | null | undefined) =>
  value == null || value.trim() === "" ? MISSING : value;

const SHELTER_AVAILABILITY: Record<
  ShelterAvailability,
  { color: string; label: string }
> = {
  always: { color: "#059669", label: "Dostępny całodobowo" },
  scheduled: { color: "#d97706", label: "Dostępny w określonych godzinach" },
  on_demand: { color: "#475569", label: "Udostępniany na żądanie" },
};

const AIR_QUALITY_COLORS = [
  "#16a34a",
  "#65a30d",
  "#ca8a04",
  "#ea580c",
  "#dc2626",
  "#7e22ce",
];
const AIR_QUALITY_LABELS = [
  "Bardzo dobra",
  "Dobra",
  "Umiarkowana",
  "Dostateczna",
  "Zła",
  "Bardzo zła",
];

const FIRE_LEVELS = [
  { color: "#f59e0b", label: "Niska moc (< 5 MW)" },
  { color: "#ea580c", label: "Średnia moc (5–20 MW)" },
  { color: "#b91c1c", label: "Wysoka moc (> 20 MW)" },
];

const FLOOD_LEVELS = [
  { color: "#2563eb", label: "Przekroczony stan ostrzegawczy" },
  { color: "#dc2626", label: "Przekroczony stan alarmowy" },
];

const THREATS: Record<
  ThreatType,
  { label: string; color: string; icon: IconElementType }
> = {
  uav: {
    label: "Dron uderzeniowy",
    color: "#b91c1c",
    icon: LAYER_ICONS[Layer.Drones].icon,
  },
  fpv: {
    label: "Dron FPV",
    color: "#b91c1c",
    icon: LAYER_ICONS[Layer.Drones].icon,
  },
  recon: { label: "Dron rozpoznawczy", color: "#0369a1", icon: Radar },
  missile: { label: "Pocisk manewrujący", color: "#9f1239", icon: Rocket },
  ballistic: { label: "Pocisk balistyczny", color: "#701a75", icon: Rocket },
  kab: { label: "Bomba szybująca (KAB)", color: "#9a3412", icon: Bomb },
  mig31k: { label: "Lotnictwo (MiG-31K)", color: "#6d28d9", icon: Plane },
  unknown: {
    label: "Niezidentyfikowany obiekt",
    color: "#52525b",
    icon: LAYER_ICONS[Layer.Drones].icon,
  },
};
const ADVISORY_COLOR = "#64748b";

const CONFIDENCE_LABELS = { low: "niska", medium: "średnia", high: "wysoka" };

export const LAYER_FORMATTERS: {
  [L in Layer]: (meta: LayerMetadata[L]) => LayerPresentation;
} = {
  [Layer.Shelters]: (meta) => {
    const availability = SHELTER_AVAILABILITY[meta.availability];
    return {
      color: availability.color,
      icon: LAYER_ICONS[Layer.Shelters].icon,
      title: "Punkt schronienia",
      subtitle: meta.address,
      status: availability.label,
      details: [
        { label: "Gmina", value: formatOptional(meta.commune) },
        { label: "Powiat", value: formatOptional(meta.county) },
        { label: "Województwo", value: formatOptional(meta.voivodeship) },
        { label: "Identyfikator", value: meta.id },
      ],
      note: (
        <>
          Źródło: Komenda Główna PSP,{" "}
          <a
            href={SERVICE_CONFIG[Layer.Shelters].sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            gdziesieukryc.pl
          </a>
        </>
      ),
      navigable: true,
    };
  },
  [Layer.Drones]: (meta) => {
    const threat = THREATS[meta.type];
    return {
      color: meta.advisory ? ADVISORY_COLOR : threat.color,
      icon: threat.icon,
      title: threat.label,
      subtitle: [meta.locality, meta.region].filter(Boolean).join(", "),
      status: meta.advisory
        ? "Obserwacja – bez alarmu"
        : meta.stale
          ? "Brak świeżych potwierdzeń"
          : "Aktywne zagrożenie",
      details: [
        ...(meta.groupSize == null
          ? []
          : [{ label: "Liczba obiektów", value: meta.groupSize }]),
        ...(meta.heading == null
          ? []
          : [{ label: "Kurs", value: `${String(Math.round(meta.heading))}°` }]),
        ...(meta.speedKmh == null
          ? []
          : [
              {
                label: "Prędkość",
                value: `${String(Math.round(meta.speedKmh))} km/h`,
              },
            ]),
        {
          label: "Pewność",
          value: `${CONFIDENCE_LABELS[meta.confidence]} (źródła: ${String(meta.sourceCount)})`,
        },
        { label: "Aktualizacja", value: formatDate(meta.updatedAt) },
      ],
      note: (
        <>
          Dane:{" "}
          <a
            href={SERVICE_CONFIG[Layer.Drones].sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            Карта повітряних тривог — NEPTUN
          </a>
          . To agregator OSINT, a nie oficjalny system ostrzegania. W Polsce
          kieruj się alertami RCB i komunikatami służb.
        </>
      ),
      heading: meta.heading,
      pulse: !meta.advisory && !meta.stale,
      dimmed: meta.stale,
    };
  },
  [Layer.Smog]: (meta) => {
    const value = Math.max(
      0,
      Math.min(5, Math.round(meta.airQuality.overallValue)),
    );
    const subIndexes = [
      { label: "PM10", index: meta.airQuality.pm10 },
      { label: "PM2,5", index: meta.airQuality.pm25 },
      { label: "NO₂", index: meta.airQuality.no2 },
      { label: "SO₂", index: meta.airQuality.so2 },
      { label: "O₃", index: meta.airQuality.o3 },
    ].filter(({ index }) => index.categoryName != null);
    return {
      color: AIR_QUALITY_COLORS[value],
      icon: LAYER_ICONS[Layer.Smog].icon,
      title: meta.station.name,
      subtitle: [meta.station.address.street, meta.station.address.city]
        .filter(Boolean)
        .join(", "),
      status: `Jakość powietrza: ${(meta.airQuality.categoryName ?? AIR_QUALITY_LABELS[value]).toLowerCase()}`,
      details: [
        ...subIndexes.map(({ label, index }) => ({
          label,
          value: index.categoryName,
        })),
        { label: "Pomiar", value: formatDate(meta.airQuality.calculatedAt) },
      ],
      note: "Źródło: Główny Inspektorat Ochrony Środowiska",
    };
  },
  [Layer.Fires]: (meta) => {
    const level = FIRE_LEVELS[meta.intensity - 1];
    return {
      color: level.color,
      icon: LAYER_ICONS[Layer.Fires].icon,
      title: "Pożar wykryty z satelity",
      status: level.label,
      details: [
        { label: "Wykryto", value: formatDate(meta.detectedAt) },
        { label: "Moc promieniowania", value: `${meta.frp.toFixed(1)} MW` },
        {
          label: "Pewność detekcji",
          value: meta.confidence === "high" ? "wysoka" : "standardowa",
        },
        { label: "Pora", value: meta.isDaytime ? "dzień" : "noc" },
      ],
      note: "Źródło: NASA FIRMS (VIIRS). Detekcje mogą obejmować także źródła przemysłowe.",
    };
  },
  [Layer.Floods]: (meta) => {
    const level = FLOOD_LEVELS[meta.warningLevel - 1];
    return {
      color: level.color,
      icon: LAYER_ICONS[Layer.Floods].icon,
      title: meta.station,
      subtitle: `rzeka ${meta.river}`,
      status: level.label,
      details: [
        { label: "Stan wody", value: `${String(meta.waterLevel)} cm` },
        {
          label: "Stan ostrzegawczy",
          value: `${String(meta.warningThreshold)} cm`,
        },
        { label: "Stan alarmowy", value: `${String(meta.alarmThreshold)} cm` },
        { label: "Pomiar", value: formatDate(meta.measuredAt) },
      ],
      note: "Źródło: IMGW-PIB",
    };
  },
  [Layer.AEDs]: (meta) => ({
    color: LAYER_ICONS[Layer.AEDs].color,
    icon: LAYER_ICONS[Layer.AEDs].icon,
    title: "Defibrylator AED",
    subtitle: meta.defibrillatorLocation,
    status: meta.access === "private" ? "Dostęp prywatny" : "Dostęp publiczny",
    details: [
      {
        label: "Lokalizacja",
        value: `${meta.level == null || meta.level === "0" ? "parter" : `poziom ${meta.level}`}, ${meta.indoor === "yes" ? "wewnątrz" : "na zewnątrz"}`,
      },
      ...(meta.openingHours == null
        ? []
        : [{ label: "Godziny otwarcia", value: meta.openingHours }]),
      ...(meta.emergencyPhone == null
        ? []
        : [
            {
              label: "Telefon",
              value: (
                <Link
                  href={`tel:${meta.emergencyPhone}`}
                  className="underline underline-offset-2"
                >
                  {meta.emergencyPhone}
                </Link>
              ),
            },
          ]),
    ],
    note: "Źródło: OpenStreetMap",
    navigable: true,
  }),
  [Layer.Reports]: (meta) => ({
    color: LAYER_ICONS[Layer.Reports].color,
    icon:
      USER_REPORT_ICONS[meta.reportEventType] ??
      LAYER_ICONS[Layer.Reports].icon,
    title: getReportLabel(meta.reportEventType) ?? "Zgłoszenie",
    status: "Zgłoszenie użytkownika",
    details: [{ label: "Opis", value: formatOptional(meta.description) }],
    note: "Zgłoszenia nie są weryfikowane.",
  }),
};

export const presentLocation = (location: LabelledLayerLocation<Layer>) =>
  (
    LAYER_FORMATTERS[location.layer] as (
      meta: LayerMetadata[Layer],
    ) => LayerPresentation
  )(location.meta);

export const LAYER_LEGENDS: Record<Layer, LegendEntry[]> = {
  [Layer.Shelters]: Object.values(SHELTER_AVAILABILITY).map(
    ({ color, label }) => ({
      color,
      label,
      icon: LAYER_ICONS[Layer.Shelters].icon,
    }),
  ),
  [Layer.Drones]: [
    ...(["uav", "missile", "ballistic", "kab", "mig31k"] as const).map(
      (type) => THREATS[type],
    ),
    {
      color: ADVISORY_COLOR,
      label: "Obserwacja bez alarmu",
      icon: LAYER_ICONS[Layer.Drones].icon,
    },
  ],
  [Layer.Smog]: AIR_QUALITY_COLORS.map((color, index) => ({
    color,
    label: AIR_QUALITY_LABELS[index],
    icon: LAYER_ICONS[Layer.Smog].icon,
  })),
  [Layer.Fires]: FIRE_LEVELS.map(({ color, label }) => ({
    color,
    label,
    icon: LAYER_ICONS[Layer.Fires].icon,
  })),
  [Layer.Floods]: FLOOD_LEVELS.map(({ color, label }) => ({
    color,
    label,
    icon: LAYER_ICONS[Layer.Floods].icon,
  })),
  [Layer.AEDs]: [
    {
      color: LAYER_ICONS[Layer.AEDs].color,
      label: "Defibrylator AED",
      icon: LAYER_ICONS[Layer.AEDs].icon,
    },
  ],
  [Layer.Reports]: (["drone", "no_energy", "protest", "other"] as const).map(
    (type) => ({
      color: LAYER_ICONS[Layer.Reports].color,
      label: getReportLabel(type) ?? type,
      icon: USER_REPORT_ICONS[type] ?? LAYER_ICONS[Layer.Reports].icon,
    }),
  ),
};
