# SeenIt revival log

A record of how we brought SeenIt back to life in December 2026: what we did in each phase, and why. Add to it as later phases land.

SeenIt is a personal learning project, so we choose the simple option unless there's a reason not to.

## The project at a glance

| Part | Repo | Stack |
|---|---|---|
| Frontend | [imdb-project-ui](https://github.com/TheKingSnoop/imdb-project-ui) | React 18 (Create React App), Material UI, React Router |
| API | [seen_it_api](https://github.com/TheKingSnoop/seen_it_api) | Node, Express, Mongoose, JWT login |
| Database | MongoDB Atlas | Database `seen_it_db` |
| Movie data | [TMDB](https://www.themoviedb.org/) | v3 API key, called only from the API |

**Workflow:** `develop` is the source of truth in both repos. Work happens on a branch, goes through a PR into `develop`, and a sibling reviews it.

## Phases

| Phase | What | Status |
|---|---|---|
| 0 | Choose a baseline and how we'll work | Done |
| 1 | Get both apps running locally | Done |
| 2 | Tidy up dead code, dependencies and docs | Done (with phase 1) |
| 3 | Security fixes | Next |
| 4 | Deploy to Render | To do |
| 5 | Optional extras | Later |

### Phase 0: Baseline

**Starting point**
- Both repos had a template `.devcontainer` that was never configured.
- Both repos had an unmerged `docker-setup` branch with Dockerfiles, docker-compose, a `render.yaml` and long setup guides.
- The UI's `main` was one commit behind `develop`.

**Decisions**
- `develop` is the source of truth.
- Drop Docker and devcontainers. Render can deploy Node apps directly, and Docker isn't something we want to learn right now. The `docker-setup` branches stay on GitHub for reference; nothing from them was merged.
- Use **fnm** (or nvm) with a `.nvmrc` in each repo, so everyone runs the same Node version.
- Branch and open a PR for every change, so changes get reviewed.

### Phases 1 and 2: Run locally and tidy up

**Branch:** `chore/local-setup-and-cleanup` in both repos.

**What broke, and the fixes**

| Problem | Fix |
|---|---|
| The UI's `npm install` failed: `react-elastic-carousel` only supports React 15–17. | We merged the two elastic carousels into one `MovieCarousel` built on `react-multi-carousel`, which the UI already used. The carousel loads and slides, and we'll revisit its look in detail later. |
| `bcrypt` didn't load: newer npm blocks its native build script. | We switched to `bcryptjs`, which was already installed. It's pure JavaScript and reads the same hash format, so existing passwords still work. |
| Mongoose 8 pulled in a MongoDB driver with a critical security advisory. | We upgraded to Mongoose 9. The schemas now use `new mongoose.Schema(...)`. |
| The API port was hardcoded to 3001, but Render sets its own port. | The port now comes from `process.env.PORT`, falling back to 3001. |
| The UI built every request as `http://${API_HOST}/...`, which breaks once the API runs over HTTPS. | The UI now uses a single `REACT_APP_API_URL` that includes the protocol, with a default of `http://localhost:3001`. The `API_HOST` props are renamed to `API_URL`. |

**What we removed**
- **API:**
  - The `fs` and `https` npm packages. They're empty placeholders; Node has both built in.
  - `bcrypt`, `body-parser` and `cookie-parser`.
  - Commented-out HTTPS and certificate code, and the devcontainer.
- **UI:**
  - The `react-elastic-carousel`, `dotenv`, `styled-components`, `react-slick`, `slick-carousel` and `web-vitals` packages.
  - The testing-library packages, since there are no tests.
  - `MovieContainer.js`, which was never used.
  - `defaultAvatar.html`, a 276 KB saved copy of an MUI docs page.
  - About 25 unused imports and variables, and the devcontainer.

**What we added**
- **Both repos:** `.nvmrc` (Node 26), `.env.example`, a README and a cleaner `.gitignore`.
- **API:** a `GET /health` endpoint and an `npm run dev` script that uses nodemon.

**How we checked it**
- We called every API route against Atlas with a throwaway user: signup, login, profile, movies, reviews and watchlist. Then we deleted the user.
- Routes that need a login reject requests without a token (401).
- The UI's production build and dev server both compile.
- We checked the Home page carousels by hand in the browser.

**Known leftovers**
- There are 8 `react-hooks/exhaustive-deps` lint warnings in `useEffect` calls. They're harmless locally, but a build run with `CI=true` treats warnings as errors. We'll deal with them before deploying.
- Create React App is deprecated. Moving to Vite is an option for phase 5.

### Phase 3: Security fixes (next)

Problems found during phase 1:
- **The signup response includes the user's password hash.**
- **Some routes change data without checking the login token:**
  - `PUT /user/:id` and `DELETE /user/:id`
  - `PATCH /auth/update-profile/:id`
  - `PATCH /review/updateMyReview/:review_Id`
- **Some routes trust a `user_Id` sent by the browser** instead of taking it from the token. As a result, a logged-in user can act on someone else's data.

### Phase 4: Deploy (to do)

The plan is to use Render:
- **API:** a Render Web Service on the free plan. It sleeps when idle, so the first request after a while takes about 30–50 seconds.
- **UI:** a Render Static Site, with a rewrite rule so React Router routes work.
- **Database:** stays on MongoDB Atlas, on the free tier.

We chose Render over AWS because it takes less setup and there's no billing risk. AWS could be a later learning step.

### Phase 5: Optional extras (later)

- Move from Create React App to Vite.
- Add a few API tests.
- Add a GitHub Actions check that the build passes.
- Revisit the carousel design.

## Running locally (short version)

1. **API:**
   ```sh
   cd seen_it_api
   fnm use
   npm install
   cp .env.example .env    # fill in the values
   npm run dev
   ```
2. **UI:**
   ```sh
   cd imdb-project-ui
   fnm use
   npm install
   npm start
   ```
3. Open http://localhost:3000. The API runs on http://localhost:3001.
