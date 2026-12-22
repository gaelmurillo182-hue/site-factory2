import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderServicePage, servicePages } from './service-pages.mjs';

const source = new URL('./public/', import.meta.url);
const output = new URL('./dist/', import.meta.url);
const yandexVerification = (process.env.ECOSBOR_YANDEX_VERIFICATION ?? '').trim();
if (yandexVerification && !/^[a-zA-Z0-9_-]+$/.test(yandexVerification)) throw new Error('Invalid Yandex verification token');
const metrikaId = (process.env.ECOSBOR_METRIKA_ID ?? '').trim();
if (metrikaId && !/^[1-9]\d{0,14}$/.test(metrikaId)) throw new Error('ECOSBOR_METRIKA_ID must be a positive numeric ID');
const email = (process.env.ECOSBOR_CONTACT_EMAIL ?? 'eco-import@mail.ru').trim();
const site = new URL(process.env.ECOSBOR_SITE_URL ?? 'https://ecosbor-import.vercel.app/');
const deployment = process.env.VERCEL_ENV;
const preview = process.argv.includes('--preview') || Boolean(deployment && deployment !== 'production');
if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
  throw new Error('ECOSBOR_CONTACT_EMAIL must be one valid email address');
}
if (site.protocol !== 'https:' || site.pathname !== '/' || site.search || site.hash || site.username || site.password) {
  throw new Error('ECOSBOR_SITE_URL must be an HTTPS origin');
}
const home = site.href;
const image = new URL('social.jpg', site).href;
const provider = { '@type': 'Organization', '@id': home + '#provider', name: 'Разбор РОП', url: home, email };
const paths = ['index.html', ...servicePages.map(page => page.path), 'guide.html', 'check.html'];
const links = paths.map(path => new URL(path === 'index.html' ? '/' : path, site).href);

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function headFor(html, path, url, service) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  if (!title || !description) throw new Error('Missing SEO metadata on ' + path);
  const tags = [
    '<meta name="robots" content="' + (preview ? 'noindex,follow' : 'index,follow,max-image-preview:large') + '">',
    '<link rel="canonical" href="' + escape(url) + '">',
    '<meta property="og:type" content="' + (path === 'guide.html' ? 'article' : 'website') + '">',
    '<meta property="og:locale" content="ru_RU">',
    '<meta property="og:site_name" content="Разбор РОП">',
    '<meta property="og:title" content="' + escape(title) + '">',
    '<meta property="og:description" content="' + escape(description) + '">',
    '<meta property="og:url" content="' + escape(url) + '">',
    '<meta property="og:image" content="' + escape(image) + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Контейнерный терминал и грузовое судно">',
    '<meta name="twitter:card" content="summary_large_image">',
  ];
  const schema = [{
    '@type': 'WebPage', '@id': url + '#webpage', url, name: title,
    description, inLanguage: 'ru', isPartOf: { '@id': home + '#website' },
  }];
  if (path === 'index.html') schema.push({ '@type': 'WebSite', '@id': home + '#website', name: 'Разбор РОП', url: home, inLanguage: 'ru' }, provider);
  if (service) {
    schema.push(
      { '@type': 'Service', name: service.title, description, serviceType: service.serviceType, url, provider, areaServed: { '@type': 'Country', name: 'Россия' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: home },
        { '@type': 'ListItem', position: 2, name: service.title, item: url },
      ] },
    );
  }
  if (yandexVerification && !preview) {
    tags.push('<meta name="yandex-verification" content="' + yandexVerification + '">');
  }
  if (metrikaId && !preview) {
    tags.push('<meta name="yandex-metrika-id" content="' + metrikaId + '">',
      '<link rel="stylesheet" href="analytics.css">',
      '<script defer src="analytics.js"></script>');
  }
  if (schema.length) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replaceAll('<', '\\u003c');
    tags.push('<script type="application/ld+json">' + json + '</script>');
  }
  return '  ' + tags.join('\n  ') + '\n';
}

await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
for (const path of ['port.webp', 'port-mobile.webp', 'social.jpg', '404.html']) await readFile(new URL(path, output));
for (const [index, path] of paths.entries()) {
  const file = new URL(path, output);
  const service = servicePages.find(page => page.path === path);
  const template = service ? renderServicePage(service) : await readFile(file, 'utf8');
  if (!template.includes('<html lang="ru">')) throw new Error('Invalid page ' + path);
  const html = template.replaceAll('__ECOSBOR_CONTACT_EMAIL__', email)
    .replace(/^[\t ]*<meta name="robots"[^>]+>\r?\n/gm, '')
    .replace('</head>', headFor(template, path, links[index], service) + '</head>');
  await writeFile(file, html);
}
await writeFile(new URL('robots.txt', output), 'User-agent: *\nAllow: /\n' + (preview ? '' : 'Sitemap: ' + new URL('sitemap.xml', site).href + '\n'));
await writeFile(new URL('sitemap.xml', output), '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + links.map(url => '  <url><loc>' + escape(url) + '</loc></url>').join('\n')
  + '\n</urlset>\n');
console.log('Готово: dist/ (' + (preview ? 'preview' : 'indexable') + ')');


