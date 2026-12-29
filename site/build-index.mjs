// Lists every *-writeup.md in the repo and writes site/writeups.json.
// Uses file paths and git dates. The only thing read from a writeup is the
// difficulty line near its top: "Difficulty: Hard" or "*web: hard*".
//
//   node site/build-index.mjs
//
// Run it after adding, moving or renaming a writeup, then commit the JSON.

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = dirname(fileURLToPath(import.meta.url));
const repo = dirname(siteDir);

// Folder names that mean a category. Anything else falls back to EVENT_CATEGORY.
const CATEGORIES = new Set(['web', 'crypto', 're', 'pwn', 'misc', 'forensics', 'mobile']);
const DIFFICULTIES = new Set(['easy', 'medium', 'hard', 'insane']);

// Events whose folders carry no category.
const EVENT_CATEGORY = { hackmyvm: 'machine', ihack26: 'web' };

const ACRONYMS = { sso: 'SSO', sqli: 'SQLi', xss: 'XSS', rsa: 'RSA', jwt: 'JWT', api: 'API' };
const SKIP = new Set(['.git', 'node_modules', 'site']);

function findWriteups(dir, found = []) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.isDirectory()) {
      if (!SKIP.has(item.name)) findWriteups(join(dir, item.name), found);
    } else if (item.name.endsWith('-writeup.md')) {
      found.push(relative(repo, join(dir, item.name)).split(sep).join('/'));
    }
  }
  return found;
}

function titleFrom(folder) {
  if (/[A-Z]/.test(folder)) return folder;
  return folder
    .split('-')
    .filter(Boolean)
    .map((word) => ACRONYMS[word] ?? word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

function difficultyIn(path) {
  const top = readFileSync(join(repo, path), 'utf8').split(/\r?\n/, 10);
  for (const line of top) {
    const match = line.match(/^\W*(?:difficulty|web|crypto|re|pwn|misc|forensics|mobile)\W+([a-z]+)\W*$/i);
    const level = match?.[1].toLowerCase();
    if (DIFFICULTIES.has(level)) return level;
  }
  return null;
}

function addedOn(path) {
  try {
    const dates = execFileSync(
      'git',
      ['log', '--follow', '--diff-filter=A', '--format=%as', '--', path],
      { cwd: repo, encoding: 'utf8' },
    ).trim();
    return dates.split('\n').pop() || null;
  } catch {
    return null;
  }
}

const writeups = findWriteups(repo).map((path) => {
  const folders = path.split('/').slice(0, -1);
  if (folders.at(-1).toLowerCase() === 'writeup') folders.pop();

  const event = folders[0];
  const folder = folders.at(-1);
  const lower = folders.slice(1, -1).map((name) => name.toLowerCase());

  return {
    slug: `${event}/${folder.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: titleFrom(folder),
    event,
    category: lower.find((name) => CATEGORIES.has(name)) ?? EVENT_CATEGORY[event] ?? 'misc',
    difficulty: difficultyIn(path) ?? lower.find((name) => DIFFICULTIES.has(name)) ?? null,
    added: addedOn(path),
    path,
  };
});

writeups.sort((a, b) => a.slug.localeCompare(b.slug));

const slugs = writeups.map((w) => w.slug);
const clash = slugs.find((slug, i) => slugs.indexOf(slug) !== i);
if (clash) throw new Error(`Two writeups share the slug "${clash}". Rename one folder.`);

writeFileSync(join(siteDir, 'writeups.json'), JSON.stringify(writeups, null, 2) + '\n');
console.log(`${writeups.length} writeups written to site/writeups.json`);
