/**
 * Crawls a running copy of the site and checks what a search engine would see.
 *
 *   npm run build && npm start        (in one terminal)
 *   npm run check:site                (in another)
 *   npm run check:site -- https://example.com
 */
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const problems = [];
const pages = new Map(), linkedFrom = new Map(), assets = new Set();
const get = (html, re) => html.match(re)?.[1] ?? null;
const plain = (s) => (s ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').trim();

const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const origin = new URL(urls[0]).origin;
const inMap = new Set(urls.map((u) => new URL(u).pathname));
if (inMap.size !== urls.length) problems.push("sitemap lists a page twice");

const queue = [...inMap], started = new Set(queue);
async function visit(path) {
  const res = await fetch(base + path, { redirect: "manual" });
  if (res.status !== 200) return problems.push(`${path}: status ${res.status}, linked from ${linkedFrom.get(path) ?? "the sitemap"}`);
  const html = await res.text();
  const title = plain(get(html, /<title[^>]*>([^<]*)<\/title>/)), desc = plain(get(html, /<meta name="description" content="([^"]*)"/));
  const canonical = get(html, /<link rel="canonical" href="([^"]*)"/);
  const h1 = [...html.matchAll(/<h1[ >]/g)].length;
  pages.set(path, { title, desc, size: html.length });
  if (h1 !== 1) problems.push(`${path}: ${h1} main headings`);
  if (!title || title.length > 65) problems.push(`${path}: title is ${title.length} characters: ${title}`);
  if (desc.length < 80 || desc.length > 170) problems.push(`${path}: description is ${desc.length} characters`);
  if (canonical !== origin + (path === "/" ? "" : path)) problems.push(`${path}: canonical is ${canonical}`);
  if (!/<meta property="og:image" content="[^"]+"/.test(html)) problems.push(`${path}: no share image`);
  if (!inMap.has(path)) problems.push(`${path}: not in the sitemap, linked from ${linkedFrom.get(path)}`);
  if (/>\s*(undefined|null|NaN)\s*</.test(html)) problems.push(`${path}: prints undefined, null or NaN`);
  const levels = [...html.replace(/<footer[\s\S]*<\/footer>/, "").matchAll(/<h([1-6])[ >]/g)].map((m) => +m[1]);
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) problems.push(`${path}: heading level jumps from ${levels[i - 1]} to ${l}`); });
  for (const [, body] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(body); } catch { problems.push(`${path}: structured data does not parse`); } }
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, raw] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = raw.replace(/&amp;/g, "&");
    if (href.startsWith("#")) { if (!ids.has(href.slice(1))) problems.push(`${path}: ${href} points nowhere`); continue; }
    if (!href.startsWith("/")) continue;
    const to = new URL(href, base).pathname;
    if (!linkedFrom.has(to) && to !== path) linkedFrom.set(to, path);
    if (!started.has(to)) { started.add(to); queue.push(to); }
  }
  const og = get(html, /<meta property="og:image" content="([^"]*)"/);
  if (og) assets.add(og.replace(/&amp;/g, "&").replace(origin, base));
}
while (queue.length) await Promise.all(queue.splice(0, 12).map((p) => visit(p).catch((e) => problems.push(`${p}: ${e.message}`))));

for (const field of ["title", "desc"]) {
  const by = new Map();
  for (const [p, v] of pages) by.set(v[field], [...(by.get(v[field]) ?? []), p]);
  for (const [v, ps] of by) if (ps.length > 1) problems.push(`same ${field} on ${ps.join(", ")}: ${v}`);
}
for (const p of inMap) if (p !== "/" && !linkedFrom.has(p)) problems.push(`${p}: no other page links to it`);
for (const url of [...assets].slice(0, 5)) { const r = await fetch(url); if (r.status !== 200 || !r.headers.get("content-type")?.startsWith("image/")) problems.push(`share image broken: ${url}`); }
const missing = await fetch(`${base}/no-such-page`); if (missing.status !== 404) problems.push(`unknown pages return ${missing.status}, not 404`);
for (const p of ["/robots.txt", "/feed.xml", "/icon.svg"]) { const r = await fetch(base + p); if (r.status !== 200) problems.push(`${p}: status ${r.status}`); }

const big = [...pages].sort((a, b) => b[1].size - a[1].size)[0];
console.log(`${pages.size} pages checked at ${base}. Largest is ${big[0]} at ${Math.round(big[1].size / 1024)} KB.`);
if (problems.length) { console.error(`\n${problems.length} problem(s):\n` + problems.slice(0, 80).map((p) => `  - ${p}`).join("\n")); process.exit(1); }
console.log("site ok");
