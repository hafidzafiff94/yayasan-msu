# Yayasan MSU

Static website prototype for Yayasan MSU, published with GitHub Pages. The site has no package manager, build step, or server-side runtime.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html` | Page content, primary styles, and main site behavior |
| `interactions.js` / `interactions.css` | Filters, donation preview, mobile view toggle, and interaction styles |
| `entry-animation.js` / `entry-animation.css` | Welcome animation behavior and presentation |
| `yayasan-entry.mp4` | Welcome animation video |
| `.github/workflows/static.yml` | GitHub Pages deployment workflow |

Keep asset references relative to the repository root so they work both in local preview and at the GitHub Pages project URL.

## Local development

Serve the repository over HTTP from its root:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>. Serving over HTTP lets the browser load JavaScript modules and the video asset as expected.

To test the welcome animation again in the same browser tab, clear its session flag in the developer console:

```js
sessionStorage.removeItem('yayasan-msu-entry-seen-v7');
location.reload();
```

The intro is intentionally skipped when the browser requests reduced motion. If autoplay is blocked, the intro remains open and offers a **Play animation** button; **Skip animation** remains available.

## Checks

There is no automated test suite or build step. Before submitting changes, check JavaScript syntax and whitespace:

```sh
node --check entry-animation.js
node --check interactions.js
git diff --check
```

For visual changes, also check the page at desktop and mobile viewport widths.

## Deployment

Pushing to `main` starts the **Deploy static content to Pages** workflow. It publishes the repository root. The workflow can also be started manually from the GitHub Actions tab.
