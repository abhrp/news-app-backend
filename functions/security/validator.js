const crypto = require("crypto");

const isValid = (requestApiKey) => {
  const hash = crypto.createHash("sha512");
  const reqKeyBuffer = hash.copy().update(requestApiKey).digest();
  const actualKeyBuffer = hash.copy().update(process.env.SELF_API_KEY).digest();

  return crypto.timingSafeEqual(reqKeyBuffer, actualKeyBuffer);
};

exports.checkApiKey = (req, res, next) => {
  if (!isValid(req.query.api_key)) {
    return res.status(401).json({status: "Authentication failed"});
  }
  next();
};


