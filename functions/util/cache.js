const functions = require("firebase-functions");
const mcache = require("memory-cache");

const cache = (duration) => {
  return (req, res, next) => {
    // eslint-disable-next-line max-len
    const key = `_cache_${req.query.pageNo}_${req.query.pageSize}_${req.headers["device-identifier"]}`;
    const cachedBody = mcache.get(key);
    if (cachedBody) {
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

