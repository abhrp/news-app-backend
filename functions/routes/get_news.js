const axios = require("axios").default;
const functions = require("firebase-functions");
const config = require("./constants");
const NewsMapper = require("../mappers/news_list_mapper");

const getNewsFromExternalSite = (success, failure, always) => {
  axios.get(config.NETWORK.BASE_URL + config.NETWORK.SEARCH_API, {
    params: {
      "api-key": config.NETWORK.EXTERNAL_API_KEY,
      "show-fields": "thumbnail",
      "page-size": 15,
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

const getNews = (_, res) => {
  getNewsFromExternalSite(
      function(response) {
        const mappedResponse = NewsMapper.mapNewsList(response);
        res.status(200).json(mappedResponse);
      }, function(error) {
        functions.logger.error(error);
        res.status(400).json({message: error});
      }, function() {}
  );
};

exports.getNews = getNews;
