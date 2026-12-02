#!/usr/bin/env node
/* Validate notes.json.
 *
 *   node scripts/check-notes.mjs
 *
 * A calendar with a missing day, a duplicate day or an empty note is broken in
 * a way the page cannot fix at runtime, so this fails loudly instead.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'notes.json');
const MAX_TEXT = 240;

const problems = [];
const data = JSON.parse(readFileSync(DATA, 'utf8'));
const notes = Array.isArray(data) ? data : data.notes;

if (!Array.isArray(notes)) problems.push('notes.json has no "notes" array');
else {
  if (notes.length !== 24) problems.push(`expected 24 notes, found ${notes.length}`);

  const days = new Set();
  notes.forEach((note, i) => {
    const where = `notes[${i}]`;
    if (!Number.isInteger(note.day) || note.day < 1 || note.day > 24) {
      problems.push(`${where}.day must be an integer 1-24 (got ${JSON.stringify(note.day)})`);
    } else if (days.has(note.day)) {
      problems.push(`duplicate day ${note.day}`);
    } else {
      days.add(note.day);
    }
    if (!note.sticker || typeof note.sticker !== 'string') problems.push(`${where}.sticker is empty`);
    if (!note.text || typeof note.text !== 'string') problems.push(`${where}.text is empty`);
    else if (note.text.length > MAX_TEXT) problems.push(`${where}.text is ${note.text.length} chars (max ${MAX_TEXT})`);
    if (note.from != null && typeof note.from !== 'string') problems.push(`${where}.from must be a string when present`);
  });

  for (let day = 1; day <= 24; day++) {
    if (!days.has(day)) problems.push(`day ${day} has no note`);
  }
}

if (problems.length) {
  problems.forEach((p) => console.error(`check-notes: ${p}`));
  process.exit(1);
}
console.log(`check-notes: 24 days, all present, longest note ${Math.max(...notes.map((n) => n.text.length))} chars`);
