const { clearSessionCookie, error, json, methodAllowed } = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["POST"]);
    if (methodError) return methodError;

    return json(200, { ok: true }, { "Set-Cookie": clearSessionCookie() });
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
