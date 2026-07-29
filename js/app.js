/* AVTOBOR — Telegram Mini App / мобильный сайт (клон auto.ru). Vanilla JS SPA. */
(function () {
  "use strict";

  // ---- Telegram WebApp init ----
  var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor("#0d0d0d");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#0d0d0d");
    } catch (e) {}
  }
  function haptic(style) {
    try { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(style || "light"); } catch (e) {}
  }

  // ---- State ----
  var favs = loadFavs();
  function loadFavs() {
    try { return JSON.parse(localStorage.getItem("avtobor_favs") || "[]"); } catch (e) { return []; }
  }
  function saveFavs() {
    try { localStorage.setItem("avtobor_favs", JSON.stringify(favs)); } catch (e) {}
  }
  function isFav(id) { return favs.indexOf(id) !== -1; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    saveFavs();
    haptic("light");
  }

  var view = document.getElementById("view");
  var topbar = document.getElementById("topbar");
  var tabbar = document.getElementById("tabbar");

  // ---- Icons ----
  var ICONS = {
    heart: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-7.5-4.65-10-9.5C.5 8.36 2.42 5 6 5c2 0 3.2 1.1 4 2.2C10.8 6.1 12 5 14 5c3.58 0 5.5 3.36 4 6.5C19.5 16.35 12 21 12 21Z"/></svg>',
    heartO: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 20.3s-6.8-4.2-9.1-8.6C1.4 8.7 3 5.8 6 5.8c2 0 3.2 1.3 4 2.5.8-1.2 2-2.5 4-2.5 3 0 4.6 2.9 3.1 5.9-2.3 4.4-9.1 8.6-9.1 8.6Z"/></svg>',
    car: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1v1a1 1 0 0 1-2 0v-1H7v1a1 1 0 0 1-2 0v-1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h1Zm2.2-.5h9.6l-1-3H8.2l-1 3ZM7 15a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm10 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 7a2 2 0 1 1 3.86.73H20v1.5H9.86A2 2 0 0 1 6 8.2 2 2 0 0 1 6 7ZM4 8h1.2A2.98 2.98 0 0 1 4 8Zm10 6a2 2 0 1 1 3.86.75H20v1.5h-2.14A2 2 0 0 1 14 15.2 2 2 0 0 1 14 14ZM4 15h8.2A2.98 2.98 0 0 1 4 15Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6-1.5-1.5V10a5.5 5.5 0 0 0-4-5.3V4a1.5 1.5 0 0 0-3 0v.7A5.5 5.5 0 0 0 6.5 10v4.5L5 16v1h14Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 2l1.8 5.4a4 4 0 0 0 2.8 2.8L22 12l-5.4 1.8a4 4 0 0 0-2.8 2.8L12 22l-1.8-5.4a4 4 0 0 0-2.8-2.8L2 12l5.4-1.8a4 4 0 0 0 2.8-2.8Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/><path fill="currentColor" d="M12 16.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm.2-9c-1.7 0-2.9 1-3.2 2.6l1.8.3c.1-.7.6-1.2 1.4-1.2.7 0 1.2.4 1.2 1 0 .6-.4.9-1 1.3-.8.5-1.3 1-1.3 2.2h1.8c0-.7.3-1 1-1.4.9-.6 1.5-1.2 1.5-2.3 0-1.5-1.2-2.5-3-2.5Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="currentColor" stroke-width="2" d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path fill="currentColor" d="M11 18h2v-1h-2z"/></svg>'
  };

  // ---- Card render ----
  var GRADS = [
    "linear-gradient(135deg,#3a4a5a,#20262e)",
    "linear-gradient(135deg,#4a3a3a,#2a2020)",
    "linear-gradient(135deg,#3a4a3a,#202a22)",
    "linear-gradient(135deg,#453a55,#241f2e)",
    "linear-gradient(135deg,#554a3a,#2e2820)",
    "linear-gradient(135deg,#3a5555,#1f2e2e)"
  ];
  function carCardHTML(c) {
    var favCls = isFav(c.id) ? "car-fav on" : "car-fav";
    var favIcon = isFav(c.id) ? ICONS.heart : ICONS.heartO;
    var grad = GRADS[(c.id - 1) % GRADS.length];
    return (
      '<div class="car-card" data-car="' + c.id + '">' +
        '<div class="car-photo" style="background:' + grad + '">' +
          '<img loading="lazy" src="' + c.img + '" alt="" onerror="this.style.display=\'none\'">' +
          (c.isNew ? '<span class="car-badge">Новый</span>' : "") +
          '<button class="' + favCls + '" data-fav="' + c.id + '">' + favIcon + "</button>" +
        "</div>" +
        '<div class="car-price">' + c.price + "</div>" +
        '<div class="car-name">' + c.name + "</div>" +
        '<div class="car-sub">' + c.sub + "</div>" +
      "</div>"
    );
  }
  function carGridHTML(list) {
    return '<div class="car-grid">' + list.map(carCardHTML).join("") + "</div>";
  }

  // ---- Screens ----
  var screens = {
    search: function () {
      topbar.style.display = "flex";
      var promo =
        '<div class="promo-row">' +
          '<div class="promo-card promo-fuel"><h4>Заправки на карте</h4><p>Где есть топливо</p><span class="promo-emoji">⛽</span></div>' +
          '<div class="promo-stack">' +
            '<div class="promo-mini"><div class="pm-txt"><h4>Отчёты</h4><p>История авто</p></div><span class="pm-emoji">✅</span></div>' +
            '<div class="promo-mini"><div class="pm-txt"><h4>Бортжурнал</h4><p>Обсуждения</p></div><span class="pm-emoji">📗</span></div>' +
          "</div>" +
          '<div class="promo-card promo-ai"><h4>Авто.ру AI</h4><p>Поможет выбрать машину</p><span class="promo-emoji">✨</span></div>' +
        "</div>";
      var brand = '<div class="brand-logo">auto.ru</div>';
      var searchBox =
        '<div class="search-box" id="openSearch">' +
          '<div class="search-main">' +
            '<span class="sm-icon">' + ICONS.car + "</span>" +
            '<div class="sm-txt"><div class="t1">Марка, модель</div><div class="t2">176 767 предложений</div></div>' +
            '<span class="sm-filter">' + ICONS.filter + "</span>" +
          "</div>" +
          '<div class="chips">' +
            '<button class="chip">С пробегом <span class="chip-emoji">🚙</span></button>' +
            '<button class="chip">Мото <span class="chip-emoji">🏍️</span></button>' +
            '<button class="chip">Комтранс <span class="chip-emoji">🚐</span></button>' +
          "</div>" +
        "</div>";
      var section =
        '<div class="section-title">Персонально для вас</div>' +
        carGridHTML(window.CARS);
      view.innerHTML = promo + brand + searchBox + section;
    },

    fav: function () {
      topbar.style.display = "flex";
      var favList = window.CARS.filter(function (c) { return isFav(c.id); });
      var favBlock;
      if (favList.length) {
        favBlock = carGridHTML(favList);
      } else {
        favBlock =
          '<div class="empty">' +
            '<div class="emoji">❤️</div>' +
            "<h3>Объявления</h3>" +
            "<p>Войдите, чтобы сохранять понравившиеся объявления и узнавать об изменении цен на всех устройствах.</p>" +
            '<button class="btn-white" data-login>Войти</button>' +
          "</div>";
      }
      view.innerHTML =
        '<h1 class="screen-title">Избранное</h1>' +
        '<div class="seg">' +
          '<button class="seg-btn active">Объявления</button>' +
          '<div class="seg-divider"></div>' +
          '<button class="seg-btn">Поиски</button>' +
          '<div class="seg-divider"></div>' +
          '<button class="seg-btn">Сравнения</button>' +
        "</div>" +
        favBlock +
        '<div class="section-title"><span class="st-ic">' + ICONS.car + "</span>Подобрали для вас</div>" +
        carGridHTML(window.CARS.slice(0, 4));
    },

    sell: function () {
      topbar.style.display = "flex";
      view.innerHTML =
        '<h1 class="screen-title">Объявления</h1>' +
        '<div class="sell-wrap">' +
          '<div class="sell-key">🔑</div>' +
          "<h3>Продать — легко</h3>" +
          "<p>Добавьте объявление, и его увидят тысячи потенциальных покупателей</p>" +
          '<button class="btn-green" data-post>Разместить объявление</button>' +
        "</div>";
    },

    messages: function () {
      topbar.style.display = "flex";
      view.innerHTML =
        '<h1 class="screen-title">Сообщения</h1>' +
        '<div class="empty msg-empty">' +
          '<div class="emoji">💬</div>' +
          "<h3>Здесь будут чаты</h3>" +
          "<p>Войдите, чтобы переписываться с продавцами и покупателями прямо в приложении.</p>" +
          '<button class="btn-white" data-login>Войти</button>' +
        "</div>";
    },

    services: function () {
      topbar.style.display = "none";
      var tiles = window.SERVICES.map(function (s) {
        if (s.type === "big") {
          return (
            '<div class="serv-big" data-serv="' + s.key + '">' +
              "<h4>" + s.title + "</h4><p>" + s.sub + "</p>" +
              '<div class="big-art">' + s.art + "</div>" +
            "</div>"
          );
        }
        if (s.type === "pill") {
          return (
            '<div class="serv-pill" data-serv="' + s.key + '">' +
              '<span class="serv-ic">' + s.ic + '</span><span class="serv-lbl">' + s.label + "</span>" +
            "</div>"
          );
        }
        return (
          '<div class="serv-tile" data-serv="' + s.key + '">' +
            '<span class="serv-ic">' + s.ic + '</span><span class="serv-lbl">' + s.label + "</span>" +
          "</div>"
        );
      }).join("");

      var settings = window.SETTINGS.map(function (s) {
        var ic = s.ic ? '<span class="set-ic">' + (ICONS[s.ic] || "") + "</span>" : "";
        var cls = s.ic ? "settings-item" : "settings-item plain";
        return '<button class="' + cls + '" data-setting="' + s.key + '">' + ic + "<span>" + s.label + "</span></button>";
      }).join("");

      view.innerHTML =
        '<h1 class="screen-title">Сервисы</h1>' +
        '<div class="serv-grid">' + tiles + "</div>" +
        '<div class="settings-list">' + settings + "</div>";
      view.scrollTop = 0;
    }
  };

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
      var id = parseInt(favBtn.getAttribute("data-fav"), 10);
      toggleFav(id);
      favBtn.classList.toggle("on", isFav(id));
      favBtn.innerHTML = isFav(id) ? ICONS.heart : ICONS.heartO;
      if (current === "fav") go("fav");
      return;
    }
    if (e.target.closest("[data-login]")) { toast("Вход появится позже 😉"); return; }
    if (e.target.closest("[data-post]")) { toast("Форма размещения — в разработке"); return; }
    if (e.target.closest("#openSearch")) { toast("Открываем поиск…"); return; }
    var setBtn = e.target.closest("[data-setting]");
    if (setBtn) { toast(setBtn.textContent.trim()); return; }
    var serv = e.target.closest("[data-serv]");
    if (serv) { toast("Сервис: " + serv.textContent.trim()); return; }
    var card = e.target.closest("[data-car]");
    if (card) {
      var c = window.CARS.filter(function (x) { return x.id == card.getAttribute("data-car"); })[0];
      if (c) toast(c.name + " · " + c.price);
    }
  });

  document.getElementById("accountBtn").addEventListener("click", function () { toast("Вход появится позже 😉"); });
  document.getElementById("topSearchBtn").addEventListener("click", function () { toast("Поиск по объявлениям"); });

  // ---- Toast ----
  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
    haptic("light");
  }

  // ---- Boot ----
  go("search");
})();
