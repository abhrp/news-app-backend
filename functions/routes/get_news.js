const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");
const {buildFeedParams} = require("../util/feed_query");
// const mockResponse = require("../raw/mock_response.json");

const getNews = (req, res) => {
  const params = buildFeedParams(req.query);
  source.getNewsDataFromExternalSite(
      config.NETWORK.SEARCH_API,
      params,
      function(response) {
        const mappedResponse = NewsMapper.mapNewsList(response);
        res.status(200).json(mappedResponse);
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.FEED_ERROR});
      }, function() {},
  );
  // res.status(200).json(mockResponse);
};

exports.getNews = getNews;
