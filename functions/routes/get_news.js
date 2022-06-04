const axios = require("axios").default;
const functions = require("firebase-functions");
const config = require("./constants");

const getNewsFromExternalSite = (success, failure, always) => {
  axios.get(config.NETWORK.BASE_URL, {
    params: {
      "api-key": config.NETWORK.EXTERNAL_API_KEY,
    },
  })
      .then(function(response) {
        success(response.data);
      })
      .catch(function(error) {
        failure(error);
      })
      .then(function() {
        always();
      });
};

const getNews = (req, res) => {
  getNewsFromExternalSite(
      function(response) {
        res.status(200).json(response);
      }, function(error) {
        functions.logger.error(error);
        res.status(400).json({message: error});
      }, function() {}
  );
};

exports.getNews = getNews;
