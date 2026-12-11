# ScreenAtlas

A public directory for streaming sites, video archives, channels, and media tools. Search and filter 182 listings, browse 17 Spotlight picks, or save listings to a collection in your browser.

## Run locally

Use Node.js 22.19 or newer.

```sh
npm ci
npm run dev
```

Vite prints the local URL. To build and serve the static production files locally:

```sh
npm run build
npm run preview
```

The output is in `dist/`. For browser checks, install Playwright Chromium with `npx playwright install chromium`, leave the preview running, then run `npm test` in another terminal. Set `TEST_URL` for an alternate preview URL and `CHROME_PATH` to use an installed Chromium binary.

## Deploy to GitHub Pages

1. Extract the source archive and push its contents to the root of your repository on the `main` branch. Include the hidden `.github` folder.
2. In **Settings → Pages**, choose **GitHub Actions** as the build source.
3. Open **Actions → Deploy ScreenAtlas** and run the workflow if the initial push happened before you enabled Pages. The deployment job links to the published site.

The workflow reads the hosting path and URL from GitHub Pages. It supports project subpaths, user sites, and the custom domain configured in Pages. Saved uses a hash route so direct links and refreshes work on static hosting. For another static host, supply `BASE_PATH` and the full `SITE_URL` with trailing slashes at build time so sitemap and social metadata resolve correctly.

## Project files

- `src/catalog.ts` holds entries, stable IDs, and filter membership. Existing bookmarks use these IDs.
- `src/theme.css` holds the Tailwind theme, CSS tokens, and font declarations.
- `docs/DESIGN.md` records the design and screenshot reviews.
- `docs/VERIFICATION.md` records the production build checks and Lighthouse results.
- `docs/screenshots/final/` contains the hero and directory at 1440px, 768px, and 390px.
- `docs/interaction-demo.mp4` shows search, Spotlight, and Saved in use.

## Next improvements

- Add a catalog maintenance view with last-reviewed dates for links.
- Add portable bookmark import and export.
- Add shareable section and feature filter URLs.

## Credits

Site by [Mujtaba Ali Misri](https://github.com/mujtabamisri) · [Instagram](https://www.instagram.com/mjmisricodes/). Directory listings and feature metadata are sourced from [Video Vault](https://fmhy-video-vault.vercel.app/). Cinema photo from [Unsplash](https://images.unsplash.com/photo-1489599849927-2ee91cede3ba). Inter and Space Grotesk are distributed under the SIL Open Font License via Fontsource.

ScreenAtlas application code is available under the MIT License. Third-party catalog material, fonts, and the photograph retain their respective terms.
