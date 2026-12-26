/* Сторінка сертифіката. Складає повідомлення для Instagram або Telegram прямо в браузері.
   Нічого не надсилає й не зберігає: імена потрапляють до Ілони лише з повідомленням, яке людина надішле сама. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ru = document.documentElement.lang === "ru";
  var T = ru ? {
    hi: "Здравствуйте! Я оплатил(а) сертификат «Час для себе».", d: "Дизайн: ", to: "Для кого: ", from: "От кого: ", end: "Квитанцию добавляю к этому сообщению.",
    ok: "Текст скопирован. Вставьте его в Direct и добавьте квитанцию.", no: "Скопируйте текст выше и вставьте его в Direct вместе с квитанцией.", wok: "Слово скопировано, осталось вставить его в Direct."
  } : {
    hi: "Вітаю! Я оплатив(ла) сертифікат «Час для себе».", d: "Дизайн: ", to: "Для кого: ", from: "Від кого: ", end: "Квитанцію додаю до цього повідомлення.",
    ok: "Текст скопійовано. Вставте його в Direct і додайте квитанцію.", no: "Скопіюйте текст вище і вставте його в Direct разом із квитанцією.", wok: "Слово скопійовано, лишилося вставити його в Direct."
  };
  function copy(text) {
    var a = document.createElement("textarea"), y = false;
    a.value = text; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(a); a.select(); a.setSelectionRange(0, text.length);
    try { y = document.execCommand("copy"); } catch (e) {}
    a.remove(); return y;
  }
  var w = $("word-btn");
  if (w) w.addEventListener("click", function () { if (copy("ПОДАРУНОК")) $("word-ok").textContent = T.wok; });

  var msg = $("msg");
  if (!msg) return; // блок оплати прибрано
  var to = $("to"), from = $("from"), err = $("to-err");
  function val(n) { var i = document.querySelector('input[name="' + n + '"]:checked'); return i ? i.value : ""; }
  function render() {
    var l = [T.hi, T.d + val("design2")];
    if (to.value.trim()) l.push(T.to + to.value.trim());
    if (from.value.trim()) l.push(T.from + from.value.trim());
    l.push(T.end);
    msg.textContent = l.join("\n");
    $("tg").href = "https://t.me/ilona_abdukarimova?text=" + encodeURIComponent(msg.textContent);
  }
  // Вибір дизайну вгорі й у кроці 2 завжди однаковий.
  document.addEventListener("change", function (e) {
    var n = e.target.name; if (n !== "design" && n !== "design2") return;
    var o = document.querySelector('input[name="' + (n === "design" ? "design2" : "design") + '"][value="' + e.target.value + '"]');
    if (o) o.checked = true; render();
  });
  [to, from].forEach(function (i) { i.addEventListener("input", function () { if (to.value.trim()) { err.hidden = true; to.removeAttribute("aria-invalid"); } render(); }); });
  function guard(e) {
    if (to.value.trim()) return true;
    e.preventDefault(); err.hidden = false; to.setAttribute("aria-invalid", "true"); to.focus(); return false;
  }
  $("ig").addEventListener("click", function (e) { if (guard(e)) $("sent").textContent = copy(msg.textContent) ? T.ok : T.no; });
  $("tg").addEventListener("click", guard);
  // Після повернення «Назад» браузер може відновити старий вибір: зводимо обидва списки.
  window.addEventListener("pageshow", function () { var o = document.querySelector('input[name="design2"][value="' + val("design") + '"]'); if (o) o.checked = true; render(); });
  render();
})();
