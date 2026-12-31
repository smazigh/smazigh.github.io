import { defineConfig, fontProviders } from 'astro/config';
import { readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';

const site = readFileSync(new URL('./content/site.yaml', import.meta.url), 'utf8').match(/^url:\s*(\S+)/m)[1];
const font = (name, cssVariable, files, fallbacks) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks,
  options: {
    variants: files.map(([weight, file]) => ({ weight, style: 'normal', src: [`./src/assets/fonts/${file}.woff2`] })),
  },
});

export default defineConfig({
  site,
  base: process.env.BASE || '/',
  compressHTML: true,
  redirects: { '/posts/[slug]': '/articles/[slug]' }, // where articles lived on the old site
  build: { assets: 'assets', format: 'file', inlineStylesheets: 'always' },
  image: { layout: 'none' },
  markdown: {
    processor: satteri({ features: { gfm: { footnotes: { label: 'Sources', backContent: '↑' } } } }),
    shikiConfig: { theme: 'vitesse-dark' },
  },
  fonts: [
    font('Reem Kufi', '--reem', [[600, 'reem']], ['Trebuchet MS', 'sans-serif']),
    font(
      'Instrument Sans',
      '--sans',
      [
        [400, 'inst'],
        [700, 'inst-bold'],
      ],
      ['system-ui', 'sans-serif'],
    ),
  ],
  vite: {
    css: { transformer: 'lightningcss' },
    build: { cssMinify: 'lightningcss', modulePreload: { polyfill: false } },
  },
  devToolbar: { enabled: false },
});
