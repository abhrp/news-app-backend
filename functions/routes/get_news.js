const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");
// const mockResponse = require("../raw/mock_response.json");

const getNews = (req, res) => {
  const query = req.query;
  const pageSize = query.pageSize ? query.pageSize : 20;
  const pageNo = query.pageNo ? query.pageNo : 1;
  const fromDate = query.fromDate;
  const toDate = query.toDate;
  const params = {
    "show-fields": "thumbnail",
    "page-size": pageSize,
    "page": pageNo,
    "from-date": fromDate,
    "to-date": toDate,
  };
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
