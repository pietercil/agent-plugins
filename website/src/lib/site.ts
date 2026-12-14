import { nl, type Dict } from '../i18n/nl';
import { en } from '../i18n/en';

export const langs = ['nl', 'en'] as const;
export type Lang = (typeof langs)[number];

const dicts: Record<Lang, Dict> = { nl, en };
export const getDict = (lang: Lang): Dict => dicts[lang];
export const otherLang = (lang: Lang): Lang => (lang === 'nl' ? 'en' : 'nl');

const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/';

/** Absolute (base-aware) URL, e.g. href('nl','flow'). */
export const href = (lang: Lang, path = '') => `${base}${lang}/${path ? path.replace(/\/?$/, '/') : ''}`;
export const asset = (path: string) => `${base}${path}`;

export type PluginKey = 'ship' | 'cm';
export const pluginSlug: Record<PluginKey, string> = { ship: 'ship-of-theseus', cm: 'codebase-modernization' };
export const slugPlugin = (slug: string): PluginKey => (slug === 'ship-of-theseus' ? 'ship' : 'cm');

export const repoUrl = 'https://github.com/pietercil/agent-plugins';
