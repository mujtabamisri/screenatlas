# ScreenAtlas design direction

ScreenAtlas borrows its visual language from a late-night cinema program. Oversized ivory type, cobalt controls, and a projection-booth photograph frame a practical directory. The primary goal is to help visitors find and save streaming resources in a few clicks. The public audience uses the directory without an account.

## Sections and routes

- Home opens with the cinema hero and a direct route into the directory.
- Explore contains the live directory, including search, sections, feature shortcuts, access filters, and Spotlight.
- Field guide explains the catalog in three scroll-driven chapters using a sticky panel.
- FAQ explains listings, saved preferences, and Spotlight.
- Saved is a separate hash route for the visitor’s bookmarks.
- Footer links credit Mujtaba Ali Misri and identifies the catalog source.

## Tokens

The visual and motion tokens live in `src/theme.css` and map to Tailwind utilities through its theme declaration. Dark uses midnight blue, slate surfaces, ivory copy, and periwinkle accents. Light uses off-white, pale blue surfaces, graphite text, and deep cobalt. Teal confirms actions and rose indicates errors. Space uses a 4px unit with larger steps at 16, 24, 40, and 64px. Corners use 8, 16, and 24px. Shadow and glass blur have named tokens. Space Grotesk leads headlines and Inter serves body and controls, with system fallbacks.

| Token | Value | Role |
| --- | --- | --- |
| Fast | 120ms | Press and focus feedback |
| Base | 220ms | Route, filter, and control transitions |
| Slow | 600ms | Section reveals and menus |
| Hero | 1100ms | Headline and entrance |
| Stagger | 70ms | Headline, nav, and card entrances |
| Expo out | cubic-bezier(.16,1,.3,1) | Headline and expansion |
| Cubic out | cubic-bezier(.22,.61,.36,1) | Controls |
| Quart in-out | cubic-bezier(.77,0,.175,1) | Ambient loops |
| Spring | stiffness 300, damping 26 | Magnetic button return |

Native CSS and browser observers drive motion. The route uses View Transitions where available with a CSS entrance fallback. Reduced motion disables spatial motion, autoplay loops, and pointer following.

## Screenshot reviews

Each round captured the hero and directory at 1440px, 768px, and 390px using production Chromium. Captures are in `docs/screenshots/`.

1. **Initial build.** The desktop image and headline had enough contrast and the grid read well at 1440px and 768px. On 390px, the section chips occupied much of the viewport, and the cinema photo was barely visible. Replaced the mobile section chips with a labeled selector and adjusted the crop and scrim.
2. **Mobile layout.** The selector brought the first result into view. The search placeholder clipped and the hero still occupied too much space. Shortened the placeholder and mobile hero, tightened the desktop lead, and reduced the cost of counting up stats.
3. **Final refinement.** The directory heading was still clipped at the bottom of the desktop landing capture, and the tablet hero delayed the directory entry. Reduced the desktop section gap and tablet hero height. Deferred listing cards until the directory approaches the viewport, preserving the reading order and result totals.
