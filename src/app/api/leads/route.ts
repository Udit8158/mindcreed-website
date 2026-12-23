import { createHash, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { readRank } from "@/lib/match";
import { PLACEMENTS, isValidPhone, normalizePhone, type LeadResponse, type Placement } from "@/lib/leads";

/**
 * Callback requests.
 *
 * Writes to the `leads` table the COMEDK tool's staff dashboard already reads,
 * so setting DATABASE_URL to that database puts both sites' leads in one place.
 *
 * `stored` tells the form the truth. If nothing was saved, the visitor is asked
 * to use WhatsApp instead of being promised a call that nobody knows about.
 */
const LIMIT_PER_HOUR = 6;
const reply = (body: LeadResponse, status = 200) => Response.json(body, { status });
const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

export async function POST(req: Request) {
  const raw = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw || typeof raw !== "object") return reply({ ok: false, error: "Something went wrong. Please try again." }, 400);
  // Hidden field that only bots fill in.
  if (raw.website) return reply({ ok: true, stored: true });

  const phone = typeof raw.phone === "string" ? raw.phone : "";
  if (!isValidPhone(phone)) return reply({ ok: false, error: "Enter a 10-digit Indian mobile number." }, 400);
  const lead = {
    id: randomUUID(),
    phone: normalizePhone(phone),
    // A rank we can't read is saved as none, so the request still gets through.
    rank: typeof raw.rank === "number" || typeof raw.rank === "string" ? readRank(String(raw.rank)) : 0,
    placement: PLACEMENTS.includes(raw.placement as Placement) ? (raw.placement as Placement) : "contact",
    collegeCode: text(raw.collegeCode, 12),
    collegeName: text(raw.collegeName, 160),
    path: text(raw.path, 200),
  };

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("[lead] DATABASE_URL is not set, so this request was not saved");
    return reply({ ok: true, stored: false });
  }
  try {
    const sql = neon(url);
    // The address is only ever kept as a salted hash, and only to stop spam.
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim();
    const salt = process.env.LEAD_HASH_SALT;
    const ipHash = ip && salt ? createHash("sha256").update(`${salt}:${ip}`).digest("base64url") : null;
    if (ipHash) {
      const rows = await sql`SELECT count(*)::int AS n FROM leads WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 hour'`;
      if ((rows[0]?.n ?? 0) >= LIMIT_PER_HOUR)
        return reply({ ok: false, error: "We already have a few requests from this connection. Please message us on WhatsApp." }, 429);
    }
    await sql`
      INSERT INTO leads (id, phone, rank, placement, college_code, college_name, path, ip_hash)
      VALUES (${lead.id}, ${lead.phone}, ${lead.rank}, ${lead.placement}, ${lead.collegeCode}, ${lead.collegeName}, ${lead.path}, ${ipHash})`;
    return reply({ ok: true, stored: true });
  } catch (err) {
    console.error("[lead] could not save", err instanceof Error ? err.message : err);
    return reply({ ok: true, stored: false });
  }
}
