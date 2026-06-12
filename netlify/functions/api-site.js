const { error, json, methodAllowed, publicSiteData, readSiteData } = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["GET"]);
    if (methodError) return methodError;

    const data = await readSiteData();
    return json(200, publicSiteData(data));
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
