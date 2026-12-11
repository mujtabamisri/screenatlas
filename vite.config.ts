import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
const owner = process.env.GITHUB_REPOSITORY_OWNER;
const base = process.env.BASE_PATH ?? (
  repository && repository.toLowerCase() !== owner?.toLowerCase() + '.github.io'
    ? '/' + repository + '/'
    : '/'
);
const publicUrl = process.env.SITE_URL ?? (owner ? 'https://' + owner.toLowerCase() + '.github.io' + base : '');

export default defineConfig({
  base,
  plugins: [
    tailwindcss(),
    {
      name: 'screenatlas-metadata',
      transformIndexHtml(html) {
        return html.replaceAll('__SITE_URL__', publicUrl || base);
      },
      generateBundle() {
        if (!publicUrl) return;
        const url = new URL(publicUrl);
        this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + url.href.replaceAll('&', '&amp;') + '</loc></url></urlset>\n'
        });
        this.emitFile({
          type: 'asset', fileName: 'robots.txt',
          source: 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', url).href + '\n'
        });
      }
    }
  ]
});
