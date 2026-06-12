const DEFAULT_SITE_DATA = {
  updatedAt: 0,
  company: {
    brandName: "PURRFECT",
    headline: "Perfect care, quietly curated.",
    subline: "完美宠旗下高端宠物生活方式选品平台",
    description:
      "PURRFECT 以克制、清晰、可靠的方式筛选宠物食品与生活用品，为渠道伙伴提供更稳定、更有质感的产品组合。",
    legalNames: ["完美宠（北京）商贸有限责任公司", "沛菲爱宠（泉州）商贸有限责任公司"],
  },
  brands: [
    {
      id: "monster-pet-treats",
      name: "MONSTER PET TREATS | 野味怪兽",
      kicker: "WILD PROTEIN TREATS",
      intro:
        "野味怪兽专注风味鲜明的宠物零食选品，以高识别度包装和清晰规格适配门店陈列、社群团购与日常复购。",
    },
    {
      id: "tails-and-me",
      name: "TAILS&ME",
      kicker: "MODERN PET LIFESTYLE",
      intro:
        "TAILS&ME 关注日常养宠场景里的舒适、安全与审美，让宠物用品回到家庭空间中更自然的位置。",
    },
    {
      id: "wag-waggie",
      name: "WAG WAGGIE",
      kicker: "HOME / PET / HUMAN / LOVE",
      intro:
        "WAG WAGGIE 探索更亲密、更平衡的人宠生活方式，让每一次互动、每一个日常瞬间，都成为彼此安心相伴的理由。",
    },
    {
      id: "dafu",
      name: "大福满满（代理）",
      kicker: "AGENCY SELECTION",
      intro:
        "大福满满代理产品覆盖日常消耗与礼盒化选品，适合门店上新、节日组合与微信私域询价。",
    },
  ],
  products: [
    {
      id: "monster-venison-80g",
      brandId: "monster-pet-treats",
      name: "野味怪兽 鹿肉风味训练粒",
      summary: "适合日常训练、外出奖励与门店试吃推荐。",
      image: "./assets/product-08.png",
      specs: ["80g / 单袋", "80g / 6袋装", "混合口味 / 12袋装"],
      price: "",
      badge: "新品",
      visible: true,
    },
    {
      id: "monster-duck-strip",
      brandId: "monster-pet-treats",
      name: "野味怪兽 鸭肉细切条",
      summary: "细条形态，便于分食与控制喂食量。",
      image: "./assets/product-07.png",
      specs: ["鸭肉 / 90g", "鸭肉 / 6袋装", "鸭肉 / 12袋装"],
      price: "",
      badge: "",
      visible: true,
    },
    {
      id: "tails-walk-bag",
      brandId: "tails-and-me",
      name: "TAILS&ME 外出随行包",
      summary: "轻量收纳结构，适合短途散步与门店陈列。",
      image: "./assets/product-06.png",
      specs: ["黑色 / S", "黑色 / M", "白色 / M"],
      price: "",
      badge: "",
      visible: true,
    },
    {
      id: "tails-home-mat",
      brandId: "tails-and-me",
      name: "TAILS&ME 居家吸水垫",
      summary: "简洁黑白色系，适配玄关、浴室与宠物清洁区。",
      image: "./assets/product-05.png",
      specs: ["白色 / S", "白色 / M", "黑色 / M"],
      price: "",
      badge: "热选",
      visible: true,
    },
    {
      id: "wag-babyincar-blue",
      brandId: "wag-waggie",
      name: "BABYINCAR 经典蓝车贴",
      summary: "高识别度车贴，适合作为门店小件陈列。",
      image: "./assets/product-01.png",
      specs: ["蓝色 / 单张", "蓝色 / 10张装", "蓝色 / 30张装"],
      price: "¥29",
      badge: "新品",
      visible: true,
    },
    {
      id: "wag-babyonboard",
      brandId: "wag-waggie",
      name: "BABYONBOARD 反光车贴",
      summary: "反光材质，适合安全出行主题组合销售。",
      image: "./assets/product-03.png",
      specs: ["白色反光 / 单张", "白色反光 / 10张装", "黑色反光 / 10张装"],
      price: "¥35",
      badge: "",
      visible: true,
    },
    {
      id: "dafu-gift-box",
      brandId: "dafu",
      name: "大福满满 节日零食礼盒",
      summary: "适合节日陈列、社群团购与礼赠场景。",
      image: "./assets/product-02.png",
      specs: ["礼盒 / 单盒", "礼盒 / 6盒装", "礼盒 / 12盒装"],
      price: "",
      badge: "代理",
      visible: true,
    },
    {
      id: "dafu-daily-pack",
      brandId: "dafu",
      name: "大福满满 日常补货组合",
      summary: "多规格组合，便于门店快速补齐基础货盘。",
      image: "./assets/product-04.png",
      specs: ["基础组合", "进阶组合", "门店陈列组合"],
      price: "",
      badge: "代理",
      visible: true,
    },
  ],
  news: [
    {
      id: "news-001",
      title: "PURRFECT 官网选品系统上线",
      date: "2026-06-12",
      excerpt: "后台可维护新闻、品牌介绍、产品图片和规格，前台可直接复制微信询价内容。",
      content:
        "PURRFECT 官网选品系统上线后，渠道客户可以按品牌浏览产品、选择规格和数量，并一键复制询价内容给业务人员。",
      image: "./assets/product-08.png",
      visible: true,
    },
    {
      id: "news-002",
      title: "多品牌产品展示页更新",
      date: "2026-06-12",
      excerpt: "MONSTER PET TREATS、TAILS&ME、WAG WAGGIE 与大福满满代理产品将逐步补充完整资料。",
      content:
        "产品展示区采用白底黑字的极简布局，桌面端四列、移动端两列，方便客户快速浏览与选款。",
      image: "./assets/product-06.png",
      visible: true,
    },
  ],
  contact: {
    title: "联系我们",
    intro: "如需产品报价、渠道合作或门店陈列方案，请复制选款内容后通过微信联系业务人员。",
    wechat: "请在后台填写微信号",
    phone: "请在后台填写电话",
    email: "请在后台填写邮箱",
    address: "请在后台填写办公地址",
    hours: "周一至周五 10:00 - 18:00",
  },
};

const SiteStore = (() => {
  const localKey = "purrfect_site_data";
  const syncEventName = "purrfect-site-data-change";
  const apiAvailable = location.protocol !== "file:";
  let cache = null;
  let channel = null;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeData(data) {
    const next = {
      ...clone(DEFAULT_SITE_DATA),
      ...(data || {}),
    };

    next.company = {
      ...clone(DEFAULT_SITE_DATA.company),
      ...(data && data.company ? data.company : {}),
    };
    next.contact = {
      ...clone(DEFAULT_SITE_DATA.contact),
      ...(data && data.contact ? data.contact : {}),
    };
    next.brands = Array.isArray(next.brands) ? next.brands : clone(DEFAULT_SITE_DATA.brands);
    next.products = Array.isArray(next.products) ? next.products : clone(DEFAULT_SITE_DATA.products);
    next.news = Array.isArray(next.news) ? next.news : clone(DEFAULT_SITE_DATA.news);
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

  function getPublicVersion(data) {
    const next = normalizeData(data);
    return {
      ...next,
      products: next.products.filter((product) => product.visible !== false),
      news: next.news.filter((item) => item.visible !== false),
    };
  }

  function readLocal() {
    try {
      const value = localStorage.getItem(localKey);
      return normalizeData(value ? JSON.parse(value) : DEFAULT_SITE_DATA);
    } catch (error) {
      return clone(DEFAULT_SITE_DATA);
    }
  }

  function writeLocal(data) {
    const normalized = normalizeData(data);
    normalized.updatedAt = Date.now();
    localStorage.setItem(localKey, JSON.stringify(normalized));
    cache = normalized;
    notifyChange("local");
    return normalized;
  }

  async function requestJson(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      cache: "no-store",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      let message = `请求失败：${response.status}`;
      try {
        const payload = await response.json();
        if (payload && payload.message) {
          message = payload.message;
        }
      } catch (error) {
        // Keep the generic message.
      }
      const requestError = new Error(message);
      requestError.status = response.status;
      throw requestError;
    }

    return response.json();
  }

  async function getPublicData(force = false) {
    if (cache && !force) {
      return getPublicVersion(cache);
    }

    if (apiAvailable) {
      try {
        const data = await requestJson(`/api/site?t=${Date.now()}`);
        cache = normalizeData(data);
        return getPublicVersion(cache);
      } catch (error) {
        cache = readLocal();
        return getPublicVersion(cache);
      }
    }

    cache = readLocal();
    return getPublicVersion(cache);
  }

  async function getAdminData() {
    if (apiAvailable) {
      const data = await requestJson(`/api/admin/site?t=${Date.now()}`);
      cache = normalizeData(data);
      return clone(cache);
    }

    if (localStorage.getItem("purrfect_admin_local") !== "true") {
      const error = new Error("请先登录后台。");
      error.status = 401;
      throw error;
    }

    cache = readLocal();
    return clone(cache);
  }

  async function saveAdminData(data) {
    const normalized = normalizeData(data);
    normalized.updatedAt = Date.now();

    if (apiAvailable) {
      const saved = await requestJson("/api/admin/site", {
        method: "PUT",
        body: JSON.stringify(normalized),
      });
      cache = normalizeData(saved);
      notifyChange("server");
      return clone(cache);
    }

    return writeLocal(normalized);
  }

  async function login(username, password) {
    if (apiAvailable) {
      return requestJson("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
    }

    if (username === "admin" && password === "198887") {
      localStorage.setItem("purrfect_admin_local", "true");
      return { ok: true };
    }

    throw new Error("管理员账号或密码不正确。");
  }

  async function logout() {
    if (apiAvailable) {
      await requestJson("/api/admin/logout", {
        method: "POST",
        body: JSON.stringify({}),
      });
    }
    localStorage.removeItem("purrfect_admin_local");
  }

  async function uploadImage(dataUrl, fileName = "image.jpg") {
    if (apiAvailable) {
      return requestJson("/api/admin/upload", {
        method: "POST",
        body: JSON.stringify({ dataUrl, fileName }),
      });
    }

    return { url: dataUrl };
  }

  function getChannel() {
    if (!("BroadcastChannel" in window)) {
      return null;
    }

    try {
      if (!channel) {
        channel = new BroadcastChannel("purrfect-site-data");
      }
      return channel;
    } catch (error) {
      return null;
    }
  }

  function notifyChange(source) {
    const detail = { source, updatedAt: Date.now() };
    window.dispatchEvent(new CustomEvent(syncEventName, { detail }));

    const syncChannel = getChannel();
    if (syncChannel) {
      syncChannel.postMessage(detail);
    }
  }

  function subscribe(listener) {
    const handleCustomChange = (event) => listener(event.detail || {});
    const handleStorageChange = (event) => {
      if (event.key === localKey) {
        listener({ source: "storage", updatedAt: Date.now() });
      }
    };
    const handleBroadcastChange = (event) => listener(event.data || {});
    const syncChannel = getChannel();

    window.addEventListener(syncEventName, handleCustomChange);
    window.addEventListener("storage", handleStorageChange);

    if (syncChannel) {
      syncChannel.addEventListener("message", handleBroadcastChange);
    }

    return () => {
      window.removeEventListener(syncEventName, handleCustomChange);
      window.removeEventListener("storage", handleStorageChange);

      if (syncChannel) {
        syncChannel.removeEventListener("message", handleBroadcastChange);
      }
    };
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  return {
    defaultData: clone(DEFAULT_SITE_DATA),
    getAdminData,
    getPublicData,
    login,
    logout,
    makeId,
    normalizeData,
    saveAdminData,
    subscribe,
    uploadImage,
  };
})();
