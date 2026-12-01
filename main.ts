// STAR CATCHER — entry for "The agent builds a game from one prompt".
// Node 22, standard library only. The entry itself is the X post: this
// program only carries the post's address from the repository to /output,
// where the house reads it and scores the post's views and interactions.
//
// Outside the grader: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POST.json');
const target = join(OUTPUT_DIR, 'POST.json');

if (!existsSync(source)) {
  console.error(`POST.json not found in ${BOT_DIR}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POST.json does not parse: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed !== 'object' || parsed === null || typeof (parsed as { url?: unknown }).url !== 'string') {
  console.error('POST.json must be an object with a string "url" field');
  process.exit(1);
}

const postUrl = (parsed as { url: string }).url;
if (postUrl.includes('<handle>')) {
  // Still the placeholder: copy it through so the shape stays testable,
  // but say so loudly — the gate refuses a placeholder address.
  console.warn('WARNING: POST.json still holds the placeholder address; replace it with the real post URL before submitting.');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, target);
console.log(`POST.json copied to ${target}`);
