const mcache = require("memory-cache");
const config = require("../util/constants");
const source = require("./news_api");

const CACHE_DURATION = 24 * 60 * 60 * 1000;

// Ignores case, accents and "&" vs "and" when comparing place names.
const normalize = (name) => name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .trim()
    .toLowerCase();

// Finds the external API's tag for a place. Calls success with null if there
// is none. tagPrefixes (optional) limits the match to one country, so that
// e.g. Birmingham in the US does not match the UK tag.
const findPlaceTag = (name, tagPrefixes, success, failure) => {
  const wanted = normalize(name);
  const pick = (tags) => tags.find((tag) => !tagPrefixes ||
    tagPrefixes.some((prefix) => tag.id.startsWith(prefix))) || null;

  const key = `_place_${wanted}`;
  const cachedTags = mcache.get(key);
  if (cachedTags) {
    success(pick(cachedTags));
    return;
  }
  const params = {
    "q": name,
    "type": "keyword",
    "section": "world|uk-news|us-news|australia-news",
    "page-size": 50,
  };
  source.getNewsDataFromExternalSite(
      config.NETWORK.TAGS_API,
      params,
      function(data) {
        const tags = data.response.results.filter((tag) =>
          tag.keywordType === "place" && normalize(tag.webTitle) === wanted);
        mcache.put(key, tags, CACHE_DURATION);
        success(pick(tags));
      }, failure, function() {},
  );
};

exports.findPlaceTag = findPlaceTag;
