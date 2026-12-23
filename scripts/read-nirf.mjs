#!/usr/bin/env node
/**
 * NIRF data sheets (sources/nirf/) -> data/placements.csv
 *
 *   npm run data:nirf             read every sheet and rewrite the CSV
 *   npm run data:nirf -- --check  read them and compare, change nothing
 *
 * Each college fills in NIRF's form and posts the PDF on its own website. This
 * reads one table from it: placement of 4-year UG students, last three batches.
 * Needs `pdftotext` (brew install poppler).
 *
 * A batch that contradicts itself (figures and words differ, more placed than
 * graduated, an impossible salary) is left out and reported.
 *
 * Some sheets are scans with no text to read, and one college's site is down.
 * Type those rows into the CSV by hand: rows for a college this can't read are
 * kept as they are. `note` is shown to visitors and is always kept.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "data/placements.csv");
const COLUMNS = ["college_code", "nirf_year", "nirf_id", "batch", "graduated", "placed", "higher_studies", "median_salary", "source_url", "note"];
const checkOnly = process.argv.includes("--check");
const problems = [];

const UNITS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
/** "Seven Lakhs Fifty Thousand Only" -> 750000. Null when it can't be read. */
function wordsToNumber(text) {
  let total = 0, part = 0, seen = false;
  for (const w of text.toLowerCase().replace(/[^a-z]+/g, " ").trim().split(" ")) {
    if (w in UNITS) { part += UNITS[w]; seen = true; }
    else if (/^hund/.test(w)) part *= 100;
    else if (/^(lakh|lac)/.test(w)) { total += part * 100000; part = 0; }
    else if (/^thous/.test(w)) { total += part * 1000; part = 0; }
    else if (!/^(rupees?|rs|only|and|inr|per|annum)$/.test(w)) return null;
  }
  return seen ? total + part : null;
}

function readSheet(path) {
  const text = execFileSync("pdftotext", ["-layout", path, "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  // Some colleges join several NIRF forms in one PDF. Only Engineering counts.
  const sheet = text.split(/(?=Welcome to Data Capturing System)/).find((p) => /^Welcome to Data Capturing System:\s*ENGINEERING/i.test(p));
  if (!sheet) return { error: "no Engineering form in this PDF" };
  const year = /NIRF\W{0,3}(20\d\d)/.exec(sheet)?.[1];
  const id = /IR-E-[A-Z]-\d+/.exec(sheet)?.[0];
  const name = /Institute Name:\s*(.+?)\s*\[/.exec(sheet)?.[1];
  const title = /UG \[4 Years Program\(s\)\]:\s*Placement/.exec(sheet);
  if (!title) return { error: "no 4-year UG placement table" };
  const table = sheet.slice(title.index + title[0].length).split(/\]:\s*Placement|Ph\.?D\.? Student Details/)[0].split("\n");
  const y = "\\(?(\\d{4}-\\d\\d)\\)?", n = "(\\d+)";
  const start = `^\\s*${[y, n, n, y, n, y, n, n].join("\\s+")}`;
  const ROW = new RegExp(`${start}\\s+(\\d+)\\s*\\((.*)$`), SPLIT = new RegExp(`${start}\\s+(\\D+?)\\s+(\\d+)\\s*$`);
  const rows = [];
  table.forEach((line, i) => {
    const m = ROW.exec(line);
    if (!m) {
      // A tall salary cell can start on the line above the rest of its row.
      const s = SPLIT.exec(line), above = s && /^\s*(\d{5,7})\s*\((.*)$/.exec(table.slice(0, i).findLast((l) => l.trim()) ?? "");
      if (above) rows.push({ batch: s[6], graduated: +s[7], placed: +s[8], median: +above[1], words: `${above[2]} ${s[9]}`.split(")")[0].trim(), higher: s[10] });
      return;
    }
    // The salary in words wraps onto the next lines; the last column does not.
    let words = m[10].replace(/\s(\d+)\s*$/, "");
    const higher = /\s(\d+)\s*$/.exec(m[10])?.[1] ?? "";
    for (let k = i + 1; k < table.length && !/^\s*\(?\d{4}-\d\d/.test(table[k]) && !words.includes(")"); k++) words += " " + table[k].trim();
    rows.push({ batch: m[6], graduated: +m[7], placed: +m[8], median: +m[9], words: words.split(")")[0].trim(), higher });
  });
  return { year, id, name, rows };
}

const existing = existsSync(OUT) ? readCsv(OUT) : [];
const sheets = readCsv(join(ROOT, "sources/manifest.csv")).filter((r) => r.kind === "nirf");
const out = [];
const done = new Set();
for (const s of sheets) {
  const path = join(ROOT, "sources", s.file);
  if (!existsSync(path)) { problems.push(`${s.file}: not here, run npm run sources`); continue; }
  const got = readSheet(path);
  if (got.error) { problems.push(`${s.file}: ${got.error}; its rows in the CSV are kept as typed`); continue; }
  if (got.year && got.year !== s.year) problems.push(`${s.file}: the sheet says NIRF ${got.year}, the manifest says ${s.year}`);
  const newest = `${s.year - 2}-${String(s.year - 1).slice(2)}`;
  if (!got.rows.some((r) => r.batch === newest)) problems.push(`${s.file}: no ${newest} batch, which NIRF ${s.year} should have`);
  if (got.rows.length !== 3) problems.push(`${s.file}: read ${got.rows.length} batches, expected 3`);
  const codes = s.college_code.split(" "); // one sheet can cover two COMEDK codes
  for (const r of got.rows) {
    const spelled = wordsToNumber(r.words), left = (why) => problems.push(`${s.file} ${r.batch}, left out: ${why}`);
    if (spelled !== null && spelled !== r.median) { left(`₹${r.median} in figures but "${r.words}" in words`); continue; }
    if (r.placed > r.graduated) { left(`${r.placed} placed out of ${r.graduated}`); continue; }
    if (r.median < 100000 || r.median > 3000000) { left(`a median of ₹${r.median}`); continue; }
    for (const code of codes) out.push({ college_code: code, nirf_year: s.year, nirf_id: got.id ?? "", batch: r.batch, graduated: r.graduated, placed: r.placed, higher_studies: r.higher, median_salary: r.median, source_url: s.url, note: existing.find((e) => e.college_code === code)?.note ?? "" });
  }
  for (const code of codes) done.add(code);
  console.log(`${s.college_code} NIRF ${got.year ?? "?"} ${(got.id ?? "no id").padEnd(14)} ${(got.name ?? "no name").slice(0, 58).padEnd(58)} ${got.rows.map((r) => `${r.batch} ${r.median / 1e5}L ${r.placed}/${r.graduated}`).join("  ")}`);
}
out.push(...existing.filter((e) => !done.has(e.college_code)));
out.sort((a, b) => a.college_code.localeCompare(b.college_code) || b.batch.localeCompare(a.batch));

const q = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
const csv = [COLUMNS.join(","), ...out.map((r) => COLUMNS.map((c) => q(r[c] ?? "")).join(","))].join("\n") + "\n";
console.log(`\n${done.size} colleges read from sheets, ${new Set(out.map((r) => r.college_code)).size} in all, ${out.length} rows`);
if (problems.length) console.log("\nLook at these:\n" + problems.map((p) => `  - ${p}`).join("\n"));
if (checkOnly) {
  const same = existsSync(OUT) && readFileSync(OUT, "utf8") === csv;
  console.log(same ? "\ndata/placements.csv matches the sheets" : "\ndata/placements.csv does NOT match the sheets");
  process.exit(same ? 0 : 1);
}
writeFileSync(OUT, csv);
