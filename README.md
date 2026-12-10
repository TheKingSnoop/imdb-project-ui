# SeenIt

**Live:** https://seenit-7z4o.onrender.com

Keep track of the movies you've seen, review them, build a watchlist and see what other users are watching. Movie data comes from [TMDB](https://www.themoviedb.org/).

Built with React (Create React App) and Material UI. The backend lives in [seen_it_api](https://github.com/TheKingSnoop/seen_it_api).

See [docs/revival-log.md](docs/revival-log.md) for how we revived the project in 2026 and what comes next.

## Run it locally

Start the API first (see its README), then:

```sh
fnm use            # picks up the Node version from .nvmrc
npm install
npm start
```

The app opens on http://localhost:3000 and talks to the API at http://localhost:3001.

## Environment variables

| Name | What it is |
|---|---|
| `REACT_APP_API_URL` | Full URL of the API, no trailing slash. Defaults to `http://localhost:3001`. |

Only set this to point at a different API, for example a deployed one. Copy `.env.example` to `.env` to do that. Create React App bakes these values in at build time, so restart `npm start` after changing one.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server with hot reload |
| `npm run build` | Production build into `build/` |
