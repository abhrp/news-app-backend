const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");

const getRelated = (req, res) => {
  const path = req.path.split("/").slice(3).join("/");
  const params = {
    "show-related": true,
    "show-fields": "thumbnail",
  };
  source.getNewsDataFromExternalSite(
      path,
      params,
      function(data) {
        const items = NewsMapper.mapItems(data.response.relatedContent);
        res.status(200).json({items: items});
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.RELATED_ERROR});
      }, function() {},
  );
};

exports.getRelated = getRelated;
