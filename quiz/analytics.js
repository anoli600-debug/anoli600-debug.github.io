/* Счётчик шагов квиза «Межі без почуття провини».
   Отдельный файл: app.js не меняется. Подключается одной строкой в index.html
   ПОСЛЕ app.js:  <script src="analytics.js" defer></script>
   Что отправляет: номер шага, случайный номер сессии, источник (utm_source) и кампанию (utm_campaign).
   Ответы на вопросы НЕ отправляются. Никаких cookies, пикселей и персональных данных.
   Пока ENDPOINT пустой, файл ничего не делает. */
(function () {
  "use strict";
  var ENDPOINT = ""; // сюда вставить адрес веб-приложения Apps Script (https://script.google.com/macros/s/.../exec)
  if (!ENDPOINT) return;

  var KEY = "mzh_sid", SENT = "mzh_sent";
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var sid = store(KEY);
  if (!sid) { sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); store(KEY, sid); }
  var sent = {};
  try { sent = JSON.parse(store(SENT) || "{}") || {}; } catch (e) { sent = {}; }

  var q = new URLSearchParams(location.search);
  function clean(s, n) { return String(s || "").replace(/[^\w\-.]/g, "").slice(0, n); }
  var ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) { ref = ""; }
  var src = clean(q.get("utm_source"), 40) || clean(ref, 40) || "direct";
  var camp = clean(q.get("utm_campaign"), 60);

  function send(ev) {
    if (sent[ev]) return;
    sent[ev] = 1; store(SENT, JSON.stringify(sent));
    var body = JSON.stringify({ sid: sid, ev: ev, src: src, camp: camp });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    } catch (e) {}
    try { fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: body, keepalive: true }); } catch (e) {}
  }

  send("open");

  var root = document.getElementById("experience");
  if (!root) return;
  function check() {
    var cls = " " + root.className + " ";
    if (cls.indexOf(" question ") > -1) {
      var pos = document.getElementById("position");
      var m = pos && pos.textContent.match(/(\d+)\s*з\s*(\d+)/);
      if (m) send("q" + m[1]);
    } else if (cls.indexOf(" result ") > -1) {
      send("result");
    }
  }
  new MutationObserver(check).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  check();

  root.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="ig.me"]');
    if (a) send("zoshyt");
    var r = e.target.closest && e.target.closest('[data-action="restart"]');
    if (r) send("restart");
  }, true);
})();
