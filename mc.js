/* Лічильник відвідувань Metricool (чернетка). Без cookies; надсилає в Metricool адресу сторінки,
   звідки перейшли (referrer) і розмір вікна; браузер при цьому передає IP та тип браузера.
   Відповіді тестів і квізу сюди не потрапляють: тести на зовнішніх сайтах, квіз не змінює адресу. */
(function () {
  var s = document.createElement("script");
  s.src = "https://tracker.metricool.com/resources/be.js";
  s.async = true;
  s.onload = function () { if (window.beTracker) window.beTracker.t({ hash: "4dcc828e5a32c20233f128496a5441f6" }); };
  document.head.appendChild(s);
})();
