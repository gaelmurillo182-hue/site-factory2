(() => {
  const id = Number(document.querySelector('meta[name="yandex-metrika-id"]')?.content);
  if (!Number.isSafeInteger(id) || id <= 0) return;
  const key = 'ecosbor-analytics-consent';
  let active = false;
  function preference() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(value) {
    try { localStorage.setItem(key, value); } catch { /* choice lasts for this page */ }
  }
  function start() {
    if (active) return;
    active = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.append(script);
    window.ym(id, 'init', { clickmap: false, trackLinks: false, accurateTrackBounce: true, webvisor: false });
  }
  function goal(name) {
    if (active && typeof window.ym === 'function') window.ym(id, 'reachGoal', name);
  }
  const panel = document.createElement('section');
  panel.className = 'analytics-consent';
  panel.setAttribute('aria-label', 'Настройки аналитики');
  const message = document.createElement('p');
  message.textContent = 'С вашего согласия Яндекс Метрика поможет нам оценивать посещения и действия на сайте.';
  const accept = document.createElement('button');
  accept.type = 'button';
  accept.textContent = 'Разрешить аналитику';
  const decline = document.createElement('button');
  decline.type = 'button';
  decline.textContent = 'Отказаться';
  panel.append(message, accept, decline);
  document.body.append(panel);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Настройки аналитики';
  document.querySelector('footer')?.append(settings);
  panel.hidden = Boolean(preference());
  if (preference() === 'accepted') start();
  accept.addEventListener('click', () => {
    save('accepted');
    panel.hidden = true;
    start();
  });
  decline.addEventListener('click', () => {
    save('declined');
    panel.hidden = true;
    if (active) location.reload();
  });
  settings.addEventListener('click', () => { panel.hidden = false; accept.focus(); });
  document.addEventListener('ecosbor:draft-ready', () => goal('lead_draft'));
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target.closest('a, button') : null;
    if (target?.id === 'email-request') goal('email_open');
    else if (target?.id === 'copy-request') goal('draft_copy');
    else if (target?.matches('a[href^="mailto:"]')) goal('email_contact');
  });
})();

