const NETWORK = {
  BASE_URL: process.env.EXTERNAL_API_BASE_URL,
  EXTERNAL_API_KEY: process.env.NEWS_APP_EXTERNAL_API_KEY,
  SEARCH_API: "search",
  FEED_ERROR: "Ooops! Could not fetch news feed!",
  ARTICLE_ERROR: "Ooops! Could not fetch the object you requested!",
};

exports.NETWORK = NETWORK;
