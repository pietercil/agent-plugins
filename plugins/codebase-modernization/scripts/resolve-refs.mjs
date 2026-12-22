#!/usr/bin/env node
// Checks and repairs the code references in evidence tags (`<!-- ev: read path:line-line -->`).
// Usage: node resolve-refs.mjs [--root <repo>] [--apply] [--docs a.md,b.md] [--json]
// Default scope: docs/modernization/**/*.md. A reference whose file name matches exactly one tracked file
// is rewritten to its repo-relative path with --apply. Everything else is reported for a human or Claude to settle:
//   ambiguous  several files match
//   missing    no tracked file matches
//   noline     the file is right but no line number is given
//   outofrange the line lies beyond the end of the file
// Read-only apart from --apply, which only rewrites reference paths inside ev tags.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { gitFiles, parseRef, resolveRef, fileLines } from './refs.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const root = resolve(opt('--root', '.'));
const apply = args.includes('--apply');
const json = args.includes('--json');
const walk = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []; }) : []);
const docs = opt('--docs', '') ? opt('--docs').split(',').map((d) => resolve(root, d)) : walk(join(root, 'docs/modernization'));
const idx = gitFiles(root);
const TAG = /(<!--\s*ev:\s*(?:tested|read|inferred)\s*)([^>]*?)(\s*-->)/g;
const report = [], counts = { total: 0, ok: 0, rewritten: 0, ambiguous: 0, missing: 0, noline: 0, outofrange: 0, text: 0 };

for (const doc of docs) {
  const rel = relative(root, doc).replace(/\\/g, '/');
  const crlf = readFileSync(doc, 'utf8').includes('\r\n');
  const lines = readFileSync(doc, 'utf8').replace(/\r\n/g, '\n').split('\n');
  let changed = false;
  lines.forEach((line, i) => {
    lines[i] = line.replace(TAG, (all, pre, refs, post) => {
      const out = refs.split(/,\s*/).filter(Boolean).map((raw) => {
        counts.total++;
        const p = parseRef(raw), r = resolveRef(p, idx);
        if (r.status === 'text') { counts.text++; return raw; }
        if (r.status === 'ambiguous' || r.status === 'missing') { counts[r.status]++; report.push({ doc: rel, line: i + 1, ref: raw, status: r.status, candidates: r.cands }); return raw; }
        const file = fileLines(root, r.path);
        let status = 'ok';
        if (!p.start) status = 'noline'; else if (file && p.end > file.length) status = 'outofrange';
        if (status === 'ok') counts.ok++; else { counts[status]++; report.push({ doc: rel, line: i + 1, ref: raw, status, path: r.path, lines: file ? file.length : 0 }); }
        if (!r.exact && apply) { counts.rewritten++; changed = true; return r.path + (p.start ? ':' + p.start + (p.end !== p.start ? '-' + p.end : '') : ''); }
        return raw;
      });
      return pre + out.join(', ') + post;
    });
  });
  if (changed) writeFileSync(doc, lines.join(crlf ? '\r\n' : '\n'));
}
if (json) console.log(JSON.stringify({ counts, report }, null, 1));
else {
  console.log(`references: ${counts.total} · ok ${counts.ok} · rewritten ${counts.rewritten} · ambiguous ${counts.ambiguous} · missing ${counts.missing} · no line ${counts.noline} · out of range ${counts.outofrange} · not a file ${counts.text}${apply ? '' : ' (dry run, use --apply to rewrite unique matches)'}`);
  for (const r of report.slice(0, 60)) console.log(`${r.status.padEnd(10)} ${r.doc}:${r.line}  ${r.ref}${r.candidates ? '  -> ' + r.candidates.join(' | ') : ''}`);
  if (report.length > 60) console.log(`... ${report.length - 60} more (use --json)`);
}
