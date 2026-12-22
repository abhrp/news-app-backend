const functions = require("firebase-functions/v1");
const {initializeApp} = require("firebase-admin/app");

const express = require("express");
const app = express();
const validator = require("./security/validator");

// Routes
const news = require("./routes/get_news");
const article = require("./routes/get_article");
const search = require("./routes/search_news");
const cache = require("./util/cache");

// Uses Application Default Credentials: the runtime service account when
// deployed, and the emulator's credentials locally.
initializeApp({
  databaseURL: `https://${process.env.NEWS_APP_PROJECT_ID}.firebaseio.com`,
});

app.use(validator.checkApiKey);

app.use(cache.cache(1800));

app.get("/api/news", news.getNews);
app.get("/api/search", search.searchNews);
app.get("/api/article/*path", article.getArticle);

exports.today = functions.https.onRequest(app);
