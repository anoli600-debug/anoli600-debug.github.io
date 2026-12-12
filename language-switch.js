// Switching keeps the same section and attribution tags, without forced redirects.
(() => {
  document.querySelectorAll('.language-switch a').forEach(link => {
    const target = new URL(link.href, location.href);
    target.search = location.search;
    target.hash = location.hash;
    link.href = target.href;
  });
})();
