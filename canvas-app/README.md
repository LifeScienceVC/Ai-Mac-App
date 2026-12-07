# Canvas

A blank app in the Hermes desktop look: navy canvas, 80px rail, 60px titlebar band, one rounded workspace
frame holding a sidebar panel and a stage. Dark and light. Nothing else is in it.

## Run

```
cd canvas-app
npm install
npm run dev      # http://127.0.0.1:5180
npm run build    # typecheck + production build
```

## Add things

- **A page:** append to `pages` in `src/pages.tsx` (id, label, icon, view). It appears in the rail,
  the sidebar list and the stage automatically.
- **Colours / fonts / sizes:** edit `src/seeds.css` (the few values Hermes' skin supplies) or use the
  `--portal-*` tokens in `src/tokens/` (copied unchanged from `apps/desktop/src/app/redesign/tokens`).
- **Frame look (rail, band, panel, stage):** `src/shell.css`.
- **Brand colour:** set `data-portal-accent="violet|pink|red|orange|yellow|green|cyan"` on `<html>`.

## Where it came from

Tokens, fonts (Oswald, Mona Sans, JetBrains Mono: all OFL) and shell geometry are lifted from
`apps/desktop` (`DESIGN.md`, `portal-shell.css`). It sits outside the pnpm workspace on purpose, so it
cannot disturb Hermes' lockfile. Electron is not included; add it later if you want a native window.
