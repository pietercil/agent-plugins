// Shared helpers for code references (`path:line` or `path:start-end`) used by build-review.mjs and resolve-refs.mjs.
// Read-only: only runs `git ls-files`, `git status`, `git remote get-url`, `git branch -r`, `git rev-parse`.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const git = (root, ...a) => { try { return execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };

export function gitFiles(root) {
  const files = git(root, 'ls-files').split('\n').filter(Boolean);
  const set = new Set(files), byBase = new Map();
  for (const f of files) { const b = f.slice(f.lastIndexOf('/') + 1); (byBase.get(b) || byBase.set(b, []).get(b)).push(f); }
  return { files, set, byBase };
}

export function parseRef(raw) {
  const m = raw.trim().match(/^(.*?)(?::(\d+)(?:-(\d+))?)?$/);
  const path = m[1].trim().replace(/\\/g, '/').replace(/^\.\//, '');
  const start = m[2] ? +m[2] : 0;
  return { raw: raw.trim(), path, start, end: m[3] ? +m[3] : start };
}

// status: ok | ambiguous | missing | text (not a file reference)
export function resolveRef(ref, idx) {
  const p = ref.path;
  if (!/\.[A-Za-z0-9]{1,8}$/.test(p) || /\s/.test(p)) return { status: 'text', path: p };
  if (idx.set.has(p)) return { status: 'ok', path: p, exact: true };
  const base = p.slice(p.lastIndexOf('/') + 1);
  const cands = (idx.byBase.get(base) || []).filter((f) => f === p || f.endsWith('/' + p));
  if (cands.length === 1) return { status: 'ok', path: cands[0], exact: false };
  return cands.length ? { status: 'ambiguous', path: p, cands: cands.slice(0, 6) } : { status: 'missing', path: p };
}

const fileCache = new Map();
export function fileLines(root, path) {
  if (!fileCache.has(path)) { const f = join(root, path); fileCache.set(path, existsSync(f) ? readFileSync(f, 'utf8').split(/\r?\n/) : null); }
  return fileCache.get(path);
}

// The cited lines plus context, capped; line numbers are 1-based.
export function snippet(lines, start, end, ctx = 2, max = 30) {
  const from = Math.max(1, start - ctx);
  let to = Math.min(lines.length, end + ctx), trunc = false;
  if (to - from + 1 > max) { to = from + max - 1; trunc = true; }
  return { from, to, hl: [start, Math.min(end, to)], lines: lines.slice(from - 1, to), trunc };
}

export function modifiedPaths(root) {
  const out = git(root, 'status', '--porcelain');
  return new Set(out.split('\n').filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, '').replace(/ -> .*$/, '')));
}

// Where a source link can point: commit if it is on a remote, else the branch if it is on a remote, else nowhere.
export function sourceInfo(root, template) {
  const remote = git(root, 'remote', 'get-url', 'origin').replace(/\/\/[^/@]+@/, '//').replace(/\.git$/, '').replace(/\/$/, '');
  const kind = /visualstudio\.com|dev\.azure\.com|\/_git\//.test(remote) ? 'azure' : /github\.com/.test(remote) ? 'github' : /gitlab/.test(remote) ? 'gitlab' : 'other';
  const sha = git(root, 'rev-parse', 'HEAD'), branch = git(root, 'rev-parse', '--abbrev-ref', 'HEAD');
  let mode = 'none', ref = '';
  if (remote && sha && git(root, 'branch', '-r', '--contains', sha)) { mode = 'commit'; ref = sha; }
  else if (remote && branch && git(root, 'branch', '-r', '--list', `origin/${branch}`)) { mode = 'branch'; ref = branch; }
  const defaults = {
    azure: '{base}?path={path}&version={vt}{ref}&line={start}&lineEnd={end1}&lineStartColumn=1&lineEndColumn=1&_a=contents',
    github: '{base}/blob/{ref}/{path}#L{start}-L{end}',
    gitlab: '{base}/-/blob/{ref}/{path}#L{start}-{end}',
  };
  const tpl = template || defaults[kind] || '';
  return { kind, mode, ref, sha, branch, base: remote, tpl: remote ? tpl : '', short: sha.slice(0, 9) };
}

export function makeUrl(src, path, start, end) {
  if (src.mode === 'none' || !src.tpl) return '';
  const enc = src.kind === 'azure' ? encodeURIComponent('/' + path) : path.split('/').map(encodeURIComponent).join('/');
  const s = start || 1, e = end || s;
  return src.tpl.replace('{base}', src.base).replace('{path}', enc).replace('{vt}', src.mode === 'commit' ? 'GC' : 'GB')
    .replace('{ref}', encodeURIComponent(src.ref)).replace('{start}', s).replace('{end1}', e + 1).replace('{end}', e);
}

// All code references inside evidence tags of a text
export function refsOf(text) {
  const out = [];
  for (const m of (text || '').matchAll(/<!--\s*ev:\s*(?:tested|read|inferred)\s*([^>]*?)\s*-->/g)) out.push(...m[1].split(/,\s*/).filter(Boolean));
  return out;
}
