#!/usr/bin/env node
// Builds the Review Bundle: one self-contained, offline HTML page with views over the modernization files.
// Usage: node build-review.mjs [--root <repo>] [--out <file>] [--lang en|nl|fr] [--level business|analyst|developer]
//                              [--slice <name>] [--narrative <file.json>] [--dbml <path>] [--doc <extra.md> ...] [--no-open]
// After building, the page opens in the default browser (not in CI or without a display); --no-open skips that.
// Reads docs/modernization/{map.md,open-questions.md,slices.md,contexts/*.md,slices/*.md} (paths overridable).
// No network, no dependencies. Never reads anything outside the repository.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, basename } from 'node:path';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gitFiles, parseRef, resolveRef, fileLines, snippet, modifiedPaths, sourceInfo, makeUrl } from './refs.mjs';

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
const lang = ['en', 'nl', 'fr'].includes(opt('--lang', 'en')) ? opt('--lang', 'en') : 'en';
const level = ['business', 'analyst', 'developer'].includes(opt('--level', 'developer')) ? opt('--level', 'developer') : 'developer';
const sliceArg = opt('--slice', '');
const narrativePath = opt('--narrative', '');

const read = (p) => { const f = join(root, p); return existsSync(f) ? readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null; };
const mdFiles = (dir) => { const d = join(root, dir); return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.md')).sort().map((f) => `${dir}/${f}`) : []; };
const strip = (s) => (s || '').replace(/<!--.*?-->/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim();
const placeholder = (s) => /\{\{.*\}\}/.test(s);
const TAG = /<!--\s*ev:\s*(tested|read|inferred|to-confirm)\s*([^>]*?)\s*-->/;
const OK = /<!--\s*ok:\s*([\d-]+)\s*-->/;
const SEP = /^\|[\s:|-]+\|$/;
const lvl = (raw) => { const m = (raw || '').match(TAG); return m ? m[1] : ''; };
const linkPath = (cell) => { const m = (cell || '').match(/\]\(([^)]+)\)/); return m ? m[1] : ''; };

function tables(text) {
  const lines = text.split('\n'), found = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].trim().startsWith('|') || !SEP.test(lines[i + 1].trim())) continue;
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
// "120-150k" -> 150000, "0.3k" -> 300, "40k (14k generated)" -> 40000, "about 10k" -> 10000
const num = (s) => {
  s = String(s || '');
  const mult = (x) => ({ k: 1e3, m: 1e6 }[(x || '').toLowerCase()] || 1);
  const r = s.match(/([\d.]+)\s*-\s*([\d.]+)\s*(k|m)?/i);
  if (r) return parseFloat(r[2]) * mult(r[3]);
  const m = s.match(/([\d.,]+)\s*(k|m)?/i);
  return m ? parseFloat(m[1].replace(/,(?=\d{3})/g, '')) * mult(m[2]) : 0;
};
// Sections of a Markdown file by "## Heading"
function sections(text) {
  const out = {}; let cur = null;
  (text || '').split('\n').forEach((l, i) => {
    const h = l.match(/^##\s+(.*)$/);
    if (h) { cur = h[1].trim().toLowerCase(); out[cur] = { start: i + 1, lines: [] }; } else if (cur) out[cur].lines.push({ text: l, line: i + 1 });
  });
  return out;
}
const bullets = (sec) => {
  const res = []; let curB = null;
  for (const l of sec?.lines || []) {
    const b = l.text.match(/^\s*[-*]\s+(.*)$/);
    if (b && !/^\s{2,}/.test(l.text)) { curB = { text: b[1], line: l.line }; res.push(curB); } else if (curB && /^\s{2,}\S/.test(l.text) && !/^\s*[-*]\s/.test(l.text)) curB.text += ' ' + l.text.trim();
  }
  return res;
};

// ---------- Map: Contexts ----------
const mapText = read(mapPath);
const contexts = [];
const mt = pick(mapText, 'context', 'depends');
if (mt) {
  const c = { name: col(mt, 'context'), purpose: col(mt, 'purpose'), deps: col(mt, 'depends'), size: col(mt, 'size'), risk: col(mt, 'risk'), entry: col(mt, 'entry') };
  for (const r of mt.rows) {
    const name = strip(r.cells[c.name] || '');
    if (!name || placeholder(r.cells.join(' '))) continue;
    contexts.push({
      id: `${mapPath}:${r.line}`, name, line: r.line, profile: linkPath(r.cells[c.name]),
      purpose: strip(r.cells[c.purpose]), entry: strip(r.cells[c.entry]), depsText: strip(r.cells[c.deps]),
      deps: [], size: num(r.cells[c.size]), sizeText: strip(r.cells[c.size]),
      risk: strip(r.cells[c.risk]).toLowerCase().split(/[\s(]/)[0],
      ok: (r.cells.join(' ').match(OK) || [])[1] || '',
    });
  }
  for (const c1 of contexts) c1.deps = contexts.filter((c2) => c2 !== c1 && c1.depsText.toLowerCase().includes(c2.name.toLowerCase())).map((c2) => c2.name);
}

// Hotspots
const hotspots = [];
const ht = pick(mapText, 'file', 'lines');
if (ht) for (const r of ht.rows) { const f = strip(r.cells[col(ht, 'file')]); if (f && !placeholder(f)) hotspots.push({ file: f, lines: num(r.cells[col(ht, 'lines')]), commits: num(r.cells[col(ht, 'commit')]) }); }

// ---------- Context profiles ----------
const profiles = {}; // name -> { integrations, gaps, audit, purposeText }
for (const c of contexts) {
  const text = c.profile ? read(`${dirname(mapPath)}/${c.profile}`) : null;
  const p = { integrations: [], gaps: [], audit: [], questions: [] };
  if (text) {
    const it = pick(text, 'system', 'direction');
    if (it) for (const r of it.rows) { const sys = strip(r.cells[col(it, 'system')]); if (sys && !placeholder(sys)) p.integrations.push({ system: sys, direction: strip(r.cells[col(it, 'direction')]), protocol: strip(r.cells[col(it, 'protocol')]), seam: strip(r.cells[col(it, 'seam')]), level: lvl(r.cells.join(' ')) || 'untagged' }); }
    const gt = pick(text, 'principle', 'gap');
    if (gt) for (const r of gt.rows) { const pr = strip(r.cells[col(gt, 'principle')]); if (pr && !placeholder(pr)) p.gaps.push({ principle: pr, state: strip(r.cells[col(gt, 'state')]), gap: strip(r.cells[col(gt, 'gap')]), level: lvl(r.cells.join(' ')) || 'untagged' }); }
    const at = pick(text, 'module', 'severity');
    if (at) for (const r of at.rows) { const f = strip(r.cells[col(at, 'finding')]); if (f && !placeholder(f)) p.audit.push({ module: strip(r.cells[col(at, 'module')]), finding: f, severity: strip(r.cells[col(at, 'severity')]).toLowerCase(), location: strip(r.cells[col(at, 'location')]) }); }
    const secs = sections(text);
    p.purposeText = strip((secs.purpose?.lines || []).map((l) => l.text).join(' '));
    p.questions = bullets(secs['open questions']).filter((b) => !placeholder(b.text)).map((b) => ({ text: b.text, line: b.line }));
  }
  p.doc = c.profile ? `${dirname(mapPath)}/${c.profile}` : '';
  profiles[c.name] = p;
}

// ---------- Evidence statements ----------
const evidence = [];
const slicePaths = mdFiles(sliceDir);
const docs = [mapPath, ...mdFiles(ctxDir), ...slicePaths, ...all('--doc')].filter((p, i, a) => read(p) && a.indexOf(p) === i);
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
    const statement = strip(raw.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').replace(/^\|/, '').replace(/\|\s*$/, '').replace(/\|/g, ' · '));
    if (!statement || statement.length < 4) return;
    const ctx = contexts.find((c) => c.profile && doc.endsWith(c.profile));
    evidence.push({ id: `${doc}:${i + 1}`, doc, line: i + 1, statement, level: m ? m[1] : 'untagged', refs: m ? m[2].split(/,\s*/).filter(Boolean) : [], context: ctx ? ctx.name : '', ok: (raw.match(OK) || [])[1] || '' });
  });
}

// ---------- Slices ----------
const slices = [];
const reg = pick(read(sliceReg), 'slice', 'status');
const tokensOf = (lines) => [...new Set(lines.flatMap((l) => [...l.matchAll(/`([^`]{4,})`/g)].map((m) => m[1]).filter((t) => !/\s{2}/.test(t))))];
if (reg) {
  const c = { n: 0, s: col(reg, 'slice'), ctx: col(reg, 'context'), st: col(reg, 'status'), spec: col(reg, 'spec'), d: col(reg, 'dossier') };
  for (const r of reg.rows) {
    if (placeholder(r.cells.join(' '))) continue;
    const sl = { id: `${sliceReg}:${r.line}`, n: strip(r.cells[c.n]), name: strip(r.cells[c.s]), context: strip(r.cells[c.ctx]), status: strip(r.cells[c.st]).toLowerCase(), spec: strip(r.cells[c.spec]), dossier: '', slug: '', goal: '', tokens: [], out: [], seams: [], rules: [], tests: [], questions: [] };
    const dp = linkPath(r.cells[c.d]);
    if (dp) {
      sl.dossier = `${dirname(sliceReg)}/${dp}`; sl.slug = basename(dp, '.md');
      const dt = read(sl.dossier);
      if (dt) {
        const secs = sections(dt);
        const scope = (secs.scope?.lines || []).map((l) => l.text);
        const outIdx = scope.findIndex((l) => /\*\*Out:?\*\*/i.test(l));
        const inLines = outIdx >= 0 ? scope.slice(0, outIdx) : scope;
        sl.tokens = tokensOf(inLines);
        sl.out = outIdx >= 0 ? scope.slice(outIdx) : [];
        sl.goal = strip((scope.find((l) => /\*\*Goal:?\*\*/i.test(l)) || '').replace(/^\s*[-*]\s*\*\*Goal:?\*\*/i, ''));
        const st = pick(dt, 'external', 'seam'); if (st) sl.seams = st.rows.filter((x) => !placeholder(x.cells.join(' '))).map((x) => ({ system: strip(x.cells[0]), seam: strip(x.cells[1]), double: strip(x.cells[2]), fixture: strip(x.cells[3]), seamLevel: lvl(x.cells.join(' ')) || 'untagged' }));
        const rt = pick(dt, 'rule', 'evidence'); if (rt) sl.rules = rt.rows.filter((x) => strip(x.cells[1]) && !/none yet/i.test(x.cells.join(' '))).map((x) => ({ rule: strip(x.cells[1]), level: lvl(x.cells.join(' ')) || strip(x.cells[2]).toLowerCase() || 'untagged' }));
        const tt = pick(dt, 'test', 'pins'); if (tt) sl.tests = tt.rows.filter((x) => strip(x.cells[0]) && !/none yet/i.test(x.cells.join(' '))).map((x) => ({ test: strip(x.cells[0]), pins: strip(x.cells[1]), status: strip(x.cells[2]).toLowerCase() }));
        sl.questions = bullets(secs['open questions']).filter((b) => !placeholder(b.text) && !/^\(none/i.test(b.text));
      }
    }
    slices.push(sl);
  }
}
const focusSlice = sliceArg ? slices.find((s) => s.slug === sliceArg || s.name.toLowerCase().includes(sliceArg.toLowerCase()) || s.n === sliceArg) : null;
if (sliceArg && !focusSlice) { console.error(`slice "${sliceArg}" not found in the Slice Register`); process.exit(1); }
const scopeTokens = focusSlice ? focusSlice.tokens.map((t) => t.toLowerCase()) : [];
const inFocus = (...parts) => !focusSlice || scopeTokens.some((t) => parts.join(' ').toLowerCase().includes(t));

// ---------- Open Questions ----------
const questions = [];
const oqText = read(oqPath);
const fieldRe = /^\s*-\s*([a-z-]+)\s*:\s*(.*)$/i;
if (oqText) {
  const lines = oqText.split('\n');
  // sectioned format: "### Q1: title" or "### 1. title", then "- key: value" lines, options as nested bullets, a ```mermaid fence
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^###\s+(?:Q)?(\d+)[.:)]?\s*(.*)$/i);
    if (!h) continue;
    const q = { id: `${oqPath}:${i + 1}`, n: h[1], question: strip(h[2]), status: 'open', blocks: '', blocksWhat: '', by: '', where: '', owner: '', why: '', found: '', depends: '', options: [], answer: '', answered: '', diagram: '', source: oqPath, scope: 'global', slice: '', ok: '' };
    let j = i + 1, key = '', inFence = false, fence = [];
    for (; j < lines.length && !/^#{1,3}\s/.test(lines[j]); j++) {
      const l = lines[j];
      if (/^\s*```/.test(l)) { if (inFence) { q.diagram = fence.join('\n'); fence = []; } inFence = !inFence; continue; }
      if (inFence) { fence.push(l); continue; }
      const f = l.match(fieldRe);
      if (f && !/^\s{2,}-/.test(l)) { key = f[1].toLowerCase(); const v = f[2].trim(); if (key === 'options') continue; setField(q, key, v); continue; }
      const o = l.match(/^\s{2,}-\s*([A-Za-z0-9]+)[:.)]\s*(.*)$/);
      if (o && key === 'options') { const [txt, ...cons] = o[2].split(/\s*(?:→|->)\s*/); q.options.push({ key: o[1], text: strip(txt), consequence: strip(cons.join(' → ')) }); }
    }
    questions.push(q); i = j - 1;
  }
  // legacy table
  const qt = pick(oqText, 'question', 'answer');
  if (qt) {
    const c = { n: 0, q: col(qt, 'question'), by: col(qt, 'raised'), where: col(qt, 'where'), owner: col(qt, 'owner'), a: col(qt, 'answer'), d: col(qt, 'answered') };
    for (const r of qt.rows) {
      if (placeholder(r.cells.join(' ')) || !strip(r.cells[c.q])) continue;
      const q = { id: `${oqPath}:${r.line}`, n: strip(r.cells[c.n]), question: strip(r.cells[c.q]), status: strip(r.cells[c.a]) ? 'answered' : 'open', blocks: '', blocksWhat: '', by: strip(r.cells[c.by]), where: strip(r.cells[c.where]), owner: strip(r.cells[c.owner]), why: '', found: '', depends: '', options: [], answer: strip(r.cells[c.a]), answered: strip(r.cells[c.d]), diagram: '', source: oqPath, scope: 'global', slice: '', ok: '' };
      questions.push(q);
    }
  }
}
function setField(q, key, v) {
  const map = { status: 'status', blocks: 'blocks', 'raised-by': 'by', by: 'by', where: 'where', owner: 'owner', why: 'why', found: 'found', depends: 'depends', answer: 'answer', answered: 'answered', slice: 'slice' };
  if (!map[key]) return;
  if (key === 'blocks') { const m = v.match(/^(yes|no)\b\s*[—:-]?\s*(.*)$/i); q.blocks = m ? m[1].toLowerCase() : ''; q.blocksWhat = m ? m[2] : v; return; }
  q[map[key]] = strip(v);
  if (key === 'answer' && q.answer) q.status = 'answered';
}
// questions raised inside slice dossiers and Context profiles
for (const s of slices) for (const b of s.questions) questions.push({ id: `${s.dossier}:${b.line}`, n: '', question: strip(b.text), status: 'open', blocks: 'yes', blocksWhat: `characterization of ${s.name}`, by: 'dossier', where: s.dossier, owner: '', why: '', found: (b.text.match(TAG) || [])[2] || '', depends: '', options: [], answer: '', answered: '', diagram: '', source: s.dossier, scope: 'slice', slice: s.slug, ok: (b.text.match(OK) || [])[1] || '', level: lvl(b.text) || 'untagged' });
for (const c of contexts) for (const b of profiles[c.name].questions) questions.push({ id: `${profiles[c.name].doc}:${b.line}`, n: '', question: strip(b.text), status: 'open', blocks: '', blocksWhat: '', by: 'map', where: profiles[c.name].doc, owner: '', why: '', found: (b.text.match(TAG) || [])[2] || '', depends: '', options: [], answer: '', answered: '', diagram: '', source: profiles[c.name].doc, scope: 'context', slice: '', context: c.name, ok: '', level: lvl(b.text) || 'untagged' });
questions.forEach((q, i) => { q.focus = !focusSlice || q.slice === focusSlice.slug || inFocus(q.question, q.where, q.found, q.depends); q.idx = i; });

// ---------- Data map (local DBML reader) ----------
function parseDbml(text) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:])\/\/.*$/gm, '$1');
  const unq = (s) => s.replace(/^"|"$/g, '');
  const ID = String.raw`(?:"[^"]+"|\w+)(?:\.(?:"[^"]+"|\w+))*`;
  const parts = (x) => x.match(/"[^"]+"|\w+/g).map(unq);
  const tablesOut = [], refs = [];
  const ref = (a, op, b) => {
    const split = (x) => { const p = parts(x); const col2 = p.pop(); return [p.join('.'), col2]; };
    const [t1, c1] = split(a), [t2, c2] = split(b);
    refs.push({ from: t1, fromCol: c1, to: t2, toCol: c2, op });
  };
  for (const m of clean.matchAll(/Table\s+("[^"]+"|[\w.]+)(?:\s+as\s+\w+)?\s*(?:\[[^\]]*\])?\s*\{([\s\S]*?)\n\s*\}/g)) {
    const name = unq(m[1]), cols = [];
    let owner = '', note = '';
    for (const raw of m[2].split('\n')) {
      const l = raw.trim();
      if (!l) continue;
      const tn = l.match(/^Note\s*:\s*['"](.*)['"]$/i);
      if (tn) { note = tn[1]; const o = note.match(/owner:\s*([\w .-]+)/i); if (o) owner = o[1].trim(); continue; }
      if (/^(indexes|Note)\b/i.test(l) || /^[}\]]/.test(l) || /^\(/.test(l)) continue;
      const c = l.match(/^("[^"]+"|[\w]+)\s+([^\s[]+(?:\([^)]*\))?)\s*(?:\[(.*)\])?/);
      if (!c) continue;
      const set = (c[3] || '').toLowerCase();
      const colo = { name: unq(c[1]), type: c[2], pk: /\bpk\b|primary key/.test(set), notnull: /not null/.test(set), unique: /\bunique\b/.test(set) };
      const r = (c[3] || '').match(new RegExp(String.raw`ref\s*:\s*([<>-])\s*(` + ID + ')', 'i'));
      if (r) { const p = parts(r[2]); const tc = p.pop(); refs.push({ from: name, fromCol: colo.name, to: p.join('.'), toCol: tc, op: r[1] }); }
      cols.push(colo);
    }
    tablesOut.push({ id: `table:${name}`, name, owner, note, columns: cols });
  }
  for (const m of clean.matchAll(new RegExp(String.raw`Ref(?:\s+\w+)?\s*:\s*(` + ID + String.raw`)\s*([<>-])\s*(` + ID + ')', 'g'))) ref(m[1], m[2], m[3]);
  for (const m of clean.matchAll(new RegExp(String.raw`Ref(?:\s+\w+)?\s*\{\s*(` + ID + String.raw`)\s*([<>-])\s*(` + ID + ')', 'g'))) ref(m[1], m[2], m[3]);
  return { tables: tablesOut, refs };
}
const dbmlText = read(opt('--dbml', 'docs/reference/data-model.dbml'));
const dbml = dbmlText ? parseDbml(dbmlText) : { tables: [], refs: [] };
dbml.tables.forEach((t) => { t.focus = !focusSlice || scopeTokens.some((tok) => tok.includes(t.name.toLowerCase()) || t.name.toLowerCase().includes(tok)); });
const dbmlSource = dbmlText ? (dbmlText.match(/^\s*\/\/\s*source:\s*(.*)$/m) || [])[1] || '' : '';

hotspots.forEach((h) => { h.focus = !focusSlice || inFocus(h.file); });
contexts.forEach((c) => { c.focus = !focusSlice || focusSlice.context.toLowerCase().includes(c.name.toLowerCase()); });

let narrative = {};
const np = narrativePath || join(dirname(out), 'narrative.json');
if (existsSync(resolve(root, np))) { try { narrative = JSON.parse(readFileSync(resolve(root, np), 'utf8')); } catch (e) { console.error(`narrative file is not valid JSON: ${e.message}`); process.exit(1); } }

// ---------- Code references: exact paths, snippets, links ----------
const settings = read('docs/agents/modernization.md') || '';
const tplSetting = (settings.match(/^\s*[-*]?\s*source-url-template\s*:\s*`?([^`\n]+?)`?\s*$/mi) || [])[1] || '';
const idx = gitFiles(root), src = sourceInfo(root, tplSetting), dirty = modifiedPaths(root);
const withCode = level !== 'business';
let snippetBudget = 1500;
const codeOf = (raws, wantSnippet) => raws.map((raw) => {
  const p = parseRef(raw), r = resolveRef(p, idx);
  if (r.status === 'text') return null;
  const c = { ref: raw, path: r.path, start: p.start, end: p.end, status: r.status };
  if (r.status === 'ambiguous') c.cands = r.cands;
  if (r.status !== 'ok') return c;
  const lines = fileLines(root, r.path);
  if (!p.start) { c.status = 'noline'; } else if (lines && p.end > lines.length) { c.status = 'outofrange'; }
  c.url = makeUrl(src, r.path, p.start, p.end);
  c.modified = dirty.has(r.path);
  if (withCode && wantSnippet && lines && p.start && c.status === 'ok' && snippetBudget-- > 0) c.snip = snippet(lines, p.start, p.end);
  return c;
}).filter(Boolean);
const REFRE = /([\w.\\/-]+\.[A-Za-z0-9]{1,8}):(\d+)(?:-(\d+))?/g;
evidence.forEach((e) => { e.focus = !focusSlice || (focusSlice.dossier && e.doc === focusSlice.dossier) || inFocus(e.statement, e.refs.join(' '), e.doc); });
evidence.forEach((e) => { e.code = codeOf(e.refs, e.focus && (e.refs.length <= 3)); });
questions.forEach((q) => {
  const raws = [...new Set([...(q.found || '').matchAll(REFRE), ...(q.question || '').matchAll(REFRE)].map((m) => m[0]))];
  q.code = codeOf(raws, q.focus);
});

const data = {
  source: { kind: src.kind, mode: src.mode, ref: src.mode === 'commit' ? src.short : src.ref, branch: src.branch, commit: src.short }, snippets: withCode,
  bundle: createHash('sha1').update(root + '|' + (focusSlice ? focusSlice.slug : '')).digest('hex').slice(0, 12),
  generated: new Date().toISOString().slice(0, 10), lang, level, narrative,
  focus: focusSlice ? { slug: focusSlice.slug, name: focusSlice.name, context: focusSlice.context, goal: focusSlice.goal, tokens: focusSlice.tokens } : null,
  contexts, profiles, hotspots, evidence, questions,
  slices: slices.map(({ questions: _q, out: _o, ...s }) => ({ ...s, openQuestions: questions.filter((q) => q.slice === s.slug && q.status === 'open').length })),
  dbml, dbmlSource,
};
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const read2 = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const mermaid = read2('../vendor/mermaid.min.js').replace(/<\/script/gi, '<\\/script');
const html = read2('./review.template.html').replace('__DATA__', () => json).replace('/*__MERMAID__*/', () => mermaid);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
const wantOpen = !args.includes('--no-open') && !process.env.CI && (process.platform !== 'linux' || process.env.DISPLAY || process.env.WAYLAND_DISPLAY);
if (wantOpen) {
  const [cmd, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', out]] : process.platform === 'darwin' ? ['open', [out]] : ['xdg-open', [out]];
  try { execFile(cmd, a, { windowsVerbatimArguments: true }, () => {}).unref(); } catch { /* the path is printed below */ }
}
console.log(`${relative(root, out)}: ${lang}/${level}${focusSlice ? ` slice "${focusSlice.name}"` : ''}: ${contexts.length} contexts, ${questions.length} questions (${questions.filter((q) => q.status === 'open').length} open), ${evidence.length} statements, ${slices.length} slices, ${dbml.tables.length} tables, ${hotspots.length} hotspots`);
