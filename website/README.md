# Agent Plugins website

Documentation site for the marketplace, built on [Starlight](https://starlight.astro.build/) (NL default `/nl/`, EN `/en/`, search with Pagefind, light and dark theme). Published to GitHub Pages at `/agent-plugins/`.

```
npm install
npm run dev      # http://localhost:4321/agent-plugins/ (regenerates content pages when sources change)
npm run build    # generates content pages, then builds to dist/
npm run preview
```

## How it is put together

- `scripts/generate-content.mjs` writes all pages to `src/content/docs/{nl,en}/` (gitignored) before every dev/build, from the single sources of truth:
  - `../plugins/*/skills/*/SKILL.md` -> one page per skill (frontmatter and body, English source text)
  - `src/data/planned-skills.json` -> one page per planned skill (codebase-modernization)
  - `../GLOSSARY.md` -> glossary page
  - `src/i18n/nl.ts`, `en.ts` -> home, plugin and flow pages (same keys in both languages)
- `src/lib/flow.ts` holds the flow structure per plugin. It lists only the plugin's own skills (plus follow-up skills from `mattpocock-skills` where a skill hands over to them).
- `src/components/Flow.astro` renders the flow as numbered step cards; `src/styles/tokens.css` maps the house style to Starlight variables, `src/styles/site.css` holds the layout.

Examples on the site use a fictional codebase ("Acme Orders"). The repository is public: no internal names or data.
