/**
 * data/*.csv  ->  src/generated/comedk.json
 *
 * Runs before every `npm run dev` and `npm run build`. It checks the CSVs and
 * stops with a readable list of problems, so a typo in a spreadsheet fails the
 * build and never reaches a page.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "./csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (p) => join(ROOT, p);
const FAMILIES = ["cse", "cse_spec", "electronics", "core", "design"];
const AREAS = ["", "north", "south", "east", "west", "outskirts"];
const CONFIDENCE = ["high", "medium", "low"];

const problems = [];
const bad = (msg) => problems.push(msg);
const settings = JSON.parse(readFileSync(at("data/comedk/settings.json"), "utf8"));

function unique(rows, key, file) {
  const seen = new Set();
  for (const r of rows) {
    if (!r[key]) bad(`${file}: a row has no ${key}`);
    else if (seen.has(r[key])) bad(`${file}: ${key} "${r[key]}" appears twice`);
    seen.add(r[key]);
  }
}
const num = (v) => (v === "" ? null : Number(v));

// ── colleges ───────────────────────────────────────────────────────────────
const collegeRows = readCsv(at("data/colleges.csv"));
unique(collegeRows, "code", "colleges.csv");
unique(collegeRows, "slug", "colleges.csv");
const colleges = collegeRows.map((r) => {
  if (!/^E\d{3}$/.test(r.code)) bad(`colleges.csv: "${r.code}" is not an E-code`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug)) bad(`colleges.csv: slug "${r.slug}" is not URL-safe`);
  if (!AREAS.includes(r.area)) bad(`colleges.csv ${r.code}: unknown area "${r.area}"`);
  if (!CONFIDENCE.includes(r.confidence)) bad(`colleges.csv ${r.code}: confidence must be high, medium or low`);
  if (r.website && !/^https?:\/\//.test(r.website)) bad(`colleges.csv ${r.code}: website needs http(s)://`);
  for (const k of ["established_year", "median_salary_lpa", "students_placed", "students_graduated"])
    if (r[k] && !Number.isFinite(Number(r[k]))) bad(`colleges.csv ${r.code}: ${k} "${r[k]}" is not a number`);
  return {
    code: r.code, slug: r.slug, name: r.name, short: r.short_name || null,
    locality: r.locality || null, city: r.city || null, area: r.area || null,
    established: num(r.established_year), type: r.type || null, website: r.website || null,
    about: r.about || null,
    placement: r.median_salary_lpa
      ? { median: num(r.median_salary_lpa), placed: num(r.students_placed), graduated: num(r.students_graduated), batch: r.placement_batch, source: r.placement_source }
      : null,
    sources: r.sources ? r.sources.split(/[;,]\s*/).filter(Boolean) : [],
    confidence: r.confidence,
  };
});
const collegeCodes = new Set(colleges.map((c) => c.code));

// ── branches ───────────────────────────────────────────────────────────────
const branches = readCsv(at("data/comedk/branches.csv")).map((r) => {
  if (!FAMILIES.includes(r.family)) bad(`branches.csv ${r.code}: unknown family "${r.family}"`);
  return { code: r.code, slug: r.slug, name: r.name, short: r.short_name, family: r.family };
});
unique(branches, "code", "branches.csv");
unique(branches, "slug", "branches.csv");
const branchCodes = new Set(branches.map((b) => b.code));

// ── rounds ─────────────────────────────────────────────────────────────────
const rounds = readCsv(at("data/comedk/rounds.csv")).map((r) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.notified_on)) bad(`rounds.csv ${r.year} R${r.round}: notified_on must be YYYY-MM-DD`);
  return { key: `${r.year}-${r.round}`, year: Number(r.year), round: Number(r.round), notifiedOn: r.notified_on, final: r.is_final === "yes", source: r.source_url };
}).sort((a, b) => a.year - b.year || a.round - b.round);
unique(rounds, "key", "rounds.csv");
const roundKeys = new Set(rounds.map((r) => r.key));
const baseKey = `${settings.referenceYear}-${settings.baseRound}`;
if (!roundKeys.has(baseKey)) bad(`settings.json: ${baseKey} is not in rounds.csv`);

// ── cutoffs ────────────────────────────────────────────────────────────────
const seatMap = new Map();
const counts = {};
let dropped = 0;
readCsv(at("data/comedk/cutoffs.csv")).forEach((r, i) => {
  const where = `cutoffs.csv row ${i + 2}`;
  const key = `${r.year}-${r.round}`;
  const rank = Number(r.closing_rank);
  if (!roundKeys.has(key)) return bad(`${where}: ${key} is not in rounds.csv`);
  if (!branchCodes.has(r.branch_code)) return bad(`${where}: branch "${r.branch_code}" is not in branches.csv`);
  if (!Number.isInteger(rank) || rank < 1 || rank > 300000) return bad(`${where}: closing_rank "${r.closing_rank}" looks wrong`);
  counts[key] = (counts[key] ?? 0) + 1;
  // Colleges that left COMEDK keep their rows in the CSV but get no page.
  if (!collegeCodes.has(r.college_code)) {
    if (Number(r.year) >= settings.referenceYear) return bad(`${where}: college "${r.college_code}" is not in colleges.csv`);
    dropped++;
    return;
  }
  const id = `${r.college_code}|${r.branch_code}`;
  if (!seatMap.has(id)) seatMap.set(id, { college: r.college_code, branch: r.branch_code, closings: {} });
  const closings = seatMap.get(id).closings;
  if (closings[key] !== undefined) return bad(`${where}: duplicate of an earlier ${id} ${key}`);
  closings[key] = rank;
});
for (const r of rounds) if (!counts[r.key]) bad(`rounds.csv lists ${r.key} but cutoffs.csv has no rows for it`);

// ── vacant seats ───────────────────────────────────────────────────────────
const vacantTotals = {};
for (const [i, r] of readCsv(at("data/comedk/vacant_seats.csv")).entries()) {
  if (!branchCodes.has(r.branch_code)) { bad(`vacant_seats.csv row ${i + 2}: branch "${r.branch_code}" is not in branches.csv`); continue; }
  const n = Number(r.vacant);
  if (!Number.isInteger(n) || n < 0) { bad(`vacant_seats.csv row ${i + 2}: vacant "${r.vacant}" is not a whole number`); continue; }
  const t = (vacantTotals[r.year] ??= { seats: 0, colleges: new Set() });
  t.seats += n;
  if (n > 0) t.colleges.add(r.college_code);
  const seat = seatMap.get(`${r.college_code}|${r.branch_code}`);
  if (seat && Number(r.year) === settings.referenceYear) seat.vacant = n;
}

if (problems.length) {
  console.error(`\nData check failed with ${problems.length} problem(s):\n`);
  for (const p of problems.slice(0, 40)) console.error(`  - ${p}`);
  if (problems.length > 40) console.error(`  ...and ${problems.length - 40} more`);
  process.exit(1);
}

const out = {
  settings,
  rounds: rounds.map((r) => ({ ...r, records: counts[r.key] })),
  colleges, branches,
  seats: [...seatMap.values()],
  vacant: Object.fromEntries(Object.entries(vacantTotals).map(([y, t]) => [y, { seats: t.seats, colleges: t.colleges.size }])),
};
mkdirSync(at("src/generated"), { recursive: true });
writeFileSync(at("src/generated/comedk.json"), JSON.stringify(out));
console.log(
  `data ok: ${colleges.length} colleges, ${branches.length} branches, ${Object.values(counts).reduce((a, b) => a + b, 0)} closing ranks across ${rounds.length} rounds` +
  (dropped ? ` (${dropped} older rows belong to colleges no longer listed)` : ""),
);
