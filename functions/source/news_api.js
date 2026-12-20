const axios = require("axios").default;
const config = require("../util/constants");

const getNewsDataFromExternalSite =
(path, params, success, failure, always) => {
  const endpoint = config.NETWORK.BASE_URL + path;
  params["api-key"] = config.NETWORK.EXTERNAL_API_KEY;
  axios.get(endpoint, {params: params})
      .then(function(response) {
        success(response.data);
      })
      .catch(function(error) {
        failure(error);
      })
      .then(function() {
        always();
      });
};

exports.getNewsDataFromExternalSite = getNewsDataFromExternalSite;
