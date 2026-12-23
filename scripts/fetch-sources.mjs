#!/usr/bin/env node
/**
 * Download the official PDFs behind the site's numbers into sources/.
 *
 *   npm run sources             get anything that is missing, then check it all
 *   npm run sources -- --check  check the files already here, download nothing
 *
 * sources/manifest.csv lists every file, where it came from and its fingerprint
 * (sha256). To add one, add a row with the last two columns empty and run this:
 * it downloads the file and fills them in.
 *
 * COMEDK's server often drops a download partway and still says it worked, so
 * each file is resumed until it is complete and then compared.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { readCsv } from "./csv.mjs";

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "sources");
const MANIFEST = join(ROOT, "manifest.csv");
const COLUMNS = ["file", "kind", "year", "college_code", "title", "url", "downloaded_on", "sha256"];
const AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36";
const checkOnly = process.argv.includes("--check");

const rows = readCsv(MANIFEST);
const sha = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
/** A whole PDF starts with %PDF and has its end marker near the end. */
function complete(path) {
  if (!existsSync(path)) return false;
  const b = readFileSync(path);
  return b.subarray(0, 1024).includes("%PDF") && b.subarray(-2048).includes("%%EOF");
}

async function download(url, path) {
  const part = `${path}.part`;
  mkdirSync(dirname(path), { recursive: true });
  for (let attempt = 0; attempt < 8; attempt++) {
    const resume = existsSync(part) && statSync(part).size > 0 ? ["-C", "-"] : [];
    try {
      await run("curl", ["-sSLf", ...resume, "--connect-timeout", "15", "--max-time", "120", "--speed-limit", "200", "--speed-time", "30", "-A", AGENT, "-o", part, url]);
    } catch (err) {
      // 33/416: the server can't resume, so start this one again from zero.
      if (err.code === 33 || /416/.test(err.stderr ?? "")) { if (!complete(part)) rmSync(part, { force: true }); }
      else if (/40[34]/.test(err.stderr ?? "")) throw new Error(err.stderr.trim());
    }
    if (complete(part)) { renameSync(part, path); return; }
  }
  throw new Error("could not get the whole file after 8 tries");
}

const problems = [];
let got = 0, changed = false;
async function one(r) {
  const path = join(ROOT, r.file);
  if (!/^https?:\/\//.test(r.url)) return problems.push(`${r.file}: no web address`);
  if (!existsSync(path)) {
    if (checkOnly) return problems.push(`${r.file}: not downloaded`);
    try { await download(r.url, path); got++; } catch (err) { return problems.push(`${r.file}: ${err.message}`); }
  }
  if (!complete(path)) return problems.push(`${r.file}: not a complete PDF`);
  const hash = sha(path);
  if (!r.sha256) {
    if (checkOnly) return problems.push(`${r.file}: no fingerprint in the manifest`);
    r.sha256 = hash; r.downloaded_on ||= new Date().toLocaleDateString("en-CA"); changed = true;
  } else if (r.sha256 !== hash) problems.push(`${r.file}: differs from the version the site's numbers came from`);
}
const queue = [...rows];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));

if (changed) {
  const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  writeFileSync(MANIFEST, [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => q(r[c] ?? "")).join(","))].join("\n") + "\n");
}
console.log(`${rows.length} files listed, ${got} downloaded now, ${rows.length - problems.length} complete and matching`);
if (problems.length) { console.error(problems.map((p) => `  - ${p}`).join("\n")); process.exit(1); }
