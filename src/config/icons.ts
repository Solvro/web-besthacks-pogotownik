import {
  Drone,
  Flame,
  Megaphone,
  MessageSquareWarning,
  SquareActivity,
  Warehouse,
  Waves,
  Wind,
  Zap,
} from "lucide-react";

import { Layer } from "@/lib/enums";
import type { IconElementType } from "@/types/app";
import type { UserReport } from "@/types/reports";

export const LAYER_ICONS: Record<
  Layer,
  { icon: IconElementType; color: string; description: string }
> = {
  [Layer.Shelters]: {
    icon: Warehouse,
    color: "#059669",
    description: "Gdzie można się schronić w pobliżu?",
  },
  [Layer.Drones]: {
    icon: Drone,
    color: "#b91c1c",
    description: "Drony i rakiety w pobliżu granicy na żywo (OSINT NEPTUN)",
  },
  [Layer.Smog]: {
    icon: Wind,
    color: "#65a30d",
    description: "Sprawdź, jaka jest jakość powietrza w Twojej okolicy",
  },
  [Layer.Fires]: {
    icon: Flame,
    color: "#ea580c",
    description: "Pożary wykryte przez satelity w ciągu ostatnich 5 dni",
  },
  [Layer.Floods]: {
    icon: Waves,
    color: "#2563eb",
    description: "Stacje z przekroczonym stanem ostrzegawczym lub alarmowym",
  },
  [Layer.AEDs]: {
    icon: SquareActivity,
    color: "#e11d48",
    description: "Zlokalizuj najbliższy defibrylator",
  },
  [Layer.Reports]: {
    icon: MessageSquareWarning,
    color: "#7c3aed",
    description: "Incydenty zgłoszone przez użytkowników",
  },
};

export const USER_REPORT_ICONS: Partial<
  Record<UserReport["reportEventType"], IconElementType>
> = {
  drone: Drone,
  no_energy: Zap,
  protest: Megaphone,
};
