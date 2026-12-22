const uuid = require("../util/uuid");

const mapItem = (item) => {
  let thumbnail = "";
  if (item.fields && item.fields.thumbnail) {
    thumbnail = item.fields.thumbnail;
  }
  return {
    itemId: uuid.getUUID(),
    id: item.id,
    type: item.type,
    publicationDate: item.webPublicationDate,
    title: item.webTitle,
    url: item.webUrl,
    imageUrl: thumbnail,
    sectionName: item.sectionName,
  };
};

// The external API leaves a list out when it has nothing for it.
const mapItems = (items) => (items || []).map(mapItem);

const mapNewsList = (data) => {
  const response = {};
  response.total = data.response.total;
  response.pages = data.response.pages;
  response.pageSize = data.response.pageSize;
  response.currentPage = data.response.currentPage;
  response.items = mapItems(data.response.results);
  return response;
};

exports.mapItems = mapItems;
exports.mapNewsList = mapNewsList;
