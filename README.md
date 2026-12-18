# Pedro Barbosa — portfolio

UX Engineer portfolio. React + Vite, terminal look, light/dark themes. Content lives in JSON so text and projects can be edited from GitHub without touching the layout.

- **Edit text, add or hide a project:** see [CONTENT.md](CONTENT.md).
- **Run locally:** `npm install` then `npm run dev` (http://localhost:5173).
- **Build:** `npm run build` (checks the content first, then builds to `dist/`).
- **Deploy:** Vercel, automatic on every push to `main`. `vercel.json` sends every route to the app so `/projects/<slug>` links work on refresh.

## Structure

```
content/            all text (site.json + one JSON per project)
public/             images (public/projects/<slug>/…) and favicon
scripts/            check-content.mjs: validates content before each build
src/
  pages/            Home, CaseStudy, NotFound
  components/       Intro, ProjectCard, shared UI
  blocks/           section blocks used by case studies (Blocks.jsx, Interactive.jsx)
  lib/              content loader, theme, motion helpers, **bold**/==mark== formatter
  styles.css        design tokens and all styles
```

## Accessibility

- Every image has alt text (the build fails without it).
- Interactive targets are at least 44×44 px; visible focus ring everywhere; skip link.
- `prefers-reduced-motion` turns off the intro, the typing effects, the blinking caret and transitions; text appears in full.
- Typing terminals also expose their full text to screen readers; tabs support arrow keys.
- The intro plays once per browser session (replay: `./intro --replay` in the footer; Esc skips it).

## Terminal commands (Home)

`help`, `whoami`, `ls projects`, `open <project>` (highlights the card), `cd <project>` (opens the case study), `contact`, `theme`, `clear`. The project names come from `content/projects/index.json`.
