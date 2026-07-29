/*
 * Слой данных AVTOBOR.
 * Если в config.js заданы ключи Supabase — работает с общей БД (видят все).
 * Иначе — демо-режим на localStorage (только текущее устройство).
 */
window.API = (function () {
  "use strict";

  var cfg = window.AVTOBOR_CONFIG || {};
  var REMOTE = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  var sb = REMOTE ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  var BUCKET = cfg.PHOTO_BUCKET || "photos";

  var LS_LISTINGS = "avtobor_listings";
  var LS_USER = "avtobor_user";

  // ---- helpers ----
  function fmtPrice(n) {
    if (n == null || n === "") return "Цена не указана";
    var s = String(n).replace(/\D/g, "");
    if (!s) return "Цена не указана";
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
  }
  function fmtSub(row) {
    var parts = [];
    if (row.year) parts.push(row.year);
    if (row.mileage != null && row.mileage !== "") {
      var km = String(row.mileage).replace(/\D/g, "");
      if (km) parts.push(km.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " км");
    }
    return parts.join(", ");
  }
  // Приводим строку БД к формату карточки
  function normalize(row) {
    return {
      id: row.id,
      brand: row.brand || "",
      model: row.model || "",
      year: row.year || "",
      mileage: row.mileage || "",
      priceNum: row.price,
      price: fmtPrice(row.price),
      name: [row.brand, row.model].filter(Boolean).join(" ") || row.title || "Объявление",
      sub: fmtSub(row),
      isNew: !!row.is_new,
      img: row.image_url || "",
      description: row.description || "",
      phone: row.phone || "",
      ownerName: row.owner_name || "",
      created_at: row.created_at || null
    };
  }

  // ---- локальное хранилище (демо) ----
  function localAll() {
    try { return JSON.parse(localStorage.getItem(LS_LISTINGS) || "null"); } catch (e) { return null; }
  }
  function localSeed() {
    // сид из демо-данных data.js, если пусто
    var seed = (window.CARS || []).map(function (c, i) {
      return {
        id: "demo-" + c.id,
        brand: c.name.split(" ")[0],
        model: c.name.split(" ").slice(1).join(" "),
        year: (c.sub.match(/\d{4}/) || [""])[0],
        mileage: (c.sub.match(/([\d\s]+)\s*км/) || [null, ""])[1].replace(/\s/g, ""),
        price: String(c.price).replace(/\D/g, ""),
        is_new: c.isNew,
        image_url: c.img,
        description: "",
        phone: "",
        owner_name: "",
        created_at: new Date(Date.now() - i * 3600000).toISOString()
      };
    });
    localStorage.setItem(LS_LISTINGS, JSON.stringify(seed));
    return seed;
  }
  function localSave(list) { localStorage.setItem(LS_LISTINGS, JSON.stringify(list)); }

  // ---- публичный API ----
  return {
    isRemote: function () { return REMOTE; },

    listListings: function () {
      if (REMOTE) {
        return sb.from("listings").select("*").order("created_at", { ascending: false })
          .then(function (r) {
            if (r.error) throw r.error;
            return (r.data || []).map(normalize);
          });
      }
      var list = localAll() || localSeed();
      return Promise.resolve(list.map(normalize));
    },

    getListing: function (id) {
      if (REMOTE) {
        return sb.from("listings").select("*").eq("id", id).single()
          .then(function (r) { if (r.error) throw r.error; return normalize(r.data); });
      }
      var list = localAll() || localSeed();
      var row = list.filter(function (x) { return String(x.id) === String(id); })[0];
      return Promise.resolve(row ? normalize(row) : null);
    },

    createListing: function (data) {
      var row = {
        brand: data.brand, model: data.model, year: data.year,
        mileage: data.mileage, price: String(data.price).replace(/\D/g, ""),
        description: data.description || "",
        is_new: !!data.is_new,
        image_url: data.image_url || "",
        phone: data.phone || "", owner_name: data.owner_name || ""
      };
      if (REMOTE) {
        return sb.from("listings").insert(row).select().single()
          .then(function (r) { if (r.error) throw r.error; return normalize(r.data); });
      }
      var list = localAll() || localSeed();
      row.id = "loc-" + Date.now();
      row.created_at = new Date().toISOString();
      list.unshift(row);
      localSave(list);
      return Promise.resolve(normalize(row));
    },

    deleteListing: function (id) {
      if (REMOTE) {
        return sb.from("listings").delete().eq("id", id)
          .then(function (r) { if (r.error) throw r.error; return true; });
      }
      var list = (localAll() || []).filter(function (x) { return String(x.id) !== String(id); });
      localSave(list);
      return Promise.resolve(true);
    },

    uploadPhoto: function (file) {
      if (!file) return Promise.resolve("");
      if (REMOTE) {
        var name = Date.now() + "-" + Math.random().toString(36).slice(2) + "-" + (file.name || "photo.jpg").replace(/[^\w.\-]/g, "_");
        return sb.storage.from(BUCKET).upload(name, file, { cacheControl: "3600", upsert: false })
          .then(function (r) {
            if (r.error) throw r.error;
            return sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
          });
      }
      // демо: base64 (data URL)
      return new Promise(function (resolve) {
        var fr = new FileReader();
        fr.onload = function () { resolve(fr.result); };
        fr.onerror = function () { resolve(""); };
        fr.readAsDataURL(file);
      });
    },

    // ---- пользователь (вход по номеру телефона) ----
    currentUser: function () {
      try { return JSON.parse(localStorage.getItem(LS_USER) || "null"); } catch (e) { return null; }
    },
    login: function (phone, name) {
      var user = { phone: phone, name: name || "" };
      localStorage.setItem(LS_USER, JSON.stringify(user));
      if (REMOTE) {
        // сохраняем/обновляем профиль по номеру телефона
        return sb.from("profiles").upsert({ phone: phone, name: name || "" }, { onConflict: "phone" })
          .then(function () { return user; })
          .catch(function () { return user; });
      }
      return Promise.resolve(user);
    },
    logout: function () { localStorage.removeItem(LS_USER); }
  };
})();
