const functions = require("firebase-functions");
const mcache = require("memory-cache");

const cache = (duration) => {
  return (req, res, next) => {
    const key = "_express_" + req.originalUrl || req.url;
    const cachedBody = mcache.get(key);

    if (cachedBody) {
      functions.logger.log(`Fetching response from cache for ${key}`);
      res.send(JSON.parse(cachedBody));
      return;
    } else {
      res.sendResponse = res.send;
      res.send = (body) => {
        mcache.put(key, body, duration * 1000);
        res.sendResponse(body);
      };
      next();
    }
  };
};

exports.cache = cache;

