(() => {
  'use strict';
  const TTL = 2 * 60 * 60 * 1000;
  const STORAGE = 'ilona-contact-source-v1';
  const pagePath = location.pathname.replace(/^\/ru(?=\/|$)/, '') || '/';
  function uuid() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(x=>x.toString(16).padStart(2,'0')).join('');
    return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
  }
  const labels = {instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',telegram:'Telegram',google:'поиск Google',bing:'поиск Bing',youtube:'YouTube',referral:'другой сайт',unknown:'источник не определён',internal_test:'проверка настроек'};
  function inferSource() {
    const params = new URLSearchParams(location.search);
    const raw = (params.get('utm_source') || '').toLowerCase();
    const aliases = {ig:'instagram',fb:'facebook',tt:'tiktok',tg:'telegram'};
    const tagged = aliases[raw] || raw;
    let source = Object.hasOwn(labels,tagged) ? tagged : '';
    let external = false;
    if (!source && document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.origin !== location.origin) {
          external = true;
          const host = ref.hostname.toLowerCase();
          const rules = [['instagram',/(^|\.)instagram\.com$/],['facebook',/(^|\.)facebook\.com$/],['tiktok',/(^|\.)tiktok\.com$/],['telegram',/(^|\.)(t\.me|telegram\.org)$/],['google',/(^|\.)(google\.[a-z.]+|googleusercontent\.com)$/],['bing',/(^|\.)bing\.com$/],['youtube',/(^|\.)(youtube\.com|youtu\.be)$/]];
          source = rules.find(([,pattern]) => pattern.test(host))?.[0] || 'referral';
        }
      } catch { /* Unknown remains unknown. */ }
    }
    source ||= 'unknown';
    const mediumTag = (params.get('utm_medium') || '').toLowerCase();
    let medium = ['cpc','ppc','paid','paid_social','ads'].includes(mediumTag) ? 'paid_social' : ['organic','social','referral'].includes(mediumTag) ? mediumTag : ['google','bing'].includes(source) ? 'organic' : ['instagram','facebook','tiktok','telegram','youtube'].includes(source) ? 'social' : external ? 'referral' : 'unknown';
    if (source === 'internal_test') medium = 'internal_test';
    return {source,medium,explicit:!!raw || external};
  }
  const now = Date.now(), fresh = inferSource();
  let context;
  try { const saved = JSON.parse(sessionStorage.getItem(STORAGE) || 'null'); if (saved && now-saved.at<TTL && now>=saved.at && Object.hasOwn(labels,saved.source) && /^[A-F0-9]{12}$/.test(saved.contactRef)) context=saved; } catch { /* Storage is optional. */ }
  if (!context || (fresh.explicit && (fresh.source !== context.source || fresh.medium !== context.medium))) {
    context = {source:fresh.source,medium:fresh.medium,at:now,contactRef:uuid().replaceAll('-','').slice(0,12).toUpperCase(),landing:pagePath.startsWith('/education')?'/education/':'/'};
  }
  try { sessionStorage.setItem(STORAGE,JSON.stringify(context)); } catch { /* Direct links still work without storage. */ }
  function annotateMessage(message) {
    // Keep source attribution in click analytics, never in the client-facing draft.
    return String(message).replace(/\n\n(?:Джерело|Источник): сайт[^]*$/, '');
  }
  window.IlonaAttribution = Object.freeze({annotateMessage});
  // Preserve attribution when the case selector is copied or opened in a new tab.
  // A normal click still selects the case composer and is not an outbound event.
  document.querySelectorAll('a[data-select-client="case"]').forEach(link => {
    const url = new URL(link.href, location.href);
    if (url.protocol !== 'https:' || url.hostname !== 't.me' || url.pathname !== '/ilona_abdukarimova') return;
    url.searchParams.set('text', annotateMessage(url.searchParams.get('text') || 'Кейсовый клиент'));
    link.href = url.href.replace(/\+/g, '%20');
  });
  function classify(link) {
    if (link.hasAttribute('data-select-client')) return null;
    let url; try { url = new URL(link.href,location.href); } catch { return null; }
    if (url.protocol==='tel:') return 'phone';
    if (url.protocol==='mailto:') return 'email';
    if (url.protocol!=='https:') return null;
    if (url.hostname==='t.me' && url.pathname==='/ilona_abdukarimova') return 'telegram';
    if (url.hostname==='www.instagram.com' && url.pathname==='/ilona_abdukarimova/') return 'instagram';
    if (['wa.me','api.whatsapp.com'].includes(url.hostname)) return 'whatsapp';
    if (url.hostname==='cal.com') return 'booking';
    return null;
  }
  function placement(link) {
    if (pagePath.startsWith('/education')) return 'education';
    if (link.closest('.hero-socials')) return 'hero';
    if (link.closest('.contact-cta') || link.id==='instagram-manual-link') return 'composer';
    if (link.closest('#contact')) return 'contact';
    return 'other';
  }
  // No draft text, chosen topic, full URL, referrer URL or personal data is submitted.
  function track(link,channel) {
    const payload = JSON.stringify({id:uuid(),channel,placement:placement(link),source:context.source,medium:context.medium,landing:context.landing,contactRef:context.contactRef});
    const blob = new Blob([payload], {type:'application/json'});
    if (navigator.sendBeacon?.('/api/contact-event',blob)) return;
    fetch('/api/contact-event',{method:'POST',body:payload,headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:true}).catch(()=>{});
  }
  function onContact(event) {
    if (event.type==='auxclick' && event.button!==1) return;
    const link=event.target.closest?.('a[href]'); if (!link) return;
    const channel=classify(link); if (!channel) return;
    if (channel==='telegram') {
      const url=new URL(link.href);
      url.searchParams.set('text',annotateMessage(url.searchParams.get('text') || 'Привет, Илона! Хочу узнать о консультации.'));
      link.href=url.href.replace(/\+/g, '%20');
    }
    track(link,channel);
  }
  document.addEventListener('click',onContact,true);
  document.addEventListener('auxclick',onContact,true);
})();
