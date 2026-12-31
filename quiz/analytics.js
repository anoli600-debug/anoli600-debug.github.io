/* Счётчик для таблицы «Воронка» (квиз «Межі без почуття провини» и кнопки контактов на сайте).
   Подключается одной строкой на каждой странице, где нужен счёт, после app.js (если он есть):
     script src="analytics.js" defer
   Квиз: сам находит блок #experience и считает open, q1–q7, result, zoshyt, restart.
   Кнопки контактов: добавить кнопке или ссылке атрибут data-track="c_telegram" (любое имя c_...),
     либо вызвать из своего кода window.mzhTrack("c_telegram").
   Имя события: c_ + латиница/цифры/подчёркивание, до 30 знаков. Каждое событие пишется
     отдельной строкой в лист «События», один раз за сессию браузера.
   Отправляется только имя шага, случайный номер сессии, источник и кампания (utm).
   Ответы на вопросы, cookies, пиксели и персональные данные НЕ отправляются. */
(function () {
  "use strict";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwZxZyywRbJITvSBHx_50pgvxYe62VA4MAw7iG8BpYOAbkCsYrLnMyXV1ec00qUSvhj0Q/exec"; // счётчик таблицы «Воронка»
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
  if (ref === location.hostname.replace(/^www\./, "")) ref = "";
  var src = clean(q.get("utm_source"), 40) || store("mzh_src") || clean(ref, 40) || "direct";
  var camp = clean(q.get("utm_campaign"), 60) || store("mzh_camp") || "";
  store("mzh_src", src); store("mzh_camp", camp);

  var QUIZ = /^(open|q[1-7]|result|zoshyt|restart)$/, CONTACT = /^c_[a-z0-9_]{1,30}$/;

  function send(ev) {
    ev = String(ev || "").toLowerCase();
    if (!QUIZ.test(ev) && !CONTACT.test(ev)) return;
    if (sent[ev]) return;
    sent[ev] = 1; store(SENT, JSON.stringify(sent));
    var body = JSON.stringify({ sid: sid, ev: ev, src: src, camp: camp });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    } catch (e) {}
    try { fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: body, keepalive: true }); } catch (e) {}
  }

  // Кнопки контактов: только имена c_..., на любой странице.
  window.mzhTrack = function (name) { if (CONTACT.test(String(name || "").toLowerCase())) send(name); };
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-track]");
    if (el) window.mzhTrack(el.getAttribute("data-track"));
  }, true);

  // Квиз: только там, где есть блок #experience.
  var root = document.getElementById("experience");
  if (!root) return;
  send("open");
  function check() {
    var cls = " " + root.className + " ";
    if (cls.indexOf(" question ") > -1) {
      var pos = document.getElementById("position");
      var m = pos && pos.textContent.match(/(\d+)\s*з\s*(\d+)/);
      if (m && m[1] !== "1") send("q" + m[1]);
    } else if (cls.indexOf(" result ") > -1) {
      send("result");
    }
  }
  new MutationObserver(check).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  check();

  root.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="ig.me"], a[href*="start=zoshyt"]');
    if (a) send("zoshyt");
    var r = e.target.closest && e.target.closest('[data-action="restart"]');
    if (r) send("restart");
    // 31.12: тест відкривається одразу з ситуації 1, тому q1 = перша обрана відповідь.
    var c = e.target.closest && e.target.closest("[data-choice]");
    var pos = document.getElementById("position");
    if (c && pos && /^\D*1\s*з/.test(pos.textContent)) send("q1");
  }, true);
})();
