// Boost X daily 2026-12-24 round: hand the four post addresses to the house.
// The posts themselves are the entry; this program only checks the list
// is well formed and copies it into the output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 post addresses");
}

const pattern = /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const post of data.posts) {
  if (typeof post !== "string") throw new Error("each post must be a string address");
  const match = pattern.exec(post.trim());
  if (!match) throw new Error(`not an X post address: ${post}`);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) throw new Error(`duplicate post id: ${match[2]}`);
  ids.add(match[2]);
}
if (handles.size !== 1) throw new Error("all posts must come from one X account");

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`boost-x 20261224 entry ready: ${data.posts.length} post(s), account @${[...handles][0]}`);
