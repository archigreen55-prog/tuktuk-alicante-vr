// The service worker: the second start comes from the phone's own memory, and the game opens without internet.
//   the pages            the game (/play on its own address, the root elsewhere), sideways.html that turns it, and the landing page at the root: from the network, so a new
//                        release is seen at once; from memory, each under its own address, when the network is down or silent for 5 s
//   ?v=<version>         from memory, else the network: such an address never changes its content (tools/bump-version.mjs)
//   ?t=<time>            data edited by hand: from the network, from memory only without it
//   the other files      from memory at once, and a fresh copy for the next time
// Not touched: version.json (the version guard in index.html), sound that is streamed, the live server, the counter, other pages and sites.
// It also lets Chrome on Android offer "Install app". To switch it off for everybody: publish an sw.js that deletes the caches and passes everything on.
const CACHE = 'crazy-tuk-1', HOME = new URL(self.registration.scope), OTHER = /^(version\.json|sw\.js|(live|town|board|count|stats|q|find|landing|docs)(\/|\.html|$)|assets\/audio\/music\/)/;
const pathOf = (u) => u.pathname.slice(HOME.pathname.length), ours = (u) => u.origin === HOME.origin && u.pathname.startsWith(HOME.pathname) && !OTHER.test(pathOf(u));
const SIDE = `${HOME.href}sideways.html`, PLAY = `${HOME.href}play`, PAGES = { '': HOME.href, 'index.html': HOME.href, play: PLAY, sideways: SIDE, 'sideways.html': SIDE };
const keyOf = (u) => (u.searchParams.has('t') ? u.origin + u.pathname : u.href), pageOf = (u) => (Object.hasOwn(PAGES, pathOf(u)) ? PAGES[pathOf(u)] : null), isPage = (u) => pageOf(u) !== null;
// Cloudflare sends sideways.html on to /sideways; a page may not be opened from an answer that came through a redirect, so such a one is kept as a plain answer
const put = async (key, r) => { if (!r || !r.ok || r.type !== 'basic') return; const copy = r.redirected ? new Response(r.clone().body, { headers: r.headers }) : r.clone(); try { await (await caches.open(CACHE)).put(key, copy); } catch { /* no room: it stays online only */ } };
const from = async (key) => (await caches.open(CACHE)).match(key);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('crazy-tuk-') && n !== CACHE) await caches.delete(n);
  if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
})()));

// the page tells what it has loaded: the files come out of the browser's own cache, nothing is downloaded twice; the files of other versions go
self.addEventListener('message', (e) => { if (e.data && Array.isArray(e.data.keep)) e.waitUntil(keep(e.data.keep, e.data.page, new URL(e.source.url))); });
async function keep(list, version, at) {
  const c = await caches.open(CACHE), todo = [...new Set(list)].map((h) => new URL(h)).filter((u) => ours(u) && !isPage(u));
  const one = async () => { for (let u; (u = todo.pop());) { const key = keyOf(u); if (await c.match(key)) continue; try { await put(key, await fetch(u.href, { cache: 'force-cache' })); } catch { /* next time */ } } };
  await Promise.all([one(), one(), one(), one()]);
  if (isPage(at)) for (const p of new Set([pageOf(at), SIDE])) try { await put(p, await fetch(p)); } catch { /* next time */ }   // the page he came with and the one that turns it
  for (const r of await c.keys()) { const u = new URL(r.url), v = u.searchParams.get('v'); if (v && v !== version && !pathOf(u).startsWith('vendor/')) await c.delete(r); }
}

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || !ours(u) || r.headers.has('range')) return;
  if (r.mode === 'navigate') { if (isPage(u)) e.respondWith(page(e)); return; }
  if (u.searchParams.has('v')) e.respondWith((async () => { const m = await from(r.url); if (m) return m; const n = await fetch(r); e.waitUntil(put(r.url, n.clone())); return n; })());
  else if (u.searchParams.has('t')) e.respondWith((async () => { try { const n = await fetch(r); e.waitUntil(put(keyOf(u), n.clone())); return n; } catch (x) { const m = await from(keyOf(u)); if (m) return m; throw x; } })());
  else e.respondWith((async () => { const m = await from(r.url), n = fetch(r).then(async (q) => { await put(r.url, q.clone()); return q; }); if (!m) return n; e.waitUntil(n.catch(() => {})); return m; })());
});
async function page(e) {
  const at = pageOf(new URL(e.request.url)), live = (async () => { const r = (await e.preloadResponse) || await fetch(e.request); e.waitUntil(put(at, r.clone())); return r; })();
  e.waitUntil(live.catch(() => {}));
  try { return await Promise.race([live, new Promise((_, no) => setTimeout(no, 5000))]); } catch { /* no network, or a very slow one */ }
  const kept = await from(at); if (kept) return kept;
  try { return await live; } catch { return new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } }); }
}
const OFFLINE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Alicantuk</title><style>
html,body{margin:0;height:100%}body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;box-sizing:border-box;padding:24px;text-align:center;background:linear-gradient(#22425a,#10161c);color:#fff;font:600 17px/1.45 system-ui,sans-serif}
h1{margin:0;font-size:44px;font-weight:900;color:#ffd166;text-shadow:0 3px 0 #9a6400}p{margin:0;max-width:30em}button{min-height:48px;padding:8px 26px;border:0;border-radius:14px;background:#ffd166;color:#222;font:800 17px system-ui,sans-serif}</style></head>
<body><h1>ALICANTUK</h1><p></p><button></button><script>
const T={en:['There is no internet. The game opens by itself as soon as it is back.','Try again'],uk:['Немає інтернету. Гра відкриється сама, щойно він з’явиться.','Спробувати ще раз'],es:['No hay internet. El juego se abrirá solo en cuanto vuelva.','Intentar de nuevo'],de:['Kein Internet. Das Spiel öffnet sich von selbst, sobald es wieder da ist.','Noch einmal versuchen']};
const l=(navigator.languages||[navigator.language||'en']).map((x)=>x.slice(0,2).toLowerCase()).find((x)=>T[x])||'en',t=T[l];document.documentElement.lang=l;document.querySelector('p').textContent=t[0];const b=document.querySelector('button');b.textContent=t[1];b.onclick=()=>location.reload();addEventListener('online',()=>location.reload());
</script></body></html>`;
