#!/usr/bin/env node
/**
 * Is the site ready for visitors? Lists every placeholder still in it, with the
 * file and the line. Nothing is changed. Exits 1 while something is left.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = file => readFileSync(path.join(root, file));
const left = [];

const RULES = [
  [/here go(es)?\b/i, 'placeholder text'],
  [/\bYour Name\b/, 'the name of the site'],
  [/example\.com/, 'the address or the email'],
  [/placeholder-(wide|tall)/, 'placeholder picture'],
];

for (const entry of readdirSync(path.join(root, 'src'), { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(astro|md|mdx|ts|json)$/.test(entry.name)) continue;
  const file = path.relative(root, path.join(entry.parentPath, entry.name));
  read(file).toString('utf8').split('\n').forEach((line, index) => {
    if (/^\s*(\*|\/\*|\/\/)/.test(line)) return;
    for (const [rule, what] of RULES) {
      if (rule.test(line)) left.push(`${file}:${index + 1}  ${what}: ${line.trim().slice(0, 90)}`);
    }
  });
}

const SHARE = '42df2d29b6266142c6f1ab639aabc3066bf0fb2c4fbbb171358f6b9047be031c';
if (createHash('sha256').update(read('public/share.png')).digest('hex') === SHARE) {
  left.push('public/share.png  the share image is still the placeholder (1200 by 630)');
}

if (left.length) {
  console.log(left.join('\n'));
  console.log(`\n${left.length} thing(s) to replace before you publish.`);
  process.exit(1);
}
console.log('No placeholder left. Read the launch checklist in README.md, then publish.');
