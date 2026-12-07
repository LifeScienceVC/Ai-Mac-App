# My App

Your own app with the Hermes classic ("Nous", light) look and layout, and no backend. Edit freely.

```
npm install
npm run dev        # browser: http://127.0.0.1:5180
npm run app:dev    # Mac window (Electron, hidden titlebar + sidebar vibrancy), live reload
npm run app        # build, then open the Mac window
```

- Sidebar rows: `src/pages.tsx` (add an entry, it appears in the sidebar and opens its `view`).
- Layout and behaviour: `src/App.tsx`. Look: `src/styles.css` (palette = repo's `nous` theme, top of file).
- Dimensions were measured from a screenshot of the real app.

## Hermes + Claude (Mac app only: `npm run app:dev`)

- **Bots tab:** each agent chats through the Hermes API server on this Mac (`http://127.0.0.1:8642/v1`, set `baseUrl` per agent in `src/agents.ts`). If you set `API_SERVER_KEY`, click the plug in the sidebar footer and paste it.
- **Claude tab:** lists every Claude Code chat on this Mac (`~/.claude/projects`), opens its history, and continues it with `claude --resume`. "New Claude chat" starts one. It uses the `claude` CLI you are already logged into, so it runs on your subscription, no API key.
- **claude.ai** (Claude tab): a real claude.ai window on your own login, so you can continue any claude.ai chat there. Anthropic offers no official way to read or continue those from another app, so this embeds the site and does not scrape it.

## Build the Mac app

```
npm install
npm run dist      # makes release/My App-0.1.0-arm64.dmg (and a .zip)
```

Open the dmg, drag **My App** to Applications. It is unsigned, so the first launch needs right-click, Open.
Rename the app in `package.json` (`productName` and `build.productName`); the icon is `build/icon.png`.
Build on the Mac itself; Mac apps cannot be built from Linux.
