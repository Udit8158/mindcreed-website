# Design ideas

Three directions for a redesign of the site, saved so we can come back to them. They are demos, not
part of the site: nothing here is built or published by Next.js.

To look at them, run this from the project folder and open http://localhost:4100:

```bash
python3 -m http.server 4100 --bind 127.0.0.1 --directory design-ideas
```

They need the internet for fonts and for the YouTube stills and videos. The callback form checks the
number but sends nothing.

## The line

`the-line.html`

![The line](the-line.jpg)

Colleges in order of closing rank, in very large type, with one blue line at the student's rank.
Colleges above the line closed before that rank and are grey. The ones below it are black. Type a rank
or drag the list and the line moves through it.

- **Why it works:** it shows what we do in one glance, using our own data and no decoration.
- **Watch out for:** it depends on movement, so a still picture undersells it.
- **Look:** white, near-black and pen blue `#1f3fb8`. Hanken Grotesk.

## Real students

`real-students.html`

A large black and white still from one of our interviews. Pick a college and both the picture and that
college's closing ranks change. Colour comes back when you hover.

- **Why it works:** it's human, and a competitor can't copy it.
- **Watch out for:** ask each student before putting their face on the home page. Video stills are also
  a bit soft at this size. There's no screenshot here because this repo is public.
- **Look:** black, white and grey only. Albert Sans.

## Open door

`open-door.html`

![Open door](open-door.jpg)

A lit doorway in a warm wall. The door opens by the share of colleges that closed at the student's rank
or later. The results are a corridor of doors: wide open, half open or barely open.

- **Why it works:** it's the most striking of the three, and the picture means something.
- **Watch out for:** an open door can hint at a guaranteed seat, which we never promise. Keep the "What
  we won't tell you" section close to it.
- **Look:** terracotta `#bf5638`, dark floor `#7d2f1f`, warm light `#ffe3a0`. Jost.

## If we build one

- Filled, half-filled and empty bubbles still mean Likely, Borderline and Stretch.
- Use `src/lib/match.ts` and the site's own data. `data.js` here is a copy from 23 December 2026 and
  won't be updated.
- The three can be mixed. The line at the top, with the large student picture as the second section, is
  the combination to try first.
