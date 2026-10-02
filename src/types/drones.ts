export type ThreatType =
  | "uav"
  | "fpv"
  | "recon"
  | "missile"
  | "ballistic"
  | "kab"
  | "mig31k"
  | "unknown";

export interface NeptunThreat {
  id: string;
  type: ThreatType;
  title: string;
  region: string;
  district?: string;
  locality?: string;
  lat: number;
  lon: number;
  heading: number | null;
  confidenceLevel: "low" | "medium" | "high";
  sourceCount: number;
  count?: number;
  updatedAt: string;
  status: "active" | "stale" | "resolved";
  explanationShort?: string;
  velocity?: { bearingDeg: number; speedKmh: number };
  confirmedAt?: string;
  uncertaintyKm?: number;
  advisory?: boolean;
  areaOnly?: boolean;
}

export interface NeptunThreatsResponse {
  serverTime: string;
  threats: NeptunThreat[];
}

export interface DronesData {
  id: string;
  type: ThreatType;
  region: string;
  locality: string | null;
  heading: number | null;
  speedKmh: number | null;
  confidence: "low" | "medium" | "high";
  sourceCount: number;
  groupSize: number | null;
  advisory: boolean;
  stale: boolean;
  updatedAt: string;
}
