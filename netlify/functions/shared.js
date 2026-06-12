const crypto = require("crypto");
const { getStore } = require("@netlify/blobs");
const defaultData = require("../../data/site-data.json");

const siteStore = getStore("purrfect-site");
const imageStore = getStore("purrfect-images");
const dataKey = "site-data";
const sessionCookie = "purrfect_admin_session";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeData(data) {
  const next = {
    ...clone(defaultData),
    ...(data || {}),
  };

  next.company = {
    ...clone(defaultData.company),
    ...(data && data.company ? data.company : {}),
  };
  next.contact = {
    ...clone(defaultData.contact),
    ...(data && data.contact ? data.contact : {}),
  };
  next.brands = Array.isArray(next.brands) ? next.brands : clone(defaultData.brands);
  next.products = Array.isArray(next.products) ? next.products : clone(defaultData.products);
  next.news = Array.isArray(next.news) ? next.news : clone(defaultData.news);
  next.products = next.products.map((product) => ({
    ...product,
    specs: Array.isArray(product.specs) && product.specs.length ? product.specs : ["默认规格"],
    visible: product.visible !== false,
  }));
  next.news = next.news.map((item) => ({
    ...item,
    visible: item.visible !== false,
  }));

  return next;
}

async function readSiteData() {
  const stored = await siteStore.get(dataKey, {
    type: "json",
    consistency: "strong",
  });

  return normalizeData(stored || defaultData);
}

async function writeSiteData(data) {
  const next = normalizeData({
    ...data,
    updatedAt: Date.now(),
  });
  await siteStore.setJSON(dataKey, next);
  return next;
}

function publicSiteData(data) {
  return {
    ...data,
    products: data.products.filter((product) => product.visible !== false),
    news: data.news.filter((item) => item.visible !== false),
  };
}

function json(statusCode, payload, headers = {}) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
    body: JSON.stringify(payload),
  };
}

function error(statusCode, message) {
  return json(statusCode, { message });
}

function parseJsonBody(event) {
  if (!event.body) {
    return {};
  }

  const text = event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  return JSON.parse(text);
}

function getCookies(event) {
  const header = event.headers.cookie || event.headers.Cookie || "";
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

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "purrfect-local-session-secret";
}

function signPayload(payload) {
  return crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

function createSessionCookie() {
  const payload = base64url(
    JSON.stringify({
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(10).toString("hex"),
    }),
  );
  const token = `${payload}.${signPayload(payload)}`;
  return `${sessionCookie}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`;
}

function clearSessionCookie() {
  return `${sessionCookie}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

function isAuthenticated(event) {
  const token = getCookies(event)[sessionCookie];
  if (!token || !token.includes(".")) {
    return false;
  }

  const [payload, signature] = token.split(".");
  if (signature !== signPayload(payload)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded.exp > Date.now();
  } catch (error) {
    return false;
  }
}

function requireAuth(event) {
  return isAuthenticated(event) ? null : error(401, "请先登录后台。");
}

function methodAllowed(event, methods) {
  return methods.includes(event.httpMethod) ? null : error(405, "请求方法不支持。");
}

module.exports = {
  clearSessionCookie,
  createSessionCookie,
  error,
  imageStore,
  json,
  methodAllowed,
  parseJsonBody,
  publicSiteData,
  readSiteData,
  requireAuth,
  writeSiteData,
};
