const NETWORK = {
  BASE_URL: process.env.EXTERNAL_API_BASE_URL,
  EXTERNAL_API_KEY: process.env.NEWS_APP_EXTERNAL_API_KEY,
  SEARCH_API: "search",
  FEED_ERROR: "Ooops! Could not fetch news feed!",
  ARTICLE_ERROR: "Ooops! Could not fetch the object you requested!",
  SEARCH_ERROR: "Ooops! Could not fetch search results!",
  SEARCH_QUERY_REQUIRED: "param q is required!",
  SEARCH_QUERY_TOO_SHORT: "param q must be at least 3 characters!",
};

exports.NETWORK = NETWORK;
