const {
  error,
  json,
  methodAllowed,
  parseJsonBody,
  readSiteData,
  requireAuth,
  writeSiteData,
} = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["GET", "PUT"]);
    if (methodError) return methodError;

    const authError = requireAuth(event);
    if (authError) return authError;

    if (event.httpMethod === "GET") {
      return json(200, await readSiteData());
    }

    return json(200, await writeSiteData(parseJsonBody(event)));
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
