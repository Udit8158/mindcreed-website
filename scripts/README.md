# Regenerating the page from fresh COMEDK data

1. `python3 pack.py` — reads the CSVs in `../data/`,
   normalises college names and branch codes, writes `packed.json`.
2. `python3 body.py` — rewrites the page body and embedded data in `../index.html`.

Both are safe to re-run: with unchanged CSVs, `index.html` comes out identical.
`body.py` only touches what sits between `</head>` and the end of the `const DATA` line, so edit
page copy in `body.py`, and edit the CSS and the rank-reader JS directly in `index.html`.

Two things that bit us once, both now handled — keep them handled:
- **College name collisions.** The tidy rules in `pack.py` collapse long official names.
  Cambridge's K R Puram and North Campus both matched one rule and merged into a single
  duplicated row. After any edit to `TIDY`, check for duplicate `(college, branch)` pairs.
- **Unmapped branch codes** fall back to the full official name (up to 69 characters),
  which collapses the result-row grid. Every code in the data must be in `BR`.
