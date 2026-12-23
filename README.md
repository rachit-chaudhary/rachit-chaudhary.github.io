# Rachit Chaudhary · Portfolio

A React and Webpack site with eight prerendered pages. The homepage opens directly into the work. The two generative pieces in Design Lab were created for this draft. All demonstrations use sample data.

## Run locally

Use Node.js 22 or 24 and npm in the existing portfolio folder. Keep the existing assets directory, CNAME, .nojekyll and résumé PDF in place. This source update includes the new assets. It depends on the earlier portfolio files, including assets/makear-tour.mp4. If you are transferring it to a separate workstation, merge the update into the project after checking for local edits. Skip the previous patch.

```powershell
npm.cmd ci
npm.cmd start
```

Open [the local site](http://127.0.0.1:4173/). Restart after changing source files. The local build recreates the generated `dist/` directory. It leaves the current root HTML and the PDF alone. Stop the server with Ctrl+C.

## Review and test

- `npm run build` compiles Webpack bundles and renders the eight pages into `dist/`.
- `npm run preview` generates `review/Portfolio-Preview.html`. Open it directly in a browser. It uses hash links for offline navigation. Local demo photography and alternative covers are optional. They appear only when the four private review assets are present. The standard build never includes them.
- `npx playwright install chromium` installs the test browser. Run `npm test` after a build. Use `CHROME_PATH` to select an existing Chromium executable if needed.
- Keep `node_modules/`, `.cache/`, `dist/`, `review/`, `.codex/` and `AGENTS.md` out of version control. Keep private notes and personal data outside public assets.
- Analytics runs only on the configured public hostnames. The offline preview has no analytics.

## Motion and typography

Add a thumbnail object with video and poster filenames in src/content.js for any video project. These clips play inline, muted and looped while visible. Visitors who prefer reduced motion see the poster. Colorbar combines the original campaign questionnaire recording with the try-on cover. The site uses GSAP for the menu, slides, confirmation feedback, image zoom, orbital drawing and shader timing.

The type stack starts with Neue Haas Unica Pro and Helvetica Neue, then falls back to Helvetica, Arial and the system sans-serif. The build uses installed fonts. No commercial font files are bundled.

## Edit the site

| File | Content |
| --- | --- |
| src/content.js | Project order, role, links, summaries and page metadata |
| src/stories.json | Project narratives, evidence and image captions |
| src/Gallery.jsx | Grid, density, filters and album viewer |
| src/common.jsx | Navigation, clock, résumé, email and footer |
| src/App.jsx and src/Experience.jsx | About, career, skills and Contact |
| src/Project.jsx | Project layout, video player and image viewer |
| src/Lab.jsx, src/Studies.jsx and src/flows.js | Interactive studies, shader and prototype decisions |
| src/style.css | Typography, breakpoints, motion and layouts |
| src/render.jsx | Static document, metadata and public Google tag |

## Prepare GitHub Pages locally

When the design is approved, `npm run build:pages` also regenerates the root site.js, licence, stylesheet and HTML pages for the existing Pages layout. Review the diff and run tests. This command does not commit, push, deploy or regenerate the PDF. The PDF needs a separate final review before publication.
