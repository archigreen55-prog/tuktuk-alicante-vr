// The page on a bad line (the scripts inside index.html): a file that did not come is asked for again, the page starts over by itself, and only then a guest is asked. node tools/test-bad-line.mjs
import { readFileSync } from 'node:fs'; import vm from 'node:vm';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const html = readFileSync('index.html', 'utf8'), scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]), map = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1];
const session = new Map();   // lives through the reloads of one visit

function page({ line = async () => new Response('{}'), online = true, maps = true, lang = 'en' } = {}) {
  let clock = 0, n = 0; const jobs = new Map(), on = {}, asked = [], got = []; const el = () => ({ style: { setProperty() {} }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0 }), classList: { add() {}, contains: () => false }, append() {}, addEventListener() {}, textContent: '', appendChild() {} });
  const parts = Object.fromEntries(['.ts-fill', '.ts-stage', '.ts-tip', '.ts-tag', '.ts-load', '.ts-logo .w'].map((c) => [c, el()])); parts['.ts-load'].append = (b) => { parts['.' + b.className] = b; };
  const picks = ['en', 'es', 'de', 'uk'].map((l) => ({ dataset: { lang: l }, setAttribute(k, v) { this[k] = v; } })), saved = new Map();   // the row of languages
  const w = { picks, saved, innerWidth: 844, innerHeight: 390, reloads: 0, asked, parts, got, console, URL, URLSearchParams, Response, Blob, JSON, Date: Object.assign(function () {}, { now: () => 1e12 + clock }), Promise, Error, Object, Array, String, Math, RegExp,
    location: { href: 'https://alicantuk.pages.dev/play?lang=' + lang, search: '?lang=' + lang, hostname: 'alicantuk.pages.dev', hash: '', reload: () => { w.reloads++; } }, navigator: { onLine: online, userAgent: 'test', languages: [lang] }, history: { replaceState() {} },
    performance: { now: () => clock, getEntriesByType: () => got }, localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) }, sessionStorage: { getItem: (k) => session.get(k) ?? null, setItem: (k, v) => session.set(k, v) },
    matchMedia: () => ({ matches: true }), HTMLScriptElement: maps ? { supports: (t) => t === 'importmap' } : {}, addEventListener: (k, f) => { (on[k] = on[k] || []).push(f); },
    document: { baseURI: 'https://alicantuk.pages.dev/play', documentElement: el(), head: { append() {} }, body: el(), createElement: el, addEventListener() {}, getElementById: () => ({ ...el(), querySelector: (c) => parts[c] || null, querySelectorAll: () => picks }), querySelector: () => ({ textContent: map }) },
    setTimeout: (f, ms) => { jobs.set(++n, { f, at: clock + ms }); return n; }, setInterval: (f, ms) => { jobs.set(++n, { f, at: clock + ms, every: ms }); return n; }, clearInterval: (k) => jobs.delete(k), clearTimeout: (k) => jobs.delete(k),
    fetch: async (u) => { asked.push(String(u)); return line(String(u), asked.filter((q) => q === String(u)).length); } };
  w.window = w; w.top = w; w.parent = w; vm.createContext(w); for (const s of scripts) vm.runInContext(s, w);
  const calm = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r)); };
  w.pass = async (s) => { for (const end = clock + s * 1000; ;) { await calm(); const next = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!next) { clock = end; await calm(); return; } clock = next[1].at; if (next[1].every) next[1].at += next[1].every; else jobs.delete(next[0]); next[1].f(); } };
  w.tell = (k, e = {}) => (on[k] || []).forEach((f) => f(e)); w.text = () => (parts['.ts-again'] ? parts['.ts-stage'].textContent : ''); w.times = (u) => asked.filter((q) => q.includes(u)).length; return w;
}
const cut = () => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"half":')); }, pull(c) { c.error(new TypeError('network error')); } }));
const ask = async (w, url, s = 10) => { let r = null, e = null; const q = w.fetch(url).then((x) => { r = x; }, (x) => { e = x; }); await w.pass(s); await q; return [r, e]; };

// ---- one file
let w = page({ line: async (u, n) => (u.includes('city') && n < 3 ? new Response('<html>', { status: 503 }) : new Response('{"a":1}')) }), [r] = await ask(w, 'data/city.json?v=1');
check(r && (await r.json()).a === 1 && w.times('city') === 3, 'two answers of 503, then the file'); w = page({ line: async (u, n) => (u.includes('terrain') && n === 1 ? cut() : new Response('{"a":2}')) }); [r] = await ask(w, 'data/terrain.bin?v=1');
check(r && (await r.json()).a === 2 && w.times('terrain') === 2, 'a file cut in the middle is asked for again and comes whole'); let e; w = page({ line: async () => { throw new TypeError('Failed to fetch'); } }); [r, e] = await ask(w, 'data/city.json?v=1');
check(e && w.times('city') === 4 && w.__boot.lost.includes('data/city.json'), 'after the fourth time the error goes on to who asked'); w = page({ line: async () => new Response('no', { status: 404 }) }); [r] = await ask(w, 'data/none.json');
check(r && r.status === 404 && w.times('none') === 1, 'a file that is not there is asked for once'); w = page({ line: async () => { throw new TypeError('down'); } }); [r, e] = await ask(w, 'https://crazy-tuk.example/board'); const [, own] = await ask(w, 'https://alicantuk.pages.dev/board');
check(e && own && w.times('example/board') === 1 && w.times('pages.dev/board') === 1, 'the server is not asked again: its callers know what to do');

// ---- the start
const lost = 'The connection was lost', code = 'did not start'; const visit = () => { session.clear(); };
visit(); w = page(); check(!w.__boot.again, 'a first visit'); w.__diag.stuck(); await w.pass(0.9); check(!w.reloads && !w.text(), 'a module did not come: a breath first'); await w.pass(0.2); check(w.reloads === 1 && !w.text(), 'then the page starts again by itself');
w = page(); check(w.__boot.again, 'and knows that it is a second try'); w.__diag.stuck(); w.__diag.stuck(); await w.pass(4.1); check(w.reloads === 1 && !w.text(), 'a second time after four seconds'); w = page(); w.__diag.stuck(); await w.pass(20); check(!w.reloads && w.text().includes(lost), 'the third time the guest is asked', w.text());
w.parts['.ts-again'].onclick(); check(w.reloads === 1, 'the button starts it again'); w = page(); w.__diag.stuck(); w.tell('online'); check(w.reloads === 1, 'and so does the internet when it is back');
visit(); w = page({ online: false }); w.__diag.stuck(); await w.pass(5); check(!w.reloads && w.text().includes(lost), 'without internet nothing is reloaded: the text at once'); visit(); w = page({ maps: false, lang: 'es' }); check(!w.reloads && w.text().includes('no ha arrancado') && !w.text().includes('conexión'), 'a browser too old for the game is told so', w.text());
visit(); w = page(); await w.pass(29); check(!w.reloads && !w.text(), 'a silent line is waited for'); await w.pass(4); check(w.reloads === 1, 'for half a minute'); visit(); w = page(); for (let i = 0; i < 20; i++) { w.got.push({ name: 'f' + i }); await w.pass(10); } check(!w.reloads && !w.text(), 'a slow line that still brings files is left alone');
visit(); w = page(); w.__boot.local = true; await w.pass(300); check(!w.reloads && !w.text(), 'and so is a slow phone that builds the city'); visit(); w = page(); w.tell('error', { target: w, message: 'a mistake of ours' }); await w.pass(7); check(!w.text(), 'an error alone is not the end'); await w.pass(6); check(!w.reloads && w.text().includes(code), 'ten seconds of silence after it are', w.text());
visit(); w = page({ line: async (u) => { if (u.includes('data/city')) throw new TypeError('down'); return new Response('{}'); } }); w.fetch('data/city.json').catch(() => w.tell('error', { target: w, message: 'down' })); await w.pass(12); check(w.reloads === 1, 'data that never came: the page starts again soon');
visit(); w = page(); w.__game = {}; w.__diag.stuck(); w.tell('error', { target: w, message: 'x' }); await w.pass(100); check(!w.reloads && !w.text(), 'a game that runs is never stopped');
const langs = Object.keys({ en: 1, uk: 1, es: 1, de: 1 }).map((l) => { visit(); const q = page({ online: false, lang: l }); q.__diag.stuck(); const a = q.text(); visit(); const p = page({ lang: l }); p.__diag.stuck('code'); return [a, p.text()]; }); check(new Set(langs.flat()).size === 8 && langs.flat().every((t) => t.length > 30), 'both texts in four languages');
// ---- the language picked while it loads (the row on the loading screen)
visit(); w = page(); const [, es, de] = w.picks; de.onclick(); check(w.parts['.ts-tag'].textContent.includes('Rennen') && w.parts['.ts-stage'].textContent.startsWith('Wird geladen') && de['aria-pressed'] === 'true' && es['aria-pressed'] === 'false' && w.saved.get('tuktuk.lang') === '"de"' && w.__boot.lang === 'de', 'a language is picked: the texts change and it is kept', w.parts['.ts-stage'].textContent);
visit(); w = page({ online: false }); w.__diag.stuck(); w.picks[1].onclick(); check(w.text().includes('Se ha perdido') && w.parts['.ts-again'].textContent === 'Intentar de nuevo', 'also over the message about the lost connection', w.text());
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
