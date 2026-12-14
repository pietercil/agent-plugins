import type { PluginKey } from './site';

/** A skill reference inside a flow step. `ext` marks a skill that lives in mattpocock-skills. */
export type SkillRef = { name: string; ext?: boolean; plugin?: PluginKey };

export type FlowStep = {
  id: string;
  /** Position in the phase-accent palette (0..5), see --st-* tokens. */
  accent: number;
  kind: 'main' | 'side';
  optional?: boolean;
  gate?: boolean;
  skills: SkillRef[];
  /** Follow-up skills from mattpocock-skills (evolve -> /to-spec, /to-tickets). */
  followUps?: SkillRef[];
  planned?: boolean;
};

export const flows: Record<PluginKey, FlowStep[]> = {
  ship: [
    { id: 'setup', accent: 0, kind: 'main', skills: [{ name: 'setup', plugin: 'ship' }] },
    { id: 'doc', accent: 1, kind: 'main', skills: [{ name: 'document', plugin: 'ship' }, { name: 'check', plugin: 'ship' }] },
    { id: 'distill', accent: 2, kind: 'main', skills: [{ name: 'distill', plugin: 'ship' }] },
    { id: 'release', accent: 3, kind: 'main', skills: [{ name: 'release-notes', plugin: 'ship' }] },
  ],
  cm: [
    { id: 'setup', accent: 0, kind: 'main', planned: true, skills: [{ name: 'setup', plugin: 'cm' }] },
    { id: 'map', accent: 1, kind: 'main', planned: true, skills: [{ name: 'map', plugin: 'cm' }] },
    { id: 'mise', accent: 2, kind: 'main', planned: true, skills: [{ name: 'mise-en-place', plugin: 'cm' }] },
    { id: 'characterize', accent: 3, kind: 'main', gate: true, planned: true, skills: [{ name: 'characterize', plugin: 'cm' }] },
    { id: 'refactor', accent: 4, kind: 'main', planned: true, skills: [{ name: 'refactor', plugin: 'cm' }] },
    { id: 'distill', accent: 5, kind: 'main', skills: [{ name: 'distill', plugin: 'ship' }] },
    { id: 'audit', accent: 2, kind: 'side', optional: true, planned: true, skills: [{ name: 'audit', plugin: 'cm' }] },
    {
      id: 'evolve', accent: 3, kind: 'side', optional: true, planned: true,
      skills: [{ name: 'evolve', plugin: 'cm' }],
      followUps: [{ name: 'to-spec', ext: true }, { name: 'to-tickets', ext: true }],
    },
    { id: 'status', accent: 5, kind: 'side', optional: true, planned: true, skills: [{ name: 'status', plugin: 'cm' }] },
  ],
};

export const accentVar = (i: number) => `var(--st-${['analysis', 'shaping', 'planning', 'development', 'maintenance', 'core'][i]})`;

export type DescribedStep = FlowStep & { index: number; title: string; when: string; output: string; example: string };

/** Merges the language-neutral flow structure with the texts of one language. */
export function describeFlow(plugin: PluginKey, texts: Record<string, { title: string; when: string; output: string; example: string }>): DescribedStep[] {
  return flows[plugin].map((s, index) => ({ ...s, index, ...texts[s.id] }));
}
