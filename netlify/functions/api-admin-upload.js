const crypto = require("crypto");
const { error, imageStore, json, methodAllowed, parseJsonBody, requireAuth } = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["POST"]);
    if (methodError) return methodError;

    const authError = requireAuth(event);
    if (authError) return authError;

    const body = parseJsonBody(event);
    const dataUrl = String(body.dataUrl || "");
    const fileName = String(body.fileName || "image.jpg");
    const match = dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i);

    if (!match) {
      return error(400, "仅支持 JPG、PNG、WEBP 或 GIF 图片。");
    }

    const ext = match[1].toLowerCase().replace("jpeg", "jpg");
    const contentType = ext === "jpg" ? "image/jpeg" : `image/${ext}`;
    const buffer = Buffer.from(match[2], "base64");

    if (buffer.length > 8 * 1024 * 1024) {
      return error(400, "图片不能超过 8MB。");
    }

    const safeStem = fileName
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w.-]+/g, "-")
      .slice(0, 64);
    const key = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}-${safeStem || "image"}.${ext}`;
    const bytes = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

    await imageStore.set(key, bytes, {
      metadata: { contentType },
    });

    return json(200, { url: `/api/image?key=${encodeURIComponent(key)}` });
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
