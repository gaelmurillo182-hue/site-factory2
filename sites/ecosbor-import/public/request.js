const form = document.querySelector('#request-form');
const result = document.querySelector('#request-result');
const subject = document.querySelector('#request-case');
const draft = document.querySelector('#request-preview');
const heading = document.querySelector('#request-result-title');
const email = document.querySelector('#email-request');
const mailto = document.querySelector('#direct-email').href;
const status = document.querySelector('#request-status');
const requestedService = new URLSearchParams(location.search).get('service');
if (Array.from(subject.options).some(option => option.value === requestedService)) subject.value = requestedService;

for (const link of document.querySelectorAll('[data-request]')) {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    subject.value = link.dataset.request;
    result.hidden = true;
    document.querySelector('#request').scrollIntoView();
    subject.focus({ preventScroll: true });
  });
}
form.addEventListener('input', () => {
  result.hidden = true;
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const title = subject.selectedOptions[0].textContent;
  const period = data.get('period').trim();
  const note = data.get('note').trim();
  const lines = [
    'Здравствуйте! Хочу обсудить помощь по экосбору.',
    '',
    'Ситуация: ' + title,
  ];
  if (period) lines.push('Отчётный период: ' + period);
  if (note) lines.push('Подробнее: ' + note);
  lines.push('', 'Подскажите, пожалуйста, какие сведения нужны для оценки объёма работ и стоимости.');
  draft.value = lines.join('\r\n');
  document.dispatchEvent(new Event('ecosbor:draft-ready'));
  email.href = mailto + '?subject=' + encodeURIComponent('Обращение по экосбору')
    + '&body=' + encodeURIComponent(draft.value);
  status.textContent = '';
  result.hidden = false;
  heading.focus();
  result.scrollIntoView({ block: 'nearest' });
});

document.querySelector('#copy-request').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Текст скопирован.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Текст выделен. Скопируйте его с помощью клавиатуры или меню браузера.';
  }
});

form.querySelector('[type=submit]').disabled = false;

const mobileContact = document.querySelector('.mobile-contact');
const dockObstructions = [document.querySelector('#hero-cta'), document.querySelector('#request')];
if ('IntersectionObserver' in window) {
  const visible = new Set(dockObstructions);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    mobileContact.hidden = visible.size > 0;
  });
  dockObstructions.forEach(item => observer.observe(item));
}


