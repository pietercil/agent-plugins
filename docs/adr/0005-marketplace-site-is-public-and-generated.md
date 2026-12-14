# The marketplace site is public, generated from the plugin sources, and published with GitHub Pages

The marketplace has a documentation site in `website/` (Astro Starlight, Dutch by default and English) that explains the plugins and their flow: which skill to use when. The skill pages, the glossary and the plugin overview are generated at build time from the `SKILL.md` files, `GLOSSARY.md` and a small file of planned skills, so the site cannot drift from the plugins. A GitHub Actions workflow builds it and publishes it to GitHub Pages from `main`. The repository is public, so the site is public too: it holds no internal names or data, and its examples use a fictional codebase.

This does not conflict with [ADR 0001](0001-docs-as-markdown-in-the-repo.md). That decision is about the Documentation Set of a project that installs our plugins, which stays Markdown in the project repository. The site documents the marketplace and its plugins, not a project.

## Considered Options

- **Hand-written pages**: rejected. They would drift from the `SKILL.md` files, which is the problem the plugin exists to solve.
- **README only**: rejected for now. Teams choosing a skill need the flow, navigation and search that a README cannot give. Revisit if the site turns out to be unused.
- **Private or internal hosting**: rejected. The repository is already public and holds nothing internal, and Pages costs nothing to run.

## Consequences

Everything added to the site is public, so nothing internal goes in: no names of client systems, projects or findings, also not as an example. The skill texts stay English because that is their source; the explanation pages are Dutch and English. Pages must be switched to the "GitHub Actions" source once in the repository settings.
