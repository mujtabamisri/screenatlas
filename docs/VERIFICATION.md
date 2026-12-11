# Verification

## Production test

The Vite production build was served under `/screenatlas/`, with generated sitemap and robots metadata for a GitHub Pages-style project URL. Playwright exercised the live catalog, search, filters, Spotlight, empty states, bookmark persistence, Saved route, theme, FAQ, mobile navigation, and reduced motion. The viewport sweep checked horizontal overflow from 360px to 3840px.

## Lighthouse

Local Lighthouse 13.8.0 mobile simulation against the production build.

| Category | Score |
| --- | --- |
| Performance | 99 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

- Largest Contentful Paint: 2.1 s
- Total Blocking Time: 20 ms
- Cumulative Layout Shift: 0
- Production JavaScript: approximately 83 kB gzip including React and the catalog.

Lighthouse results reflect this local run. Physical mobile hardware, Safari, Firefox, sustained frame rate, third-party catalog destinations, and a live GitHub-hosted deployment were outside this verification.
