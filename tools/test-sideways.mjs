// The game on a phone whose screen does not turn: who is sent to sideways.html (the first script of index.html), how that page turns the game, and that it opens without internet (sw.js).
//   node tools/test-sideways.mjs
import { readFileSync } from 'node:fs'; import vm from 'node:vm';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const inline = (f) => [...readFileSync(f, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]), SITE = 'https://alicantuk.pages.dev';
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', INSTA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 Instagram 385.0.0.31.82 (iPhone14,5; iOS 18_5; es_ES)';

// ---- who is sent there
const game = '/play?from=port-es&lang=es#room=ab12';
function first({ ua = SAFARI, size = [390, 664], touch = true, hover = !touch, points = touch ? 5 : 0, screen = size, online = true, side = null, parent = null, store = true } = {}) {
  const at = new URL(game, SITE), w = { went: null, console, URL, URLSearchParams, performance: { now: () => 0 }, innerWidth: size[0], innerHeight: size[1], navigator: { userAgent: ua, onLine: online, maxTouchPoints: points }, screen: { width: screen[0], height: screen[1] }, matchMedia: (q) => ({ matches: q === '(pointer: coarse)' ? touch : q === '(hover: none)' ? !hover : false }), addEventListener() {}, setTimeout() {}, setInterval() {},
    localStorage: { getItem: (k) => { if (!store) throw new Error('blocked'); return k === 'tuktuk.side' ? side : null; } }, location: { pathname: at.pathname, search: at.search, hash: at.hash, hostname: at.hostname, href: at.href, replace: (u) => { w.went = u; } },
    document: { documentElement: { classList: { add() {} } }, addEventListener() {}, createElement: () => ({ style: {} }) } };
  w.window = w; w.parent = parent || w; w.top = parent ? {} : w; vm.createContext(w); vm.runInContext(inline('index.html')[0], w); return w;
}
const there = `sideways.html#${encodeURIComponent(game)}`; let w = first({ ua: INSTA });
check(w.went === there, 'Instagram on an iPhone held upright: to the page that turns the game, with the card, the language and the room', w.went); check(!first({ ua: INSTA, size: [844, 390] }).went, 'not when the picture is sideways already');
check(['FBAN/FBIOS', 'FB_IAB/FB4A', 'musical_ly_34', 'TikTok 34', 'Barcelona 385', 'Snapchat/13'].every((a) => first({ ua: `${SAFARI} [${a}]` }).went === there), 'the same in Facebook, TikTok, Threads and Snapchat'); check(!first().went, 'a browser that turns by itself is left alone');
check(first({ side: 'true' }).went === there, 'unless the guest has said once that the screen does not turn'); check(!first({ side: 'true', online: false }).went, 'without internet the page of the game is enough: it is there for sure'); check(!first({ ua: INSTA, touch: false }).went, 'a computer never');
w = first({ ua: INSTA, parent: { __sideways: { again: true } } }); check(!w.went && w.__diag.side && w.__diag.side.again, 'inside that page the game knows where it is and stays');
w = first({ ua: INSTA, parent: new Proxy({}, { get() { throw new Error('another site'); } }) }); check(!w.went && w.__diag.side === null, 'in a frame of another site nothing is turned'); check(!first({ store: false }).went, 'a phone that keeps nothing for the page does not stop it');

// ---- phone or computer (the same first script): the phone gets the pedals and the "turn the phone" card
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', DESKTOP_SITE = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const ui = (o) => first(o).__diag.ui;
check(ui({ ua: SAMSUNG, size: [384, 700], touch: false, hover: true, points: 5 }) === 'phone', 'a Samsung that says it has a mouse that hovers is still a phone');
check(ui({ ua: DESKTOP_SITE, size: [980, 1780], screen: [384, 854], touch: false, hover: true, points: 5 }) === 'phone', 'a phone asked for the desktop site too');
check(ui({ ua: DESKTOP_SITE, size: [980, 1780], screen: [980, 2180], touch: false, hover: true, points: 5 }) === 'phone', '... even when it says its screen is as wide as the page');
check(ui({ ua: MAC, size: [980, 1740], screen: [390, 844], touch: false, hover: true, points: 5 }) === 'phone', 'an iPhone that calls itself a Mac');
check(ui({ ua: WINDOWS, size: [1440, 800], screen: [1536, 864], touch: false, hover: true, points: 10 }) === 'desktop', 'a Windows computer with a touch screen stays a computer');
check(ui({ ua: MAC, size: [1440, 800], touch: false }) === 'desktop' && ui({ ua: DESKTOP_SITE, size: [1440, 800], screen: [1920, 1080], touch: false }) === 'desktop', 'computers without a touch screen too');

// ---- the page that turns it
const css = (el) => `${el.style.width} ${el.style.height} ${el.style.transform}`;
function turner({ ua = SAFARI, now = false, hash = game, size = [390, 664], pad = [0, 0, 0, 0] } = {}) {
  const on = {}, inside = { location: { origin: 'null', pathname: 'blank' }, focus: () => { v.focused = (v.focused || 0) + 1; } }, frame = { style: {}, contentWindow: inside, addEventListener: (k, f) => { on[`frame ${k}`] = f; } }, base = `${SITE}/sideways.html${now ? '?now' : ''}${hash === null ? '' : hash === '%' ? '#%' : `#${encodeURIComponent(hash)}`}`, u = new URL(base);
  const v = { frame, inside, left: null, console, URL, decodeURIComponent, Object, setInterval: (f) => { v.tick = f; }, tick: null, navigator: { userAgent: ua }, innerWidth: size[0], innerHeight: size[1], location: { href: u.href, origin: u.origin, search: u.search, hash: u.hash, replace: (a) => { v.left = a; } }, addEventListener: (k, f) => { on[k] = f; },
    document: { getElementById: () => frame, body: {} }, getComputedStyle: () => ({ paddingTop: `${pad[0]}px`, paddingRight: `${pad[1]}px`, paddingBottom: `${pad[2]}px`, paddingLeft: `${pad[3]}px` }) };
  v.window = v; vm.createContext(v); vm.runInContext(inline('sideways.html')[0], v);
  v.tell = (data, source = inside, origin = SITE) => on.message({ data, source, origin }); v.turn = (a, b) => { v.innerWidth = a; v.innerHeight = b; on.resize(); }; v.load = (a) => { const q = new URL(a, SITE); inside.location = { origin: q.origin, pathname: q.pathname, href: q.href }; on['frame load'](); }; return v;
}
let v = turner(); check(v.frame.src === SITE + game && !v.__sideways.again, 'the game opens in the frame at its own address', v.frame.src); check(css(v.frame) === '390px 664px translate(0px, 0px)', 'upright at first: the first screen reads well so', css(v.frame));
v.tell('sideways', {}); v.tell('sideways', v.inside, 'https://example.com'); v.tell('else'); check(css(v.frame) === '390px 664px translate(0px, 0px)', 'nobody but the game can turn it'); v.tell('sideways'); check(css(v.frame) === '664px 390px translate(390px, 0px) rotate(90deg)', 'the game asks: it lies on its side and fills the screen', css(v.frame));
const exact = v.frame.style.transform; v.tick(); const other = v.frame.style.transform; v.tick(); check(other !== exact && v.frame.style.transform === exact && v.frame.style.width === '664px', 'in the engine of Safari the turn changes by a hair and back, or half of a panel is missing', other); check(!turner({ ua: 'Mozilla/5.0 (Linux; Android 15; wv) Chrome/131.0.0.0 Mobile Instagram 385' }).tick, 'an Android phone does not need it');
v.turn(664, 390); check(css(v.frame) === '664px 390px translate(0px, 0px)', 'the phone did turn after all: straight again'); v.turn(390, 750); check(css(v.frame) === '750px 390px translate(390px, 0px) rotate(90deg)', 'and back, with the bar of the browser hidden');
v = turner({ now: true, pad: [59, 0, 34, 0], size: [393, 852] }); check(v.__sideways.again && css(v.frame) === '759px 393px translate(393px, 59px) rotate(90deg)', 'from the button: turned at once, clear of the notch and of the line at the bottom', css(v.frame));
check(['https://example.com/x', '//example.com/x', 'javascript:alert(1)', '%', null].every((h) => turner({ hash: h }).frame.src === `${SITE}/`), 'an address of another site, a broken one or none opens the plain game');
v = turner(); v.load('/play?lang=es'); check(!v.left && v.focused === 1, 'the game has come: keys go to it'); v.load('/play?lang=es&v=2'); check(!v.left, 'it may start itself again'); v.load('/es'); check(v.left === `${SITE}/es`, 'a link to another page leaves the frame', v.left); v = turner({ hash: '/index.html?lang=es' }); v.load('/?lang=es'); check(!v.left, 'a server that shortens the address does not throw the guest out');

// ---- without internet
const boxes = new Map(), box = { put: async (k, r) => { boxes.set(String(k.url || k), r); }, match: async (k) => { const r = boxes.get(String(k.url || k)); return r && r.clone(); }, keys: async () => [...boxes.keys()].map((url) => ({ url })), delete: async (k) => boxes.delete(k.url) }; let line = true, asked = [];
const answer = (u, moved = false) => { const r = new Response(`page ${new URL(u).pathname}`, { headers: { 'content-type': 'text/html' } }); Object.defineProperty(r, 'type', { value: 'basic' }); if (moved) Object.defineProperty(r, 'redirected', { value: true }); r.clone = () => answer(u, moved); return r; };
const on = {}, sw = { console, URL, Response, Promise, setTimeout: (f) => f && 0, Set, Error, self: { registration: { scope: `${SITE}/` }, addEventListener: (k, f) => { on[k] = f; }, clients: { claim() {} }, skipWaiting() {} }, caches: { open: async () => box, keys: async () => [] },
  fetch: async (u) => { const a = String(u.url || u); asked.push(a); if (!line) throw new TypeError('no internet'); return answer(a.replace('.html', ''), a.endsWith('.html')); } };
vm.createContext(sw); vm.runInContext(readFileSync('sw.js', 'utf8'), sw); const go = async (path) => { let r = null; const wait = []; on.fetch({ request: { method: 'GET', url: SITE + path, mode: 'navigate', headers: new Headers() }, preloadResponse: Promise.resolve(), waitUntil: (q) => wait.push(q), respondWith: (q) => { r = q; } }); r = r && await r; await Promise.all(wait); return r; };
{ const wait = []; on.message({ data: { keep: [], page: '9.9.9' }, source: { url: `${SITE}/` }, waitUntil: (q) => wait.push(q) }); await Promise.all(wait); } check(boxes.has(`${SITE}/`) && boxes.has(`${SITE}/sideways.html`) && !boxes.get(`${SITE}/sideways.html`).redirected, 'after the first visit both pages are in the phone, the second one fit to be opened');
line = false; check((await (await go('/sideways.html?now')).text()) === 'page /sideways' && (await (await go('/sideways')).text()) === 'page /sideways' && (await (await go('/?from=tuk-de')).text()) === 'page /', 'and without internet each address gives its own page'); line = true; check((await go('/stats.html')) === null, 'other pages are not touched');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
