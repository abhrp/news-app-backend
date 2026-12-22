# news-app-backend

Backend for a news app. It is a single Firebase Cloud Function (`today`) that wraps an
Express app. The app fetches news from an external API (Guardian Content API style),
reshapes the responses and caches them.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | [`/api/news`](#get-apinews) | Paginated news feed |
| GET | [`/api/news/location`](#get-apinewslocation) | News for a city or country |
| GET | [`/api/search`](#get-apisearch) | Search news by term |
| GET | [`/api/sections`](#get-apisections) | List of news sections |
| GET | [`/api/top-stories`](#get-apitop-stories) | Editors' picks and most viewed |
| GET | [`/api/related/<id>`](#get-apirelatedid) | Articles related to one article |
| GET | [`/api/article/<id>`](#get-apiarticleid) | Full content of one article |

Base URLs:

- Deployed: `https://us-central1-news-app-ee436.cloudfunctions.net/today`
- Local emulator: `http://127.0.0.1:5001/news-app-ee436/us-central1/today`

### Common to all routes

**Authentication.** Every request needs the `api_key` query parameter.

| Case | Status | Body |
|---|---|---|
| `api_key` missing | 400 | `{"message": "param api_key is required!"}` |
| `api_key` wrong | 401 | `{"message": "Authentication failed!"}` |

**Caching.** Successful responses are cached in memory for 30 minutes, separately for each
function instance. The cache key is made of the path and all query parameters except
`api_key`, so all clients share cached responses. Errors are not cached.

**Upstream quota.** The external API limits requests per key (500 per day and 60 per minute
for the current key, as reported in its `x-ratelimit-*` response headers). Every request that
is not served from the cache uses at least one.

**Errors.** Errors returned by the route handlers are JSON with a single `message` field.
If the external API fails, the route responds with 400 and a generic message, and the
underlying error is logged.

### GET /api/news

Returns a page of the news feed.

| Query parameter | Required | Default | Description |
|---|---|---|---|
| `api_key` | yes | | Client API key |
| `pageSize` | no | 20 | Items per page |
| `pageNo` | no | 1 | Page number, starting at 1 |
| `fromDate` | no | | Only items from this date on, e.g. `2026-01-01` |
| `toDate` | no | | Only items up to this date, e.g. `2026-01-31` |
| `section` | no | | Only items in this section, see [`/api/sections`](#get-apisections) |
| `orderBy` | no | `newest` | `newest`, `oldest` or `relevance` |

Paging and date values are passed to the external API without validation, so its limits apply.
An unknown `section` gives an empty list.

```sh
curl "$BASE_URL/api/news?api_key=$API_KEY&pageSize=1"
```

Response (200):

```json
{
  "total": 2709403,
  "pages": 2709403,
  "pageSize": 1,
  "currentPage": 1,
  "items": [
    {
      "itemId": "25c4e581-58d8-40cc-9944-db8c31f08329",
      "id": "technology/2026/dec/22/example-article",
      "type": "article",
      "publicationDate": "2026-12-22T07:12:12Z",
      "title": "Example article",
      "url": "https://www.theguardian.com/technology/2026/dec/22/example-article",
      "imageUrl": "https://media.guim.co.uk/example/500.jpg",
      "sectionName": "Technology"
    }
  ]
}
```

| Field | Description |
|---|---|
| `total` | Number of matching items |
| `pages` | Number of pages at this page size |
| `pageSize`, `currentPage` | Paging values used for this response |
| `items[].itemId` | UUID generated for this response. Not stable, so do not store it as a reference |
| `items[].id` | Article id. Pass it to `/api/article/<id>` |
| `items[].type` | Content type, e.g. `article` or `liveblog` |
| `items[].publicationDate` | Publication time (ISO 8601, UTC) |
| `items[].title` | Headline |
| `items[].url` | Article URL on the publisher's website |
| `items[].imageUrl` | Thumbnail URL, or an empty string if there is none |
| `items[].sectionName` | Section display name |

| Error case | Status | Message |
|---|---|---|
| `section` has an invalid format | 400 | `param section is invalid!` |
| `orderBy` not one of the allowed values | 400 | `param orderBy must be newest, oldest or relevance!` |
| External API failure | 400 | `Ooops! Could not fetch news feed!` |

### GET /api/news/location

Returns news about a city or country. At least one of `city` and `country` is required; send
both when possible, so the city can be told apart from others with the same name.

The route does not take coordinates. Clients should turn them into a city and country code
first, for example with the device's geocoder.

| Query parameter | Required | Default | Description |
|---|---|---|---|
| `api_key` | yes | | Client API key |
| `city` | one of the two | | English city, state or region name, at least 2 characters |
| `country` | one of the two | | 2-letter ISO 3166-1 country code, e.g. `FR` |
| `pageSize`, `pageNo`, `fromDate`, `toDate` | no | | Same as [`/api/news`](#get-apinews) |
| `orderBy` | no | `newest` | `newest`, `oldest` or `relevance` |

```sh
curl "$BASE_URL/api/news/location?api_key=$API_KEY&city=Berlin&country=DE"
```

The response is the same as for `/api/news`, plus a `location` object that tells which place
the news is for:

```json
{
  "location": {"name": "Germany", "matchedBy": "country"},
  "total": 13724,
  "pages": 687,
  "pageSize": 20,
  "currentPage": 1,
  "items": []
}
```

The place is chosen in this order:

| `matchedBy` | Meaning |
|---|---|
| `city` | The external API has a topic for the city |
| `country` | No topic for the city, or no city given: news for the whole country |
| `text` | No topic for the place: articles that mention its name in the headline or summary. Less precise |

| Error case | Status | Message |
|---|---|---|
| Neither `city` nor `country` given | 400 | `param city or country is required!` |
| `city` too short or given more than once | 400 | `param city must be at least 2 characters!` |
| `country` not a known code | 400 | `param country must be a 2-letter ISO country code!` |
| `orderBy` not one of the allowed values | 400 | `param orderBy must be newest, oldest or relevance!` |
| External API failure | 400 | `Ooops! Could not fetch news for this location!` |

### GET /api/search

Searches news by term. The response has the same shape as [`/api/news`](#get-apinews).

| Query parameter | Required | Default | Description |
|---|---|---|---|
| `api_key` | yes | | Client API key |
| `q` | yes | | Search term, at least 3 characters after trimming surrounding spaces |
| `pageSize` | no | 20 | Items per page |
| `pageNo` | no | 1 | Page number, starting at 1 |
| `fromDate` | no | | Only items from this date on, e.g. `2026-01-01` |
| `toDate` | no | | Only items up to this date, e.g. `2026-01-31` |
| `section` | no | | Only items in this section, see [`/api/sections`](#get-apisections) |
| `orderBy` | no | `relevance` | `newest`, `oldest` or `relevance` |

URL-encode the search term:

```sh
curl "$BASE_URL/api/search?api_key=$API_KEY&q=climate%20change&pageSize=10"
```

| Error case | Status | Message |
|---|---|---|
| `q` missing, blank or given more than once | 400 | `param q is required!` |
| `q` shorter than 3 characters | 400 | `param q must be at least 3 characters!` |
| `section` has an invalid format | 400 | `param section is invalid!` |
| `orderBy` not one of the allowed values | 400 | `param orderBy must be newest, oldest or relevance!` |
| External API failure | 400 | `Ooops! Could not fetch search results!` |

### GET /api/sections

Returns all sections. Use an item's `id` as `section` in the other routes. Takes no
parameters except `api_key`.

```sh
curl "$BASE_URL/api/sections?api_key=$API_KEY"
```

Response (200):

```json
{
  "total": 82,
  "items": [
    {
      "id": "technology",
      "title": "Technology",
      "url": "https://www.theguardian.com/technology"
    }
  ]
}
```

| Error case | Status | Message |
|---|---|---|
| External API failure | 400 | `Ooops! Could not fetch sections!` |

### GET /api/top-stories

Returns editors' picks and most viewed items, for the front page of an edition or for one
section. The lists are not paginated.

| Query parameter | Required | Default | Description |
|---|---|---|---|
| `api_key` | yes | | Client API key |
| `edition` | no | `uk` | `uk`, `us`, `au`, `europe` or `international` |
| `section` | no | | Section id. If given, `edition` has no effect |

```sh
curl "$BASE_URL/api/top-stories?api_key=$API_KEY&edition=us"
```

Response (200), where the items have the same fields as in [`/api/news`](#get-apinews):

```json
{
  "editorsPicks": [],
  "mostViewed": []
}
```

| Error case | Status | Message |
|---|---|---|
| `section` has an invalid format | 400 | `param section is invalid!` |
| `edition` not one of the allowed values | 400 | `param edition must be uk, us, au, europe or international!` |
| Unknown section or external API failure | 400 | `Ooops! Could not fetch top stories!` |

### GET /api/related/&lt;id&gt;

Returns articles related to one article. `<id>` has the same format as for
[`/api/article/<id>`](#get-apiarticleid).

```sh
curl "$BASE_URL/api/related/technology/2026/dec/22/example-article?api_key=$API_KEY"
```

Response (200), where the items have the same fields as in [`/api/news`](#get-apinews). The
list is empty if there are no related articles:

```json
{
  "items": []
}
```

| Error case | Status | Message |
|---|---|---|
| Unknown id or external API failure | 400 | `Ooops! Could not fetch related articles!` |

### GET /api/article/&lt;id&gt;

Returns the full content of one article. `<id>` is the `id` of an item from `/api/news` or
`/api/search`. It contains slashes; put it in the path as is, without encoding them.

| Query parameter | Required | Description |
|---|---|---|
| `api_key` | yes | Client API key |

```sh
curl "$BASE_URL/api/article/technology/2026/dec/22/example-article?api_key=$API_KEY"
```

Response (200):

```json
{
  "id": "technology/2026/dec/22/example-article",
  "type": "article",
  "sectionId": "technology",
  "sectionName": "Technology",
  "publicationDate": "2026-12-22T07:12:12Z",
  "headline": "Example article",
  "subtitle": "<p>Short summary</p>",
  "byline": "Jane Doe",
  "body": "<p>Article text</p>",
  "bodyText": "Article text",
  "lastModified": "2026-12-22T08:00:00Z",
  "publication": "theguardian.com",
  "imageUrl": "https://media.guim.co.uk/example/500.jpg"
}
```

| Field | Description |
|---|---|
| `id`, `type` | Article id and content type |
| `sectionId`, `sectionName` | Section identifier and display name |
| `publicationDate`, `lastModified` | Publication and last change time (ISO 8601, UTC) |
| `headline` | Headline |
| `subtitle` | Standfirst (summary below the headline), may contain HTML |
| `byline` | Author line |
| `body` | Article body as HTML |
| `bodyText` | Article body as plain text |
| `publication` | Name of the publication |
| `imageUrl` | Thumbnail URL |

Fields the external API does not provide for an article are left out of the response.

| Error case | Status | Message |
|---|---|---|
| Unknown id or external API failure | 400 | `Ooops! Could not fetch the object you requested!` |

## Setup

Requires Node 22 (22.12 or later) and the [Firebase CLI](https://firebase.google.com/docs/cli).

```sh
cd functions
npm install
```

Create `functions/.env` from the example file and fill in the values. It is gitignored;
never commit it.

```sh
cp .env.example .env
```

| Variable | Description |
|---|---|
| `NEWS_APP_API_KEY` | Key that clients send as `api_key` |
| `NEWS_APP_EXTERNAL_API_KEY` | Key for the external news API |
| `EXTERNAL_API_BASE_URL` | Base URL of the external news API, must end with `/` |
| `NEWS_APP_PROJECT_ID` | Firebase project id |

## Commands

Run from `functions/`:

| Command | Description |
|---|---|
| `npm run serve` | Run the function in the local emulator |
| `npm run emulator` | Run all Firebase emulators |
| `npm run lint` | Run ESLint. Also runs before each deploy and blocks it on failure |
| `npm run deploy` | Deploy to Firebase |
| `npm run logs` | Show function logs |

## License

See [LICENSE](LICENSE).
