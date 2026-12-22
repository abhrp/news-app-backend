const functions = require("firebase-functions/v1");
const config = require("../util/constants");
const NewsMapper = require("../mappers/news_list_mapper");
const source = require("../source/news_api");
const placeTags = require("../source/place_tags");
const {getCountry} = require("../util/country");
const {buildFeedParams} = require("../util/feed_query");

const MIN_CITY_LENGTH = 2;

const getLocationNews = (req, res) => {
  const query = req.query;
  const city = typeof query.city === "string" ?
    query.city.replace(/"/g, "").trim() : "";
  const country = query.country ? getCountry(query.country) : null;

  if (!query.city && !query.country) {
    res.status(400).json({message: config.NETWORK.LOCATION_REQUIRED});
    return;
  }
  if (query.city && city.length < MIN_CITY_LENGTH) {
    res.status(400).json({message: config.NETWORK.CITY_INVALID});
    return;
  }
  if (query.country && !country) {
    res.status(400).json({message: config.NETWORK.COUNTRY_INVALID});
    return;
  }

  const onError = (error) => {
    functions.logger.error(error.message);
    res.status(400).json({message: config.NETWORK.LOCATION_ERROR});
  };

  const sendFeed = (name, matchedBy, filter) => {
    source.getNewsDataFromExternalSite(
        config.NETWORK.SEARCH_API,
        {...buildFeedParams({
          ...query,
          // Not supported here: some countries are matched by section.
          section: undefined,
          // Explicit, as the text fallback would default to relevance.
          orderBy: query.orderBy || "newest",
        }), ...filter},
        function(response) {
          res.status(200).json({
            location: {name: name, matchedBy: matchedBy},
            ...NewsMapper.mapNewsList(response),
          });
        }, onError, function() {},
    );
  };

  // For places the external API has no tag for.
  const sendTextMatches = (name) => sendFeed(name, "text", {
    "q": `"${name}"`,
    "query-fields": "headline,standfirst",
  });

  const sendCountryFeed = () => {
    if (country.section) {
      sendFeed(country.name, "country", {section: country.section});
      return;
    }
    placeTags.findPlaceTag(country.name, country.tagPrefixes, function(tag) {
      if (tag) {
        sendFeed(country.name, "country", {tag: tag.id});
      } else {
        sendTextMatches(country.name);
      }
    }, onError);
  };

  if (!city) {
    sendCountryFeed();
    return;
  }
  const tagPrefixes = country ? country.tagPrefixes : null;
  placeTags.findPlaceTag(city, tagPrefixes, function(tag) {
    if (tag) {
      sendFeed(tag.webTitle, "city", {tag: tag.id});
    } else if (country) {
      sendCountryFeed();
    } else {
      sendTextMatches(city);
    }
  }, onError);
};

exports.getLocationNews = getLocationNews;
