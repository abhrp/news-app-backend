const mapArticle = (data) => {
  const response = {};
  const content = data.response.content;
  response.id = content.id;
  response.type = content.type;
  response.sectionId = content.sectionId;
  response.sectionName = content.sectionName;
  response.publicationDate = content.webPublicationDate;
  response.headline = content.fields.headline;
  response.subtitle = content.fields.standfirst;
  response.byline = content.fields.byline;
  response.body = content.fields.body;
  response.bodyText = content.fields.bodyText;
  response.lastModified = content.fields.lastModified;
  response.publication = content.fields.publication;
  response.imageUrl = content.fields.thumbnail;
  return response;
};

exports.mapArticle = mapArticle;
