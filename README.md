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
| Add a YouTube video | Add a line to `content/videos.json`. List the college codes and it also shows on those college pages. |
| Fix a college's name, area or placement figures | `data/colleges.csv` |
| Add new COMEDK cutoffs | See [New COMEDK results](#new-comedk-results) |
| Change the advice for a rank | `content/rank-bands.json` |
| Change the phone number, menu or tagline | `src/config/site.ts` |
| Say how MindCreed is paid, or add an address | `BUSINESS` in `src/config/site.ts`. Nothing shows until it is filled in. |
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
2. Add any new college or branch codes. The build names the ones it doesn't know.
3. Read through `content/rank-bands.json`, since the advice names colleges and years.
4. Search `content/` for the old year and update the posts.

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
data/         colleges and COMEDK closing ranks (CSV)
scripts/      import, build and check scripts
src/app/      pages
src/components/
src/config/   business details, menu, list of tools
src/lib/      data loading, rank matching, search tags
```

Built with Next.js. `src/generated/` is made from `data/` on every build, so don't edit it.
