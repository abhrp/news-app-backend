const NETWORK = {
  BASE_URL: process.env.EXTERNAL_API_BASE_URL,
  EXTERNAL_API_KEY: process.env.NEWS_APP_EXTERNAL_API_KEY,
  SEARCH_API: "search",
  SECTIONS_API: "sections",
  TAGS_API: "tags",
  FEED_ERROR: "Ooops! Could not fetch news feed!",
  ARTICLE_ERROR: "Ooops! Could not fetch the object you requested!",
  SEARCH_ERROR: "Ooops! Could not fetch search results!",
  SEARCH_QUERY_REQUIRED: "param q is required!",
  SEARCH_QUERY_TOO_SHORT: "param q must be at least 3 characters!",
  SECTION_INVALID: "param section is invalid!",
  ORDER_BY_INVALID: "param orderBy must be newest, oldest or relevance!",
  SECTIONS_ERROR: "Ooops! Could not fetch sections!",
  TOP_STORIES_ERROR: "Ooops! Could not fetch top stories!",
  EDITION_INVALID:
    "param edition must be uk, us, au, europe or international!",
  RELATED_ERROR: "Ooops! Could not fetch related articles!",
  LOCATION_ERROR: "Ooops! Could not fetch news for this location!",
  LOCATION_REQUIRED: "param city or country is required!",
  CITY_INVALID: "param city must be at least 2 characters!",
  COUNTRY_INVALID: "param country must be a 2-letter ISO country code!",
};

exports.NETWORK = NETWORK;
