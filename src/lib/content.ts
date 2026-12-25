import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import topics from "../../content/topics.json";
import videoList from "../../content/videos.json";
import otherPodcasts from "../../content/other-podcasts.json";

const CONTENT = join(process.cwd(), "content");
export type Faq = { q: string; a: string };
export type SourceLink = { label: string; url?: string };
export type Topic = (typeof topics)[number];
export const TOPICS = topics as Topic[];

export type Post = {
  slug: string; title: string; seoTitle: string; description: string; summary: string;
  topic: string; published: string; updated: string; videos: string[]; colleges: string[];
  sources: SourceLink[]; faq: Faq[]; readMinutes: number; headings: { id: string; text: string }[]; body: string;
};
export type Service = {
  slug: string; title: string; name: string; seoTitle: string; description: string; summary: string;
  /** Heading and text above the callback form. */
  ask: { heading: string; text: string };
  order: number; faq: Faq[]; related: string[]; topic: string; body: string;
};
export type Video = {
  id: string; title: string; published: string | null; durationSeconds: number | null; views: number | null; viewsAsOf: string | null;
  format: string; colleges: string[]; featured?: boolean;
  /** Podcasts only: the short name of the college the student is from. */
  at?: string;
};

function load(dir: string) {
  return readdirSync(join(CONTENT, dir)).filter((f) => f.endsWith(".mdx")).map((f) => {
    const { data, content } = matter(readFileSync(join(CONTENT, dir, f), "utf8"));
    return { slug: f.replace(/\.mdx$/, ""), data, body: content };
  });
}
const day = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? ""));
const slugify = (s: string) => s.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-");

export const POSTS: Post[] = load("blog").filter((p) => !p.data.draft).map(({ slug, data, body }) => ({
  slug, title: data.title, seoTitle: data.seoTitle ?? data.title, description: data.description, summary: data.summary,
  topic: data.topic, published: day(data.published), updated: day(data.updated ?? data.published),
  videos: data.videos ?? [], colleges: data.colleges ?? [], sources: data.sources ?? [], faq: data.faq ?? [],
  readMinutes: Math.max(2, Math.round(body.split(/\s+/).length / 210)),
  headings: [...body.matchAll(/^## (.+)$/gm)].map((m) => ({ text: m[1].trim(), id: slugify(m[1]) })),
  body,
})).sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));

export const SERVICES: Service[] = load("services").map(({ slug, data, body }) => ({
  slug, title: data.title, name: data.name, seoTitle: data.seoTitle, description: data.description, summary: data.summary,
  ask: data.ask, order: data.order, faq: data.faq ?? [], related: data.related ?? [], topic: data.topic, body,
})).sort((a, b) => a.order - b.order);

export const VIDEOS = videoList as Video[];
/**
 * Conversations with a student, or someone just out of the college, about where they studied.
 * These are the only videos that may appear under a heading that says you're hearing from students. Comparisons,
 * cutoff explainers and management quota videos are MindCreed talking, not a student.
 */
export const PODCASTS = VIDEOS.filter((v) => v.format === "podcast");
/** Each college we've interviewed a student from, with its newest interview. Most watched colleges first. */
export const INTERVIEWED = [...new Set(PODCASTS.map((v) => v.at!))].map((name) => {
  const own = PODCASTS.filter((v) => v.at === name).sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
  return { name, video: own[0].id, views: own.reduce((sum, v) => sum + (v.views ?? 0), 0) };
}).sort((a, b) => b.views - a.views);
/**
 * Every student podcast on the YouTube channel: the ones on this site, plus the ones in other-podcasts.json,
 * which are mostly about colleges outside Karnataka. Those are only counted here and never listed.
 */
const EVERY_PODCAST = [...PODCASTS, ...otherPodcasts];
/** "50+" from 51 to 60 podcasts, then "60+". */
export const PODCAST_COUNT = `${Math.floor((EVERY_PODCAST.length - 1) / 10) * 10}+`;
/** Colleges those students are from. A podcast that doesn't name the college isn't counted. */
export const PODCAST_COLLEGES = new Set(EVERY_PODCAST.flatMap((v) => v.at ?? [])).size;
/** Whole hours of those podcasts, for "more than N hours". */
export const PODCAST_HOURS = Math.floor(EVERY_PODCAST.reduce((sum, v) => sum + (v.durationSeconds ?? 0), 0) / 3600);
export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);
export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);
export const getVideo = (id: string) => VIDEOS.find((v) => v.id === id);
export const getTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);
/** A topic gets its own page once it has two posts to list. */
export const TOPIC_PAGES = TOPICS.filter((t) => POSTS.filter((p) => p.topic === t.slug).length >= 2);
export const postsForCollege = (code: string) => POSTS.filter((p) => p.colleges.includes(code));
/** Student interviews about a college, newest first, and our other videos on it, those about the fewest colleges first. */
export function videosForCollege(code: string) {
  const all = VIDEOS.filter((v) => v.colleges.includes(code));
  return {
    podcasts: all.filter((v) => PODCASTS.includes(v)),
    others: all.filter((v) => !PODCASTS.includes(v)).sort((a, b) => a.colleges.length - b.colleges.length),
  };
}
export function relatedPosts(post: Post, limit = 3): Post[] {
  const score = (p: Post) => (p.topic === post.topic ? 2 : 0) + p.colleges.filter((c) => post.colleges.includes(c)).length * 3;
  return POSTS.filter((p) => p.slug !== post.slug).map((p) => ({ p, s: score(p) })).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.p);
}

export async function renderMdx(source: string) {
  const { default: Content } = await evaluate(source, { ...runtime, remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] });
  return Content;
}
