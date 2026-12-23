/** Small CSV reader/writer. Handles quoted fields, commas and doubled quotes. */
import { readFileSync } from "node:fs";

export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (quoted) throw new Error("CSV ends inside a quoted field");
  row.push(field);
  if (row.some((c) => c !== "")) rows.push(row);
  const [head, ...body] = rows;
  const keys = head.map((h) => h.replace(/^\uFEFF/, "").trim());
  return body.map((r, n) => {
    if (r.length !== keys.length)
      throw new Error(`row ${n + 2}: expected ${keys.length} columns, found ${r.length}`);
    return Object.fromEntries(keys.map((k, i) => [k, r[i].trim()]));
  });
}

export function readCsv(path) {
  try {
    return parseCsv(readFileSync(path, "utf8"));
  } catch (err) {
    throw new Error(`${path}: ${err.message}`);
  }
}
