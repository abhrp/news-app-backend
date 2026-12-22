const config = require("./constants");

const ORDER_BY_VALUES = ["newest", "oldest", "relevance"];

// Section ids are single path segments, e.g. "technology" or "uk-news".
const isSectionId = (value) =>
  typeof value === "string" && /^[a-z0-9-]+$/.test(value);

// Middleware: validates the optional params shared by all feed routes.
const checkFeedQuery = (req, res, next) => {
  const {section, orderBy} = req.query;
  if (section && !isSectionId(section)) {
    res.status(400).json({message: config.NETWORK.SECTION_INVALID});
    return;
  }
  if (orderBy && !ORDER_BY_VALUES.includes(orderBy)) {
    res.status(400).json({message: config.NETWORK.ORDER_BY_INVALID});
    return;
  }
  next();
};

// Maps this API's query params to the external API's search params.
const buildFeedParams = (query) => ({
  "show-fields": "thumbnail",
  "page-size": query.pageSize ? query.pageSize : 20,
  "page": query.pageNo ? query.pageNo : 1,
  "from-date": query.fromDate,
  "to-date": query.toDate,
  "section": query.section || undefined,
  "order-by": query.orderBy || undefined,
});

exports.isSectionId = isSectionId;
exports.checkFeedQuery = checkFeedQuery;
exports.buildFeedParams = buildFeedParams;
