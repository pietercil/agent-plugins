#!/usr/bin/env node
// Builds a self-contained, offline Review Bundle view: the evidence map of one or more Living Docs.
// Usage: node build-evidence-map.mjs <out.html> <doc.md> [<doc.md> ...]
// No network, no dependencies. Fonts fall back to system fonts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [out, ...docs] = process.argv.slice(2);
if (!out || docs.length === 0) {
  console.error('usage: build-evidence-map.mjs <out.html> <doc.md> [...]');
  process.exit(2);
}

const TAG = /<!--\s*ev:\s*(tested|read|inferred|to-confirm)\s*([^>]*?)\s*-->/;
const SEP = /^\|[\s:|-]+\|$/;
const items = [];
for (const doc of docs) {
  const lines = readFileSync(doc, 'utf8').split(/\r?\n/);
  let inFence = false;
  let inFront = lines[0] === '---';
  lines.forEach((raw, i) => {
    if (inFront) { if (i > 0 && raw === '---') inFront = false; return; }
    if (/^\s*```/.test(raw)) { inFence = !inFence; return; }
    if (inFence) return;
    const text = raw.trim();
    if (!text || /^#{1,6}\s/.test(text) || text.startsWith('>') || SEP.test(text)) return;
    if (text.startsWith('|') && lines[i + 1] && SEP.test(lines[i + 1].trim())) return; // table header row
    const m = raw.match(TAG);
    const statement = raw.replace(/<!--.*?-->/g, '').replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').trim();
    if (!statement) return;
    items.push({
      id: `${doc}:${i + 1}`,
      doc,
      line: i + 1,
      statement,
      level: m ? m[1] : 'untagged',
      refs: m ? m[2].split(/,\s*/).filter(Boolean) : [],
    });
  });
}

const data = JSON.stringify({ generated: new Date().toISOString().slice(0, 10), items }).replace(/</g, '\\u003c');
const template = readFileSync(new URL('./evidence-map.template.html', import.meta.url), 'utf8');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, template.replace('__DATA__', () => data));
const counts = items.reduce((a, i) => ((a[i.level] = (a[i.level] || 0) + 1), a), {});
console.log(`${out}: ${items.length} statements`, JSON.stringify(counts));
