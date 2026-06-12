const adminApp = document.querySelector("#adminApp");

const adminState = {
  loading: true,
  authenticated: false,
  data: null,
  message: "",
  productDraft: null,
  newsDraft: null,
  uploading: false,
};

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function splitLines(value, fallback = ["默认规格"]) {
  const values = String(value || "")
    .split(/\n|,|，/)
    .map((item) => item.trim())
    .filter(Boolean);
  return values.length ? values : fallback;
}

function emptyProduct() {
  const firstBrand = adminState.data && adminState.data.brands[0] ? adminState.data.brands[0].id : "";
  return {
    id: "",
    brandId: firstBrand,
    name: "",
    summary: "",
    image: "./assets/product-01.png",
    specs: ["默认规格"],
    price: "",
    badge: "",
    visible: true,
  };
}

function emptyNews() {
  return {
    id: "",
    title: "",
    date: new Date().toISOString().slice(0, 10),
    excerpt: "",
    content: "",
    image: "./assets/product-08.png",
    visible: true,
  };
}

async function loadAdminData() {
  adminState.loading = true;
  renderAdmin();

  try {
    const data = await SiteStore.getAdminData();
    adminState.data = data;
    adminState.authenticated = true;
    adminState.productDraft = emptyProduct();
    adminState.newsDraft = emptyNews();
    adminState.message = "";
  } catch (error) {
    adminState.authenticated = false;
    adminState.message = error.status === 401 ? "" : error.message || "后台数据读取失败。";
  } finally {
    adminState.loading = false;
    renderAdmin();
  }
}

async function saveAdminSite(message = "已保存，前台会自动同步。") {
  try {
    adminState.data = await SiteStore.saveAdminData(adminState.data);
    adminState.message = message;
  } catch (error) {
    adminState.message = error.message || "保存失败。";
  }

  renderAdmin();
}

async function adminLogin(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "").trim();

  try {
    await SiteStore.login(username, password);
    await loadAdminData();
  } catch (error) {
    adminState.message = error.message || "登录失败。";
    renderAdmin();
  }
}

async function adminLogout() {
  await SiteStore.logout();
  adminState.authenticated = false;
  adminState.data = null;
  adminState.message = "";
  renderAdmin();
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

async function createUploadImage(file) {
  const source = await readImageFile(file);
  const image = await loadImage(source);
  const maxSize = 1400;
  const scale = Math.min(1, maxSize / image.naturalWidth, maxSize / image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("图片处理失败。");
  }

  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

async function uploadFile(file) {
  adminState.uploading = true;
  adminState.message = "图片上传中...";
  renderAdmin();

  try {
    const dataUrl = await createUploadImage(file);
    const result = await SiteStore.uploadImage(dataUrl, file.name);
    adminState.message = "图片已上传。";
    return result.url;
  } catch (error) {
    adminState.message = error.message || "图片上传失败。";
    throw error;
  } finally {
    adminState.uploading = false;
  }
}

async function handleProductImage(event) {
  const file = event.currentTarget.files[0];
  if (!file) {
    return;
  }

  try {
    adminState.productDraft.image = await uploadFile(file);
  } catch (error) {
    // Message has already been set.
  }

  renderAdmin();
}

async function handleNewsImage(event) {
  const file = event.currentTarget.files[0];
  if (!file) {
    return;
  }

  try {
    adminState.newsDraft.image = await uploadFile(file);
  } catch (error) {
    // Message has already been set.
  }

  renderAdmin();
}

function submitCompany(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);

  adminState.data.company = {
    brandName: String(form.get("brandName") || "").trim() || "PURRFECT",
    headline: String(form.get("headline") || "").trim(),
    subline: String(form.get("subline") || "").trim(),
    description: String(form.get("description") || "").trim(),
    legalNames: splitLines(String(form.get("legalNames") || ""), []),
  };

  adminState.data.contact = {
    title: String(form.get("contactTitle") || "").trim() || "联系我们",
    intro: String(form.get("contactIntro") || "").trim(),
    wechat: String(form.get("wechat") || "").trim(),
    phone: String(form.get("phone") || "").trim(),
    email: String(form.get("email") || "").trim(),
    address: String(form.get("address") || "").trim(),
    hours: String(form.get("hours") || "").trim(),
  };

  saveAdminSite("公司信息和联系方式已保存。");
}

function submitBrand(brandId, event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  adminState.data.brands = adminState.data.brands.map((brand) =>
    brand.id === brandId
      ? {
          ...brand,
          name: String(form.get("name") || "").trim(),
          kicker: String(form.get("kicker") || "").trim(),
          intro: String(form.get("intro") || "").trim(),
        }
      : brand,
  );

  saveAdminSite("品牌介绍已保存。");
}

function startNewProduct() {
  adminState.productDraft = emptyProduct();
  adminState.message = "正在新增产品。";
  renderAdmin();
}

function editProduct(productId) {
  const product = adminState.data.products.find((item) => item.id === productId);
  if (!product) {
    return;
  }

  adminState.productDraft = clone(product);
  adminState.message = "正在编辑产品。";
  renderAdmin();
}

function submitProduct(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const draft = {
    ...adminState.productDraft,
    id: adminState.productDraft.id || SiteStore.makeId("product"),
    brandId: String(form.get("brandId") || "").trim(),
    name: String(form.get("name") || "").trim(),
    summary: String(form.get("summary") || "").trim(),
    specs: splitLines(String(form.get("specs") || "")),
    price: String(form.get("price") || "").trim(),
    badge: String(form.get("badge") || "").trim(),
    visible: form.get("visible") === "on",
  };

  if (!draft.brandId || !draft.name) {
    adminState.message = "请填写产品品牌和产品名称。";
    renderAdmin();
    return;
  }

  const exists = adminState.data.products.some((product) => product.id === draft.id);
  adminState.data.products = exists
    ? adminState.data.products.map((product) => (product.id === draft.id ? draft : product))
    : [draft, ...adminState.data.products];
  adminState.productDraft = emptyProduct();
  saveAdminSite("产品已保存。");
}

function deleteProduct(productId) {
  if (!window.confirm("确定删除这个产品吗？")) {
    return;
  }

  adminState.data.products = adminState.data.products.filter((product) => product.id !== productId);
  saveAdminSite("产品已删除。");
}

function toggleProduct(productId) {
  adminState.data.products = adminState.data.products.map((product) =>
    product.id === productId ? { ...product, visible: product.visible === false } : product,
  );
  saveAdminSite("产品上下架状态已更新。");
}

function moveProduct(productId, direction) {
  const index = adminState.data.products.findIndex((product) => product.id === productId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= adminState.data.products.length) {
    return;
  }

  const nextProducts = [...adminState.data.products];
  const [product] = nextProducts.splice(index, 1);
  nextProducts.splice(target, 0, product);
  adminState.data.products = nextProducts;
  saveAdminSite("产品排序已更新。");
}

function startNewNews() {
  adminState.newsDraft = emptyNews();
  adminState.message = "正在新增新闻。";
  renderAdmin();
}

function editNews(newsId) {
  const item = adminState.data.news.find((news) => news.id === newsId);
  if (!item) {
    return;
  }

  adminState.newsDraft = clone(item);
  adminState.message = "正在编辑新闻。";
  renderAdmin();
}

function submitNews(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const draft = {
    ...adminState.newsDraft,
    id: adminState.newsDraft.id || SiteStore.makeId("news"),
    title: String(form.get("title") || "").trim(),
    date: String(form.get("date") || "").trim(),
    excerpt: String(form.get("excerpt") || "").trim(),
    content: String(form.get("content") || "").trim(),
    visible: form.get("visible") === "on",
  };

  if (!draft.title) {
    adminState.message = "请填写新闻标题。";
    renderAdmin();
    return;
  }

  const exists = adminState.data.news.some((item) => item.id === draft.id);
  adminState.data.news = exists
    ? adminState.data.news.map((item) => (item.id === draft.id ? draft : item))
    : [draft, ...adminState.data.news];
  adminState.newsDraft = emptyNews();
  saveAdminSite("新闻已保存。");
}

function deleteNews(newsId) {
  if (!window.confirm("确定删除这条新闻吗？")) {
    return;
  }

  adminState.data.news = adminState.data.news.filter((item) => item.id !== newsId);
  saveAdminSite("新闻已删除。");
}

function toggleNews(newsId) {
  adminState.data.news = adminState.data.news.map((item) =>
    item.id === newsId ? { ...item, visible: item.visible === false } : item,
  );
  saveAdminSite("新闻显示状态已更新。");
}

function moveNews(newsId, direction) {
  const index = adminState.data.news.findIndex((item) => item.id === newsId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= adminState.data.news.length) {
    return;
  }

  const nextNews = [...adminState.data.news];
  const [item] = nextNews.splice(index, 1);
  nextNews.splice(target, 0, item);
  adminState.data.news = nextNews;
  saveAdminSite("新闻排序已更新。");
}

function renderLogin() {
  return `
    <section class="admin-login">
      <form class="admin-login-panel" onsubmit="adminLogin(event)">
        <a class="admin-wordmark" href="./index.html">PURRFECT</a>
        <p class="kicker">ADMIN ACCESS</p>
        <label class="field">
          <span>管理员用户名</span>
          <input class="input" name="username" autocomplete="username" placeholder="admin" required />
        </label>
        <label class="field">
          <span>管理密码</span>
          <input class="input" type="password" name="password" autocomplete="current-password" placeholder="请输入管理密码" required />
        </label>
        <button class="primary-btn" type="submit">进入后台</button>
        <div class="admin-message">${escapeHtml(adminState.message)}</div>
      </form>
    </section>
  `;
}

function renderCompanyForm() {
  const company = adminState.data.company;
  const contact = adminState.data.contact;

  return `
    <section class="admin-section">
      <div class="admin-section-head">
        <p class="kicker">SITE</p>
        <h2>公司与联系信息</h2>
      </div>
      <form class="admin-form" onsubmit="submitCompany(event)">
        <div class="admin-grid two">
          <label class="field">
            <span>品牌名称</span>
            <input class="input" name="brandName" value="${escapeHtml(company.brandName)}" required />
          </label>
          <label class="field">
            <span>英文标语</span>
            <input class="input" name="headline" value="${escapeHtml(company.headline)}" />
          </label>
        </div>
        <label class="field">
          <span>副标题</span>
          <input class="input" name="subline" value="${escapeHtml(company.subline)}" />
        </label>
        <label class="field">
          <span>首页介绍</span>
          <textarea class="textarea" name="description">${escapeHtml(company.description)}</textarea>
        </label>
        <label class="field">
          <span>公司名称，每行一个</span>
          <textarea class="textarea small-textarea" name="legalNames">${escapeHtml((company.legalNames || []).join("\n"))}</textarea>
        </label>
        <div class="admin-grid two">
          <label class="field">
            <span>联系标题</span>
            <input class="input" name="contactTitle" value="${escapeHtml(contact.title)}" />
          </label>
          <label class="field">
            <span>微信</span>
            <input class="input" name="wechat" value="${escapeHtml(contact.wechat)}" />
          </label>
          <label class="field">
            <span>电话</span>
            <input class="input" name="phone" value="${escapeHtml(contact.phone)}" />
          </label>
          <label class="field">
            <span>邮箱</span>
            <input class="input" name="email" value="${escapeHtml(contact.email)}" />
          </label>
        </div>
        <label class="field">
          <span>联系说明</span>
          <textarea class="textarea small-textarea" name="contactIntro">${escapeHtml(contact.intro)}</textarea>
        </label>
        <label class="field">
          <span>地址</span>
          <input class="input" name="address" value="${escapeHtml(contact.address)}" />
        </label>
        <label class="field">
          <span>营业时间</span>
          <input class="input" name="hours" value="${escapeHtml(contact.hours)}" />
        </label>
        <button class="primary-btn fit-btn" type="submit">保存公司信息</button>
      </form>
    </section>
  `;
}

function renderBrandForms() {
  return `
    <section class="admin-section">
      <div class="admin-section-head">
        <p class="kicker">BRANDS</p>
        <h2>产品品牌介绍</h2>
      </div>
      <div class="brand-admin-list">
        ${adminState.data.brands
          .map(
            (brand) => `
              <form class="brand-admin-card" onsubmit="submitBrand('${escapeHtml(brand.id)}', event)">
                <label class="field">
                  <span>品牌名称</span>
                  <input class="input" name="name" value="${escapeHtml(brand.name)}" required />
                </label>
                <label class="field">
                  <span>英文小标题</span>
                  <input class="input" name="kicker" value="${escapeHtml(brand.kicker)}" />
                </label>
                <label class="field">
                  <span>品牌介绍</span>
                  <textarea class="textarea small-textarea" name="intro">${escapeHtml(brand.intro)}</textarea>
                </label>
                <button class="secondary-btn" type="submit">保存品牌介绍</button>
              </form>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderProductEditor() {
  const product = adminState.productDraft || emptyProduct();

  return `
    <section class="admin-section">
      <div class="admin-section-head">
        <p class="kicker">PRODUCTS</p>
        <h2>${product.id ? "编辑产品" : "新增产品"}</h2>
      </div>
      <form class="admin-form" onsubmit="submitProduct(event)">
        <div class="admin-grid two">
          <label class="field">
            <span>所属品牌</span>
            <select class="select" name="brandId" required>
              ${adminState.data.brands
                .map((brand) => `<option value="${escapeHtml(brand.id)}" ${brand.id === product.brandId ? "selected" : ""}>${escapeHtml(brand.name)}</option>`)
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>产品名称</span>
            <input class="input" name="name" value="${escapeHtml(product.name)}" required />
          </label>
        </div>
        <label class="field">
          <span>产品简介</span>
          <textarea class="textarea small-textarea" name="summary">${escapeHtml(product.summary)}</textarea>
        </label>
        <label class="field">
          <span>规格，每行一个</span>
          <textarea class="textarea small-textarea" name="specs">${escapeHtml((product.specs || []).join("\n"))}</textarea>
        </label>
        <div class="admin-grid two">
          <label class="field">
            <span>价格/展示价，可留空</span>
            <input class="input" name="price" value="${escapeHtml(product.price)}" placeholder="例如：¥29" />
          </label>
          <label class="field">
            <span>角标，可留空</span>
            <input class="input" name="badge" value="${escapeHtml(product.badge)}" placeholder="例如：新品、代理、热选" />
          </label>
        </div>
        <label class="field">
          <span>产品图片</span>
          <input class="file-input" type="file" accept="image/*" onchange="handleProductImage(event)" />
        </label>
        <div class="admin-preview">
          <img src="${escapeHtml(product.image)}" alt="产品图片预览" />
        </div>
        <label class="check-line">
          <input type="checkbox" name="visible" ${product.visible === false ? "" : "checked"} />
          <span>前台显示</span>
        </label>
        <div class="admin-actions">
          <button class="primary-btn fit-btn" type="submit" ${adminState.uploading ? "disabled" : ""}>保存产品</button>
          <button class="secondary-btn fit-btn" type="button" onclick="startNewProduct()">清空新增</button>
        </div>
      </form>
    </section>
  `;
}

function renderProductList() {
  return `
    <section class="admin-section wide-section">
      <div class="admin-section-head">
        <p class="kicker">CATALOG</p>
        <h2>产品列表</h2>
      </div>
      <div class="admin-list">
        ${adminState.data.products
          .map(
            (product) => `
              <article class="admin-list-card">
                <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
                <div>
                  <strong>${escapeHtml(product.name)}</strong>
                  <span>${escapeHtml(getBrandName(product.brandId))}</span>
                  <span>${escapeHtml((product.specs || []).join(" / "))}</span>
                  <span>${product.visible === false ? "已隐藏" : "前台显示"}</span>
                </div>
                <div class="row-actions">
                  <button type="button" onclick="editProduct('${escapeHtml(product.id)}')">编辑</button>
                  <button type="button" onclick="toggleProduct('${escapeHtml(product.id)}')">${product.visible === false ? "显示" : "隐藏"}</button>
                  <button type="button" onclick="moveProduct('${escapeHtml(product.id)}', -1)">上移</button>
                  <button type="button" onclick="moveProduct('${escapeHtml(product.id)}', 1)">下移</button>
                  <button type="button" onclick="deleteProduct('${escapeHtml(product.id)}')">删除</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderNewsEditor() {
  const news = adminState.newsDraft || emptyNews();

  return `
    <section class="admin-section">
      <div class="admin-section-head">
        <p class="kicker">NEWS</p>
        <h2>${news.id ? "编辑新闻" : "新增新闻"}</h2>
      </div>
      <form class="admin-form" onsubmit="submitNews(event)">
        <div class="admin-grid two">
          <label class="field">
            <span>新闻标题</span>
            <input class="input" name="title" value="${escapeHtml(news.title)}" required />
          </label>
          <label class="field">
            <span>日期</span>
            <input class="input" type="date" name="date" value="${escapeHtml(news.date)}" />
          </label>
        </div>
        <label class="field">
          <span>新闻摘要</span>
          <textarea class="textarea small-textarea" name="excerpt">${escapeHtml(news.excerpt)}</textarea>
        </label>
        <label class="field">
          <span>新闻正文</span>
          <textarea class="textarea" name="content">${escapeHtml(news.content)}</textarea>
        </label>
        <label class="field">
          <span>新闻图片</span>
          <input class="file-input" type="file" accept="image/*" onchange="handleNewsImage(event)" />
        </label>
        <div class="admin-preview">
          <img src="${escapeHtml(news.image)}" alt="新闻图片预览" />
        </div>
        <label class="check-line">
          <input type="checkbox" name="visible" ${news.visible === false ? "" : "checked"} />
          <span>前台显示</span>
        </label>
        <div class="admin-actions">
          <button class="primary-btn fit-btn" type="submit" ${adminState.uploading ? "disabled" : ""}>保存新闻</button>
          <button class="secondary-btn fit-btn" type="button" onclick="startNewNews()">清空新增</button>
        </div>
      </form>
    </section>
  `;
}

function renderNewsList() {
  return `
    <section class="admin-section wide-section">
      <div class="admin-section-head">
        <p class="kicker">NEWS LIST</p>
        <h2>新闻列表</h2>
      </div>
      <div class="admin-list">
        ${adminState.data.news
          .map(
            (news) => `
              <article class="admin-list-card">
                <img src="${escapeHtml(news.image)}" alt="${escapeHtml(news.title)}" />
                <div>
                  <strong>${escapeHtml(news.title)}</strong>
                  <span>${escapeHtml(news.date)}</span>
                  <span>${escapeHtml(news.excerpt)}</span>
                  <span>${news.visible === false ? "已隐藏" : "前台显示"}</span>
                </div>
                <div class="row-actions">
                  <button type="button" onclick="editNews('${escapeHtml(news.id)}')">编辑</button>
                  <button type="button" onclick="toggleNews('${escapeHtml(news.id)}')">${news.visible === false ? "显示" : "隐藏"}</button>
                  <button type="button" onclick="moveNews('${escapeHtml(news.id)}', -1)">上移</button>
                  <button type="button" onclick="moveNews('${escapeHtml(news.id)}', 1)">下移</button>
                  <button type="button" onclick="deleteNews('${escapeHtml(news.id)}')">删除</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function getBrandName(brandId) {
  const brand = adminState.data.brands.find((item) => item.id === brandId);
  return brand ? brand.name : "未选择品牌";
}

function renderDashboard() {
  return `
    <section class="admin-page">
      <header class="admin-header">
        <a class="admin-wordmark" href="./index.html">PURRFECT</a>
        <div class="admin-header-actions">
          <a href="./index.html">查看前台</a>
          <button type="button" onclick="adminLogout()">退出</button>
        </div>
      </header>
      <main class="admin-shell">
        <div class="admin-intro">
          <p class="kicker">LOCAL SERVER ADMIN</p>
          <h1>Admin</h1>
          <div class="admin-message">${escapeHtml(adminState.message || "后台保存后，客户页面刷新或等待自动同步即可看到更新。")}</div>
        </div>
        <div class="admin-columns">
          <div>
            ${renderCompanyForm()}
            ${renderBrandForms()}
          </div>
          <div>
            ${renderProductEditor()}
            ${renderNewsEditor()}
          </div>
        </div>
        ${renderProductList()}
        ${renderNewsList()}
      </main>
    </section>
  `;
}

function renderAdmin() {
  if (adminState.loading) {
    adminApp.innerHTML = `<main class="loading-screen">PURRFECT</main>`;
    return;
  }

  if (!adminState.authenticated) {
    adminApp.innerHTML = renderLogin();
    return;
  }

  adminApp.innerHTML = renderDashboard();
}

window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.submitCompany = submitCompany;
window.submitBrand = submitBrand;
window.handleProductImage = handleProductImage;
window.handleNewsImage = handleNewsImage;
window.submitProduct = submitProduct;
window.startNewProduct = startNewProduct;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.toggleProduct = toggleProduct;
window.moveProduct = moveProduct;
window.submitNews = submitNews;
window.startNewNews = startNewNews;
window.editNews = editNews;
window.deleteNews = deleteNews;
window.toggleNews = toggleNews;
window.moveNews = moveNews;

loadAdminData();
