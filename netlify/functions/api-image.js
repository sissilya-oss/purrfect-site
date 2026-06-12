const { error, imageStore, methodAllowed } = require("./shared");

exports.handler = async (event) => {
  try {
    const methodError = methodAllowed(event, ["GET"]);
    if (methodError) return methodError;

    const key = event.queryStringParameters && event.queryStringParameters.key;
    if (!key) {
      return error(400, "缺少图片参数。");
    }

    const image = await imageStore.getWithMetadata(key, {
      type: "arrayBuffer",
      consistency: "strong",
    });

    if (!image || !image.data) {
      return error(404, "图片不存在。");
    }

    const contentType = (image.metadata && image.metadata.contentType) || "image/jpeg";
    return {
      statusCode: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
      body: Buffer.from(image.data).toString("base64"),
      isBase64Encoded: true,
    };
  } catch (exception) {
    return error(500, exception.message || "服务器错误。");
  }
};
