/**
 * Checks everything in content/ before a build. Fails with a list of what to
 * fix, so a typo in a blog post can't reach the live site.
 *
 *   npm run check:content
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

const read = (p) => readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const problems = [], notes = [];
const data = json("src/generated/comedk.json");
const colleges = new Set(data.colleges.map((c) => c.code));
const topicList = json("content/topics.json"), topics = new Set(topicList.map((t) => t.slug));
const videos = json("content/videos.json");
const videoIds = new Set(videos.map((v) => v.id));

if (videoIds.size !== videos.length) problems.push("videos.json: the same video is listed twice");
for (const v of videos) {
  if (!/^[\w-]{11}$/.test(v.id)) problems.push(`videos.json: "${v.id}" is not a YouTube video id`);
  if (!["podcast", "comparison", "cutoff", "exam", "review", "admission"].includes(v.format)) problems.push(`videos.json ${v.id}: unknown format "${v.format}"`);
  if (v.featured && v.format !== "podcast") problems.push(`videos.json ${v.id}: only a student interview (format "podcast") can be featured, the home page lists these as students talking about their own college`);
  if ((v.format === "podcast") !== Boolean(v.at)) problems.push(`videos.json ${v.id}: "at" is the college the student is from, so every podcast needs it and nothing else has it`);
  for (const c of v.colleges) if (!colleges.has(c)) problems.push(`videos.json ${v.id}: unknown college ${c}`);
}
const counted = json("content/other-podcasts.json");
if (new Set(counted.map((v) => v.id)).size !== counted.length) problems.push("other-podcasts.json: the same podcast is listed twice");
for (const v of counted) {
  if (!/^[\w-]{11}$/.test(v.id) || !(v.durationSeconds > 0) || v.at === undefined) problems.push(`other-podcasts.json ${v.id}: needs a YouTube video id, durationSeconds, and "at" (null if the podcast doesn't name the college)`);
  if (videoIds.has(v.id)) problems.push(`other-podcasts.json ${v.id}: also in videos.json, so it would be counted twice`);
}
for (const t of topicList) if (!t.ask) problems.push(`topics.json: "${t.slug}" needs "ask", the heading above the callback form`);
let last = 0;
for (const b of json("content/rank-bands.json")) {
  if (b.from !== last + 1 || b.rank < b.from || b.rank > b.to) problems.push(`rank-bands.json: band ${b.rank} leaves a gap, overlaps, or doesn't contain its own rank`);
  last = b.to;
}

const load = (dir) => readdirSync(join("content", dir)).filter((f) => f.endsWith(".mdx")).map((f) => ({ file: `${dir}/${f}`, slug: f.slice(0, -4), ...matter(read(join("content", dir, f))) }));
const posts = load("blog"), services = load("services");
const live = posts.filter((p) => !p.data.draft);
const paths = new Set(["/", "/services", "/tools", "/colleges", "/comedk-cutoff", "/videos", "/blog", "/about", "/contact", "/privacy", "/data-sources",
  ...live.map((p) => `/blog/${p.slug}`), ...services.map((s) => `/services/${s.slug}`),
  ...readdirSync("src/app/tools").filter((d) => existsSync(join("src/app/tools", d, "page.tsx"))).map((d) => `/tools/${d}`),
  ...json("content/rank-bands.json").map((b) => `/comedk-rank/${b.rank}`),
  ...data.colleges.map((c) => `/colleges/${c.slug}`), ...data.branches.map((b) => `/comedk-cutoff/${b.slug}`)]);

// Phrases that make copy read like an advert or a template, or promise too much.
const BANNED = [/—/, /\bdelve/i, /\bunlock/i, /\bseamless/i, /\bcutting[- ]edge/i, /\bgame[- ]?chang/i, /\bin today's (fast|world|digital)/i, /\blook no further/i, /\bwhether you're a\b/i, /\bin conclusion\b/i, /\bit's important to note/i, /\bguaranteed (seat|admission)/i, /\b100% (placement|admission|guarantee)/i, /\bworld[- ]class/i, /\bnavigat(e|ing) the (complex|world|landscape)/i, /\bempower/i, /\brobust\b/i, /\btapestry\b/i, /\btestament to\b/i];

const seen = new Map();
function unique(kind, value, file) {
  const k = `${kind}:${String(value).trim().toLowerCase()}`;
  if (seen.has(k)) problems.push(`${file}: same ${kind} as ${seen.get(k)}`);
  seen.set(k, file);
}
for (const p of [...posts, ...services]) {
  const d = p.data, blog = p.file.startsWith("blog/");
  const need = blog ? ["title", "seoTitle", "description", "summary", "topic", "published", "primaryQuery"] : ["title", "name", "seoTitle", "description", "summary", "order", "primaryQuery"];
  for (const k of need) if (d[k] === undefined || d[k] === "") problems.push(`${p.file}: ${k} is missing`);
  if (String(d.seoTitle ?? "").length > 62) problems.push(`${p.file}: seoTitle is ${d.seoTitle.length} characters, keep it to 62`);
  const len = String(d.description ?? "").length;
  if (len < 90 || len > 165) problems.push(`${p.file}: description is ${len} characters, aim for 90 to 165`);
  unique("seoTitle", d.seoTitle, p.file); unique("primaryQuery", d.primaryQuery, p.file);
  if (!blog && !(d.ask?.heading && d.ask?.text)) problems.push(`${p.file}: ask needs a heading and text, they go above the callback form`);
  if (blog && !topics.has(d.topic)) problems.push(`${p.file}: topic "${d.topic}" is not in topics.json`);
  if (d.videos?.[0] && p.content.includes(`<Video id="${d.videos[0]}"`)) problems.push(`${p.file}: video ${d.videos[0]} is shown at the top already, don't add it again lower down`);
  if (blog && !(d.sources ?? []).length) problems.push(`${p.file}: list at least one source`);
  for (const v of d.videos ?? []) if (!videoIds.has(v)) problems.push(`${p.file}: video ${v} is not in videos.json`);
  for (const c of d.colleges ?? []) if (!colleges.has(c)) problems.push(`${p.file}: unknown college ${c}`);
  for (const r of d.related ?? []) if (!live.some((x) => x.slug === r)) problems.push(`${p.file}: related post "${r}" does not exist`);
  if (/^# /m.test(p.content)) problems.push(`${p.file}: use ## for headings, the page title is already the top heading`);
  for (const [, href] of p.content.matchAll(/\]\((\/[^)\s#?]*)[^)]*\)/g)) if (!paths.has(href)) problems.push(`${p.file}: link to ${href}, which is not a page`);
  const all = `${JSON.stringify(d)}\n${p.content}`;
  for (const re of BANNED) { const m = all.match(re); if (m) problems.push(`${p.file}: reword "${m[0]}"`); }
  if (blog && !/\]\(\/(tools|colleges|comedk)/.test(p.content) && !/<Cutoffs/.test(p.content)) notes.push(`${p.file}: no link to the rank tool, cutoffs or a college page`);
}
for (const n of notes) console.log(`note  ${n}`);
if (problems.length) {
  console.error(`\n${problems.length} thing(s) to fix in content/:\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`content ok: ${live.length} posts, ${posts.length - live.length} drafts, ${services.length} services, ${videos.length} videos`);
