# Relay

Operational event board that runs entirely in the browser. Opening the site shows an operation already in progress: a large event list, a volume chart for the selected period, and the detail of the selected event. Data is generated on the client. There is no backend, database, or authentication.

![Relay board, with the event list, volume chart, and the selected event](docs/board.jpg)

Live: https://nikolaslopes-relay.vercel.app/

## Scripts

```bash
npm install
npm run dev
npm run check
npm test
npm run build
```

`npm run dev` starts the local app. `npm run check` runs the typecheck, lint, Prettier, and secret scan. `npm test` runs Vitest. `npm run build` writes the static site to `out/`.

Arrow keys move the selection in the filtered list. The search field is in the tab order. Acknowledge and Resolve are stored in `localStorage` and survive a refresh. Pause stops the live feed.

To see the assembly error state, open `/?fault=1`. Retry clears that flag and any unreadable status data in this browser.

## Deploy

Publish the `out/` folder. Production is the static files from that folder.

```bash
npm run build
```

- Vercel: build command `npm run build`, output directory `out`.
- Netlify: build command `npm run build`, publish directory `out`.
- Any static host: upload the contents of `out/` so `index.html` is served at `/`.
