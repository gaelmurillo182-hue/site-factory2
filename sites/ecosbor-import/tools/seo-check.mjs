import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';

const dist = resolve('dist');
const read = path => readFile(resolve(dist, path), 'utf8');
const xml = await read('sitemap.xml');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.ok(urls.length > 0, 'Sitemap must contain pages');
const titles = new Set();
const descriptions = new Set();
const origin = urls[0].origin;
const preview = process.argv.includes('--preview');
const errors = [];
for (const url of urls) {
  try {
    assert.equal(url.origin, origin, 'Mixed sitemap origins');
    const file = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const html = await read(file);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), 'Missing or duplicate title');
    assert.ok(description && !descriptions.has(description), 'Missing or duplicate description');
    titles.add(title);
    descriptions.add(description);
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, 'Expected one H1');
    assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], url.href, 'Canonical mismatch');
    assert.equal(html.includes('noindex,follow'), preview, 'Unexpected indexing directive');
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)];
    assert.ok(schemas.length, 'Missing JSON-LD');
    schemas.forEach(match => JSON.parse(match[1]));
    for (const match of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      const target = new URL(match[1].replaceAll('&amp;', '&'), url);
      if (target.origin !== origin || !['https:', 'http:'].includes(target.protocol)) continue;
      const local = resolve(dist, '.' + decodeURIComponent(target.pathname === '/' ? '/index.html' : target.pathname));
      const rel = relative(dist, local);
      assert.ok(rel !== '..' && !rel.startsWith('..' + sep), 'Path outside dist');
      await access(local);
    }
    console.log('OK', url.href);
  } catch (error) {
    errors.push(url.href + ' — ' + error.message);
  }
}
assert.equal(errors.length, 0, errors.join('\n'));
console.log('SEO checks passed for', urls.length, 'pages');
