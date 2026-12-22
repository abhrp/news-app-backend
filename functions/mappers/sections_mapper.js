const mapSections = (data) => {
  const response = {};
  response.total = data.response.total;
  response.items = data.response.results.map((section) => ({
    id: section.id,
    title: section.webTitle,
    url: section.webUrl,
  }));
  return response;
};

exports.mapSections = mapSections;
