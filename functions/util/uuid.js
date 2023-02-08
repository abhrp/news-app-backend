const uuid = require("uuid");

const getUUID = () => {
  return uuid.v4();
};

exports.getUUID = getUUID;
