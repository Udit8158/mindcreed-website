# MindCreed website

The landing page for MindCreed, concept v1. This is its own project: the COMEDK rank vs
college tool lives separately at
[comedkrankvscollege](https://github.com/Udit8158/comedkrankvscollege).

Built 9 Oct 2026. Engineering only, data/receipts positioning,
primary CTA = book a free counselling call, and **only numbers that can be verified today**.

`index.html` is self-contained: no build step, no dependencies, Google Fonts only.
Open it directly in a browser.

## The idea

The channel's credibility is the product. 11.1k subscribers, 264 videos, and the ones
that travel are the honest ones — RVCE student review at 47k, COMEDK round-by-round
cutoff breakdowns at 6–7k each.

So the site is built to look like the research, not like a brochure — the same house
style as the video decks (05–10): newsprint paper, steel vs crimson signal colours,
Bricolage Grotesque / Instrument Sans / Roboto Mono, and the
`[OFFICIAL]` / `[REPORTED]` / `[CLAIM]` source rule made into a visible design element.
Nobody else in this category shows their sources.

## The signature element: the rank reader

The hero is a working instrument, not a headline over a stock photo. Type a COMEDK rank,
and it reads the real Round 4 allotment back at you — how many branches you'd have
cleared, the most competitive ones you'd still get, and the nearest misses. It is useful
before anyone asks for a phone number, which is the whole argument of the page.

Data embedded as `const DATA` — 367 college-and-branch rows, packed as index arrays
(13 KB). Row shape: `[collegeIdx, branchIdx, cityIdx, rank2026, rank2025, vacantSeats]`.
A candidate clears a branch when their rank is **≤** its closing rank.

## Where the numbers come from

The COMEDK figures come from the CSVs in `data/`; the channel figures were read off YouTube:

| On the page | Source |
|---|---|
| 367 college-branch rows, 84 colleges, 47 branches | `data/comedk_r4_comparison.csv` |
| 74% closed harder (201 of 270 that ran both years) | derived from the same file |
| 16,855 seats vacant across 151 colleges | `data/vacant_2026.csv` |
| 3,051 closing ranks on file, 2023–2026 | `data/cutoffs.csv` |
| Per-college CSE cutoffs in the college files | same comparison CSV |
| 11,100 subs · 264 videos · 47k top review · view counts | youtube.com/@mindcreed23, read 9 Oct 2026 |

After new COMEDK data, replace the CSVs and run `python3 scripts/pack.py`, then
`python3 scripts/body.py`. See `scripts/README.md`. The seats-vacant and closing-ranks totals are
constants near the top of `body.py`, so update those by hand.

## Known gaps — decide before this goes live

- **Phone number.** The page currently uses the form only; pick one number to show.
- **Form is a prototype.** Submits nothing — shows a confirmation state and says so.
  Wire to a CRM, inbox or sheet.
- **Testimonials.** None yet, deliberately. Add real ones with names and colleges, or leave
  the section out.
- **Medical.** Out of scope for v1. Needs its own site or a second track, plus the
  medical channel link.
- **Fees.** Not on the page — we have no published fee data yet. Would strengthen the
  college files a lot if sourced properly.

## Next.js port

Clean seams already: `DATA` → `lib/comedk.ts` or a route handler; each `<section>` → a
component; college files and videos → content collections for the blog later. Everything
is static apart from the rank reader, which is one client component. Keep the source
tags — they are the differentiator and they map to a CMS field.
