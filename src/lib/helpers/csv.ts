/** Parses RFC 4180 CSV into rows keyed by the header columns. */
export function parseCSV(csv: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const text = csv.startsWith("﻿") ? csv.slice(1) : csv;

  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (inQuotes) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }
    switch (char) {
      case '"': {
        inQuotes = true;
        break;
      }
      case ",": {
        row.push(field);
        field = "";
        break;
      }
      case "\r":
      case "\n": {
        if (char === "\r" && text[index + 1] === "\n") {
          index++;
        }
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
        break;
      }
      default: {
        field += char;
      }
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...data] = rows;
  return data
    .filter((values) => values.length === header.length)
    .map((values) =>
      Object.fromEntries(header.map((key, index) => [key, values[index]])),
    );
}
