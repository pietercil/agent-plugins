// Generates src/content/docs/{nl,en}/** (gitignored) from the single sources of truth:
//   - ../plugins/*/skills/*/SKILL.md   -> one page per skill (frontmatter + body, English source text)
//   - src/data/planned-skills.json     -> one page per planned skill
//   - ../GLOSSARY.md                   -> glossary page
//   - src/i18n/nl.ts, en.ts            -> home, plugin and flow pages
// Run automatically before dev/build (npm run dev, npm run build).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nl } from '../src/i18n/nl.ts';
import { en } from '../src/i18n/en.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(root, '..');
const out = join(root, 'src/content/docs');
const dicts = { nl, en };
const planned = JSON.parse(readFileSync(join(root, 'src/data/planned-skills.json'), 'utf8'));
const q = (s) => JSON.stringify(s);
const heroArt = [
  '<svg class="art" viewBox="0 0 440 300" aria-hidden="true">',
  ...[['var(--st-planning,#9a6e00)', 1, 14], ['var(--st-development,#3b5c9e)', 2, 114], ['var(--st-maintenance,#b0512b)', 3, 214]].map(
    ([c, n, y]) => `<g><rect x="30" y="${y}" width="380" height="76" rx="4" fill="var(--panel,#fff)" stroke="var(--line,#d9d9d9)"/><rect x="30" y="${y}" width="380" height="6" fill="${c}"/><rect x="50" y="${y + 22}" width="38" height="38" rx="4" fill="${c}"/><text x="69" y="${y + 50}" text-anchor="middle" font-size="24" font-weight="800" fill="var(--panel,#fff)">${n}</text><rect x="106" y="${y + 26}" width="200" height="11" rx="2" fill="var(--fg,#222)"/><rect x="106" y="${y + 47}" width="260" height="8" rx="2" fill="var(--line,#d9d9d9)"/></g>`,
  ),
  '</svg>',
].join('');

// Incremental: only files whose content changed are rewritten, and stale files are removed at the end.
// (Wiping the folder on every run makes a running dev server lose pages for a moment.)
const written = new Set();
const write = (rel, text) => {
  const p = join(out, rel);
  const next = text.replace(/\r\n/g, '\n');
  written.add(p);
  if (existsSync(p) && readFileSync(p, 'utf8') === next) return;
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, next);
};
function removeStale(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { removeStale(p); if (!readdirSync(p).length) rmSync(p, { recursive: true }); }
    else if (!written.has(p)) rmSync(p);
  }
}

// ---------- real skills ----------
function parseSkill(file) {
  const src = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
  }
  return { fm, body: m[2].trim() };
}
// Push every heading one level down (the page title is the h1), skipping code fences.
// The page already has the skill name as title: drop the source's own H1 line.
function dropH1(body) {
  let fence = false, done = false;
  return body.split('\n').filter((l) => {
    if (/^```/.test(l)) fence = !fence;
    if (!fence && !done && /^# /.test(l)) { done = true; return false; }
    return true;
  }).join('\n');
}
const skillOrder = ['setup', 'document', 'check', 'distill', 'release-notes', 'adopt', 'prune-archive', 'map', 'mise-en-place', 'review', 'characterize', 'refactor', 'audit', 'evolve', 'status'];
const realSkills = [];
for (const plugin of readdirSync(join(repo, 'plugins'))) {
  const dir = join(repo, 'plugins', plugin, 'skills');
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    const f = join(dir, name, 'SKILL.md');
    if (existsSync(f)) realSkills.push({ plugin, name, ...parseSkill(f) });
  }
}

for (const [lang, t] of Object.entries(dicts)) {
  for (const s of realSkills) {
    const manual = s.fm['disable-model-invocation'] === 'true';
    write(`${lang}/skills/${s.plugin}/${s.name}.md`, `---
title: ${q('/' + s.name)}
description: ${q(s.fm.description)}
sidebar:
  label: ${q('/' + s.name)}
  order: ${Math.max(0, skillOrder.indexOf(s.name))}
---

<span class="pill ok">${t.status.available}</span>

**${t.skills.invocation}:** \`/${s.plugin}:${s.name}\`
${manual ? t.skills.manualOnly : t.skills.auto}

[&larr; ${t.skills.back}](../../../flow/#${s.plugin})

<p class="source-label">${t.skills.source}</p>

${dropH1(s.body).replace(/\[([^\]]+)\]\((?!https?:|#|mailto:)[^)]*\)/g, '$1')}
`);
  }
  planned.skills.forEach((s, i) => {
    write(`${lang}/skills/${planned.plugin}/${s.name}.md`, `---
title: ${q('/' + s.name)}
description: ${q(s.purpose[lang])}
sidebar:
  label: ${q('/' + s.name)}
  order: ${i}
  badge:
    text: ${q(t.status.planned)}
    variant: default
---

<span class="pill planned">${t.status.planned}</span>

${t.skills.plannedNote}

**${t.skills.invocation}:** \`/${planned.plugin}:${s.name}\`

## ${t.skills.when}

${s.when[lang]}

## ${t.skills.purpose}

${s.purpose[lang]}

[&larr; ${t.skills.back}](../../../flow/#${planned.plugin})
`);
  });

  // ---------- glossary ----------
  const gl = readFileSync(join(repo, 'GLOSSARY.md'), 'utf8').replace(/\r\n/g, '\n').split('\n');
  let md = '';
  let seen = false;
  for (const l of gl) {
    if (/^## /.test(l)) { seen = true; continue; }
    if (!seen) continue;
    const h = l.match(/^### (.+)/);
    if (h) { md += `\n## ${h[1]}\n\n`; continue; }
    const term = l.match(/^\*\*(.+?)\*\*(?: \(NL: (.+?)\))?:\s*$/);
    if (term) { md += `\n### ${term[1]}${term[2] ? ` (${t.glossary.nl}: ${term[2]})` : ''}\n\n`; continue; }
    const av = l.match(/^_Avoid_:\s*(.+)/);
    if (av) { md += `\n*${t.glossary.avoid}:* ${av[1]}\n`; continue; }
    if (l.trim()) md += l.trim() + '\n';
  }
  write(`${lang}/glossary.mdx`, `---
title: ${q(t.glossary.title)}
description: ${q(t.glossary.lead)}
---
import ConceptList from '../../../components/ConceptList.astro';

${t.glossary.lead}

<div lang="en">

${md.trim()}

</div>

<div class="not-content"><ConceptList lang="${lang}" headingLevel={2} /></div>
`);

  // ---------- flow ----------
  write(`${lang}/flow.mdx`, `---
title: ${q(t.flow.title)}
description: ${q(t.flow.lead)}
tableOfContents:
  maxHeadingLevel: 2
---
import Flow from '../../../components/Flow.astro';
import ConceptList from '../../../components/ConceptList.astro';

${t.flow.lead}

<div class="plugin-head">

## ship-of-theseus

<span class="pill ok">${t.status.available}</span>

</div>

<Flow plugin="ship" lang="${lang}" />

<div class="plugin-head">

## codebase-modernization

<span class="pill planned">${t.status.early}</span>

</div>

${t.flow.plannedBanner} ${t.plugins.cm.plannedNote}

<Flow plugin="cm" lang="${lang}" />

<div class="not-content"><ConceptList lang="${lang}" headingLevel={2} /></div>
`);

  // ---------- plugin pages ----------
  const skillTable = (plugin, key) => {
    const rows = [
      ...realSkills.filter((s) => s.plugin === plugin).sort((a, b) => skillOrder.indexOf(a.name) - skillOrder.indexOf(b.name)).map((s) => [s.name, t.status.available, s.fm.description]),
      ...(plugin === planned.plugin ? planned.skills.map((s) => [s.name, t.status.planned, s.purpose[lang]]) : []),
    ];
    return `| Skill | ${t.skills.status} | ${t.skills.purpose} |\n| --- | --- | --- |\n` + rows.map((r) => `| [\`/${r[0]}\`](../../skills/${plugin}/${r[0]}/) | ${r[1]} | ${r[2]} |`).join('\n');
  };
  const list = (items) => items.map((i) => `- ${i}`).join('\n');
  const ship = t.plugins.ship;
  const cm = t.plugins.cm;
  const install = '```\n/plugin marketplace add pietercil/agent-plugins\n/plugin install ship-of-theseus@agent-plugins\n```';
  write(`${lang}/plugins/ship-of-theseus.mdx`, `---
title: ${q(ship.name)}
description: ${q(ship.tagline)}
---

<span class="pill ok">${t.status.available}</span>

${ship.intro}

${ship.forWho}

[${t.pluginPage.flowCta} &rarr;](../../flow/#ship-of-theseus)

## ${t.pluginPage.installTitle}

${install}

${t.home.depBody}

## ${t.pluginPage.skillsTitle}

${skillTable('ship-of-theseus')}

## ${t.pluginPage.versionsTitle}

### ${ship.v01.title}

${list(ship.v01.items)}

### ${ship.v02.title}

${list(ship.v02.items)}

## ${ship.hookTitle}

${ship.hookBody}
`);
  write(`${lang}/plugins/codebase-modernization.mdx`, `---
title: ${q(cm.name)}
description: ${q(cm.tagline)}
---
import ConceptList from '../../../../components/ConceptList.astro';

<span class="pill planned">${t.status.early}</span>

:::caution
${cm.plannedNote}
:::

${cm.intro}

${cm.forWho}

[${t.pluginPage.flowCta} &rarr;](../../flow/#codebase-modernization)

## ${t.pluginPage.skillsTitle}

${skillTable(planned.plugin)}

## ${cm.v01.title}

${list(cm.v01.items)}

<div class="not-content"><ConceptList lang="${lang}" headingLevel={2} /></div>
`);

  // ---------- home (splash) ----------
  write(`${lang}/index.mdx`, `---
title: ${q(t.home.title)}
description: ${q(t.site.tagline)}
template: splash
hero:
  tagline: ${q(t.home.lead)}
  image:
    html: ${q(heroArt)}
  actions:
    - text: ${q(t.home.flowCta)}
      link: ./flow/
      icon: right-arrow
    - text: ${q(t.home.glossaryCta)}
      link: ./glossary/
      variant: minimal
---
import { Card, CardGrid } from '@astrojs/starlight/components';

## ${t.home.pluginsTitle}

<CardGrid>
  <Card title="ship-of-theseus" icon="open-book">
    **${ship.tagline}**

    ${ship.intro}

    [ship-of-theseus &rarr;](./plugins/ship-of-theseus/)
  </Card>
  <Card title="codebase-modernization (${t.status.early.toLowerCase()})" icon="setting">
    **${cm.tagline}**

    ${cm.intro}

    [codebase-modernization &rarr;](./plugins/codebase-modernization/)
  </Card>
</CardGrid>

## ${t.home.installTitle}

${t.home.installBody}

${install}

## ${t.home.depTitle}

${t.home.depBody} [${t.home.depLink} &rarr;](https://github.com/pietercil/agent-plugins/blob/main/docs/adr/0004-hard-dependency-on-mattpocock-skills.md)

## ${t.home.flowTitle}

${t.home.flowBody} [${t.home.flowCta} &rarr;](./flow/)
`);
}
removeStale(out);
console.log(`generate-content: ${realSkills.length} skills + ${planned.skills.length} planned, 2 languages`);
