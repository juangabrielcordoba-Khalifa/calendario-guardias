const CACHE = 'mi-cuadrante-pwa-v2';
const CORE = ['./mi-cuadrante.html','./manifest.json','./icon-192.png','./icon-512.png'];
const EXTERNAL = ['https://cdn.tailwindcss.com','https://unpkg.com/lucide@latest','https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    await Promise.allSettled(EXTERNAL.map(url => cache.add(new Request(url,{mode:'no-cors'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('mi-cuadrante-pwa-') && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mobile = new URL('./mi-cuadrante.html',self.registration.scope);
  const isMobile = url.origin === mobile.origin && url.pathname === mobile.pathname;
  const isCore = CORE.some(path => new URL(path,self.registration.scope).href === url.href);
  const isExternal = EXTERNAL.includes(url.href);
  if (!isMobile && !isCore && !isExternal) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok || response.type === 'opaque') await cache.put(req,response.clone());
      return response;
    } catch (error) {
      return (await cache.match(req,{ignoreSearch:isMobile})) || Response.error();
    }
  })());
});
