"use client";
import { track } from "@vercel/analytics";
import { useId, useState } from "react";
import { ContactLink } from "./ContactLink";
import { SITE, whatsappLink } from "@/config/site";
import { isValidPhone, normalizePhone, type LeadResponse, type Placement } from "@/lib/leads";
import { fmt, readRank } from "@/lib/match";

type Props = { placement: Placement; heading?: string; text?: string; rank?: number; college?: { code: string; name: string } };

/** The one form on the site. Only the phone number is required. */
export function AskForm({ placement, heading = "Talk it through with a counsellor", text = "Leave your number and we'll call you back. Add your rank if you have one, so the call starts in the right place.", rank, college }: Props) {
  const id = useId();
  const [phone, setPhone] = useState("");
  const [typed, setTyped] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "saved" | "unsaved">("idle");
  const [error, setError] = useState("");
  const [tried, setTried] = useState(false);
  const rankText = typed ?? (rank ? String(rank) : "");
  const rankValue = readRank(rankText);
  const rankError = tried && rankText.trim() && !rankValue ? "Enter a rank from 1 to 2,00,000 as a number like 35000, or leave it blank." : "";
  const message = `Hi MindCreed, I'd like help with ${college ? `admission to ${college.name}` : "engineering admission in Karnataka"}.${rankValue ? ` My COMEDK rank is ${fmt(rankValue)}.` : ""}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trap = new FormData(e.currentTarget).get("website");
    setTried(true);
    const phoneError = isValidPhone(phone) ? "" : "Enter a 10-digit Indian mobile number.";
    setError(phoneError);
    if (phoneError || (rankText.trim() && !rankValue)) return;
    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizePhone(phone), rank: rankValue, placement, collegeCode: college?.code, collegeName: college?.name, path: location.pathname, website: trap }),
      });
      const body = (await res.json()) as LeadResponse;
      if (!body.ok) { setError(body.error); return setState("idle"); }
      track("lead_submit", { placement, rank: rankValue, stored: body.stored });
      setState(body.stored ? "saved" : "unsaved");
    } catch {
      setError("That didn't send. Check your connection and try again, or message us on WhatsApp."); setState("idle");
    }
  }

  const whatsapp = <ContactLink href={whatsappLink(message)} placement={placement}>WhatsApp</ContactLink>;
  const call = <ContactLink href={SITE.phoneHref} placement={placement}>{SITE.phoneDisplay}</ContactLink>;
  return (
    <section className="ask" id="callback" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{state === "saved" ? "We have your number" : state === "unsaved" ? "One more step" : heading}</h2>
      <div aria-live="polite">
        {state === "saved" && <p style={{ marginTop: 10 }}>We&apos;ll call you on {normalizePhone(phone)}. If you&apos;d rather start now, message us on {whatsapp}.</p>}
        {state === "unsaved" && <p style={{ marginTop: 10 }}>We couldn&apos;t save your number just now. Please send it to us on {whatsapp} or call {call}.</p>}
      </div>
      {(state === "idle" || state === "sending") && (
        <>
          <p style={{ marginTop: 10 }}>{text} The call is free.</p>
          {/* The rank message makes its column taller. Lining up from the top keeps the two boxes level, and the margin keeps the button beside them from 620px up. */}
          <form onSubmit={submit} noValidate style={rankError ? { alignItems: "start" } : undefined}>
            <div className="fld">
              <label htmlFor={`${id}-p`}>Mobile number</label>
              <input id={`${id}-p`} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} required />
            </div>
            <div className="fld">
              <label htmlFor={`${id}-r`}>COMEDK rank (optional)</label>
              <input id={`${id}-r`} inputMode="numeric" value={rankText} onChange={(e) => setTyped(e.target.value)} aria-invalid={Boolean(rankError)} aria-describedby={rankError ? `${id}-re` : undefined} />
              {rankError && <p className="err" id={`${id}-re`} role="alert">{rankError}</p>}
            </div>
            <div className="trap" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <button className="btn" style={rankError ? { marginTop: "clamp(0px, (100vw - 619px) * 99, 36px)" } : undefined} disabled={state === "sending"}>{state === "sending" ? "Sending" : "Get a callback"}</button>
            {error && <p className="err" id={`${id}-e`} role="alert">{error}</p>}
          </form>
          <p className="small" style={{ marginTop: 14 }}>We&apos;ll use your number to call or message you about your admission, as our <a href="/privacy">privacy page</a> explains. Prefer to message? Use {whatsapp} or call {call}.</p>
        </>
      )}
    </section>
  );
}
