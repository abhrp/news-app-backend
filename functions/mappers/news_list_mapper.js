const mapNewsList = (data) => {
  const response = {};
  response.total = data.response.total;
  response.pages = data.response.pages;
  response.pageSize = data.response.pageSize;
  response.currentPage = data.response.currentPage;

  response.items = [];

  data.response.results.forEach(function(item) {
    response.items.push(
        {
          id: item.id,
          type: item.type,
          publicationDate: item.publicationDate,
          title: item.webTitle,
          url: item.webUrl,
        }
    );
  });

  return response;
};

exports.mapNewsList = mapNewsList;
