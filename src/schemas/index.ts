import { z } from "zod";

import { reportEventType } from "@/config/constants";
import { Layer } from "@/lib/enums";

export const reportSchema = z.object({
  reportEventType: z.enum(reportEventType.map((event) => event.value)),
  description: z
    .string()
    .max(500, "Opis powinien zawierać nie więcej niż 500 znaków"),
  lat: z.number(),
  lng: z.number(),
});

/** Zod schema for validating enabled layers from cookies */
export const EnabledLayersSchema = z.object({
  [Layer.Smog]: z.boolean().default(false),
  [Layer.Fires]: z.boolean().default(false),
  [Layer.Floods]: z.boolean().default(false),
  [Layer.Shelters]: z.boolean().default(false),
  [Layer.AEDs]: z.boolean().default(false),
  [Layer.Reports]: z.boolean().default(false),
  [Layer.Drones]: z.boolean().default(false),
});
