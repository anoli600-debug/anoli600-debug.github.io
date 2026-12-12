(() => {
  const dialog = document.querySelector('.document-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('.viewer-image');
  const canvas = dialog.querySelector('.viewer-canvas');
  const zoom = dialog.querySelector('.viewer-zoom');
  let previousFocus;

  function resetZoom() {
    canvas.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed', 'false');
    zoom.textContent = 'Увеличить';
    canvas.scrollTop = canvas.scrollLeft = 0;
  }

  document.querySelectorAll('[data-document]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const card = link.closest('.document-card');
      const title = card.querySelector('h3').textContent;
      previousFocus = link;
      dialog.querySelector('#viewer-title').textContent = title;
      image.src = link.href;
      image.alt = title + ' — документ Илоны Абдукаримовой';
      dialog.querySelector('.viewer-full').href = link.href;
      dialog.querySelector('.viewer-caption').textContent = [card.querySelector('.document-year').textContent, card.querySelector('.document-issuer').textContent, card.querySelector('.document-hours').textContent].join(' · ');
      resetZoom();
      document.body.classList.add('document-opened');
      dialog.showModal();
      dialog.querySelector('.viewer-close').focus();
    });
  });
  zoom.addEventListener('click', () => {
    const zoomed = canvas.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed', String(zoomed));
    zoom.textContent = zoomed ? 'Вместить на экране' : 'Увеличить';
  });
  dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('document-opened');
    if (previousFocus) previousFocus.focus();
  });
})();
