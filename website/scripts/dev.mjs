// `npm run dev`: generates the content pages, regenerates them when their sources change, runs `astro dev`.
import { spawn, spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(root, '..');
const generate = () => spawnSync(process.execPath, ['scripts/generate-content.mjs'], { cwd: root, stdio: 'inherit' });
if (generate().status !== 0) process.exit(1);

let timer;
const regen = () => { clearTimeout(timer); timer = setTimeout(generate, 300); };
for (const p of [join(root, 'src/i18n'), join(root, 'src/data'), join(repo, 'plugins'), join(repo, 'GLOSSARY.md')]) {
  try { watch(p, { recursive: true }, regen); } catch {}
}

const astro = spawn(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'dev', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
astro.on('exit', (code) => process.exit(code ?? 0));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { astro.kill(); });
