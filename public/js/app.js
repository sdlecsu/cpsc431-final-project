(function () {
  const STORAGE_TOKEN = "wishlist_token";
  const STORAGE_USERNAME = "wishlist_username";

  const els = {
    liveRegion: document.getElementById("live-region"),
    messageBanner: document.getElementById("message-banner"),
    navGuest: document.getElementById("nav-guest"),
    navUser: document.getElementById("nav-user"),
    navUsername: document.getElementById("nav-username"),
    btnShowRegister: document.getElementById("btn-show-register"),
    btnShowLogin: document.getElementById("btn-show-login"),
    btnLogout: document.getElementById("btn-logout"),
    authPanel: document.getElementById("auth-panel"),
    tabRegister: document.getElementById("tab-register"),
    tabLogin: document.getElementById("tab-login"),
    panelRegister: document.getElementById("panel-register"),
    panelLogin: document.getElementById("panel-login"),
    formRegister: document.getElementById("form-register"),
    formLogin: document.getElementById("form-login"),
    btnCloseAuth: document.getElementById("btn-close-auth"),
    catalogForm: document.getElementById("catalog-controls"),
    sortBy: document.getElementById("sort-by"),
    sortOrder: document.getElementById("sort-order"),
    filterCategory: document.getElementById("filter-category"),
    filterMin: document.getElementById("filter-min"),
    filterMax: document.getElementById("filter-max"),
    btnResetFilters: document.getElementById("btn-reset-filters"),
    catalogStatus: document.getElementById("catalog-status"),
    productList: document.getElementById("product-list"),
    wishlistSection: document.getElementById("wishlist-section"),
    wishlistDerived: document.getElementById("wishlist-derived"),
    wishlistStatus: document.getElementById("wishlist-status"),
    wishlistList: document.getElementById("wishlist-list"),
    wishlistActions: document.getElementById("wishlist-actions"),
    btnSaveWishlist: document.getElementById("btn-save-wishlist"),
  };

  const WISHLIST_NOTE_PRESETS = ["", "Gift idea", "Buy later", "Compare prices", "Reminder", "Research more"];
  const WISHLIST_NOTE_OTHER = "__other__";

  function getToken() {
    return localStorage.getItem(STORAGE_TOKEN);
  }

  function setAuth(token, username) {
    localStorage.setItem(STORAGE_TOKEN, token);
    localStorage.setItem(STORAGE_USERNAME, username);
  }

  function clearAuth() {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USERNAME);
  }

  function getUsername() {
    return localStorage.getItem(STORAGE_USERNAME) || "";
  }

  function announce(message) {
    els.liveRegion.textContent = "";
    requestAnimationFrame(() => {
      els.liveRegion.textContent = message;
    });
  }

  function showBanner(kind, message) {
    els.messageBanner.hidden = false;
    els.messageBanner.textContent = message;
    els.messageBanner.className = "message-banner";
    if (kind === "error") els.messageBanner.classList.add("is-error");
    else if (kind === "success") els.messageBanner.classList.add("is-success");
    else els.messageBanner.classList.add("is-warning");
    window.clearTimeout(showBanner._t);
    showBanner._t = window.setTimeout(() => {
      els.messageBanner.hidden = true;
      els.messageBanner.textContent = "";
    }, 6000);
  }

  async function api(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

    const res = await fetch(path, { ...options, headers });
    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
    }

    if (!res.ok) {
      const err = new Error((data && data.error) || res.statusText || "Request failed");
      err.status = res.status;
      err.body = data;
      throw err;
    }
    return { res, data };
  }

  function updateNav() {
    const token = getToken();
    const username = getUsername();
    if (token && username) {
      els.navGuest.hidden = true;
      els.navUser.hidden = false;
      els.navUsername.textContent = username;
      els.wishlistSection.hidden = false;
    } else {
      els.navGuest.hidden = false;
      els.navUser.hidden = true;
      els.wishlistSection.hidden = true;
    }
  }

  function openAuthPanel(mode) {
    els.authPanel.hidden = false;
    if (mode === "login") selectTab("login");
    else selectTab("register");
  }

  function closeAuthPanel() {
    els.authPanel.hidden = true;
    els.btnShowRegister.setAttribute("aria-expanded", "false");
    els.btnShowLogin.setAttribute("aria-expanded", "false");
  }

  function selectTab(which) {
    const isRegister = which !== "login";
    els.tabRegister.setAttribute("aria-selected", String(isRegister));
    els.tabLogin.setAttribute("aria-selected", String(!isRegister));
    els.panelRegister.hidden = !isRegister;
    els.panelLogin.hidden = isRegister;
  }

  function buildProductQuery() {
    const params = new URLSearchParams();
    params.set("sort", els.sortBy.value);
    params.set("order", els.sortOrder.value);
    const cat = els.filterCategory.value.trim();
    if (cat) params.set("category", cat);
    const min = els.filterMin.value.trim();
    const max = els.filterMax.value.trim();
    if (min) params.set("minPrice", min);
    if (max) params.set("maxPrice", max);
    return `/api/products?${params.toString()}`;
  }

  async function loadCategories() {
    try {
      const { data } = await api("/api/products/categories");
      const categories = data.categories || [];
      const select = els.filterCategory;
      const current = select.value;
      while (select.options.length > 1) select.remove(1);
      categories.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
      });
      if (categories.includes(current)) select.value = current;
    } catch {
      /* non-fatal */
    }
  }

  async function loadProducts() {
    els.catalogStatus.textContent = "Loading products…";
    els.productList.innerHTML = "";
    try {
      const { data } = await api(buildProductQuery());
      const products = data.products || [];
      els.catalogStatus.textContent = `${products.length} product${products.length === 1 ? "" : "s"} shown.`;
      const token = getToken();
      const frag = document.createDocumentFragment();
      products.forEach((p) => {
        frag.appendChild(renderProductCard(p, token));
      });
      els.productList.appendChild(frag);
      announce(`Loaded ${products.length} products.`);
    } catch (err) {
      els.catalogStatus.textContent = "";
      showBanner("error", err.message || "Could not load products.");
    }
  }

  function renderProductCard(product, token) {
    const li = document.createElement("li");
    li.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.setAttribute("role", "img");
    visual.setAttribute("aria-label", product.imageAlt || "Product placeholder");

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;

    const meta = document.createElement("p");
    meta.className = "product-meta";
    meta.textContent = product.category;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatMoney(product.price);

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.description || "";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary";
    btn.textContent = "Add to wishlist";
    if (!token) {
      btn.disabled = true;
      btn.title = "Sign in to add items to your wishlist.";
    } else {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await api("/api/wishlist", {
            method: "POST",
            body: JSON.stringify({ productId: product._id, priority: 3, note: "" }),
          });
          announce(`${product.name} added to wishlist.`);
          showBanner("success", `${product.name} saved to your wishlist.`);
          await loadWishlist();
        } catch (err) {
          showBanner("error", err.message || "Could not add to wishlist.");
        } finally {
          btn.disabled = false;
        }
      });
    }

    li.append(visual, name, meta, price, desc, btn);
    return li;
  }

  function formatMoney(n) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
  }

  async function loadWishlist() {
    if (!getToken()) return;
    els.wishlistStatus.textContent = "Loading wishlist…";
    els.wishlistList.innerHTML = "";
    els.wishlistActions.hidden = true;
    try {
      const { data } = await api("/api/wishlist");
      const items = data.items || [];
      const derived = data.derived || { itemCount: 0, subtotal: 0 };
      els.wishlistDerived.textContent = `${derived.itemCount} item${derived.itemCount === 1 ? "" : "s"} · Subtotal ${formatMoney(derived.subtotal)}`;
      els.wishlistStatus.textContent = items.length ? "" : "Your wishlist is empty. Add products from the catalog.";
      els.wishlistActions.hidden = items.length === 0;
      const frag = document.createDocumentFragment();
      items.forEach((item) => frag.appendChild(renderWishlistCard(item)));
      els.wishlistList.appendChild(frag);
    } catch (err) {
      els.wishlistStatus.textContent = "";
      els.wishlistActions.hidden = true;
      if (err.status === 401) {
        clearAuth();
        updateNav();
        showBanner("warning", "Your session expired. Please sign in again.");
        await loadProducts();
      } else {
        showBanner("error", err.message || "Could not load wishlist.");
      }
    }
  }

  function renderWishlistCard(item) {
    const li = document.createElement("li");
    li.className = "wishlist-card";
    li.dataset.itemId = item.id;

    const title = document.createElement("h3");
    title.className = "product-name";
    title.textContent = item.product.name;

    const row1 = document.createElement("div");
    row1.className = "row";
    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatMoney(item.product.price);
    const cat = document.createElement("span");
    cat.className = "product-meta";
    cat.textContent = item.product.category;
    row1.append(price, cat);

    const details = document.createElement("details");
    details.className = "wishlist-details";

    const summary = document.createElement("summary");
    summary.className = "wishlist-details-summary";
    summary.textContent = "Note & priority";

    const body = document.createElement("div");
    body.className = "wishlist-details-body";

    const noteLabel = document.createElement("label");
    noteLabel.htmlFor = `note-${item.id}`;
    noteLabel.textContent = "Note";

    const noteSelect = document.createElement("select");
    noteSelect.className = "wishlist-note-select";
    noteSelect.id = `note-${item.id}`;
    noteSelect.setAttribute("aria-label", `Note preset for ${item.product.name}`);
    const currentNote = typeof item.note === "string" ? item.note : "";
    const isPreset = WISHLIST_NOTE_PRESETS.includes(currentNote);
    WISHLIST_NOTE_PRESETS.forEach((val) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val === "" ? "None" : val;
      if (isPreset && val === currentNote) opt.selected = true;
      noteSelect.appendChild(opt);
    });
    const otherOpt = document.createElement("option");
    otherOpt.value = WISHLIST_NOTE_OTHER;
    otherOpt.textContent = "Other…";
    if (!isPreset && currentNote) otherOpt.selected = true;
    noteSelect.appendChild(otherOpt);

    const noteCustom = document.createElement("input");
    noteCustom.type = "text";
    noteCustom.className = "wishlist-note-custom";
    noteCustom.maxLength = 500;
    noteCustom.placeholder = "Custom note";
    noteCustom.setAttribute("aria-label", `Custom note for ${item.product.name}`);
    noteCustom.hidden = isPreset;
    if (!isPreset) noteCustom.value = currentNote;

    noteSelect.addEventListener("change", () => {
      const other = noteSelect.value === WISHLIST_NOTE_OTHER;
      noteCustom.hidden = !other;
      if (!other) noteCustom.value = "";
    });

    const prioLabel = document.createElement("label");
    prioLabel.htmlFor = `prio-${item.id}`;
    prioLabel.textContent = "Priority";

    const prioSelect = document.createElement("select");
    prioSelect.className = "wishlist-priority-select";
    prioSelect.id = `prio-${item.id}`;
    prioSelect.setAttribute("aria-label", `Priority for ${item.product.name}`);
    for (let i = 1; i <= 5; i += 1) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `Priority ${i}`;
      if (i === item.priority) opt.selected = true;
      prioSelect.appendChild(opt);
    }

    body.append(noteLabel, noteSelect, noteCustom, prioLabel, prioSelect);
    details.append(summary, body);

    const row2 = document.createElement("div");
    row2.className = "row";
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-ghost";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", async () => {
      if (!window.confirm(`Remove ${item.product.name} from your wishlist?`)) return;
      delBtn.disabled = true;
      try {
        await api(`/api/wishlist/${item.id}`, { method: "DELETE" });
        announce(`${item.product.name} removed from wishlist.`);
        showBanner("success", "Item removed.");
        await loadWishlist();
        await loadProducts();
      } catch (err) {
        showBanner("error", err.message || "Delete failed.");
      } finally {
        delBtn.disabled = false;
      }
    });

    row2.append(delBtn);

    li.append(title, row1, details, row2);
    return li;
  }

  async function saveAllWishlistEdits() {
    const cards = els.wishlistList.querySelectorAll(".wishlist-card");
    if (!cards.length) return;

    const btn = els.btnSaveWishlist;
    btn.disabled = true;
    try {
      const tasks = [];
      cards.forEach((card) => {
        const id = card.dataset.itemId;
        const noteSelect = card.querySelector(".wishlist-note-select");
        const noteCustom = card.querySelector(".wishlist-note-custom");
        const prioSelect = card.querySelector(".wishlist-priority-select");
        if (!id || !noteSelect || !prioSelect) return;
        const note =
          noteSelect.value === WISHLIST_NOTE_OTHER && noteCustom
            ? noteCustom.value.trim()
            : noteSelect.value;
        tasks.push(
          api(`/api/wishlist/${id}`, {
            method: "PATCH",
            body: JSON.stringify({
              note,
              priority: Number(prioSelect.value),
            }),
          })
        );
      });
      await Promise.all(tasks);
      showBanner("success", "Wishlist saved.");
      await loadWishlist();
      await loadProducts();
    } catch (err) {
      showBanner("error", err.message || "Could not save wishlist.");
    } finally {
      btn.disabled = false;
    }
  }

  els.btnShowRegister.addEventListener("click", () => {
    const expanded = els.authPanel.hidden;
    openAuthPanel("register");
    els.btnShowRegister.setAttribute("aria-expanded", String(expanded));
  });

  els.btnShowLogin.addEventListener("click", () => {
    const expanded = els.authPanel.hidden;
    openAuthPanel("login");
    els.btnShowLogin.setAttribute("aria-expanded", String(expanded));
  });

  els.btnCloseAuth.addEventListener("click", closeAuthPanel);

  els.tabRegister.addEventListener("click", () => selectTab("register"));
  els.tabLogin.addEventListener("click", () => selectTab("login"));

  els.formRegister.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("reg-username").value;
    const password = document.getElementById("reg-password").value;
    try {
      const { data } = await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setAuth(data.token, data.username);
      updateNav();
      closeAuthPanel();
      showBanner("success", "Account created. You are signed in.");
      await loadProducts();
      await loadWishlist();
    } catch (err) {
      showBanner("error", err.message || "Registration failed.");
    }
  });

  els.formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;
    try {
      const { data } = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setAuth(data.token, data.username);
      updateNav();
      closeAuthPanel();
      showBanner("success", "Signed in.");
      await loadProducts();
      await loadWishlist();
    } catch (err) {
      showBanner("error", err.message || "Sign-in failed.");
    }
  });

  els.btnLogout.addEventListener("click", () => {
    clearAuth();
    updateNav();
    closeAuthPanel();
    announce("Signed out.");
    showBanner("success", "You are signed out.");
    loadProducts();
    els.wishlistList.innerHTML = "";
    els.wishlistDerived.textContent = "";
    els.wishlistStatus.textContent = "";
    els.wishlistActions.hidden = true;
  });

  els.btnSaveWishlist.addEventListener("click", () => {
    saveAllWishlistEdits();
  });

  els.catalogForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loadProducts();
  });

  els.sortBy.addEventListener("change", loadProducts);
  els.sortOrder.addEventListener("change", loadProducts);

  els.btnResetFilters.addEventListener("click", () => {
    els.filterCategory.value = "";
    els.filterMin.value = "";
    els.filterMax.value = "";
    loadProducts();
  });

  updateNav();
  loadCategories().then(loadProducts);
  if (getToken()) loadWishlist();
})();
