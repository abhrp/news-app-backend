const uuid = require("../util/uuid");

const mapNewsList = (data) => {
  const response = {};
  response.total = data.response.total;
  response.pages = data.response.pages;
  response.pageSize = data.response.pageSize;
  response.currentPage = data.response.currentPage;

  response.items = [];

  data.response.results.forEach(function(item) {
    let thumbnail = "";
    if (item.fields && item.fields.thumbnail) {
      thumbnail = item.fields.thumbnail;
    }
    response.items.push(
        {
          itemId: uuid.getUUID(),
          id: item.id,
          type: item.type,
          publicationDate: item.webPublicationDate,
          title: item.webTitle,
          url: item.webUrl,
          imageUrl: thumbnail,
          sectionName: item.sectionName,
        },
    );
  });

  return response;
};

exports.mapNewsList = mapNewsList;
