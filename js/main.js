(function () {
  "use strict";

  // ===== TETAPAN =====
  // Meta Pixel ID (nombor sahaja). Kosong = Pixel tidak dimuatkan.
  var PIXEL_ID = "2299036490828530";
  // URL Web App Google Apps Script (lihat SETUP-GOOGLE-SHEET.md).
  // Kosong = borang tetap berfungsi dan terus ke WhatsApp, cuma lead tidak disimpan.
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbwck8_nYtsTGU6TPBQEjBbjFEB2N75WIfb2FKVrMnDKv_HpIKWKVNtoBuRZHNuSNSwO/exec";
  // Nombor WhatsApp Coach Am (format antarabangsa, tanpa + atau 0 di depan)
  var WA_NUMBER = "601153986104";

  // ===== META PIXEL =====
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
  function track(ev, data) { if (window.fbq) fbq("track", ev, data || {}); }

  function waUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  // Kekalkan sumber dalam tab ini selama 30 minit jika URL dibuka semula tanpa
  // query. Lawatan bertag baharu menggantikan sumber lama, bukan mencampurkannya.
  // Jangan anggap semua pautan Facebook/fbclid sebagai iklan berbayar.
  var SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"];
  var SOURCE_STORAGE_KEY = "coach-am-source-v1";
  var SOURCE_MAX_AGE = 30 * 60 * 1000;

  function sourceFields(values) {
    var source = {};
    SOURCE_KEYS.forEach(function (key) {
      if (typeof values[key] === "string" && values[key]) source[key] = values[key].slice(0, 200);
    });
    return source;
  }

  function readSource() {
    var qs = new URLSearchParams(location.search);
    var incoming = {};
    SOURCE_KEYS.forEach(function (key) { if (qs.get(key)) incoming[key] = qs.get(key); });
    incoming = sourceFields(incoming);
    var saved = null;
    try { saved = JSON.parse(window.sessionStorage.getItem(SOURCE_STORAGE_KEY)); } catch (err) { /* storage disekat */ }
    var age = saved && Date.now() - saved.at;
    var cached = saved && saved.source && typeof saved.source === "object" &&
      typeof saved.at === "number" && age >= 0 && age < SOURCE_MAX_AGE ? sourceFields(saved.source) : {};

    if (Object.keys(incoming).length) {
      // Pautan dengan click ID yang sama boleh kehilangan UTM ketika navigasi.
      // Click ID baharu tidak boleh mewarisi ID iklan daripada klik sebelumnya.
      if (incoming.fbclid && incoming.fbclid === cached.fbclid && Object.keys(incoming).length === 1) {
        incoming = Object.assign({}, cached, incoming);
      }
      try {
        window.sessionStorage.setItem(SOURCE_STORAGE_KEY, JSON.stringify({ at: Date.now(), source: incoming }));
      } catch (err) { /* borang tetap berfungsi tanpa storage */ }
      return incoming;
    }

    var externalReferrer = false;
    try { externalReferrer = !!document.referrer && new URL(document.referrer).origin !== location.origin; } catch (err) { /* referrer tidak sah */ }
    if (!externalReferrer && Object.keys(cached).length) return cached;
    try { window.sessionStorage.removeItem(SOURCE_STORAGE_KEY); } catch (err) { /* storage disekat */ }
    return {};
  }

  var SOURCE = readSource();

  // ===== BORANG LEAD =====
  var dlg = document.getElementById("lead");
  var form = document.getElementById("lead-form");
  var errBox = document.getElementById("lead-err");
  var submitBtn = form.querySelector("button[type=submit]");
  var context = "hero";
  var submitting = false;

  // Pautan WhatsApp biasa sebagai fallback (jika JS/dialog tidak disokong)
  document.querySelectorAll(".wa-link").forEach(function (a) {
    a.href = waUrl("Hi Coach Am, saya nak tempah konsultasi & fitness assessment PERCUMA.");
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function (e) {
      if (!dlg || typeof dlg.showModal !== "function") return; // guna fallback
      e.preventDefault();
      context = a.dataset.msg || "hero";
      errBox.textContent = "";
      dlg.showModal();
      track("Contact", { content_name: context });
    });
  });

  document.getElementById("lead-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); // klik luar kotak

  function normPhone(v) {
    var d = v.replace(/[^\d]/g, "");
    if (d.indexOf("60") === 0) d = "0" + d.slice(2);
    return /^01\d{8,9}$/.test(d) ? d : null;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitting) return;
    var fd = new FormData(form);
    if (fd.get("website")) return; // honeypot: bot
    var name = (fd.get("name") || "").trim().slice(0, 60);
    var phone = normPhone(fd.get("phone") || "");
    var age = fd.get("age");
    var goals = Array.prototype.slice.call(form.querySelectorAll('input[name="goal"]:checked'));
    var goal = goals.map(function (g) { return g.value; }).join(", ");
    var interest = fd.get("interest");

    if (name.length < 2) return showErr("Sila isi nama anda.");
    if (!phone) return showErr("Sila isi nombor telefon yang betul (contoh 012-345 6789).");
    if (!age) return showErr("Sila pilih umur anda.");
    if (!goal) return showErr("Sila pilih sekurang-kurangnya satu goal.");
    if (!interest) return showErr("Sila pilih apa yang anda berminat.");

    var ask = {
      "Personal training": "Saya berminat dengan personal training dan nak tempah konsultasi PERCUMA.",
      "Membership gym sahaja": "Saya berminat dengan membership gym. Boleh share info?",
      "Belum pasti": "Saya belum pasti lagi, nak konsultasi PERCUMA dulu."
    }[interest];
    if (context === "price") ask += " Saya juga nak tahu harga.";
    var text = "Hi Coach Am, saya " + name + " (umur " + age + "). Goal saya: " + goal + ". " + ask;

    submitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sedang hantar…";
    track("Lead", { content_name: context });

    var go = function () { location.href = waUrl(text); };

    if (!SHEET_URL) return go();

    var payload = new URLSearchParams(Object.assign({
      name: name, phone: phone, age: age, goal: goal, interest: interest, button: context,
      page: location.origin + location.pathname
    }, SOURCE));

    // Simpan ke Google Sheet, kemudian terus ke WhatsApp.
    // sendBeacon diteruskan oleh browser walaupun page dah beralih ke WhatsApp,
    // jadi customer tak perlu tunggu Google Sheet (yang boleh ambil 2-5 saat).
    var queued = false;
    try { queued = navigator.sendBeacon && navigator.sendBeacon(SHEET_URL, payload); } catch (err) { queued = false; }
    if (queued) return setTimeout(go, 400);

    // Fallback untuk browser lama: tunggu maksimum 4 saat
    var done = false;
    var finish = function () { if (!done) { done = true; go(); } };
    setTimeout(finish, 4000);
    fetch(SHEET_URL, { method: "POST", mode: "no-cors", body: payload, keepalive: true })
      .then(finish, finish);
  });

  function showErr(msg) { errBox.textContent = msg; }
  form.addEventListener("input", function () { errBox.textContent = ""; });

  // Reset butang bila pengguna kembali dari WhatsApp (butang "back")
  window.addEventListener("pageshow", function () {
    submitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "Teruskan ke WhatsApp";
  });

  // Butang bawah hanya muncul selepas butang hero hilang dari skrin
  var sticky = document.querySelector(".sticky");
  var heroCta = document.getElementById("hero-cta");
  if ("IntersectionObserver" in window && heroCta) {
    new IntersectionObserver(function (e) {
      var passed = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
      sticky.classList.toggle("show", passed);
    }).observe(heroCta);
  } else {
    sticky.classList.add("show");
  }
})();
