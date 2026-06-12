const { createSessionCookie, error, json, methodAllowed, parseJsonBody } = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["POST"]);
    if (methodError) return methodError;

    const body = parseJsonBody(event);
    const adminUser = process.env.ADMIN_USER || "admin";
    const adminPassword = process.env.ADMIN_PASSWORD || "198887";

    if (body.username === adminUser && body.password === adminPassword) {
      return json(200, { ok: true }, { "Set-Cookie": createSessionCookie() });
    }

    return error(401, "管理员账号或密码不正确。");
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
