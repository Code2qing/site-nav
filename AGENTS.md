# Repository Guidelines

## Project Structure & Module Organization
This repository is a static frontend project with configuration-driven content.

- `index.html`: page skeleton and script/style entry points.
- `assets/styles.css`: all visual styles, layout, responsive rules, and animations.
- `assets/app.js`: rendering, filtering, favorites, recent visits, and localStorage logic.
- `config/sites.config.js`: editable site data source (`meta`, `preferences`, `sections`).
- `docs/requirements.md`: product scope and functional requirements.
- `README.md`: quick start and usage notes.

Keep data updates in `config/sites.config.js`; avoid hardcoding links in `assets/app.js`.

## Build, Test, and Development Commands
No build step is required.

- `cd personal-site-hub && python3 -m http.server 8080`
Serves the site locally at `http://localhost:8080`.
- `node --check assets/app.js`
Checks JavaScript syntax for app logic.
- `node --check config/sites.config.js`
Checks configuration file syntax.
- `rg "pattern" .`
Fast project-wide search for refactors and audits.

## Coding Style & Naming Conventions
- Use 2-space indentation for HTML, CSS, and JavaScript.
- Prefer plain ES6+ JavaScript; avoid adding frameworks unless explicitly approved.
- Use `kebab-case` for section IDs and stable link IDs in config (example: `business-systems`, `wk-liveclass-api`).
- Keep functions small and focused; prefer descriptive names like `filterSites`, `trackRecent`.
- Preserve ASCII by default unless file content already requires non-ASCII text.

## Testing Guidelines
There is no automated test suite yet. Before opening a PR:

1. Run both syntax checks above.
2. Manually verify in browser:
   - search/filter behavior
   - favorite toggling and recent ordering
   - responsive layout on desktop and mobile widths
3. Confirm config edits render correctly after refresh.

## Commit & Pull Request Guidelines
No local Git history is included in this directory, so follow Conventional Commits:

- `feat: add grouped links for personal domains`
- `fix: handle empty tags in site cards`
- `docs: update configuration examples`

PRs should include:
- concise change summary
- affected files/sections
- screenshots or short GIFs for UI changes
- manual verification steps performed

## Security & Configuration Tips
- Do not commit credentials, tokens, or private endpoints to `config/sites.config.js`.
- Treat this repo as public-facing static content; only store non-sensitive URLs and labels.
