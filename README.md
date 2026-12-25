# MindCreed website

The website for MindCreed, an engineering admission consultancy in Bangalore. It has
service pages, a blog, a video library, a page for each college and branch, and a
free tool that turns a COMEDK rank into a list of colleges.

It is a separate project from
[comedkrankvscollege](https://github.com/Udit8158/comedkrankvscollege), the standalone
rank tool. This site has its own copy of the tool and its own data. Updating one does not
update the other.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed. Without a database the
callback form tells visitors to use WhatsApp instead.

## Change something

Almost everything is a text file or a spreadsheet. Save it, and the site picks it up.

| I want to | Do this |
| --- | --- |
| Write a blog post | Add `content/blog/my-post.mdx`. Copy the top block from another post. The file name is the web address. Put `draft: true` in it to keep it hidden. |
| Edit a service page | `content/services/*.mdx` |
| Add a YouTube video | Add a line to `content/videos.json`. List the college codes and it also shows on those college pages. Use `"format": "podcast"` only for a conversation with a student: those are the videos shown as "Hear it from students". A podcast also needs `"at"`, the short name of the student's college, which the home page lists under "Why ask MindCreed?". Add `"featured": true` to a podcast to put it on the home page. |
| Count a student podcast without showing it | Add a line to `content/other-podcasts.json`. It adds to the podcast, college and hour counts on the home and About pages, and appears nowhere else. |
| Fix a college's name or area | `data/colleges.csv` |
| Add or update a college's placement figures | See [Placement figures](#placement-figures) |
| Add new COMEDK cutoffs | See [New COMEDK results](#new-comedk-results) |
| Change the advice for a rank | `content/rank-bands.json` |
| Change the phone number, menu or tagline | `src/config/site.ts` |
| Change the heading above the callback form | `ask` in `content/services/*.mdx` for a service page, `ask` in `content/topics.json` for blog posts |
| Say how MindCreed is paid, add an address, or change the years of experience | `BUSINESS` in `src/config/site.ts`. Nothing shows until it is filled in. |
| Add a tool | Build it at `src/app/tools/<name>/page.tsx`, then add it to `src/config/tools.ts` |
| Change colours, fonts or spacing | The tokens at the top of `src/app/globals.css` |

Before publishing a change:

```bash
npm run build
```

The build checks the spreadsheets and the writing first, and stops with a readable list if
something is wrong: a dead link, a missing source, a title that is too long, a college code
that doesn't exist.

To check the finished site, start it with `npm start` and run this in another terminal.
It opens every page and looks for broken links, missing descriptions and duplicate titles.

```bash
npm run check:site -- http://localhost:3000
```

## Tags for posts

Posts are Markdown, plus these:

| Tag | Shows |
| --- | --- |
| `<Video id="1lviYlNhDwA" />` | A video from `videos.json` |
| `<Cutoffs colleges="E095,E027" branch="CS" />` | One branch at several colleges |
| `<Cutoffs colleges="E095" />` | Every branch at one college |
| `<Cutoffs colleges="E095" rounds="2025-4,2026-4" />` | Only those rounds |
| `<Rank college="E095" branch="CS" round="2026-4" />` | One closing rank inside a sentence |
| `<Note>...</Note>` | A highlighted box |

Use these for closing ranks. They read from the data, so the post stays right when the
data changes. Numbers typed by hand do not.

## New COMEDK results

You need `pdftotext` (`brew install poppler`) and the round's cutoff PDF from comedk.org.

```bash
npm run data:import -- --pdf round1.pdf --year 2027 --round 1 --notified 2027-07-20 --source "https://www.comedk.org/..." --dry-run
```

Look at the counts, then run it again without `--dry-run`. Add `--final` for the last round
of the year. Every table, rank page and college page updates on the next build.

Once a new year's Round 3 is in:

1. Set `referenceYear` and `targetYear` in `data/comedk/settings.json`.
2. Add any new college or branch codes. The build names the ones it doesn't know. If COMEDK only
   renamed a branch's code, give the new code the same name and the two histories are joined.
3. Read through `content/rank-bands.json`, since the advice names colleges and years.
4. Search `content/` for the old year and update the posts.

Also add the PDF to `sources/manifest.csv` (see below), so the file behind the numbers is on
record.

## COMEDK fees

`data/comedk/fees.csv` holds the fee on each college page: one row per college and course,
matched by COMEDK's college code, with the amounts typed as printed (`-` means no other fee).
Once a year, when COMEDK publishes its seat and fee sheet before Round 1:

1. Add it to `sources/manifest.csv` as `comedk-fee` with the new year, then run `npm run sources`.
2. Add the new year's rows from the sheet to `data/comedk/fees.csv`. The pages show the newest year.
3. Read the sheet's footnotes. A fee that applies to one college goes in its rows' `note` column.
   The general note under the table is written in `src/app/colleges/[slug]/page.tsx`.

## Placement figures

They come from the engineering form each college fills in for NIRF and posts on its own
website, usually between February and May. NIRF 2026 covers students who graduated in 2025.

1. Find the college's engineering form. It says "Submitted Institute Data for NIRF'2027'" near
   the top. **Read that line, not the link**: some colleges label an old form with a new year.
2. Add a row to `sources/manifest.csv`: the file name, `nirf`, the year, the college code, a
   title and the web address. Leave the last two columns empty. When a college posts a newer
   form, change its row and don't add a second one.
3. Run these. The first downloads the PDF, the second reads it into `data/placements.csv`.

```bash
npm run sources
```

```bash
npm run data:nirf
```

It prints what it read and lists anything odd, such as a salary that says one thing in figures
and another in words. If a form is a scan it can't be read, so type those rows into
`data/placements.csv` yourself. A `note` there is shown on the college page.

## The official files

`sources/` holds the PDFs behind every number: COMEDK's cutoff and vacancy sheets in
`sources/comedk/`, and the colleges' NIRF forms in `sources/nirf/`, by year.
`sources/manifest.csv` lists each one with its web address, the day it was downloaded and a
fingerprint, so you can tell if it ever changes.

The PDFs stay on your computer and out of GitHub: they are other people's documents, and the
NIRF forms list teachers by name. On a new computer, `npm run sources` downloads them all again.
Keep a backup of the folder, because colleges take old files down.

## Launch checklist

- [ ] Choose the domain and set `NEXT_PUBLIC_SITE_URL`. Until then every page tells search
      engines not to list it.
- [ ] Set `DATABASE_URL` (Neon Postgres, using the `leads` table from the COMEDK tool) and
      `LEAD_HASH_SALT`. Send a test callback and check that it arrives.
- [ ] Decide who gets told about a new callback request. Nothing sends an alert yet.
- [ ] Fill in `BUSINESS` in `src/config/site.ts`.
- [ ] Have someone at MindCreed read the direct admission page, the management quota post
      and the privacy page.
- [ ] Decide what happens to the standalone rank tool. Two public tools on the same subject
      will compete in Google unless one redirects to the other.
- [ ] Add the site to Google Search Console and submit `/sitemap.xml`.

## Where things are

```
content/      blog posts, service pages, videos, rank advice
data/         colleges, COMEDK closing ranks and NIRF placements (CSV)
sources/      the official PDFs behind that data, and a list of where each came from
scripts/      download, import, build and check scripts
src/app/      pages
src/components/
src/config/   business details, menu, list of tools
src/lib/      data loading, rank matching, search tags
```

Built with Next.js. `src/generated/` is made from `data/` on every build, so don't edit it.
