const app = document.querySelector("#app");

const state = {
  data: null,
  loading: true,
  error: "",
  quantities: {},
  cart: JSON.parse(localStorage.getItem("purrfect_inquiry_cart") || "[]"),
  drawerOpen: false,
  copied: "",
};

const protectedMediaSelector = ".protected-media, .protected-media img";

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isProtectedMedia(event) {
  return event.target instanceof Element && event.target.closest(protectedMediaSelector);
}

function blockProtectedMediaAction(event) {
  if (isProtectedMedia(event)) {
    event.preventDefault();
  }
}

document.addEventListener("contextmenu", blockProtectedMediaAction);
document.addEventListener("dragstart", blockProtectedMediaAction);
document.addEventListener("auxclick", blockProtectedMediaAction);

function saveCart() {
  localStorage.setItem("purrfect_inquiry_cart", JSON.stringify(state.cart));
}

function getBrandName(brandId) {
  const brand = state.data.brands.find((item) => item.id === brandId);
  return brand ? brand.name : "PURRFECT";
}

function getQuantity(productId) {
  return state.quantities[productId] || 1;
}

function setQuantity(productId, quantity) {
  const value = Number(quantity);
  state.quantities[productId] = Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 1;
  render();
}

function changeQuantity(productId, delta) {
  setQuantity(productId, getQuantity(productId) + delta);
}

function getSelectedSpec(productId) {
  const product = state.data.products.find((item) => item.id === productId);
  const select = document.querySelector(`[data-spec-for="${productId}"]`);
  return select ? select.value : product.specs[0];
}

function addToCart(productId) {
  const product = state.data.products.find((item) => item.id === productId);
  if (!product) {
    return;
  }

  const spec = getSelectedSpec(productId);
  const quantity = getQuantity(productId);
  const existing = state.cart.find((item) => item.productId === productId && item.spec === spec);

  if (existing) {
    existing.quantity += quantity;
  } else {
    state.cart.push({
      productId,
      brandId: product.brandId,
      name: product.name,
      spec,
      quantity,
    });
  }

  state.drawerOpen = true;
  state.copied = "";
  saveCart();
  render();
}

function updateCartQuantity(index, delta) {
  const item = state.cart[index];
  if (!item) {
    return;
  }

  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart.splice(index, 1);
  }

  state.copied = "";
  saveCart();
  render();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  state.copied = "";
  saveCart();
  render();
}

function clearCart() {
  state.cart = [];
  state.copied = "";
  saveCart();
  render();
}

function toggleDrawer(force) {
  state.drawerOpen = typeof force === "boolean" ? force : !state.drawerOpen;
  render();
}

function getTotals() {
  return state.cart.reduce(
    (total, item) => {
      total.kinds += 1;
      total.quantity += item.quantity;
      return total;
    },
    { kinds: 0, quantity: 0 },
  );
}

function buildInquiryText() {
  const date = new Date().toLocaleDateString("zh-CN");
  const lines = [
    "PURRFECT 微信询价",
    `日期：${date}`,
    "",
    "您好，想咨询以下产品的报价、库存与起订量：",
    "",
  ];

  state.cart.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.name}`);
    lines.push(`品牌：${getBrandName(item.brandId)}`);
    lines.push(`规格：${item.spec}`);
    lines.push(`数量：${item.quantity}`);
    lines.push("");
  });

  const totals = getTotals();
  lines.push(`合计：${totals.kinds}款，${totals.quantity}件`);
  return lines.join("\n");
}

async function copyInquiry() {
  const text = buildInquiryText();

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = text;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }

  state.copied = "已复制，可直接粘贴到微信发送询价。";
  render();
}

async function refreshSiteData(options = {}) {
  try {
    const data = await SiteStore.getPublicData(options.force === true);
    state.data = data;
    state.error = "";
    state.cart = state.cart.filter((item) => data.products.some((product) => product.id === item.productId));
    saveCart();
  } catch (error) {
    state.error = error.message || "页面数据读取失败。";
  } finally {
    state.loading = false;
  }

  render();
}

function renderHeader() {
  const company = state.data.company;
  return `
    <header class="site-header">
      <a class="wordmark" href="#top" aria-label="PURRFECT 首页">${escapeHtml(company.brandName)}</a>
      <nav class="site-nav" aria-label="主导航">
        <a href="#news">公司新闻</a>
        <a href="#products">产品展示</a>
        <a href="#contact">联系我们</a>
      </nav>
      <button class="nav-inquiry" type="button" onclick="toggleDrawer(true)">
        选款单 <span>${state.cart.length}</span>
      </button>
    </header>
  `;
}

function renderHero() {
  const company = state.data.company;
  return `
    <section class="hero" id="top">
      <div class="hero-inner">
        <p class="kicker">${escapeHtml(company.subline)}</p>
        <h1>${escapeHtml(company.brandName)}</h1>
        <p class="hero-line">${escapeHtml(company.headline)}</p>
        <div class="company-names">
          ${(company.legalNames || []).map((name) => `<span>${escapeHtml(name)}</span>`).join("")}
        </div>
      </div>
      <p class="hero-description">${escapeHtml(company.description)}</p>
    </section>
  `;
}

function renderNews() {
  const news = state.data.news || [];

  return `
    <section class="page-section news-section" id="news">
      <div class="section-heading">
        <p class="kicker">COMPANY NEWS</p>
        <h2>公司新闻</h2>
      </div>
      <div class="news-grid">
        ${
          news.length
            ? news
                .map(
                  (item) => `
                    <article class="news-card">
                      ${
                        item.image
                          ? `<div class="news-media protected-media">
                              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" draggable="false" />
                            </div>`
                          : ""
                      }
                      <div class="news-body">
                        <time>${escapeHtml(item.date)}</time>
                        <h3>${escapeHtml(item.title)}</h3>
                        <p>${escapeHtml(item.excerpt || item.content)}</p>
                      </div>
                    </article>
                  `,
                )
                .join("")
            : `<div class="empty-state">暂无新闻</div>`
        }
      </div>
    </section>
  `;
}

function renderProductCard(product) {
  const specs = product.specs && product.specs.length ? product.specs : ["默认规格"];

  return `
    <article class="product-card">
      <div class="product-media protected-media">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" draggable="false" />
      </div>
      <div class="product-content">
        <div class="product-meta">
          ${product.badge ? `<span>${escapeHtml(product.badge)}</span>` : ""}
          ${product.price ? `<span>${escapeHtml(product.price)}</span>` : ""}
        </div>
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.summary)}</p>
        <label class="field compact-field">
          <span>规格</span>
          <select class="select" data-spec-for="${escapeHtml(product.id)}">
            ${specs.map((spec) => `<option>${escapeHtml(spec)}</option>`).join("")}
          </select>
        </label>
        <div class="quantity-row">
          <span>数量</span>
          <div class="stepper">
            <button type="button" onclick="changeQuantity('${escapeHtml(product.id)}', -1)" aria-label="减少数量">-</button>
            <input value="${getQuantity(product.id)}" inputmode="numeric" onchange="setQuantity('${escapeHtml(product.id)}', this.value)" />
            <button type="button" onclick="changeQuantity('${escapeHtml(product.id)}', 1)" aria-label="增加数量">+</button>
          </div>
        </div>
        <button class="secondary-btn" type="button" onclick="addToCart('${escapeHtml(product.id)}')">加入选款</button>
      </div>
    </article>
  `;
}

function renderBrandSection(brand) {
  const products = state.data.products.filter((product) => product.brandId === brand.id);

  return `
    <section class="brand-section" id="${escapeHtml(brand.id)}">
      <div class="brand-intro">
        <p class="kicker">${escapeHtml(brand.kicker)}</p>
        <h2>${escapeHtml(brand.name)}</h2>
        <p>${escapeHtml(brand.intro)}</p>
      </div>
      <div class="masonry-grid">
        ${products.length ? products.map(renderProductCard).join("") : `<div class="empty-state">暂无上架产品</div>`}
      </div>
    </section>
  `;
}

function renderProducts() {
  return `
    <section class="page-section product-section" id="products">
      <div class="section-heading">
        <p class="kicker">SELECTION</p>
        <h2>商品展示</h2>
      </div>
      <div class="brand-index">
        ${state.data.brands
          .map((brand) => `<a href="#${escapeHtml(brand.id)}">${escapeHtml(brand.name)}</a>`)
          .join("")}
      </div>
      ${state.data.brands.map(renderBrandSection).join("")}
    </section>
  `;
}

function renderContact() {
  const contact = state.data.contact;
  return `
    <section class="page-section contact-section" id="contact">
      <div class="section-heading">
        <p class="kicker">CONTACT</p>
        <h2>${escapeHtml(contact.title)}</h2>
      </div>
      <div class="contact-layout">
        <p>${escapeHtml(contact.intro)}</p>
        <dl class="contact-list">
          <div><dt>微信</dt><dd>${escapeHtml(contact.wechat)}</dd></div>
          <div><dt>电话</dt><dd>${escapeHtml(contact.phone)}</dd></div>
          <div><dt>邮箱</dt><dd>${escapeHtml(contact.email)}</dd></div>
          <div><dt>地址</dt><dd>${escapeHtml(contact.address)}</dd></div>
          <div><dt>时间</dt><dd>${escapeHtml(contact.hours)}</dd></div>
        </dl>
      </div>
    </section>
  `;
}

function renderCartList() {
  if (!state.cart.length) {
    return `<div class="cart-empty">还没有选择产品</div>`;
  }

  return state.cart
    .map(
      (item, index) => `
        <div class="cart-item">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(getBrandName(item.brandId))}</span>
            <span>${escapeHtml(item.spec)}</span>
          </div>
          <div class="cart-actions">
            <button type="button" onclick="updateCartQuantity(${index}, -1)" aria-label="减少数量">-</button>
            <span>${item.quantity}</span>
            <button type="button" onclick="updateCartQuantity(${index}, 1)" aria-label="增加数量">+</button>
            <button type="button" onclick="removeCartItem(${index})">移除</button>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderDrawer() {
  const totals = getTotals();
  const inquiry = state.cart.length ? buildInquiryText() : "";

  return `
    <button class="floating-inquiry" type="button" onclick="toggleDrawer(true)">
      选款单 <span>${totals.kinds}</span>
    </button>
    <aside class="inquiry-drawer ${state.drawerOpen ? "open" : ""}" aria-label="选款单">
      <div class="drawer-header">
        <div>
          <p class="kicker">INQUIRY</p>
          <h2>微信询价</h2>
        </div>
        <button class="plain-btn" type="button" onclick="toggleDrawer(false)">关闭</button>
      </div>
      <div class="drawer-summary">${totals.kinds} 款 / ${totals.quantity} 件</div>
      <div class="drawer-list">${renderCartList()}</div>
      <div class="drawer-footer">
        <textarea class="textarea" readonly placeholder="选择产品后自动生成询价内容">${escapeHtml(inquiry)}</textarea>
        <button class="primary-btn" type="button" ${state.cart.length ? "" : "disabled"} onclick="copyInquiry()">复制微信询价内容</button>
        <button class="plain-btn" type="button" onclick="clearCart()">清空选款单</button>
        <div class="copy-state">${escapeHtml(state.copied)}</div>
      </div>
    </aside>
    ${state.drawerOpen ? `<button class="drawer-backdrop" type="button" aria-label="关闭选款单" onclick="toggleDrawer(false)"></button>` : ""}
  `;
}

function renderFooter() {
  const company = state.data.company;
  return `
    <footer class="site-footer">
      <div>
        <strong>${escapeHtml(company.brandName)}</strong>
        ${(company.legalNames || []).map((name) => `<span>${escapeHtml(name)}</span>`).join("")}
      </div>
      <a class="admin-link" href="./admin.html">管理员入口</a>
    </footer>
  `;
}

function render() {
  if (state.loading) {
    app.innerHTML = `<main class="loading-screen">PURRFECT</main>`;
    return;
  }

  if (!state.data) {
    app.innerHTML = `
      <main class="loading-screen">
        <strong>PURRFECT</strong>
        <span>${escapeHtml(state.error || "页面暂时无法加载。")}</span>
      </main>
    `;
    return;
  }

  app.innerHTML = `
    ${renderHeader()}
    <main>
      ${renderHero()}
      ${renderNews()}
      ${renderProducts()}
      ${renderContact()}
    </main>
    ${renderFooter()}
    ${renderDrawer()}
  `;
}

window.setQuantity = setQuantity;
window.changeQuantity = changeQuantity;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.removeCartItem = removeCartItem;
window.clearCart = clearCart;
window.toggleDrawer = toggleDrawer;
window.copyInquiry = copyInquiry;

SiteStore.subscribe(() => refreshSiteData({ force: true }));
window.addEventListener("focus", () => refreshSiteData({ force: true }));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refreshSiteData({ force: true });
  }
});
setInterval(() => refreshSiteData({ force: true }), 15000);

refreshSiteData({ force: true });
