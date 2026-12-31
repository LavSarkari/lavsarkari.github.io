# Lav Sarkari — Portfolio (Pure HTML / CSS / JS)

A zero-framework, zero-build-step personal portfolio crafted in pure HTML, CSS, and JavaScript. Designed to outperform generic React templates with 60fps canvas animation, custom magnetic cursor, spotlight cards, 3D tilt, a real 52-week GitHub contribution heatmap, interactive repository explorer, and a built-in CLI terminal.

## Files

- `index.html` — Semantic structure, sections, modal, terminal, and SEO metadata
- `styles.css` — Cyber-noir editorial obsidian design system, fluid typography, animations, and responsive breakpoints
- `app.js` — Interactive Canvas2D field, magnetic cursor, spotlights, repo search/filter/sort, terminal shell, and optional live GitHub API sync
- `data.js` — Real GitHub snapshot (pinned repos, 48 original public repos, 52-week heatmap, and stats) with **no tokens or secrets** exposed

## Deploy Anywhere in Seconds

- **Vercel**: Import this folder (or push to a repo) with Framework Preset `Other` and no build command.
- **GitHub Pages**: Push to `LavSarkari/lavsarkari.github.io` and enable Pages from the `main` branch root.
- **Local Preview**: Open `index.html` directly, or run `npx serve .` / `python -m http.server 8080`.

## Keyboard Shortcuts

- `~` or `` ` `` — Toggle interactive terminal
- `/` — Focus repository search
- `Esc` — Close modal or terminal
- `Tab` / `↑` / `↓` — Terminal autocomplete & history

## Refreshing Your GitHub Snapshot

Public stats (`public_repos`, `followers`) refresh automatically in the browser via the unauthenticated GitHub REST API. To regenerate the full `data.js` (including the 52-week contribution heatmap and pinned repos), query GitHub GraphQL via `gh api` locally without ever putting your access token in frontend code.
