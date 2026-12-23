/** What a callback request looks like. Shared by the form and the API. */
export const PLACEMENTS = ["home", "service", "results", "no-matches", "college", "blog", "contact"] as const;
export type Placement = (typeof PLACEMENTS)[number];

/** "+91 98765 43210", "098765 43210" and "9876543210" are the same person. */
export function normalizePhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return d.slice(2);
  if (d.length === 11 && d.startsWith("0")) return d.slice(1);
  return d;
}
export const isValidPhone = (raw: string) => /^[6-9]\d{9}$/.test(normalizePhone(raw));

export type LeadInput = { phone: string; rank?: number; placement: Placement; collegeCode?: string; collegeName?: string; path?: string };
export type LeadResponse = { ok: true; stored: boolean } | { ok: false; error: string };
