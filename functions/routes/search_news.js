const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");

const MIN_SEARCH_LENGTH = 3;

const searchNews = (req, res) => {
  const query = req.query;
  // Repeated params (?q=a&q=b) are parsed as arrays, so check the type too.
  const searchTerm = typeof query.q === "string" ? query.q.trim() : "";
  if (!searchTerm) {
    res.status(400).json({message: config.NETWORK.SEARCH_QUERY_REQUIRED});
    return;
  }
  if (searchTerm.length < MIN_SEARCH_LENGTH) {
    res.status(400).json({message: config.NETWORK.SEARCH_QUERY_TOO_SHORT});
    return;
  }
  const params = {
    "q": searchTerm,
    "show-fields": "thumbnail",
    "page-size": query.pageSize ? query.pageSize : 20,
    "page": query.pageNo ? query.pageNo : 1,
    "from-date": query.fromDate,
    "to-date": query.toDate,
  };
  source.getNewsDataFromExternalSite(
      config.NETWORK.SEARCH_API,
      params,
      function(response) {
        const mappedResponse = NewsMapper.mapNewsList(response);
        res.status(200).json(mappedResponse);
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.SEARCH_ERROR});
      }, function() {},
  );
};

exports.searchNews = searchNews;
