import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type GlossaryTerm = { term: string; nl?: string; def: string; avoid?: string };
export type GlossarySection = { heading: string; group: string; terms: GlossaryTerm[] };

/** Parses ../GLOSSARY.md (single source of truth) into sections and terms. */
export function loadGlossary(): { intro: string; sections: GlossarySection[] } {
  const src = readFileSync(resolve(process.cwd(), '../GLOSSARY.md'), 'utf8').replace(/\r\n/g, '\n');
  const lines = src.split('\n');
  const sections: GlossarySection[] = [];
  let group = '';
  let section: GlossarySection | null = null;
  let term: GlossaryTerm | null = null;
  const introLines: string[] = [];
  let seenGroup = false;

  for (const line of lines) {
    if (/^## /.test(line)) { seenGroup = true; continue; }
    if (!seenGroup) { if (line.trim() && !line.startsWith('# ')) introLines.push(line.trim()); continue; }
    const h3 = line.match(/^### (.+)/);
    if (h3) { group = h3[1]; section = { heading: group, group, terms: [] }; sections.push(section); term = null; continue; }
    const t = line.match(/^\*\*(.+?)\*\*(?: \(NL: (.+?)\))?:\s*$/);
    if (t && section) { term = { term: t[1], nl: t[2], def: '' }; section.terms.push(term); continue; }
    const avoid = line.match(/^_Avoid_:\s*(.+)/);
    if (avoid && term) { term.avoid = avoid[1]; continue; }
    if (line.trim() && term && !term.def) term.def = line.trim();
  }
  return { intro: introLines.join(' '), sections };
}
