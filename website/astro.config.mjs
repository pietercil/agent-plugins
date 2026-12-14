import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://pietercil.github.io',
  base: '/agent-plugins/',
  trailingSlash: 'always',
  // Starlight only creates /nl/ and /en/; send the site root to the default language.
  redirects: { '/': '/agent-plugins/nl/' },
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'Agent Plugins',
      description: 'Claude Code plugins for software teams.',
      logo: { src: './src/assets/mark.svg', alt: 'Pietercil' },
      favicon: '/mark.svg',
      defaultLocale: 'nl',
      locales: {
        nl: { label: 'Nederlands', lang: 'nl' },
        en: { label: 'English', lang: 'en' },
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/pietercil/agent-plugins' }],
      customCss: ['./src/styles/tokens.css', './src/styles/site.css'],
      head: [
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' } },
        {
          tag: 'link',
          attrs: { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Manrope:wght@400;500;600;700;800&display=swap' },
        },
      ],
      sidebar: [
        { label: 'Flow', slug: 'flow' },
        {
          label: 'Plugins',
          items: [{ slug: 'plugins/ship-of-theseus' }, { slug: 'plugins/codebase-modernization' }],
        },
        {
          label: 'Skills',
          items: [
            { label: 'ship-of-theseus', items: [{ autogenerate: { directory: 'skills/ship-of-theseus' } }] },
            { label: 'codebase-modernization', collapsed: true, items: [{ autogenerate: { directory: 'skills/codebase-modernization' } }] },
          ],
        },
        { label: 'Begrippen', translations: { en: 'Glossary' }, slug: 'glossary' },
      ],
      components: { Footer: './src/overrides/Footer.astro' },
    }),
  ],
});
