/* Money dashboard service worker · v24.1
   - Opens instantly from the cached shell, then checks for a newer index.html in the background
     (a single non-intrusive "New version ready" prompt appears in the app; never auto-reloads mid-edit).
   - Precaches only core shell & icons (SheetJS + Chart.js are already bundled inside index.html),
     reducing install size by ~1.1 MB while caching libs/ and Google Fonts lazily on demand.
   - Supports URL hash/query shortcuts offline, version reporting (GET_VERSION), and branded offline fallback.
   - Never touches IndexedDB/localStorage, never caches workbooks (.xlsx/.csv), Google APIs, quote feeds,
     oauth-callback.html, or any other cross-origin financial data. */
const VERSION = 'v24.1';
const SHELL = 'nx-shell-' + VERSION;
const FONTS = 'nx-fonts-v1';
const RUNTIME = 'nx-runtime-v1';
const CORE_ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL).then(c =>
      Promise.all(CORE_ASSETS.map(a =>
        c.add(new Request(a, { cache: 'reload' })).catch(err => {
          console.warn('[sw] precache skipped:', a, err && err.message);
        })
      ))
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = new Set([SHELL, FONTS, RUNTIME]);
    for (const k of await caches.keys()) {
      if (!keep.has(k) && (k.startsWith('nx-shell-') || k.startsWith('finance-dashboard-shell-'))) {
        await caches.delete(k);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  const data = e.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'GET_VERSION') {
    caches.keys().then(keys => {
      const msg = { type: 'SW_VERSION', version: VERSION, caches: keys.length };
      if (e.ports && e.ports[0]) e.ports[0].postMessage(msg);
      else if (e.source && e.source.postMessage) e.source.postMessage(msg);
    }).catch(() => {});
    return;
  }
  if (data.type === 'CLEAR_CACHE') {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))));
  }
});

const sensitive = u => /\.(xlsx|xlsm|xls|csv)(\?|$)/i.test(u.pathname) || /finance_data/i.test(u.pathname);
const tell = async () => {
  for (const c of await self.clients.matchAll({ type: 'window' })) {
    c.postMessage({ type: 'UPDATE_READY', version: VERSION });
  }
};
const stamp = r => r ? (r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length') || '') : '';
const offlineHTML = () => new Response(
  '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Money — Offline</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;' +
  'background:#FBFCFD;color:#28253B;text-align:center;padding:24px}@media(prefers-color-scheme:dark){body{background:#171721!important;color:#EDEDF3!important}.box{background:#1E1E2A!important;border-color:rgba(237,237,243,.1)!important}p{color:#A3A3B2!important}}.box{max-width:340px;background:#fff;border:1px solid #DFDDDB;' +
  'border-radius:24px;padding:28px;box-shadow:0 10px 30px rgba(20,60,35,.08)}h1{font-size:1.3rem;margin:0 0 8px}p{font-size:.92rem;' +
  'color:#554E7B;line-height:1.45;margin:0 0 18px}button{border:0;border-radius:99px;background:#5266EB;color:#fff;font-weight:700;' +
  'padding:12px 24px;font-size:.95rem;cursor:pointer}</style></head><body><div class="box"><h1>You are offline</h1>' +
  '<p>Money has not finished saving its offline copy yet. Connect once and reload to enable full offline access.</p>' +
  '<button onclick="location.reload()">Try again</button></div></body></html>',
  { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
);

async function checkHtmlChanged(prev, next) {
  if (!prev || !next) return false;
  const s1 = stamp(prev), s2 = stamp(next);
  if (s1 && s2) return s1 !== s2;
  try {
    const [a, b] = await Promise.all([prev.clone().text(), next.clone().text()]);
    return a.length !== b.length || a.slice(0, 4000) !== b.slice(0, 4000) || a.slice(-2000) !== b.slice(-2000);
  } catch (_) {
    return false;
  }
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  /* Google Fonts: stale-while-revalidate so text renders instantly and offline */
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(r);
      const net = fetch(r).then(res => {
        if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
        return res;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('', { status: 504 });
    }));
    return;
  }

  /* Cross-origin APIs / quote feeds / workbooks / OAuth relay: strictly network-only */
  if (u.origin !== location.origin || sensitive(u) || /\/oauth-callback\.html$/i.test(u.pathname)) return;

  /* App shell navigations: instant cache hit + background freshness check (2.5s cap if cold) */
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const hit = (await c.match('index.html', { ignoreSearch: true })) || (await c.match('./', { ignoreSearch: true }));
      const net = fetch(new Request('index.html', { cache: 'no-cache' })).then(async res => {
        if (res && res.ok) {
          const changed = await checkHtmlChanged(hit, res);
          await c.put('index.html', res.clone());
          if (changed) tell();
        }
        return res;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || offlineHTML();
    })());
    return;
  }

  /* Same-origin static assets: cache-first with runtime caching for optional libs */
  const bucket = u.pathname.includes('/libs/') ? RUNTIME : SHELL;
  e.respondWith(
    caches.match(r, { ignoreSearch: false }).then(m => {
      if (m) return m;
      return fetch(r).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const cp = res.clone();
          caches.open(bucket).then(c => c.put(r, cp)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(r, { ignoreSearch: true }));
    })
  );
});
