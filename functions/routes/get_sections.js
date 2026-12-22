const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const SectionsMapper = require("../mappers/sections_mapper");
const source = require("../source/news_api");

const getSections = (req, res) => {
  source.getNewsDataFromExternalSite(
      config.NETWORK.SECTIONS_API,
      {},
      function(response) {
        res.status(200).json(SectionsMapper.mapSections(response));
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.SECTIONS_ERROR});
      }, function() {},
  );
};

exports.getSections = getSections;
