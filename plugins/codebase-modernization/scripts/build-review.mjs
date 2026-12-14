#!/usr/bin/env node
// Builds the Review Bundle: one self-contained, offline HTML page with views over the modernization files.
// Usage: node build-review.mjs [--root <repo>] [--out <file>] [--doc <extra.md> ...]
// Reads docs/modernization/{map.md,open-questions.md,slices.md,contexts/*.md,slices/*.md} (paths overridable).
// No network, no dependencies. Never reads anything outside the repository.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const root = resolve(opt('--root', '.'));
const out = resolve(root, opt('--out', '.modernization/review/index.html'));
const mapPath = opt('--map', 'docs/modernization/map.md');
const ctxDir = opt('--contexts', 'docs/modernization/contexts');
const sliceReg = opt('--slices', 'docs/modernization/slices.md');
const sliceDir = opt('--slice-dir', 'docs/modernization/slices');
const oqPath = opt('--open-questions', 'docs/modernization/open-questions.md');

const read = (p) => { const f = join(root, p); return existsSync(f) ? readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null; };
const mdFiles = (dir) => { const d = join(root, dir); return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.md')).sort().map((f) => `${dir}/${f}`) : []; };
const strip = (s) => s.replace(/<!--.*?-->/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim();
const placeholder = (s) => /\{\{.*\}\}/.test(s);

function tables(text) {
  const lines = text.split('\n'), found = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].trim().startsWith('|') || !/^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) continue;
    const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const t = { headers: cells(lines[i]).map((h) => h.toLowerCase()), rows: [] };
    let j = i + 2;
    for (; j < lines.length && lines[j].trim().startsWith('|'); j++) t.rows.push({ line: j + 1, cells: cells(lines[j]) });
    found.push(t); i = j;
  }
  return found;
}
const col = (t, name) => t.headers.findIndex((h) => h.includes(name));
const pick = (text, ...need) => (text ? tables(text).find((t) => need.every((n) => col(t, n) >= 0)) : null);
const num = (s) => { const m = String(s).replace(/[,\s.](?=\d{3})/g, '').match(/([\d.]+)\s*(k|m)?/i); return m ? parseFloat(m[1]) * ({ k: 1e3, m: 1e6 }[(m[2] || '').toLowerCase()] || 1) : 0; };

// Evidence map statements
const TAG = /<!--\s*ev:\s*(tested|read|inferred|to-confirm)\s*([^>]*?)\s*-->/;
const SEP = /^\|[\s:|-]+\|$/;
const evidence = [];
const docs = [mapPath, ...mdFiles(ctxDir), ...mdFiles(sliceDir), oqPath, ...all('--doc')].filter((p, i, a) => read(p) && a.indexOf(p) === i);
for (const doc of docs) {
  const lines = read(doc).split('\n');
  let fence = false, front = lines[0] === '---';
  lines.forEach((raw, i) => {
    if (front) { if (i > 0 && raw === '---') front = false; return; }
    if (/^\s*```/.test(raw)) { fence = !fence; return; }
    const text = raw.trim();
    if (fence || !text || /^#{1,6}\s/.test(text) || text.startsWith('>') || SEP.test(text) || placeholder(text)) return;
    if (text.startsWith('|') && lines[i + 1] && SEP.test(lines[i + 1].trim())) return;
    const m = raw.match(TAG);
    const statement = raw.replace(/<!--.*?-->/g, '').replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').trim();
    if (!statement) return;
    evidence.push({ id: `${doc}:${i + 1}`, doc, line: i + 1, statement, level: m ? m[1] : 'untagged', refs: m ? m[2].split(/,\s*/).filter(Boolean) : [] });
  });
}

// Map graph
const contexts = [];
const mt = pick(read(mapPath), 'context', 'depends');
if (mt) {
  const c = { name: col(mt, 'context'), purpose: col(mt, 'purpose'), deps: col(mt, 'depends'), size: col(mt, 'size'), risk: col(mt, 'risk'), entry: col(mt, 'entry') };
  for (const r of mt.rows) {
    const name = strip(r.cells[c.name] || '');
    if (!name || placeholder(r.cells.join(' '))) continue;
    contexts.push({
      id: `${mapPath}:${r.line}`, name, line: r.line,
      purpose: strip(r.cells[c.purpose] || ''), entry: strip(r.cells[c.entry] || ''),
      deps: strip(r.cells[c.deps] || '').split(/[,;]/).map((d) => d.trim()).filter((d) => d && !/^(none|-|—)$/i.test(d)),
      size: num(r.cells[c.size] || ''), risk: strip(r.cells[c.risk] || '').toLowerCase().split(/\s/)[0],
    });
  }
}

// Open Questions
const questions = [];
const qt = pick(read(oqPath), 'question', 'answer');
if (qt) {
  const c = { n: 0, q: col(qt, 'question'), by: col(qt, 'raised'), where: col(qt, 'where'), owner: col(qt, 'owner'), a: col(qt, 'answer') };
  for (const r of qt.rows) {
    if (placeholder(r.cells.join(' ')) || !strip(r.cells[c.q] || '')) continue;
    questions.push({ id: `${oqPath}:${r.line}`, n: strip(r.cells[c.n] || ''), question: strip(r.cells[c.q]), by: strip(r.cells[c.by] || ''), where: strip(r.cells[c.where] || ''), owner: strip(r.cells[c.owner] || ''), answer: strip(r.cells[c.a] || '') });
  }
}

// Slices
const slices = [];
const st = pick(read(sliceReg), 'slice', 'status');
if (st) {
  const c = { n: 0, s: col(st, 'slice'), ctx: col(st, 'context'), st: col(st, 'status'), spec: col(st, 'spec') };
  for (const r of st.rows) {
    if (placeholder(r.cells.join(' '))) continue;
    slices.push({ id: `${sliceReg}:${r.line}`, n: strip(r.cells[c.n] || ''), name: strip(r.cells[c.s] || ''), context: strip(r.cells[c.ctx] || ''), status: strip(r.cells[c.st] || '').toLowerCase(), spec: strip(r.cells[c.spec] || '') });
  }
}

const data = JSON.stringify({ generated: new Date().toISOString().slice(0, 10), evidence, contexts, questions, slices }).replace(/</g, '\\u003c');
const template = readFileSync(new URL('./review.template.html', import.meta.url), 'utf8');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, template.replace('__DATA__', () => data));
console.log(`${relative(root, out)}: ${evidence.length} statements, ${contexts.length} contexts, ${questions.length} questions, ${slices.length} slices`);
