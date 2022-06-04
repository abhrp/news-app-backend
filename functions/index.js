const functions = require("firebase-functions");
const admin = require("firebase-admin");
const serviceAccountKeys = require("./firebase-service-account-keys.json");

const express = require("express");
const app = express();
const validator = require("./security/validator");

// Routes
const news = require("./routes/get_news");


admin.initializeApp({
  credential: admin.credential.cert(serviceAccountKeys),
  databaseURL: `https://${process.env.NEWS_APP_PROJECT_ID}.firebaseio.com`,
});

app.all("/api/*", validator.checkApiKey);

app.get("/api/news", news.getNews);

exports.today = functions.https.onRequest(app);
