(function () {
  "use strict";

  // ===== META PIXEL =====
  // Masukkan Pixel ID (nombor sahaja) di sini. Kosong = Pixel tidak dimuatkan.
  var PIXEL_ID = "";
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }

  // Nombor WhatsApp Coach Am (format antarabangsa, tanpa + atau 0 di depan)
  var WA_NUMBER = "601111221417";
  var MSGS = {
    hero:   "Hi Coach Am, saya nampak iklan. Saya nak tempah konsultasi & fitness assessment PERCUMA.",
    offer:  "Hi Coach Am, saya nak slot konsultasi & fitness assessment PERCUMA.",
    price:  "Hi Coach Am, saya nak tahu harga membership & pakej personal training.",
    final:  "Hi Coach Am, saya nak mula. Boleh saya tempah konsultasi PERCUMA?",
    sticky: "Hi Coach Am, saya nak tempah konsultasi & fitness assessment PERCUMA."
  };
  document.querySelectorAll(".wa-link").forEach(function (a) {
    var msg = MSGS[a.dataset.msg] || MSGS.hero;
    a.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function () {
      if (window.fbq) fbq("track", "Lead", { content_name: a.dataset.msg });
    });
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
