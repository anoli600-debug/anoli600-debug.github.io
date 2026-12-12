(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    mobileNav.hidden = !open;
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  matchMedia('(min-width: 621px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

  const caseDialog = document.getElementById('case-info-dialog');
  const caseTrigger = document.getElementById('case-info-trigger');
  if (caseDialog && caseTrigger) {
    caseTrigger.addEventListener('click', () => {
      if (caseDialog.open) return;
      caseDialog.showModal();
      caseTrigger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('case-dialog-open');
    });
    caseDialog.querySelector('[data-case-close]').addEventListener('click', () => caseDialog.close());
    caseDialog.addEventListener('close', () => {
      caseTrigger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('case-dialog-open');
    });
    caseDialog.addEventListener('click', event => {
      if (event.target !== caseDialog) return;
      const bounds = caseDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) caseDialog.close();
    });
  }

  // The education page shares navigation but has no contact-message composer.
  if (!document.getElementById('message-preview')) return;

  const messages = {
    intro: 'Хочу записатися на індивідуальну консультацію.',
    anxiety: 'Хочу звернутися до вас із темою тривоги та напруження.',
    relationships: 'Хочу поговорити про стосунки та особисті межі.',
    self: 'Хочу краще розуміти себе й свої почуття.'
  };
  const formatLabels = { regular: 'Індивідуальна консультація', case: 'Кейсовий клієнт' };
  const preview = document.getElementById('message-preview');
  const status = document.getElementById('copy-status');
  const formatNote = document.getElementById('client-type-note');
  const topicButtons = [...document.querySelectorAll('[data-message]')];
  const formatButtons = [...document.querySelectorAll('[data-client-type]')];
  let clientType = 'regular';
  let selectedTopic = 'intro';
  let customTopic = '';

  function renderMessage() {
    const isCase = clientType === 'case';
    const topicText = customTopic ? 'Хочу поговорити про ' + customTopic + '.' : messages[selectedTopic];
    let intent = topicText;
    if (isCase) {
      intent = 'Мене цікавить кейсовий формат за зниженою вартістю.';
      if (customTopic || selectedTopic !== 'intro') intent += ' ' + topicText;
    }
    const question = isCase ? 'деталі' : 'умови';
    preview.textContent = formatLabels[clientType] + '\n\nПривіт, Ілоно! ' + intent +
      ' Підкажіть, будь ласка, ' + question + ' та найближчий вільний час.';
    if (window.IlonaAttribution) preview.textContent = window.IlonaAttribution.annotateMessage(preview.textContent);
    formatNote.textContent = 'Повідомлення з позначкою «' + formatLabels[clientType] + '».';
    status.textContent = '';
    document.getElementById('instagram-manual-link').hidden = true;
    formatButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.clientType === clientType)));
    topicButtons.forEach(button => button.setAttribute('aria-pressed', String(!customTopic && button.dataset.message === selectedTopic)));
    // Keep the recipient fixed while updating the prepared draft.
    document.querySelectorAll('[data-telegram-contact]').forEach(link => {
      link.href = 'https://t.me/ilona_abdukarimova?text=' + encodeURIComponent(preview.textContent);
    });
  }
  function showContact() {
    document.getElementById('contact').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  formatButtons.forEach(button => button.addEventListener('click', () => {
    clientType = button.dataset.clientType;
    renderMessage();
  }));
  document.querySelectorAll('[data-select-client]').forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const openDialog = link.closest('dialog');
    if (openDialog?.open) openDialog.close();
    clientType = link.dataset.selectClient;
    selectedTopic = 'intro';
    customTopic = '';
    renderMessage();
    showContact();
    formatButtons.find(button => button.dataset.clientType === clientType).focus({preventScroll: true});
  }));
  topicButtons.forEach(button => button.addEventListener('click', () => {
    selectedTopic = button.dataset.message;
    customTopic = '';
    renderMessage();
  }));
  document.querySelectorAll('[data-topic]').forEach(button => button.addEventListener('click', () => {
    customTopic = button.dataset.topic;
    renderMessage();
    showContact();
  }));
  renderMessage();
})();

(() => {
  const contacts = document.querySelectorAll('a[data-external-contact]');
  function isAllowedContact(href) {
    const url = new URL(href);
    if (url.protocol !== 'https:') return false;
    if (url.hostname === 't.me' && url.pathname === '/ilona_abdukarimova') {
      return [...url.searchParams.keys()].every(key => key === 'text');
    }
    return url.href === 'https://www.instagram.com/ilona_abdukarimova/';
  }
  function navigateTop(href) {
    try {
      window.top.location.href = href;
    } catch {
      const status = document.getElementById('contact-link-status');
      if (status) status.textContent = 'Можна знайти мене за ніком @ilona_abdukarimova або зателефонувати.';
    }
  }
  function openPreparedContact(href) {
    const bridge = window.openai;
    if (typeof bridge?.openExternal === 'function') {
      try {
        const result = bridge.openExternal({ href, redirectUrl: false });
        if (result !== false) {
          if (typeof result?.then === 'function') Promise.resolve(result).catch(() => navigateTop(href));
          return;
        }
      } catch { /* Fall back to the same top-level destination. */ }
    }
    navigateTop(href);
  }
  async function copyElement(element, status, successText) {
    let copied = false;
    if (!copied) {
      const field = document.createElement('textarea');
      const previousFocus = document.activeElement;
      field.value = element.textContent.trim();
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.append(field);
      field.select();
      field.setSelectionRange(0, field.value.length);
      try { copied = document.execCommand('copy'); } catch { /* Select visible text below. */ }
      field.remove();
      previousFocus?.focus({preventScroll: true});
    }
    if (!copied && navigator.clipboard && window.isSecureContext) {
      try {
        await Promise.race([
          navigator.clipboard.writeText(element.textContent.trim()),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Copy timed out')), 1500))
        ]);
        copied = true;
      } catch { /* Keep the visible text and manual link available. */ }
    }
    if (copied) {
      status.textContent = successText;
      return true;
    }
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Текст виділено. Скопіюйте його через меню пристрою.';
    return false;
  }

  for (const link of contacts) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!isAllowedContact(link.href)) return;

      // A prepared message carries the booking format into Instagram Direct.
      if (link.hasAttribute('data-copy-contact-message')) {
        const preview = document.getElementById('message-preview');
        const status = document.getElementById('copy-status');
        if (!preview || !status) return;
        event.preventDefault();
        copyElement(preview, status, 'Текст із позначкою скопійовано. Вставте його в Direct і надішліть.').then(copied => {
          if (copied) openPreparedContact(link.href);
          else {
            status.textContent = 'Текст виділено. Скопіюйте його через меню пристрою, відкрийте Instagram за посиланням нижче та вставте в Direct.';
            document.getElementById('instagram-manual-link').hidden = false;
          }
        });
        return;
      }

      // Native top-level anchors remain the fallback in embedded mobile viewers.
      const bridge = window.openai;
      if (typeof bridge?.openExternal !== 'function') return;
      try {
        const result = bridge.openExternal({ href: link.href, redirectUrl: false });
        if (result === false) return;
        event.preventDefault();
        if (typeof result?.then === 'function') {
          Promise.resolve(result).catch(() => navigateTop(link.href));
        }
      } catch { /* Leave native anchor navigation available. */ }
    });
  }

  const copyMessage = document.getElementById('copy-message');
  const preview = document.getElementById('message-preview');
  const copyStatus = document.getElementById('copy-status');
  if (copyMessage && preview && copyStatus) {
    copyMessage.setAttribute('data-copy-ready', 'true');
    copyMessage.addEventListener('click', () => {
      copyStatus.textContent = 'Копіюємо текст…';
      copyElement(preview, copyStatus, 'Текст із позначкою скопійовано. Його можна вставити в Telegram або Instagram.');
    });
  }
  const copyButton = document.getElementById('copy-contact-username');
  const username = document.getElementById('contact-username');
  const status = document.getElementById('contact-link-status');
  if (!copyButton || !username || !status) return;
  copyButton.addEventListener('click', () => copyElement(username, status,
    'Нік скопійовано. Знайдіть мене в Telegram або Instagram.'));
})();
