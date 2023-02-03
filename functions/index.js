const functions = require("firebase-functions");
const admin = require("firebase-admin");
const serviceAccountKeys = require("./firebase-service-account-keys.json");

const express = require("express");
const app = express();
const validator = require("./security/validator");

// Routes
const news = require("./routes/get_news");
const article = require("./routes/get_article");
const cache = require("./util/cache");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccountKeys),
  databaseURL: `https://${process.env.NEWS_APP_PROJECT_ID}.firebaseio.com`,
});

app.use(validator.checkApiKey);

app.use(cache.cache(1800));

app.get("/api/news", news.getNews);
app.get("/api/article/*", article.getArticle);

exports.today = functions.https.onRequest(app);
