/* Лічильник відвідувань Metricool (чернетка).
   Замість стороннього скрипту be.js надсилаємо той самий запит самі, щоб контролювати, що саме йде в Metricool:
   - адреса сторінки без частини після # і без параметрів, крім utm_* (джерело реклами);
   - джерело переходу лише з інших сайтів і лише як домен (наприклад https://www.google.com/);
     переходи всередині нашого сайту не передаються, тож адреси сторінок тем і квізу в Metricool не потрапляють;
   - розмір вікна.
   Браузер при запиті сам передає IP і тип браузера. Відповіді тестів і квізу не передаються. */
(function () {
  try {
    var HASH = "4dcc828e5a32c20233f128496a5441f6";
    var loc = window.location;
    var keep = [];
    new URLSearchParams(loc.search).forEach(function (v, k) { if (/^utm_[a-z]+$/.test(k)) keep.push(encodeURIComponent(k) + "=" + encodeURIComponent(v)); });
    var u = loc.origin + loc.pathname + (keep.length ? "?" + keep.join("&") : "");
    var p = { hash: HASH, u: u, bw: window.innerWidth, bh: window.innerHeight };
    if (document.referrer) {
      var r = new URL(document.referrer);
      if (r.origin !== loc.origin) p.ref = r.origin + "/";
    }
    var q = [];
    for (var k in p) q.push(encodeURIComponent(k) + "=" + encodeURIComponent(p[k]));
    new Image().src = "https://tracker.metricool.com/c3po.jpg?" + q.join("&");
  } catch (e) {}
})();
