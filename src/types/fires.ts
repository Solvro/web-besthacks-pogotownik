export type FireConfidence = "low" | "nominal" | "high";

export interface FiresData {
  intensity: 1 | 2 | 3;
  /** Fire radiative power in megawatts */
  frp: number;
  confidence: FireConfidence;
  satellite: string;
  isDaytime: boolean;
  detectedAt: string;
}
