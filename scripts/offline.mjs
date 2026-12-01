import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const files = (await readdir('dist', { recursive: true })).map(file => file.replaceAll('\\', '/')).sort();
const selected = files.filter(file => file.endsWith('/index.html') || file === 'index.html' || file.startsWith('_astro/') && /\.(css|js|woff2)$/.test(file) || ['mark.svg','manifest.webmanifest','icon-192.png','icon-512.png'].includes(file) || file.endsWith('.ics'));
const digest = createHash('sha256');
for (const file of selected) digest.update(await readFile('dist/' + file));
const urls = selected.map(file => '/' + file.replace(/index\.html$/, ''));
await writeFile('dist/sw.js', `
const cacheName = 'mytaxbuddy-${digest.digest('hex').slice(0,16)}';
const paths = new Set(${JSON.stringify(urls)});
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...paths])).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('mytaxbuddy-') || key.startsWith('rupee-ledger-')) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin || !paths.has(url.pathname)) return;
  event.respondWith(caches.open(cacheName).then(cache => cache.match(url.pathname)).then(saved => saved || fetch(event.request)));
});
`);
