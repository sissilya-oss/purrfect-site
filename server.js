const crypto = require("crypto");
const fs = require("fs");
const fsp = require("fs/promises");
const http = require("http");
const path = require("path");
const { URL } = require("url");

const rootDir = __dirname;
const storageDir = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : rootDir;
const dataDir = path.join(storageDir, "data");
const uploadDir = path.join(storageDir, "uploads");
const dataFile = path.join(dataDir, "site-data.json");
const port = Number(process.env.PORT || 3000);
const adminUser = process.env.ADMIN_USER || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "198887";
const sessions = new Map();
const maxBodySize = 18 * 1024 * 1024;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function getStaticFilePath(pathname) {
  if (pathname.startsWith("/uploads/")) {
    const uploadName = decodeURIComponent(pathname.replace("/uploads/", ""));
    const uploadPath = path.normalize(path.join(uploadDir, uploadName));
    return uploadPath.startsWith(uploadDir) ? uploadPath : null;
  }

  const requestPath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = path.normalize(path.join(rootDir, requestPath));
  return filePath.startsWith(rootDir) ? filePath : null;
}

async function ensureStorage() {
  await fsp.mkdir(dataDir, { recursive: true });
  await fsp.mkdir(uploadDir, { recursive: true });

  try {
    await fsp.access(dataFile);
  } catch (error) {
    const fallback = {
      updatedAt: Date.now(),
      company: {
        brandName: "PURRFECT",
        headline: "Perfect care, quietly curated.",
        subline: "完美宠旗下高端宠物生活方式选品平台",
        description: "PURRFECT 官网数据文件。",
        legalNames: ["完美宠（北京）商贸有限责任公司", "沛菲爱宠（泉州）商贸有限责任公司"],
      },
      brands: [],
      products: [],
      news: [],
      contact: {},
    };
    await writeSiteData(fallback);
  }
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    "Cache-Control": "no-store",
    ...headers,
  });
  res.end(body);
}

function sendJson(res, status, payload, headers = {}) {
  send(res, status, JSON.stringify(payload), {
    "Content-Type": "application/json; charset=utf-8",
    ...headers,
  });
}

function sendError(res, status, message) {
  sendJson(res, status, { message });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let length = 0;

    req.on("data", (chunk) => {
      length += chunk.length;
      if (length > maxBodySize) {
        reject(new Error("上传内容过大。"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

async function readJsonBody(req) {
  const body = await readBody(req);
  if (!body.trim()) {
    return {};
  }
  return JSON.parse(body);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function isAuthenticated(req) {
  const sessionId = parseCookies(req).purrfect_admin_session;
  if (!sessionId) {
    return false;
  }

  const session = sessions.get(sessionId);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(sessionId);
    return false;
  }

  session.expiresAt = Date.now() + 1000 * 60 * 60 * 12;
  return true;
}

async function requireAuth(req, res) {
  if (isAuthenticated(req)) {
    return true;
  }

  sendError(res, 401, "请先登录后台。");
  return false;
}

async function readSiteData() {
  await ensureStorage();
  const raw = await fsp.readFile(dataFile, "utf8");
  return JSON.parse(raw);
}

async function writeSiteData(data) {
  const nextData = {
    ...data,
    updatedAt: Date.now(),
  };
  await fsp.writeFile(dataFile, JSON.stringify(nextData, null, 2), "utf8");
  return nextData;
}

function publicSiteData(data) {
  return {
    ...data,
    products: Array.isArray(data.products) ? data.products.filter((product) => product.visible !== false) : [],
    news: Array.isArray(data.news) ? data.news.filter((item) => item.visible !== false) : [],
  };
}

function createSessionCookie() {
  const sessionId = crypto.randomBytes(32).toString("hex");
  sessions.set(sessionId, {
    expiresAt: Date.now() + 1000 * 60 * 60 * 12,
  });

  return `purrfect_admin_session=${encodeURIComponent(sessionId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`;
}

function clearSessionCookie(req) {
  const sessionId = parseCookies(req).purrfect_admin_session;
  if (sessionId) {
    sessions.delete(sessionId);
  }

  return "purrfect_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}

async function handleUpload(req, res) {
  const body = await readJsonBody(req);
  const dataUrl = String(body.dataUrl || "");
  const fileName = String(body.fileName || "image.jpg");
  const match = dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i);

  if (!match) {
    sendError(res, 400, "仅支持 JPG、PNG、WEBP 或 GIF 图片。");
    return;
  }

  const ext = match[1].toLowerCase().replace("jpeg", "jpg");
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 8 * 1024 * 1024) {
    sendError(res, 400, "图片不能超过 8MB。");
    return;
  }

  const safeStem = path
    .basename(fileName, path.extname(fileName))
    .replace(/[^\w.-]+/g, "-")
    .slice(0, 64);
  const savedName = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}-${safeStem || "image"}.${ext}`;
  await fsp.writeFile(path.join(uploadDir, savedName), buffer);

  sendJson(res, 200, { url: `/uploads/${savedName}` });
}

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/site") {
    const data = await readSiteData();
    sendJson(res, 200, publicSiteData(data));
    return true;
  }

  if (req.method === "POST" && pathname === "/api/admin/login") {
    const body = await readJsonBody(req);
    if (body.username === adminUser && body.password === adminPassword) {
      sendJson(res, 200, { ok: true }, { "Set-Cookie": createSessionCookie() });
      return true;
    }

    sendError(res, 401, "管理员账号或密码不正确。");
    return true;
  }

  if (req.method === "POST" && pathname === "/api/admin/logout") {
    sendJson(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie(req) });
    return true;
  }

  if (pathname === "/api/admin/site") {
    if (!(await requireAuth(req, res))) {
      return true;
    }

    if (req.method === "GET") {
      sendJson(res, 200, await readSiteData());
      return true;
    }

    if (req.method === "PUT") {
      const data = await readJsonBody(req);
      sendJson(res, 200, await writeSiteData(data));
      return true;
    }
  }

  if (req.method === "POST" && pathname === "/api/admin/upload") {
    if (!(await requireAuth(req, res))) {
      return true;
    }

    await handleUpload(req, res);
    return true;
  }

  return false;
}

async function serveStatic(res, pathname) {
  if (pathname.startsWith("/data/") || pathname === "/server.js") {
    sendError(res, 404, "Not found");
    return;
  }

  const filePath = getStaticFilePath(pathname);
  if (!filePath) {
    sendError(res, 403, "Forbidden");
    return;
  }

  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) {
      sendError(res, 404, "Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": ext.match(/\.(png|jpe?g|webp|gif)$/) ? "public, max-age=31536000, immutable" : "no-store",
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    sendError(res, 404, "Not found");
  }
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      const pathname = url.pathname;

      if (pathname.startsWith("/api/") && (await handleApi(req, res, pathname))) {
        return;
      }

      await serveStatic(res, pathname);
    } catch (error) {
      sendError(res, 500, error.message || "服务器错误。");
    }
  });
}

async function startServer(listenPort = port) {
  await ensureStorage();
  const server = createServer();

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(listenPort, "0.0.0.0", () => {
      server.off("error", reject);
      resolve();
    });
  });

  const address = server.address();
  const actualPort = typeof address === "object" && address ? address.port : listenPort;
  console.log(`PURRFECT site is running at http://localhost:${actualPort}`);
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = {
  createServer,
  publicSiteData,
  readSiteData,
  startServer,
  writeSiteData,
};
