export const arrayAverage = (array: number[]) =>
  array.reduce((a, b) => a + b, 0) / array.length;

/** Parses a "YYYY-MM-DD HH:mm:ss" timestamp given in Polish local time. */
export function parseWarsawDate(value: string): Date {
  const naive = new Date(`${value.replace(" ", "T")}Z`);
  const warsaw = new Date(
    naive.toLocaleString("en-US", { timeZone: "Europe/Warsaw" }),
  );
  const utc = new Date(naive.toLocaleString("en-US", { timeZone: "UTC" }));
  return new Date(naive.getTime() - (warsaw.getTime() - utc.getTime()));
}

export const deserializeNullableDate = (value: string | null | undefined) =>
  value == null ? null : parseWarsawDate(value).toISOString();
