# CLAUDE.md

This file guides Claude Code (claude.ai/code) when working in this repository.

## Overview

Backend for a news app: a single Firebase Cloud Function (1st gen, HTTPS) wrapping an Express app that proxies
and reshapes responses from an external news API (Guardian Content API–style: `search` endpoint,
`show-fields`, `api-key` params, `response.results` / `response.content` payloads).

Firebase project: `news-app-ee436` (see `.firebaserc`).

## Layout

All runtime code lives in `functions/` (the Functions source dir). The root `package.json` holds only
unused editor/lint tooling; it is not deployed.

```
functions/
  index.js              Express app + `exports.today` (the only deployed function)
  routes/               Request handlers: get_news.js (GET /api/news), get_article.js (GET /api/article/*path)
                        search_news.js (GET /api/search?q=, min 3 chars), get_sections.js (GET /api/sections),
                        get_top_stories.js (GET /api/top-stories), get_related.js (GET /api/related/*path),
                        get_location_news.js (GET /api/news/location?city=&country=)
  source/news_api.js    Axios call to the external API (callback-style: success/failure/always)
  source/place_tags.js  Finds the upstream tag for a place name (lookups cached 24h)
  mappers/              Map external API payloads to this API's response shape
  security/validator.js API-key middleware (SHA-512 + timingSafeEqual against NEWS_APP_API_KEY)
  util/cache.js         In-memory response cache middleware (memory-cache), keyed on path,
                        and all query params except api_key (sorted)
  util/feed_query.js    Shared feed params (paging, dates, section, orderBy): validation middleware + mapping
  util/country.js       ISO country code -> upstream name, section and tag prefixes
  util/constants.js     Network config and error strings (reads env vars)
  util/uuid.js          uuid v4 wrapper (each news item gets a fresh `itemId`)
```

Request flow: `checkApiKey` → `cache(1800s)` → route → `source.getNewsDataFromExternalSite` → mapper → JSON.

## Configuration / secrets

Not committed (gitignored; template in `functions/.env.example`): `functions/.env` (loaded automatically by the Firebase CLI on deploy and by the
emulator). The Admin SDK is initialized with Application Default Credentials (no service-account key file):
the runtime service account when deployed, the emulator's credentials locally.

Env vars read:
- `NEWS_APP_API_KEY` – key clients must pass as `?api_key=`
- `NEWS_APP_EXTERNAL_API_KEY` – key sent upstream as `api-key`
- `EXTERNAL_API_BASE_URL` – upstream base URL (must end with `/`; paths are concatenated directly)
- `NEWS_APP_PROJECT_ID` – used to build the admin `databaseURL`

## Commands

Run from `functions/`:

```
npm install
npm run lint        # eslint . (also runs as Firebase predeploy; failures block deploy)
npm run serve       # functions emulator only
npm run emulator    # all emulators (functions 5001, firestore 8080, database 9000, UI)
npm run deploy      # firebase deploy --only functions
npm run logs
```

There is no test suite (`firebase-functions-test` is installed but unused).

## Conventions and gotchas

- CommonJS throughout (`require` / `exports.x`). Node 22 runtime (`engines.node`).
- ESLint 10 flat config in `functions/eslint.config.js`, extending `eslint-config-google` via `FlatCompat`.
  Double quotes, trailing commas on multiline, 2-space indent, semicolons, max-len 80
  (use `// eslint-disable-next-line max-len` as existing code does when unavoidable).
- Import Functions as `require("firebase-functions/v1")`. The package root now exports the 2nd-gen API;
  switching `today` to it would make Firebase attempt an unsupported gen1→gen2 upgrade on deploy.
- Use the modular Admin SDK (`firebase-admin/app` etc.). firebase-admin v14 removed the namespaced
  `admin.credential` / `admin.initializeApp` API.
- Express 5: wildcard routes need a name (`/api/article/*path`, not `/api/article/*`). The article handler
  derives the upstream path from `req.path.split("/").slice(3)`, so keep the `/api/article/` prefix in sync.
  Same for `/api/related/`.
- `today` is capped with `maxInstances: 5` to limit cost from traffic spikes and abuse.
- The upstream key is limited to 500 requests/day and 60/minute. Keep per-client values out of the cache key.
- `uuid` v14 is ESM-only; `require("uuid")` works because Node ≥22.12 supports `require(esm)`.
- The cache is per-instance memory (not shared across instances) with a 30-minute TTL. Its key covers every
  query param, so new params need no cache changes. Only 2xx responses are cached.
- Errors from upstream are logged with `functions.logger.error` and returned to the client as 400 with a
  generic message from `util/constants.js`.
