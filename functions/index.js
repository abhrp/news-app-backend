const functions = require("firebase-functions");
const express = require("express");

const app = express();

app.get("/", (req, res) => res.status(200).send("Hey there!"));

exports.appGet = functions.https.onRequest(app);
