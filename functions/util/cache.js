const mcache = require("memory-cache");

// Every query param except the auth key can change the response, so all of
// them go into the key (sorted, so param order does not matter).
const buildKey = (req) => {
  const params = new URLSearchParams();
  Object.keys(req.query)
      .filter((name) => name !== "api_key")
      .sort()
      .forEach((name) => params.append(name, String(req.query[name])));
  const device = req.headers["device-identifier"];
  return `_cache_${req.path}?${params}_${device}`;
};

const cache = (duration) => {
  return (req, res, next) => {
    const key = buildKey(req);
    const cachedBody = mcache.get(key);
    if (cachedBody) {
      res.send(JSON.parse(cachedBody));
      return;
    } else {
      res.sendResponse = res.send;
      res.send = (body) => {
        // Only cache successes, so a transient upstream failure is not
        // replayed to clients for the whole cache duration.
        if (res.statusCode >= 200 && res.statusCode < 300) {
          mcache.put(key, body, duration * 1000);
        }
        res.sendResponse(body);
      };
      next();
    }
  };
};

exports.cache = cache;

