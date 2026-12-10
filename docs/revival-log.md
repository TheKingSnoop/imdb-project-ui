# SeenIt revival log

A record of how we brought SeenIt back to life in December 2026: what we did in each phase, and why. Add to it as later phases land.

SeenIt is a personal learning project, so we choose the simple option unless there's a reason not to.

**Live:** https://seenit-7z4o.onrender.com (API: https://seenit-api-12ma.onrender.com)

## The project at a glance

| Part | Repo | Stack |
|---|---|---|
| Frontend | [imdb-project-ui](https://github.com/TheKingSnoop/imdb-project-ui) | React 18 (Create React App), Material UI, React Router |
| API | [seen_it_api](https://github.com/TheKingSnoop/seen_it_api) | Node, Express, Mongoose, JWT login |
| Database | MongoDB Atlas | Database `seen_it_db` |
| Movie data | [TMDB](https://www.themoviedb.org/) | v3 API key, called only from the API |

**Workflow:**
- `develop` is the source of truth in both repos. Work happens on a branch, goes through a PR into `develop`, and a sibling reviews it. Squash and merge is fine for these PRs.
- **Releasing** is a PR from `develop` into `main`, merged with a **merge commit** (not squash). Render deploys `main` automatically.
- A merge commit keeps `develop`'s history inside `main`, so the next release PR shows only new changes. Squashing would make `main` and `develop` drift apart.

## Phases

| Phase | What | Status |
|---|---|---|
| 0 | Choose a baseline and how we'll work | Done |
| 1 | Get both apps running locally | Done |
| 2 | Tidy up dead code, dependencies and docs | Done (with phase 1) |
| 3 | Security fixes | Done |
| 4 | Deploy to Render | Done |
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

### Phase 3: Security fixes

**Branch:** `fix/auth-security` in both repos. Both PRs have to be merged together, because the API now requires tokens that the old UI didn't send.

**What we fixed**

| Problem | Fix |
|---|---|
| **Any visitor could crash the API.** In Express 4, an error inside an `async` route (for example a malformed id like `/watchlist/getWatchList/not-an-id`) went unhandled, and Node stops the process when that happens. | We upgraded to Express 5, which passes those errors to an error handler. A bad id now returns `400`, any other error returns `500`, and the server stays up. |
| Signup returned the new user, including their password hash. | Signup now returns only `success`, `userId` and `username`. The profile-update response also leaves out the password. |
| Login said "user not found" or "incorrect credentials", which revealed whether an email was registered. | Both cases now say "Incorrect email or password". |
| `PATCH /auth/update-profile/:id` and `PATCH /review/updateMyReview/:id` had no login check. | Both need a token now, and only work on the user's own profile or review. The UI sends the token for both. |
| `PUT /user/:id` and `DELETE /user/:id` let anyone edit or delete any account. | We removed them, since the UI never used them. If we want an "edit account" or "delete account" feature later, we'll build it with auth from the start. |
| `addMovie` (seen movies and watchlist) trusted a `user_Id` in the request body, so a user could add items to someone else's list. | The user id now always comes from the login token. |
| The movie and watchlist deletes only needed *a* token, so any logged-in user could delete anyone's items by id. | They only delete items owned by the logged-in user. The movie delete removes the reviews linked to the movie, instead of trusting the review id in the URL. |
| The title filter used raw user input as a regex, so a crafted search could make the database very slow (ReDoS). | Special characters are escaped, so the input is matched as plain text. |

**What we left on purpose**
- Reading other users' movies, watchlists and the user list stays public (some of it behind a login). That's how the Users pages work.
- The login token is stored in a cookie that JavaScript can read, and lasts 2 hours. An `httpOnly` cookie would be safer, but it's a bigger change to how login works across both apps. It's a candidate for Phase 5.
- There's no rate limiting on login. That's fine at our scale, and could be added later.

**How we checked it**
- A script created two users and checked that user A could not add, edit or delete user B's data, and that requests without a token are rejected.
- It also checked that a malformed id doesn't crash the API, that regex characters in the filter are treated as plain text, and that the removed routes return 404.
- All 21 checks passed. The test users and their data were then deleted.

### Phase 4: Deploy to Render

**Branch:** `chore/render-deploy` in both repos. Released to `main` and live since 10 December 2026.

**Live services**

| Piece | URL |
|---|---|
| UI | https://seenit-7z4o.onrender.com |
| API | https://seenit-api-12ma.onrender.com (health check: `/health`) |

Render adds a random suffix (`-7z4o`, `-12ma`) to a service's URL when the plain name is already in use on Render.

**How it fits together**

| Piece | Render service | Notes |
|---|---|---|
| API | Web Service `seenit-api`, free plan, Frankfurt | Sleeps after 15 minutes with no traffic and takes about a minute to wake. |
| UI | Static Site `seenit` | Free and always on. A rewrite rule sends every path to `index.html` so React Router works. |
| Database | MongoDB Atlas, free tier | Unchanged. |

Each repo has a `render.yaml` (a Render "Blueprint") that describes its service. Changes to the config get reviewed in a PR like any other code. Secrets are never in the file: values marked `sync: false` are typed into the Render dashboard.

**Decisions**
- **Render deploys from `main`.** Day-to-day work still goes into `develop`. A release is a PR from `develop` into `main`, and Render deploys it automatically.
- **Region: Frankfurt**, the closest to the UK. A service's region can't be changed after it's created.
- **Node 26**, read from `.nvmrc`. Render's default would be Node 24.
- **CORS:** the API only accepts browser requests from the addresses in `CLIENT_ORIGIN`. When that's unset, as in local development, it accepts any origin.
- **`SECRET` is generated by Render.** Anyone logged in on the old deployment would have to log in again, which is fine because tokens only last 2 hours anyway.
- **The 8 `useEffect` lint warnings** would fail a build run with `CI=true`.
  - `App.js` and `Users.js` are fixed properly.
  - The other 5 are run-on-load effects, now marked as deliberate with a comment. Their fetch functions are recreated on every render, and `cookies.get()` returns a new object each time, so adding them as dependencies would refetch in an endless loop.
  - The proper fix is a refactor of how pages load data, planned for Phase 5.

**Deploy steps (one-off)**

1. **Atlas network access.** Render's free plan has no fixed IP address. In Atlas, go to *Network Access* → *Add IP Address* and add `0.0.0.0/0` (allow from anywhere). The database is then protected by its username and password alone, so make sure that password is long and random.
2. **Release to `main`.** Merge the `chore/render-deploy` PRs into `develop`, then open and merge a PR from `develop` into `main` in each repo.
3. **Create the API.** In Render, go to *New* → *Blueprint*, connect GitHub, choose `seen_it_api` and apply it. When asked, fill in:
   - `CONNECTION_STRING` and `API_KEY` (the same values as your local `.env`);
   - `CLIENT_ORIGIN`: leave it blank for now.

   Wait for the deploy to finish, then open `https://<api-url>/health`. It should show `{"status":"ok"}`.
4. **Create the UI.** *New* → *Blueprint* again, this time choosing `imdb-project-ui`. Set `REACT_APP_API_URL` to the API's URL from step 3, with no trailing slash.
5. **Connect them.** In the API service's *Environment* settings, set `CLIENT_ORIGIN` to the UI's URL from step 4, with no trailing slash. Saving it redeploys the API.
6. **Smoke test on the live site:**
   - sign up and log in;
   - add a movie and edit its review;
   - add to and remove from the watchlist;
   - update your profile;
   - open another user's page;
   - refresh on `/mymovies` (this checks the rewrite rule).

**Good to know**
- The first visit after a quiet spell is slow, because the API has to wake up. That's the trade-off for the free plan.
- The free plan gives 750 instance hours a month per workspace. That's enough to run one service around the clock.
- `REACT_APP_API_URL` is baked into the UI when it's built. If the API's URL changes, set the new value in Render and redeploy the UI.

**How we checked the live deployment**
- The UI loads, and refreshing on `/mymovies` works (the rewrite rule).
- The UI's built code points at the live API.
- `/health` is OK, TMDB returns movies, and the existing users are there (so Atlas is connected).
- A malformed id returns 400 and the API stays up.
- **CORS:** the first check showed the API accepting requests from *any* origin, because `CLIENT_ORIGIN` hadn't been set yet (step 5). Once it was set, `https://example.com` got no permission and the UI's address did. **Lesson:** a value left blank during setup is easy to forget, so check it afterwards.
- We ran the full smoke test (step 6) on the live site, and it passed.

### Phase 5: Optional extras (later)

- Move from Create React App to Vite.
- Add a few API tests.
- Add a GitHub Actions check that the build passes.
- Revisit the carousel design.
- Refactor page data loading so the `useEffect` dependencies are correct, for example with a small custom hook.
- Keep the login token in an `httpOnly` cookie instead of one JavaScript can read.
- Show a "waking up the server" message while the free API spins up.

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
