/* AVTOBOR — Telegram Mini App / мобильный сайт (клон auto.ru). Vanilla JS SPA. */
(function () {
  "use strict";

  // ---- Telegram WebApp init ----
  var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  var tgUser = null;
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor("#0d0d0d");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#0d0d0d");
      tgUser = tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
    } catch (e) {}
  }
  function haptic(style) {
    try { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(style || "light"); } catch (e) {}
  }

  // ---- State ----
  var favs = loadFavs();
  var listings = [];        // кэш объявлений
  var loaded = false;
  function loadFavs() {
    try { return JSON.parse(localStorage.getItem("avtobor_favs") || "[]"); } catch (e) { return []; }
  }
  function saveFavs() { try { localStorage.setItem("avtobor_favs", JSON.stringify(favs)); } catch (e) {} }
  function isFav(id) { return favs.indexOf(String(id)) !== -1; }
  function toggleFav(id) {
    id = String(id);
    var i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    saveFavs(); haptic("light");
  }

  var view = document.getElementById("view");
  var topbar = document.getElementById("topbar");
  var tabbar = document.getElementById("tabbar");
  var modalRoot = document.getElementById("modal-root");

  // ---- Icons ----
  var ICONS = {
    heart: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.65-10-9.5C.5 8.36 2.42 5 6 5c2 0 3.2 1.1 4 2.2C10.8 6.1 12 5 14 5c3.58 0 5.5 3.36 4 6.5C19.5 16.35 12 21 12 21Z"/></svg>',
    heartO: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 20.3s-6.8-4.2-9.1-8.6C1.4 8.7 3 5.8 6 5.8c2 0 3.2 1.3 4 2.5.8-1.2 2-2.5 4-2.5 3 0 4.6 2.9 3.1 5.9-2.3 4.4-9.1 8.6-9.1 8.6Z"/></svg>',
    car: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1v1a1 1 0 0 1-2 0v-1H7v1a1 1 0 0 1-2 0v-1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h1Zm2.2-.5h9.6l-1-3H8.2l-1 3ZM7 15a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm10 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 7a2 2 0 1 1 3.86.73H20v1.5H9.86A2 2 0 0 1 6 8.2 2 2 0 0 1 6 7ZM14 14a2 2 0 1 1 3.86.75H20v1.5h-2.14A2 2 0 0 1 14 15.2 2 2 0 0 1 14 14ZM4 8.7h4.2A2.98 2.98 0 0 1 4 8.7Zm0 6.5h8.2A2.98 2.98 0 0 1 4 15.2Z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .58 3.6 1 1 0 0 1-.24 1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6-1.5-1.5V10a5.5 5.5 0 0 0-4-5.3V4a1.5 1.5 0 0 0-3 0v.7A5.5 5.5 0 0 0 6.5 10v4.5L5 16v1h14Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 2l1.8 5.4a4 4 0 0 0 2.8 2.8L22 12l-5.4 1.8a4 4 0 0 0-2.8 2.8L12 22l-1.8-5.4a4 4 0 0 0-2.8-2.8L2 12l5.4-1.8a4 4 0 0 0 2.8-2.8Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/><path fill="currentColor" d="M12 16.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm.2-9c-1.7 0-2.9 1-3.2 2.6l1.8.3c.1-.7.6-1.2 1.4-1.2.7 0 1.2.4 1.2 1 0 .6-.4.9-1 1.3-.8.5-1.3 1-1.3 2.2h1.8c0-.7.3-1 1-1.4.9-.6 1.5-1.2 1.5-2.3 0-1.5-1.2-2.5-3-2.5Z"/></svg>',
    device: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2" d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/></svg>',
    // современная минималистичная иконка «Заправки на карте»: капля топлива внутри метки на карте
    fuel: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 22c4.5-4.2 7-7.5 7-11a7 7 0 1 0-14 0c0 3.5 2.5 6.8 7 11Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6.6c1.9 2.2 3 3.7 3 5.1a3 3 0 1 1-6 0c0-1.4 1.1-2.9 3-5.1Z" fill="currentColor"/></svg>',
    percent: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 18 18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7.5" cy="7.5" r="2.3" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="16.5" r="2.3" stroke="currentColor" stroke-width="2"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>'
  };

  var GRADS = [
    "linear-gradient(135deg,#3a4a5a,#20262e)", "linear-gradient(135deg,#4a3a3a,#2a2020)",
    "linear-gradient(135deg,#3a4a3a,#202a22)", "linear-gradient(135deg,#453a55,#241f2e)",
    "linear-gradient(135deg,#554a3a,#2e2820)", "linear-gradient(135deg,#3a5555,#1f2e2e)"
  ];
  function gradFor(id) {
    var n = 0, s = String(id);
    for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
    return GRADS[n % GRADS.length];
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---- Card render ----
  function carCardHTML(c) {
    var favCls = isFav(c.id) ? "car-fav on" : "car-fav";
    var favIcon = isFav(c.id) ? ICONS.heart : ICONS.heartO;
    var imgHTML = c.img
      ? '<img loading="lazy" src="' + esc(c.img) + '" alt="" onerror="this.style.display=\'none\'">'
      : "";
    return (
      '<div class="car-card" data-car="' + esc(c.id) + '">' +
        '<div class="car-photo" style="background:' + gradFor(c.id) + '">' +
          imgHTML +
          (c.isNew ? '<span class="car-badge">Новый</span>' : "") +
          '<button class="' + favCls + '" data-fav="' + esc(c.id) + '">' + favIcon + "</button>" +
        "</div>" +
        '<div class="car-price">' + esc(c.price) + "</div>" +
        '<div class="car-name">' + esc(c.name) + "</div>" +
        '<div class="car-sub">' + esc(c.sub) + "</div>" +
      "</div>"
    );
  }
  function carGridHTML(list) {
    if (!list.length) return '<div class="muted-note">Пока нет объявлений</div>';
    return '<div class="car-grid">' + list.map(carCardHTML).join("") + "</div>";
  }
  function loadingHTML() { return '<div class="loader">Загрузка…</div>'; }

  // ---- Data loading ----
  function refresh() {
    return API.listListings().then(function (l) {
      listings = l; loaded = true; return l;
    }).catch(function (e) {
      console.error(e); listings = []; loaded = true; return [];
    });
  }

  // ---- Top bar account label ----
  function syncAccount() {
    var u = API.currentUser();
    var txt = document.querySelector("#accountBtn .account-txt");
    if (txt) txt.textContent = u ? (u.name || u.phone) : "Войти в аккаунт";
  }

  // ---- Screens ----
  var screens = {
    search: function () {
      topbar.style.display = "flex";
      var promo =
        '<div class="promo-grid">' +
          '<button class="promo-card promo-fuel" data-promo="fuel">' +
            '<span class="promo-ic-lg">' + ICONS.fuel + "</span>" +
            "<span class=\"pm-txt\"><h4>Заправки на карте</h4><p>Где есть топливо</p></span>" +
          "</button>" +
          '<button class="promo-mini" data-promo="credit">' +
            "<span class=\"pm-txt\"><h4>Кредиты</h4><p>Выгодные ставки</p></span>" +
            '<span class="pm-ic credit">' + ICONS.percent + "</span>" +
          "</button>" +
          '<button class="promo-mini" data-promo="services">' +
            "<span class=\"pm-txt\"><h4>Сервисы</h4><p>Все сервисы</p></span>" +
            '<span class="pm-ic services">' + ICONS.grid + "</span>" +
          "</button>" +
        "</div>";
      var brand = '<div class="brand-logo">auto.ru</div>';
      var searchBox =
        '<div class="search-box" id="openSearch">' +
          '<div class="search-main">' +
            '<span class="sm-icon">' + ICONS.car + "</span>" +
            '<div class="sm-txt"><div class="t1">Марка, модель</div><div class="t2">' + listings.length + " предложений</div></div>" +
            '<span class="sm-filter">' + ICONS.filter + "</span>" +
          "</div>" +
          '<div class="chips">' +
            '<button class="chip">С пробегом <span class="chip-emoji">🚙</span></button>' +
            '<button class="chip">Мото <span class="chip-emoji">🏍️</span></button>' +
            '<button class="chip">Комтранс <span class="chip-emoji">🚐</span></button>' +
          "</div>" +
        "</div>";
      var body = loaded
        ? '<div class="section-title">Персонально для вас</div>' + carGridHTML(listings)
        : loadingHTML();
      view.innerHTML = promo + brand + searchBox + body;
      if (!loaded) refresh().then(function () { if (current === "search") screens.search(); });
    },

    fav: function () {
      topbar.style.display = "flex";
      function render() {
        var favList = listings.filter(function (c) { return isFav(c.id); });
        var favBlock = favList.length
          ? carGridHTML(favList)
          : '<div class="empty">' +
              '<div class="emoji">❤️</div><h3>Объявления</h3>' +
              "<p>Нажимайте на сердечко в карточке, чтобы сохранить понравившиеся объявления.</p>" +
            "</div>";
        view.innerHTML =
          '<h1 class="screen-title">Избранное</h1>' +
          '<div class="seg">' +
            '<button class="seg-btn active">Объявления</button><div class="seg-divider"></div>' +
            '<button class="seg-btn">Поиски</button><div class="seg-divider"></div>' +
            '<button class="seg-btn">Сравнения</button>' +
          "</div>" +
          favBlock +
          '<div class="section-title"><span class="st-ic">' + ICONS.car + "</span>Подобрали для вас</div>" +
          carGridHTML(listings.slice(0, 4));
      }
      if (loaded) render(); else { view.innerHTML = loadingHTML(); refresh().then(function () { if (current === "fav") render(); }); }
    },

    sell: function () {
      topbar.style.display = "flex";
      var u = API.currentUser();
      if (!u) {
        view.innerHTML =
          '<h1 class="screen-title">Объявления</h1>' +
          '<div class="sell-wrap">' +
            '<div class="sell-key">🔑</div><h3>Продать — легко</h3>' +
            "<p>Войдите по номеру телефона, чтобы разместить объявление. Его увидят тысячи покупателей.</p>" +
            '<button class="btn-green" data-login>Войти по номеру</button>' +
          "</div>";
        return;
      }
      view.innerHTML =
        '<h1 class="screen-title">Разместить объявление</h1>' +
        '<form id="sellForm" class="form">' +
          field("Марка", '<input name="brand" required placeholder="Напр. Toyota">') +
          field("Модель", '<input name="model" required placeholder="Напр. Camry">') +
          '<div class="form-row">' +
            field("Год", '<input name="year" inputmode="numeric" placeholder="2019">') +
            field("Пробег, км", '<input name="mileage" inputmode="numeric" placeholder="45000">') +
          "</div>" +
          field("Цена, ₽", '<input name="price" inputmode="numeric" required placeholder="1 500 000">') +
          field("Описание", '<textarea name="description" rows="3" placeholder="Состояние, комплектация, история"></textarea>') +
          field("Фото", '<input name="photo" type="file" accept="image/*">') +
          '<label class="checkbox"><input type="checkbox" name="is_new"> Новый автомобиль</label>' +
          '<div class="form-note">Контакт для покупателей: <b>' + esc(u.name || "") + " · " + esc(u.phone) + "</b></div>" +
          '<button type="submit" class="btn-green" id="sellSubmit">Разместить объявление</button>' +
        "</form>";
    },

    messages: function () {
      topbar.style.display = "flex";
      var u = API.currentUser();
      var mine = u ? listings.filter(function (c) { return c.phone === u.phone; }) : [];
      if (!u) {
        view.innerHTML =
          '<h1 class="screen-title">Сообщения</h1>' +
          '<div class="empty msg-empty"><div class="emoji">💬</div><h3>Здесь будут ваши объявления</h3>' +
          "<p>Войдите по номеру телефона, чтобы управлять своими объявлениями.</p>" +
          '<button class="btn-white" data-login>Войти</button></div>';
        return;
      }
      view.innerHTML =
        '<h1 class="screen-title">Мои объявления</h1>' +
        (mine.length
          ? carGridHTML(mine)
          : '<div class="empty msg-empty"><div class="emoji">📭</div><h3>Пока пусто</h3><p>Разместите первое объявление на вкладке «Продать».</p><button class="btn-green" data-gotab="sell">Разместить</button></div>');
    },

    services: function () {
      topbar.style.display = "none";
      var tiles = window.SERVICES.map(function (s) {
        if (s.type === "big") return '<div class="serv-big" data-serv="' + s.key + '"><h4>' + s.title + "</h4><p>" + s.sub + '</p><div class="big-art">' + s.art + "</div></div>";
        if (s.type === "pill") return '<div class="serv-pill" data-serv="' + s.key + '"><span class="serv-ic">' + s.ic + '</span><span class="serv-lbl">' + s.label + "</span></div>";
        return '<div class="serv-tile" data-serv="' + s.key + '"><span class="serv-ic">' + s.ic + '</span><span class="serv-lbl">' + s.label + "</span></div>";
      }).join("");
      var settings = window.SETTINGS.map(function (s) {
        var ic = s.ic ? '<span class="set-ic">' + (ICONS[s.ic] || "") + "</span>" : "";
        return '<button class="' + (s.ic ? "settings-item" : "settings-item plain") + '" data-setting="' + s.key + '">' + ic + "<span>" + s.label + "</span></button>";
      }).join("");
      var u = API.currentUser();
      var acc = u
        ? '<button class="settings-item" data-logout><span class="set-ic">' + ICONS.phone + "</span><span>Выйти (" + esc(u.phone) + ")</span></button>"
        : '<button class="settings-item" data-login><span class="set-ic">' + ICONS.phone + "</span><span>Войти по номеру телефона</span></button>";
      view.innerHTML =
        '<h1 class="screen-title">Сервисы</h1>' +
        '<div class="serv-grid">' + tiles + "</div>" +
        '<div class="settings-list">' + acc + settings + "</div>";
    }
  };

  function field(label, input) {
    return '<label class="fld"><span class="fld-lbl">' + label + "</span>" + input + "</label>";
  }

  // ---- Listing detail (overlay) ----
  function openDetail(id) {
    var el = document.createElement("div");
    el.className = "sheet";
    el.innerHTML = '<div class="sheet-head"><button class="sheet-back">' + ICONS.back + "</button><span>Объявление</span></div>" + loadingHTML();
    modalRoot.appendChild(el);
    document.body.classList.add("no-scroll");
    el.querySelector(".sheet-back").onclick = function () { closeSheet(el); };

    var cached = listings.filter(function (x) { return String(x.id) === String(id); })[0];
    var render = function (c) {
      if (!c) { el.innerHTML = '<div class="sheet-head"><button class="sheet-back">' + ICONS.back + '</button><span>Объявление</span></div><div class="empty"><p>Объявление не найдено.</p></div>'; el.querySelector(".sheet-back").onclick = function () { closeSheet(el); }; return; }
      var u = API.currentUser();
      var mine = u && c.phone && u.phone === c.phone;
      var photo = c.img
        ? '<img src="' + esc(c.img) + '" alt="" onerror="this.style.display=\'none\'">'
        : "";
      el.innerHTML =
        '<div class="sheet-head"><button class="sheet-back">' + ICONS.back + '</button><span>Объявление</span></div>' +
        '<div class="detail">' +
          '<div class="detail-photo" style="background:' + gradFor(c.id) + '">' + photo + (c.isNew ? '<span class="car-badge">Новый</span>' : "") + "</div>" +
          '<div class="detail-price">' + esc(c.price) + "</div>" +
          '<div class="detail-name">' + esc(c.name) + "</div>" +
          (c.sub ? '<div class="detail-sub">' + esc(c.sub) + "</div>" : "") +
          (c.description ? '<div class="detail-desc">' + esc(c.description) + "</div>" : "") +
          '<div class="detail-seller">' +
            "<div class=\"ds-label\">Продавец</div>" +
            "<div class=\"ds-name\">" + esc(c.ownerName || "Частное лицо") + "</div>" +
          "</div>" +
          (c.phone
            ? '<a class="btn-green detail-call" href="tel:' + esc(c.phone) + '">' + ICONS.phone + " Позвонить " + esc(c.phone) + "</a>"
            : '<div class="form-note">Телефон продавца не указан</div>') +
          (mine ? '<button class="btn-danger" data-del="' + esc(c.id) + '">Удалить объявление</button>' : "") +
        "</div>";
      el.querySelector(".sheet-back").onclick = function () { closeSheet(el); };
      var delBtn = el.querySelector("[data-del]");
      if (delBtn) delBtn.onclick = function () {
        if (!confirm("Удалить это объявление?")) return;
        API.deleteListing(c.id).then(function () {
          toast("Объявление удалено");
          closeSheet(el); refresh().then(function () { go(current); });
        }).catch(function () { toast("Не удалось удалить"); });
      };
    };
    if (cached) render(cached);
    else API.getListing(id).then(render).catch(function () { render(null); });
  }
  function closeSheet(el) {
    el.classList.add("closing");
    setTimeout(function () { el.remove(); if (!modalRoot.children.length) document.body.classList.remove("no-scroll"); }, 200);
  }

  // ---- Login modal (по номеру телефона) ----
  function openLogin() {
    var u = API.currentUser();
    var prefillName = (u && u.name) || (tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ") : "");
    var el = document.createElement("div");
    el.className = "modal";
    el.innerHTML =
      '<div class="modal-card">' +
        '<button class="modal-close" aria-label="Закрыть">✕</button>' +
        "<h3>Вход по номеру телефона</h3>" +
        '<p class="modal-sub">Номер сохранится и будет показан покупателям в ваших объявлениях.</p>' +
        '<form id="loginForm">' +
          '<input name="phone" type="tel" inputmode="tel" placeholder="+7 900 000-00-00" value="' + esc(u ? u.phone : "") + '" required>' +
          '<input name="name" type="text" placeholder="Ваше имя" value="' + esc(prefillName) + '">' +
          '<button type="submit" class="btn-green">Войти</button>' +
        "</form>" +
      "</div>";
    modalRoot.appendChild(el);
    document.body.classList.add("no-scroll");
    function close() { el.remove(); if (!modalRoot.children.length) document.body.classList.remove("no-scroll"); }
    el.querySelector(".modal-close").onclick = close;
    el.onclick = function (e) { if (e.target === el) close(); };
    el.querySelector("#loginForm").onsubmit = function (e) {
      e.preventDefault();
      var phone = this.phone.value.trim();
      var name = this.name.value.trim();
      if (phone.replace(/\D/g, "").length < 6) { toast("Введите корректный номер"); return; }
      API.login(phone, name).then(function () {
        syncAccount(); close(); toast("Вы вошли: " + phone); go(current);
      });
    };
  }

  // ---- Router ----
  var current = "search";
  function go(tab) {
    current = tab;
    (screens[tab] || screens.search)();
    Array.prototype.forEach.call(tabbar.querySelectorAll(".tab"), function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === tab);
    });
    window.scrollTo(0, 0);
    haptic("light");
  }

  // ---- Events ----
  tabbar.addEventListener("click", function (e) {
    var t = e.target.closest(".tab");
    if (t) go(t.getAttribute("data-tab"));
  });

  view.addEventListener("click", function (e) {
    var favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      e.stopPropagation();
      var id = favBtn.getAttribute("data-fav");
      toggleFav(id);
      favBtn.classList.toggle("on", isFav(id));
      favBtn.innerHTML = isFav(id) ? ICONS.heart : ICONS.heartO;
      if (current === "fav") screens.fav();
      return;
    }
    if (e.target.closest("[data-login]")) { openLogin(); return; }
    if (e.target.closest("[data-logout]")) { API.logout(); syncAccount(); toast("Вы вышли"); go(current); return; }
    var gotab = e.target.closest("[data-gotab]");
    if (gotab) { go(gotab.getAttribute("data-gotab")); return; }
    var promoBtn = e.target.closest("[data-promo]");
    if (promoBtn) {
      var kind = promoBtn.getAttribute("data-promo");
      if (kind === "services") { go("services"); }
      else if (kind === "credit") { toast("Кредиты — скоро"); }
      else { toast("Заправки на карте — скоро"); }
      return;
    }
    if (e.target.closest("#openSearch")) { toast("Поиск скоро будет доступен"); return; }
    var setBtn = e.target.closest("[data-setting]");
    if (setBtn) { toast(setBtn.textContent.trim()); return; }
    var serv = e.target.closest("[data-serv]");
    if (serv) { toast("Сервис: " + serv.textContent.trim()); return; }
    var card = e.target.closest("[data-car]");
    if (card) { openDetail(card.getAttribute("data-car")); }
  });

  // sell form submit
  view.addEventListener("submit", function (e) {
    if (e.target.id !== "sellForm") return;
    e.preventDefault();
    var f = e.target;
    var u = API.currentUser();
    if (!u) { openLogin(); return; }
    var btn = document.getElementById("sellSubmit");
    btn.disabled = true; btn.textContent = "Публикуем…";
    var file = f.photo.files && f.photo.files[0];
    API.uploadPhoto(file).then(function (url) {
      return API.createListing({
        brand: f.brand.value.trim(), model: f.model.value.trim(),
        year: f.year.value.trim(), mileage: f.mileage.value.trim(),
        price: f.price.value.trim(), description: f.description.value.trim(),
        is_new: f.is_new.checked, image_url: url,
        phone: u.phone, owner_name: u.name
      });
    }).then(function (created) {
      toast("Объявление опубликовано!");
      return refresh().then(function () { go("search"); openDetail(created.id); });
    }).catch(function (err) {
      console.error(err);
      btn.disabled = false; btn.textContent = "Разместить объявление";
      toast("Ошибка публикации" + (API.isRemote() ? "" : " (демо)"));
    });
  });

  document.getElementById("accountBtn").addEventListener("click", function () {
    if (API.currentUser()) go("services"); else openLogin();
  });
  document.getElementById("topSearchBtn").addEventListener("click", function () { toast("Поиск по объявлениям"); });

  // ---- Toast ----
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
    haptic("light");
  }

  // ---- Boot ----
  syncAccount();
  refresh().then(function () { go("search"); });
  go("search"); // мгновенный рендер (лоадер) до загрузки
})();
