const crypto = require("crypto");

const errors = {
  AUTHENTICATION: "Authentication failed!",
  API_KEY_NOT_FOUND: "param api_key is required!",
};

const isValid = (requestApiKey) => {
  const hash = crypto.createHash("sha512");
  const reqKeyBuffer = hash.copy().update(requestApiKey).digest();
  // eslint-disable-next-line max-len
  const actualKeyBuffer = hash.copy().update(process.env.NEWS_APP_API_KEY).digest();

  return crypto.timingSafeEqual(reqKeyBuffer, actualKeyBuffer);
};

exports.checkApiKey = (req, res, next) => {
  if (!req.query.api_key) {
    return res.status(400).json({message: errors.API_KEY_NOT_FOUND});
  }
  if (!isValid(req.query.api_key)) {
    return res.status(401).json({message: errors.AUTHENTICATION});
  }
  next();
};


