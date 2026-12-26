/* Счётчик для таблицы «Воронка» (квиз «Межі без почуття провини» и кнопки контактов на сайте).
   Подключается одной строкой на каждой странице, где нужен счёт, после app.js (если он есть):
     script src="analytics.js" defer
   Квиз: сам находит блок #experience и считает open, q1–q7, result, zoshyt, restart.
   Кнопки контактов: добавить кнопке или ссылке атрибут data-track="c_telegram" (любое имя c_...),
     либо вызвать из своего кода window.mzhTrack("c_telegram").
   Кнопки «Записатися» считаются сами, помечать их не нужно: см. bookName ниже (события c_book_...).
     Для них вместо номера сессии уходит новый случайный номер, чтобы нажатие нельзя было связать с шагами квиза.
     Страницы тем и статьи считаются одной группой c_book_temy: по таблице не видно, с какой темой пришёл человек.
     Ссылка на бот не меняется, метка страницы в бот не передаётся.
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
    var id = /^c_book_/.test(ev) ? "b" + Math.random().toString(36).slice(2, 12) : sid;
    var body = JSON.stringify({ sid: id, ev: ev, src: src, camp: ev === "c_book_temy" ? "" : camp }); // название рекламы могло бы выдать тему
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

  // Кнопки «Записатися»: ссылка на бот записи, а на страницах тем переход к контактам на главной.
  // Имя события = раздел сайта. Всё, чего нет в списке, попадает в общую группу «темы и статьи».
  function bookName(a) {
    var href = a.getAttribute("href") || "", p = location.pathname.replace(/^\/ru(?=\/|$)/, "").replace(/(\/index)?\.html$/, "").replace(/\/+$/, "");
    var bot = /^https:\/\/t\.me\/ilona_psychology_reminders_bot\?start=site$/.test(href);
    var toContacts = /^\/(ru\/?)?#contact$/.test(href) && a.classList.contains("button-primary");
    if (!bot && !toContacts) return "";
    if (p === "" || p === "/index") return bot ? "c_book_home" : "";
    if (p.indexOf("/education") === 0) return "";
    if (p === "/first-consultation") return "c_book_persha";
    if (p === "/psykholoh-dlia-ukraintsiv-za-kordonom") return "c_book_abroad";
    if (p === "/korysne") return "c_book_korysne";
    if (p.indexOf("/komiks") === 0) return "c_book_komiks";
    return "c_book_temy";
  }
  function onBook(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var a = e.target && e.target.closest && e.target.closest("a[href]"), n = a && bookName(a);
    if (n) send(n);
  }
  document.addEventListener("click", onBook, true);
  document.addEventListener("auxclick", onBook, true);

  // Квиз: только там, где есть блок #experience.
  var root = document.getElementById("experience");
  if (!root) return;
  send("open");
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
