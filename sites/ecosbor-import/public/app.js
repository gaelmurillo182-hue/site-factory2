import { stages, years, imports, evidence } from './routes.js';

const form = document.querySelector('#case-form');
const result = document.querySelector('#result');
const heading = document.querySelector('#result-title');
const reset = form.querySelector('[type=reset]');
const submit = form.querySelector('[type=submit]');
let currentPlan;

function fillList(id, entries) {
  const rows = entries.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  });
  document.getElementById(id).replaceChildren(...rows);
}

function clearPlan() {
  result.hidden = true;
  currentPlan = undefined;
}

form.addEventListener('input', () => {
  clearPlan();
  reset.hidden = false;
});
form.addEventListener('reset', () => {
  clearPlan();
  reset.hidden = true;
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!Object.hasOwn(stages, data.stage) || !Object.hasOwn(years, data.year) || !Object.hasOwn(imports, data.travel)) return;
  const { title, priority, steps } = stages[data.stage];
  currentPlan = { title, priority, steps: [...steps, years[data.year], imports[data.travel]] };
  heading.textContent = title;
  document.querySelector('#result-priority').textContent = priority;
  fillList('result-steps', currentPlan.steps);
  fillList('result-docs', evidence);
  const section = data.stage === 'prevention' ? '#supply' : data.stage === 'unknown' ? '' : '#' + data.stage;
  document.querySelector('#read-plan').href = 'guide.html' + section;
  result.hidden = false;
  heading.focus();
  result.scrollIntoView({ block: 'start' });
});
document.querySelector('#save-plan').addEventListener('click', () => {
  if (!currentPlan) return;
  const { title, priority, steps } = currentPlan;
  const text = [
    'Разбор РОП', title, '', priority, '', 'Шаги', ...steps.map((step, index) => `${index + 1}. ${step}`),
    '', 'Документы', ...evidence.map(item => `• ${item}`), '',
    'Справочный план. Проверьте применимость правил по документам вашего дела.',
    'Росприроднадзор: https://rpn.gov.ru/activity/rop/',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'plan-ecosbor.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.querySelector('#print-plan').addEventListener('click', () => window.print());
submit.disabled = false;

