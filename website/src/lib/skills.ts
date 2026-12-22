import { getCollection } from 'astro:content';
import planned from '../data/planned-skills.json';
import type { Lang, PluginKey } from './site';
import { pluginSlug } from './site';

export type SkillRow = {
  plugin: PluginKey;
  name: string;
  status: 'available' | 'planned';
  /** Available skills: the SKILL.md description (English source). Planned: translated purpose. */
  purpose: string;
  when?: string;
  manualOnly?: boolean;
  entryId?: string;
};

export async function getSkillRows(lang: Lang): Promise<SkillRow[]> {
  const entries = await getCollection('skills');
  const real: SkillRow[] = entries
    .map((e) => ({
      plugin: (e.id.startsWith('ship-of-theseus/') ? 'ship' : 'cm') as PluginKey,
      name: e.data.name,
      status: 'available' as const,
      purpose: e.data.description,
      manualOnly: e.data['disable-model-invocation'] === true,
      entryId: e.id,
    }));
  const order = ['setup', 'document', 'check', 'distill', 'release-notes', 'adopt', 'prune-archive', 'map', 'mise-en-place', 'review', 'characterize', 'refactor', 'audit', 'status', 'evolve'];
  real.sort((a, b) => a.plugin.localeCompare(b.plugin) || order.indexOf(a.name) - order.indexOf(b.name));
  const plan: SkillRow[] = planned.skills.map((s) => ({
    plugin: 'cm' as const,
    name: s.name,
    status: 'planned' as const,
    purpose: s.purpose[lang],
    when: s.when[lang],
  }));
  return [...real, ...plan];
}

export const skillHref = (plugin: PluginKey, name: string) => `skills/${pluginSlug[plugin]}/${name}`;
