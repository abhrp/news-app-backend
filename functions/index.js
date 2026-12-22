const functions = require("firebase-functions/v1");
const {initializeApp} = require("firebase-admin/app");

const express = require("express");
const app = express();
const validator = require("./security/validator");

// Routes
const news = require("./routes/get_news");
const article = require("./routes/get_article");
const search = require("./routes/search_news");
const locationNews = require("./routes/get_location_news");
const sections = require("./routes/get_sections");
const topStories = require("./routes/get_top_stories");
const related = require("./routes/get_related");
const cache = require("./util/cache");
const {checkFeedQuery} = require("./util/feed_query");

// Uses Application Default Credentials: the runtime service account when
// deployed, and the emulator's credentials locally.
initializeApp({
  databaseURL: `https://${process.env.NEWS_APP_PROJECT_ID}.firebaseio.com`,
});

app.use(validator.checkApiKey);

app.use(cache.cache(1800));

app.get("/api/news", checkFeedQuery, news.getNews);
app.get("/api/news/location", checkFeedQuery, locationNews.getLocationNews);
app.get("/api/search", checkFeedQuery, search.searchNews);
app.get("/api/sections", sections.getSections);
app.get("/api/top-stories", topStories.getTopStories);
app.get("/api/related/*path", related.getRelated);
app.get("/api/article/*path", article.getArticle);

// Caps the cost of traffic spikes and abuse.
exports.today = functions
    .runWith({maxInstances: 5})
    .https.onRequest(app);
