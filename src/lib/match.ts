/** Rank matching. Pure functions, shared by the server pages and the tool. */
export type Chance = "likely" | "borderline" | "stretch";

export const CHANCE_LABEL: Record<Chance, string> = {
  likely: "Likely",
  borderline: "Borderline",
  stretch: "Stretch",
};

/**
 * How a rank compares with what a seat closed at in the reference year.
 *
 * `base` is the reference round's closing rank, `loosest` the highest closing
 * rank the seat reached in any round that year.
 *   likely      at least 10% inside the closing rank
 *   borderline  inside it, but by less than 10%
 *   stretch     outside it by up to 10%, or another round that year reached this far
 */
export function chanceFor(rank: number, base: number, loosest: number): Chance | null {
  if (rank <= base * 0.9) return "likely";
  if (rank <= base) return "borderline";
  if (rank <= loosest || rank <= base * 1.1) return "stretch";
  return null;
}

/** 4.93333 -> "₹4.93 lakh" */
export const lakh = (n: number) => `₹${Math.round(n * 100) / 100} lakh`;
export function fmt(n: number) {
  return n.toLocaleString("en-IN");
}

/** Shown wherever the box holds no usable rank. */
export const RANK_PROMPT = "Enter a rank between 1 and 2,00,000 to see your options.";

export function parseRank(input: string): number {
  const n = Number(input.replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n >= 1 && n <= 200000 ? Math.floor(n) : 0;
}

/** For the callback form and its API, where a wrong rank is saved: only digits, commas and spaces are read. */
export const readRank = (input: string) => (/^[\d,\s]*$/.test(input) ? parseRank(input) : 0);
