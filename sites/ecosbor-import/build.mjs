import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('./public/', import.meta.url);
const output = new URL('./dist/', import.meta.url);
const pages = ['index.html', 'guide.html', 'check.html', '404.html'];
const files = await readdir(source);
for (const required of [...pages, 'style.css', 'app.js', 'routes.js', 'request.js', 'port.webp']) {
  if (!files.includes(required)) throw new Error('Missing ' + required);
}
const email = (process.env.ECOSBOR_CONTACT_EMAIL ?? 'eco-import@mail.ru').trim();
if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
  throw new Error('ECOSBOR_CONTACT_EMAIL must be one valid email address');
}
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
for (const page of pages) {
  const file = new URL(page, output);
  const html = await readFile(file, 'utf8');
  if (!html.includes('<html lang="ru">')) throw new Error('Invalid page ' + page);
  if (page === 'index.html') await writeFile(file, html.replaceAll('__ECOSBOR_CONTACT_EMAIL__', email));
}
console.log('Готово: dist/');

