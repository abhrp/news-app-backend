const functions = require("firebase-functions/v1");
const source = require("../source/news_api");
const ArticleMapper = require("../mappers/article_mapper");
const config = require("../util/constants");

const getArticle = (req, res) => {
  const path = req.path.split("/").slice(3).join("/");
  const params = {
    // eslint-disable-next-line max-len
    "show-fields": "headline,standfirst,byline,main,bodyText,body,thumbnail,lastModified,publication",
  };
  source.getNewsDataFromExternalSite(
      path,
      params,
      function(response) {
        const mappedResponse = ArticleMapper.mapArticle(response);
        res.status(200).json(mappedResponse);
      }, function(error) {
        functions.logger.error(error.message);
        res.status(400).json({message: config.NETWORK.ARTICLE_ERROR});
      }, function() {},
  );
};

exports.getArticle = getArticle;
