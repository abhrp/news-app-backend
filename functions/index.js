const functions = require("firebase-functions");
const express = require("express");
const validator = require("./security/validator");

const app = express();

app.all("/*", validator.checkApiKey);

app.get("/query", (req, res) => {
  res.json({result: "Success"});
});

exports.api = functions.https.onRequest(app);
