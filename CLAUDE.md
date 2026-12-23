# CLAUDE.md

MindCreed's website: service pages, blog, video library, college and cutoff pages, and the
COMEDK rank tool. `README.md` explains how to update each part. This file is the rules.

This is a separate project from `comedkrankvscollege`. Don't edit that repo from here, and
don't assume a change in one should be copied to the other.

## Facts

- **Every number needs a source.** Closing ranks come from COMEDK's PDFs through
  `data:import`. Placement figures come from a college's own NIRF submission, never from an
  admission portal's average. Leave a cell empty if there is nothing solid. They live in
  `data/placements.csv`, written by `npm run data:nirf` from the PDFs in `sources/`.
- **Check the year printed inside a NIRF form.** Colleges mislabel them: NIE and ATME both post
  older forms as "NIRF 2026".
- **Every official file is listed in `sources/manifest.csv`.** The PDFs themselves are ignored
  by git: this repo is public and the NIRF forms name individual teachers.
- **Posts list their sources** in frontmatter. Open the source before you cite it.
- **Use `<Cutoffs>` and `<Rank>`** for closing ranks in posts, not typed numbers.
- **COMEDK data is General Merit only.** Round 2 in 2026 was only for KKR seats.
- A student's opinion is one person's, in one year. Say so. Never publish a student's name,
  contact details or anything that identifies them beyond the video itself.

## What the copy may claim

- MindCreed gives advice and helps people apply. It does not get anyone a seat. COMEDK, RVCE
  and BMSCE say publicly that they don't deal with consultants or agents.
- No success rates, response times, years in business, testimonials or college tie-ups unless
  MindCreed supplies them. `BUSINESS` in `src/config/site.ts` holds the open questions.
- Management quota pages explain the rules and published fees. No price lists from hearsay, no
  "guaranteed" seats, nothing that suggests paying outside the published fee.

## Voice

Plain and direct, like a counsellor talking to a parent. Short sentences, contractions, "you".
Give the answer first, then the reason. `npm run check:content` rejects em dashes and a list
of stock marketing words, but passing it doesn't make a page good: read it aloud.

## Search

- **One page per search.** `primaryQuery` must be unique, and the build enforces it. Before
  writing a post, check that no tool, rank, branch or college page already answers it. For
  example, "45000 rank in COMEDK" belongs to `/comedk-rank/45000`, so don't write a post on it.
- **Rank pages are bands, not one per rank.** Hundreds of near-identical pages are what Google
  calls scaled content abuse. A new band needs its own advice in `rank-bands.json`.
- College pages need 3 branches with a closing rank and branch pages need 8 colleges. Thinner
  ones stay in the tool.
- No FAQ schema: Google no longer shows it. Structured data must match what is on the page.
- Every new page needs a link from another page. `check:site` reports orphans.

## Rank matching

`src/lib/match.ts` is the only place that decides Likely, Borderline or Stretch, and it is
shared by the server pages and the tool. A seat's base is its Round 3 rank. With no Round 3
allotment, it is Round 4, then Round 1. If this changes, update the wording in `ChanceKey` and
in the tool page's FAQ.

## Callback form

- Nothing is gated. Results never depend on giving a number, and the number is the only
  required field.
- `/api/leads` returns `stored: false` when it couldn't save, and the form then says so. Never
  turn that into a success message.
- IP addresses are only stored as a salted hash.

## Design

Minimal on purpose, with a redesign expected. All colours, type and spacing are tokens at the
top of `globals.css`. The rank sheet on the home page is the one distinctive element, and its
filled, half-filled and empty bubbles mean Likely, Borderline and Stretch everywhere. Keep
everything else quiet. No UI kit.

## Before you say it's done

```bash
npm run lint && npm run typecheck && npm run build
```

Then `npm start` and `npm run check:site -- http://localhost:3000`. For layout changes, look at
the page at phone width too.
