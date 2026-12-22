const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");
const {isSectionId} = require("../util/feed_query");

const EDITIONS = ["uk", "us", "au", "europe", "international"];

const getTopStories = (req, res) => {
  const {section, edition = "uk"} = req.query;
  if (section && !isSectionId(section)) {
    res.status(400).json({message: config.NETWORK.SECTION_INVALID});
    return;
  }
  if (!EDITIONS.includes(edition)) {
    res.status(400).json({message: config.NETWORK.EDITION_INVALID});
    return;
  }
  const params = {
    "show-editors-picks": true,
    "show-most-viewed": true,
    "show-fields": "thumbnail",
  };
  source.getNewsDataFromExternalSite(
      section || edition,
      params,
      function(data) {
        res.status(200).json({
          editorsPicks: NewsMapper.mapItems(data.response.editorsPicks),
          mostViewed: NewsMapper.mapItems(data.response.mostViewed),
        });
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.TOP_STORIES_ERROR});
      }, function() {},
  );
};

exports.getTopStories = getTopStories;
