/**
 * The tools on the site. To add one: build it at src/app/tools/<slug>/page.tsx
 * and add an entry here. The tools page, footer and sitemap pick it up.
 */
export type Tool = { slug: string; name: string; question: string; description: string };

export const TOOLS: Tool[] = [
  {
    slug: "comedk-rank-vs-college",
    name: "COMEDK rank vs college",
    question: "Which colleges and branches can I get with my COMEDK rank?",
    description:
      "Enter your rank to see every college and branch that closed near it, round by round, from COMEDK's own cutoff sheets.",
  },
];
