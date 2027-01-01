// Cleary Pitching service worker.
// Files with a fingerprint in the name never change, so they are saved once and served from the phone.
// The page itself still comes from the network first, so everyone gets a new version right away.
const BUILD = 'd889695f00';
const CORE = ['clubhouse.b1dd5cadea.webp','clubhouse-phone.24d3bcc487.webp','fonts/barlow-condensed-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-latin-700-normal.woff2','supabase.1b1f9fe020.js','looks.5dbb39e583.css','screens.cdb33edc6f.css','app.9731c8f5cc.css','part-1.f136c73bfa.js','part-2.2e792bacb0.js','part-3.ed6599c3fa.js','part-4.a118ed000c.js','part-5.8ef1194f3b.js','part-6.939ec79922.js','part-7.2966a68858.js','part-8.f9ee785afc.js','part-9.2fadd9cefb.js','part-10.8e795bd3fe.js','part-11.717f9b3c54.js','part-12.12d0dd324f.js','part-13.b56517f2b4.js','part-14.9bba9f7db8.js','part-15.00e7c1cde1.js','part-16.d987683363.js','part-17.25bec45cda.js','part-18.105a6658df.js','part-19.de02b0a4a9.js','part-20.fca895d312.js','part-21.66421496d6.js','part-22.343f6cc230.js','part-23.895b82ff7c.js','part-24.0eef95e1d6.js','part-25.b17c81f14e.js','part-26.b6f7475e2a.js','part-27.3dc2351037.js','part-28.5318dbcdef.js','part-29.fc0ae66292.js','part-30.90fcc6fcbb.js','part-31.7f4e46cd90.js','part-32.9d8fcf7baa.js','part-33.7ed599b9d4.js','part-34.2f9899d9d7.js','part-35.19426ed87c.js','part-36.8f9528575c.js','part-37.65df6936fd.js','part-38.e7e1c00259.js','part-39.856558f01a.js','part-40.37ffd0505d.js','part-41.5a2894d0a8.js','part-42.a7a7009f26.js','part-43.bb33d3ccfe.js','part-44.aec2158ae2.js','part-45.4ec59f3748.js','part-46.3b76551425.js','part-47.de254ba431.js','part-48.ac20e51665.js','part-49.399f3dc524.js','part-50.7d7f3ec1de.js','part-51.b2ade15326.js','part-52.ec41b67bff.js','part-53.9e1aa78c40.js','part-54.4b9b4e6223.js','part-55.53526cb92e.js','part-56.38c6598300.js','part-57.1f3655fe9d.js','part-58.76c47064b5.js','part-59.b21ea22ad7.js','part-60.5f05ab4e71.js','part-61.66fabf1ca0.js','part-62.902f81f64d.js','part-63.f67ccd564d.js'];
const OLD = [];   // caches of the app this one replaces
const FILES = 'cu-files-v1-pdpnext', SHELL = 'cu-shell-v2-pdpnext', PAGE = new URL('./', self.registration.scope).href;
const STAMPED = /\.[0-9a-f]{10}\.[a-z0-9]+$|\/img\/[0-9a-f]{10}\.[a-z]+$|\/fonts\/[^/]+\.woff2$/;

self.addEventListener('install', e => {
  self.skipWaiting();
  // save the page too, so the app opens offline even right after the very first visit
  e.waitUntil(caches.open(SHELL).then(c => fetch(PAGE, { cache: 'no-store' }).then(r => r.ok && c.put(PAGE, r))).catch(() => {}));
  e.waitUntil(caches.open(FILES).then(async c => {
    const have = new Set((await c.keys()).map(r => new URL(r.url).pathname));
    await Promise.all(CORE.map(u => new URL(u, self.registration.scope)).filter(u => !have.has(u.pathname)).map(u => c.add(u.href).catch(() => {})));
  }));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const names = await caches.keys();
  // the old app's copy; the other team's app may keep its own in the same cache, so only this app's part goes
  await Promise.all(names.filter(n => OLD.includes(n)).map(async n => { const o = await caches.open(n); await Promise.all((await o.keys()).filter(r => r.url.startsWith(self.registration.scope)).map(r => o.delete(r))); }));
  const c = await caches.open(FILES), keep = new Set(CORE.map(u => new URL(u, self.registration.scope).pathname));
  // code from older versions goes; pictures and fonts stay
  await Promise.all((await c.keys()).filter(r => /\.(js|css)$/.test(new URL(r.url).pathname) && !keep.has(new URL(r.url).pathname)).map(r => c.delete(r)));
  await self.clients.claim();
})()));

async function page(e, r) {
  const shell = await caches.open(SHELL), saved = await shell.match(PAGE);
  const net = fetch(r.url, { cache: 'no-store', credentials: 'same-origin' }).then(async res => { if (res.ok) await shell.put(PAGE, res.clone()); return res; });
  e.waitUntil(net.catch(() => {}));
  if (!saved) return net;
  // weak signal: after 2.5 seconds open the saved copy; the app checks version.json and refreshes itself if it is behind
  return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 2500))]);
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (STAMPED.test(u.pathname)) {
    e.respondWith(caches.open(FILES).then(async c => { const hit = await c.match(u.origin + u.pathname); if (hit) return hit; const res = await fetch(r); if (res.ok) c.put(u.origin + u.pathname, res.clone()); return res; }));
  } else if (r.mode === 'navigate' && (u.origin + u.pathname) === PAGE) {
    e.respondWith(page(e, r));
  } else if (r.mode === 'navigate' && u.href.startsWith(PAGE + 'index%20Cleary.html')) {
    e.respondWith(Response.redirect(PAGE + u.search, 302));   // old links and notifications; the browser keeps the part after #
  } else if (u.pathname.endsWith('version.json')) {
    e.respondWith(fetch(r.url, { cache: 'no-store' }));
  }
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil((async () => {
    const tag = d.tag || 'cleary-morning', at = Date.now(), id = Math.random();
    await self.registration.showNotification(d.title || 'Cleary Pitching', {
      body: d.body || "Today's throwing work is ready. Get it done and log it.",
      icon: 'icon-192.png',
      badge: 'badge-96.png',
      tag,
      renotify: true,
      requireInteraction: true,
      timestamp: at,
      data: { url: d.url || 'index%20Cleary.html#daily-work', tag, at, id }
    });
    // iPhones keep the old alert for a chat next to the new one, so once the new one is up, take the older ones down
    try {
      for (const n of await self.registration.getNotifications()) {
        const o = n.data || {};
        if ((n.tag || o.tag) === tag && o.id !== id && (o.at || 0) <= at) n.close();
      }
    } catch (_) {}
    try { if (d.n != null && self.navigator.setAppBadge) await (d.n ? self.navigator.setAppBadge(d.n) : self.navigator.clearAppBadge()); } catch (_) {}
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || 'index%20Cleary.html#daily-work', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) {
      if (w.url.startsWith(self.registration.scope) && 'focus' in w) { w.navigate(url).catch(() => {}); return w.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
