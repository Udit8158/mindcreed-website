import "server-only";
import raw from "@/generated/comedk.json";
import bands from "../../content/rank-bands.json";
import { chanceFor, type Chance } from "./match";

export type Family = "cse" | "cse_spec" | "electronics" | "core" | "design";
export type Batch = { batch: string; median: number; placed: number; graduated: number; higher: number | null };
/** COMEDK's yearly sheet, as printed. `other` is "-" where it lists none. */
export type Fee = { year: number; source: string; groups: { tuition: string; other: string; total: string; note: string | null; courses: string[] }[] };
export type College = {
  code: string; slug: string; name: string; short: string | null;
  locality: string | null; city: string | null; area: string | null;
  established: number | null; type: string | null; website: string | null; about: string | null;
  /** What the college itself reported to NIRF, all branches together. Newest batch first, medians in lakh. */
  placement: { year: number; source: string; note: string | null; batches: Batch[] } | null;
  fee: Fee | null;
  sources: string[]; confidence: "high" | "medium" | "low";
};
export type Branch = { code: string; slug: string; name: string; short: string; family: Family };
export type Round = { key: string; year: number; round: number; notifiedOn: string; final: boolean; source: string; records: number };
type RawSeat = { college: string; branch: string; closings: Record<string, number>; vacant?: number };
export type Seat = {
  college: College; branch: Branch; closings: Record<string, number>;
  /** Closing rank in the reference round, or the nearest round that has one. */
  base: number;
  /** The round `base` came from. Not always the reference round, so say so wherever `base` is printed alone. */
  baseRound: number;
  /** Highest closing rank in any round of the reference year. */
  loosest: number;
  vacant: number | null;
};

const data = raw as unknown as {
  settings: { referenceYear: number; baseRound: number; targetYear: number };
  rounds: Round[]; colleges: College[]; branches: Branch[]; seats: RawSeat[];
  vacant: Record<string, { seats: number; colleges: number; source: string }>;
};

export const { referenceYear: YEAR, baseRound: BASE_ROUND, targetYear: TARGET_YEAR } = data.settings;
export const ROUNDS = data.rounds;
export const COLLEGES = data.colleges;
export const VACANT = data.vacant;
export const TOTAL_CLOSING_RANKS = data.rounds.reduce((n, r) => n + r.records, 0);
export const FIRST_YEAR = Math.min(...data.rounds.map((r) => r.year));

const collegeByCode = new Map(COLLEGES.map((c) => [c.code, c]));
const collegeBySlug = new Map(COLLEGES.map((c) => [c.slug, c]));
const branchByCode = new Map(data.branches.map((b) => [b.code, b]));
export const getCollege = (code: string) => collegeByCode.get(code);
export const getCollegeBySlug = (slug: string) => collegeBySlug.get(slug);
export const getBranch = (code: string) => branchByCode.get(code);

export const FAMILIES: { id: Exclude<Family, "design">; label: string; short: string }[] = [
  { id: "cse", label: "Computer science", short: "CSE" },
  { id: "cse_spec", label: "ISE, AI, data science and other CSE branches", short: "ISE, AI & CSE specialisations" },
  { id: "electronics", label: "Electronics and electrical", short: "Electronics" },
  { id: "core", label: "Core engineering", short: "Core" },
];

const roundsOf = (year: number) => ROUNDS.filter((r) => r.year === year);
/** Reference-year rounds, then any newer round already published. */
export const CURRENT_ROUNDS = ROUNDS.filter((r) => r.year >= YEAR);
export const PREVIOUS_FINAL = roundsOf(YEAR - 1).find((r) => r.final) ?? null;
/** The columns shown in most tables: this year's rounds plus last year's final. */
export const TABLE_ROUNDS: Round[] = [...CURRENT_ROUNDS, ...(PREVIOUS_FINAL ? [PREVIOUS_FINAL] : [])];
export const DATA_UPDATED = ROUNDS.reduce((a, r) => (r.notifiedOn > a ? r.notifiedOn : a), "");
export const roundLabel = (r: Round) => `${r.year} R${r.round}`;

function toSeat(s: RawSeat): Seat | null {
  const college = collegeByCode.get(s.college);
  const branch = branchByCode.get(s.branch);
  if (!college || !branch || branch.family === "design") return null;
  const inYear = roundsOf(YEAR).filter((r) => s.closings[r.key] !== undefined);
  if (inYear.length === 0) return null;
  const pick =
    inYear.find((r) => r.round === BASE_ROUND) ??
    inYear.find((r) => r.round > BASE_ROUND) ??
    inYear[inYear.length - 1];
  return {
    college, branch, closings: s.closings,
    base: s.closings[pick.key], baseRound: pick.round,
    loosest: Math.max(...inYear.map((r) => s.closings[r.key])),
    vacant: s.vacant ?? null,
  };
}

/** Every engineering seat with a closing rank in the reference year, hardest first. */
export const SEATS: Seat[] = data.seats.map(toSeat).filter((s): s is Seat => s !== null).sort((a, b) => a.base - b.base);

const seatsByCollege = new Map<string, Seat[]>();
const seatsByBranch = new Map<string, Seat[]>();
for (const s of SEATS) {
  seatsByCollege.set(s.college.code, [...(seatsByCollege.get(s.college.code) ?? []), s]);
  seatsByBranch.set(s.branch.code, [...(seatsByBranch.get(s.branch.code) ?? []), s]);
}
export const collegeSeats = (code: string) => seatsByCollege.get(code) ?? [];
export const branchSeats = (code: string) => seatsByBranch.get(code) ?? [];
/** Seats that closed in the reference round. Only these can be called the hardest or easiest to get: many
 *  others had one student take them in Round 1 and nobody after, which says little about demand. */
export const inBaseRound = (seats: Seat[]) => seats.filter((s) => s.baseRound === BASE_ROUND);
/** A closing rank on its own, naming the round when it isn't the reference round. */
export const closedAt = (s: Seat) => `${s.base.toLocaleString("en-IN")}${s.baseRound === BASE_ROUND ? "" : ` in Round ${s.baseRound}`}`;
export const findSeat = (college: string, branch: string) => collegeSeats(college).find((s) => s.branch.code === branch);

/** Colleges whose NIRF sheet we have read, best median first. */
export const WITH_PLACEMENTS = COLLEGES.filter((c) => c.placement !== null)
  .sort((a, b) => b.placement!.batches[0].median - a.placement!.batches[0].median || a.name.localeCompare(b.name));
export const NIRF_YEAR = Math.max(...WITH_PLACEMENTS.map((c) => c.placement!.year));

export const isBangalore = (c: College) => c.city === "Bengaluru" || c.city === "Bengaluru Rural";
export const AREA_LABEL: Record<string, string> = {
  north: "North Bangalore", south: "South Bangalore", east: "East Bangalore", west: "West Bangalore", outskirts: "Bangalore outskirts",
};
export function placeOf(c: College) {
  const city = c.city === "Bengaluru" ? "Bangalore" : c.city === "Bengaluru Rural" ? "Bangalore Rural" : c.city;
  return [c.locality, city].filter(Boolean).join(", ");
}

/**
 * One closing rank to order and compare whole colleges by: CSE in the reference round, or the
 * hardest branch in that round where CSE has none. Colleges with nothing in that round go after
 * all the others. Using any branch in any round would let one student with a good rank, taking a
 * quiet branch in Round 1, put a college far above its real neighbours.
 */
export function collegeCutoff(c: College): number {
  const seats = inBaseRound(collegeSeats(c.code));
  const seat = seats.find((s) => s.branch.code === "CS") ?? seats[0];
  return seat ? seat.base : 1_000_000 + (findSeat(c.code, "CS") ?? collegeSeats(c.code)[0]).base;
}

/**
 * Pages are only made where there is enough to say. A college needs three
 * branches with a closing rank, a branch needs eight colleges. Everything else
 * still appears in the tool and in tables, just without a page of its own.
 */
export const COLLEGE_PAGES = COLLEGES.filter((c) => collegeSeats(c.code).length >= 3)
  .sort((a, b) => collegeCutoff(a) - collegeCutoff(b));
const pageCodes = new Set(COLLEGE_PAGES.map((c) => c.code));
export const collegeHref = (c: College) => (pageCodes.has(c.code) ? `/colleges/${c.slug}` : null);

export const BRANCH_PAGES = data.branches
  .filter((b) => b.family !== "design" && branchSeats(b.code).length >= 8)
  .sort((a, b) => branchSeats(b.code).length - branchSeats(a.code).length);
export const getBranchPage = (slug: string) => BRANCH_PAGES.find((b) => b.slug === slug);

export type Match = { seat: Seat; chance: Chance };
export function matchesFor(rank: number): Match[] {
  const out: Match[] = [];
  for (const seat of SEATS) {
    const chance = chanceFor(rank, seat.base, seat.loosest);
    if (chance) out.push({ seat, chance });
  }
  return out;
}
/** Seats whose closing rank came before this rank, nearest first. */
export const justMissed = (rank: number): Seat[] => SEATS.filter((s) => s.base < rank).reverse();

/** Compact form of the seat list, sent to the browser once for the tool. */
export type ToolData = {
  year: number; baseRound: number;
  columns: { key: string; label: string }[];
  colleges: { name: string; short: string | null; place: string; href: string | null; area: string }[];
  branches: { short: string; family: string }[];
  /** [college, branch, base, loosest, ...closing rank per column (0 = none)] */
  seats: number[][];
};
export function toolData(): ToolData {
  const cs = [...new Set(SEATS.map((s) => s.college))];
  const bs = [...new Set(SEATS.map((s) => s.branch))];
  const ci = new Map(cs.map((c, i) => [c.code, i]));
  const bi = new Map(bs.map((b, i) => [b.code, i]));
  return {
    year: YEAR, baseRound: BASE_ROUND,
    columns: TABLE_ROUNDS.map((r) => ({ key: r.key, label: roundLabel(r) })),
    colleges: cs.map((c) => ({ name: c.name, short: c.short, place: placeOf(c), href: collegeHref(c), area: isBangalore(c) ? (c.area ?? "outskirts") : "other" })),
    branches: bs.map((b) => ({ short: b.short, family: b.family })),
    seats: SEATS.map((s) => [ci.get(s.college.code)!, bi.get(s.branch.code)!, s.base, s.loosest, ...TABLE_ROUNDS.map((r) => s.closings[r.key] ?? 0)]),
  };
}

/**
 * Rank pages cover a band of ranks, named after the rank people search for.
 * Keep this list short: Google treats a page per rank as scaled spam, and a
 * band is only worth a page if seats open and close inside it.
 */
export type Band = { rank: number; from: number; to: number; advice: string[] };
export const BANDS = bands as Band[];
export const getBand = (rank: string) => BANDS.find((b) => String(b.rank) === rank);
export const bandFor = (rank: number) => BANDS.find((b) => rank >= b.from && rank <= b.to) ?? BANDS[BANDS.length - 1];
export const seatsInBand = (b: Band) => SEATS.filter((s) => s.base >= b.from && s.base <= b.to);
export const bandRange = (b: Band) =>
  b.from === 1 ? `ranks up to ${b.to.toLocaleString("en-IN")}`
  : b.to >= 200000 ? `ranks beyond ${(b.from - 1).toLocaleString("en-IN")}`
  : `ranks from ${(b.from - 1).toLocaleString("en-IN")} to ${b.to.toLocaleString("en-IN")}`;
