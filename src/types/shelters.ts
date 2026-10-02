import type { InferSelectModel } from "drizzle-orm";

import type { sheltersTable } from "@/../drizzle/schema";

export type ShelterAvailability = InferSelectModel<
  typeof sheltersTable
>["availability"];

export interface SheltersData {
  id: string;
  address: string | null;
  commune: string | null;
  county: string | null;
  voivodeship: string | null;
  availability: ShelterAvailability;
}
