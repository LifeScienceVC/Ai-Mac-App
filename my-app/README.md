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
