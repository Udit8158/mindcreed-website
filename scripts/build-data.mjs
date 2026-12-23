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

// ── placements ─────────────────────────────────────────────────────────────
const placements = new Map();
for (const [i, r] of readCsv(at("data/placements.csv")).entries()) {
  const where = `placements.csv row ${i + 2} (${r.college_code})`;
  const [graduated, placed, median, year] = [r.graduated, r.placed, r.median_salary, r.nirf_year].map(Number);
  if (!/^\d{4}-\d\d$/.test(r.batch)) bad(`${where}: batch must look like 2024-25`);
  if (!Number.isInteger(graduated) || !Number.isInteger(placed) || placed > graduated) bad(`${where}: ${r.placed} placed of ${r.graduated} doesn't add up`);
  if (!Number.isInteger(median) || median < 100000 || median > 3000000) bad(`${where}: median_salary is in rupees, and "${r.median_salary}" looks wrong`);
  if (!/^https?:\/\//.test(r.source_url)) bad(`${where}: every figure needs a source_url`);
  if (!placements.has(r.college_code)) placements.set(r.college_code, { year, source: r.source_url, note: r.note || null, batches: [] });
  const p = placements.get(r.college_code);
  if (p.year !== year) bad(`${where}: mixes NIRF ${p.year} and ${year}. Use one sheet per college`);
  if (p.batches.some((b) => b.batch === r.batch)) bad(`${where}: batch ${r.batch} appears twice`);
  p.batches.push({ batch: r.batch, median: median / 100000, placed, graduated, higher: num(r.higher_studies) });
}
for (const p of placements.values()) p.batches.sort((a, b) => b.batch.localeCompare(a.batch));

// ── COMEDK fees ────────────────────────────────────────────────────────────
// One row per college and course, printed as COMEDK prints it (3,02,000, or - for none).
const feeSheets = new Map(readCsv(at("sources/manifest.csv")).filter((r) => r.kind === "comedk-fee").map((r) => [r.year, r.url]));
const feeRows = readCsv(at("data/comedk/fees.csv"));
const rupees = (v) => (/^\d{1,2}(,\d\d)*,\d{3}$/.test(v) ? Number(v.replaceAll(",", "")) : NaN);
const feeSeen = new Set();
for (const [i, r] of feeRows.entries()) {
  const where = `fees.csv row ${i + 2} (${r.college_code} ${r.course_code})`;
  if (!feeSheets.has(r.year)) bad(`${where}: sources/manifest.csv has no comedk-fee sheet for year "${r.year}"`);
  if (!r.course_code || !r.course_name) bad(`${where}: needs a course_code and a course_name`);
  const id = `${r.year}|${r.college_code}|${r.course_code}`;
  if (feeSeen.has(id)) bad(`${where}: this college and course appear twice`);
  feeSeen.add(id);
  const tuition = rupees(r.tuition_fee), other = r.other_fee === "-" ? 0 : rupees(r.other_fee), total = rupees(r.total_fee);
  if (!(tuition >= 10000 && tuition <= 1000000)) bad(`${where}: tuition_fee "${r.tuition_fee}" looks wrong. Type it as printed, like 3,02,000`);
  else if (!(other >= 0 && other <= 100000)) bad(`${where}: other_fee "${r.other_fee}" looks wrong. Type it as printed, or - if there is none`);
  else if (total !== tuition + other) bad(`${where}: total_fee "${r.total_fee}" isn't tuition_fee plus other_fee`);
}
// Only the newest year is shown. Courses with the same figures and note are listed together.
const feeYear = Math.max(...feeRows.map((r) => Number(r.year)));
const fees = new Map();
for (const r of feeRows.filter((r) => Number(r.year) === feeYear)) {
  if (!fees.has(r.college_code)) fees.set(r.college_code, { year: feeYear, source: feeSheets.get(r.year), groups: [] });
  const { groups } = fees.get(r.college_code);
  const same = groups.find((g) => g.tuition === r.tuition_fee && g.other === r.other_fee && g.total === r.total_fee && g.note === (r.note || null));
  if (same) same.courses.push(r.course_name);
  else groups.push({ tuition: r.tuition_fee, other: r.other_fee, total: r.total_fee, note: r.note || null, courses: [r.course_name] });
}
for (const f of fees.values()) f.groups.sort((a, b) => rupees(b.total) - rupees(a.total));

// ── colleges ───────────────────────────────────────────────────────────────
const collegeRows = readCsv(at("data/colleges.csv"));
unique(collegeRows, "code", "colleges.csv");
unique(collegeRows, "slug", "colleges.csv");
const colleges = collegeRows.map((r) => {
  if (!/^E\d{3}$/.test(r.code)) bad(`colleges.csv: "${r.code}" is not an E-code`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug)) bad(`colleges.csv: slug "${r.slug}" is not URL-safe`);
  if (!AREAS.includes(r.area)) bad(`colleges.csv ${r.code}: unknown area "${r.area}"`);
  if (!CONFIDENCE.includes(r.confidence)) bad(`colleges.csv ${r.code}: confidence must be high, medium or low`);
  if (/\bE\d{3}\b|dataset/i.test(r.about)) bad(`colleges.csv ${r.code}: "about" is shown on the college page, so keep notes and college codes out of it`);
  if (r.website && !/^https?:\/\//.test(r.website)) bad(`colleges.csv ${r.code}: website needs http(s)://`);
  if (r.established_year && !Number.isFinite(Number(r.established_year))) bad(`colleges.csv ${r.code}: established_year "${r.established_year}" is not a number`);
  return {
    code: r.code, slug: r.slug, name: r.name, short: r.short_name || null,
    locality: r.locality || null, city: r.city || null, area: r.area || null,
    established: num(r.established_year), type: r.type || null, website: r.website || null,
    about: r.about || null,
    placement: placements.get(r.code) ?? null,
    fee: fees.get(r.code) ?? null,
    sources: r.sources ? r.sources.split(/[;,]\s*/).filter(Boolean) : [],
    confidence: r.confidence,
  };
});
const collegeCodes = new Set(colleges.map((c) => c.code));
for (const code of placements.keys()) if (!collegeCodes.has(code)) bad(`placements.csv: college "${code}" is not in colleges.csv`);
for (const code of new Set(feeRows.map((r) => r.college_code))) if (!collegeCodes.has(code)) bad(`fees.csv: college "${code}" is not in colleges.csv`);

// ── branches ───────────────────────────────────────────────────────────────
const allBranches = readCsv(at("data/comedk/branches.csv")).map((r) => {
  if (!FAMILIES.includes(r.family)) bad(`branches.csv ${r.code}: unknown family "${r.family}"`);
  return { code: r.code, slug: r.slug, name: r.name, short: r.short_name, family: r.family };
});
unique(allBranches, "code", "branches.csv");
unique(allBranches, "slug", "branches.csv");
const branchCodes = new Set(allBranches.map((b) => b.code));

// COMEDK changes a branch's code now and then: "ECE (VLSI Design and Technology)" was ECV in
// 2025 and is ED in 2026. Codes that share a name are one branch, kept under the code COMEDK
// used last. Otherwise the older years show a dash, which the tables say means "no allotment".
const cutoffRows = readCsv(at("data/comedk/cutoffs.csv"));
const lastUsed = new Map();
for (const r of cutoffRows) {
  const n = Number(r.year) * 1e6 + Number(r.round) * 1e4;
  const u = lastUsed.get(r.branch_code) ?? { when: 0, rows: 0 };
  lastUsed.set(r.branch_code, n > u.when ? { when: n, rows: 1 } : n === u.when ? { when: n, rows: u.rows + 1 } : u);
}
const recency = (code) => { const u = lastUsed.get(code); return u ? u.when + u.rows : 0; };
const oneCode = new Map();
for (const b of allBranches) {
  const same = allBranches.filter((x) => x.name.toLowerCase() === b.name.toLowerCase());
  oneCode.set(b.code, same.reduce((a, x) => (recency(x.code) > recency(a.code) ? x : a)).code);
}
const branches = allBranches.filter((b) => oneCode.get(b.code) === b.code);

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
cutoffRows.forEach((r, i) => {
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
  const branch = oneCode.get(r.branch_code);
  const id = `${r.college_code}|${branch}`;
  if (!seatMap.has(id)) seatMap.set(id, { college: r.college_code, branch, closings: {} });
  const closings = seatMap.get(id).closings;
  if (closings[key] !== undefined) return bad(`${where}: duplicate of an earlier ${id} ${key}`);
  closings[key] = rank;
});
for (const r of rounds) if (!counts[r.key]) bad(`rounds.csv lists ${r.key} but cutoffs.csv has no rows for it`);

// ── vacant seats ───────────────────────────────────────────────────────────
const vacantTotals = {};
const vacantSheets = new Map(readCsv(at("sources/manifest.csv")).filter((r) => r.kind === "comedk-vacant").map((r) => [r.year, r.url]));
for (const [i, r] of readCsv(at("data/comedk/vacant_seats.csv")).entries()) {
  if (!branchCodes.has(r.branch_code)) { bad(`vacant_seats.csv row ${i + 2}: branch "${r.branch_code}" is not in branches.csv`); continue; }
  const n = Number(r.vacant);
  if (!Number.isInteger(n) || n < 0) { bad(`vacant_seats.csv row ${i + 2}: vacant "${r.vacant}" is not a whole number`); continue; }
  const t = (vacantTotals[r.year] ??= { seats: 0, colleges: new Set() });
  t.seats += n;
  if (n > 0) t.colleges.add(r.college_code);
  const seat = seatMap.get(`${r.college_code}|${oneCode.get(r.branch_code)}`);
  if (seat && Number(r.year) === settings.referenceYear) seat.vacant = n;
}

for (const y of Object.keys(vacantTotals)) if (!vacantSheets.has(y)) bad(`vacant_seats.csv has ${y}, but sources/manifest.csv has no comedk-vacant sheet for it`);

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
  vacant: Object.fromEntries(Object.entries(vacantTotals).map(([y, t]) => [y, { seats: t.seats, colleges: t.colleges.size, source: vacantSheets.get(y) }])),
};
mkdirSync(at("src/generated"), { recursive: true });
writeFileSync(at("src/generated/comedk.json"), JSON.stringify(out));
console.log(
  `data ok: ${colleges.length} colleges, ${branches.length} branches, ${Object.values(counts).reduce((a, b) => a + b, 0)} closing ranks across ${rounds.length} rounds, NIRF placements for ${placements.size} colleges, ${feeYear} fees for ${fees.size}` +
  (dropped ? ` (${dropped} older rows belong to colleges no longer listed)` : ""),
);
