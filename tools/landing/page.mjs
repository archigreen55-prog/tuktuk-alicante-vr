// The markup of the landing page (tools/make-landing.mjs). It looks like the cartoons of the channel, scene by scene: the tuk-tuk pulls the line between the photograph and the game, sits
// before the phone with a ride, watches over the tour, sleeps at the end. Yellow is the game, green is the real city. Every text carries its key in data-t, so that page.js can change
// the language in place.
import { LOGO } from './logo.mjs';
import { LANGS, PLACES, PHOTOS, LICENCES } from './text.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.6v14.8c0 .8.9 1.3 1.6.8l11-7.4c.6-.4.6-1.2 0-1.6l-11-7.4C5.9 1.3 5 1.8 5 2.6z" fill="currentColor"/></svg>';
const CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.3 9.3 0 0 0-8 14l-1.3 4.7 4.9-1.2A9.3 9.3 0 1 0 12 2.5zM8.2 10h7.6M8.2 14h5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PIN = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.5a8 8 0 0 0-8 8c0 5.6 8 13 8 13s8-7.4 8-13a8 8 0 0 0-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="currentColor"/></svg>';
// the paints of the face, once for every tuk-tuk of the page (tools/landing/tuk.js)
const PAINT = `<svg class="paint" width="0" height="0" aria-hidden="true"><defs>
<linearGradient id="tkBall" gradientUnits="userSpaceOnUse" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="#edeae5"/><stop offset=".5" stop-color="#e2dcd4"/><stop offset=".68" stop-color="#d5cec4"/><stop offset=".84" stop-color="#b8afa1"/><stop offset="1" stop-color="#857b6e"/></linearGradient>
<linearGradient id="tkLid" gradientUnits="userSpaceOnUse" x1="0" y1="-1" x2="0" y2=".5"><stop offset="0" stop-color="#e6e2d8"/><stop offset=".55" stop-color="#e1dbcf"/><stop offset="1" stop-color="#c8bfae"/></linearGradient>
<linearGradient id="tkLow" gradientUnits="userSpaceOnUse" x1="0" y1=".4" x2="0" y2="1"><stop offset="0" stop-color="#b3a995"/><stop offset="1" stop-color="#6d6150"/></linearGradient>
<radialGradient id="tkGlint"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="tkShade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1"><stop offset=".84" stop-color="#1a0c04" stop-opacity="0"/><stop offset="1" stop-color="#1a0c04" stop-opacity=".3"/></radialGradient>
<linearGradient id="tkBrow" gradientUnits="userSpaceOnUse" x1="0" y1="-10" x2="0" y2="10"><stop offset="0" stop-color="#453429"/><stop offset=".5" stop-color="#1c110c"/><stop offset="1" stop-color="#050203"/></linearGradient>
<radialGradient id="tkLamp"><stop offset="0" stop-color="#fffaf0"/><stop offset=".12" stop-color="#fff0cd" stop-opacity=".9"/><stop offset=".3" stop-color="#ffdc96" stop-opacity=".4"/><stop offset=".6" stop-color="#ffcd78" stop-opacity=".12"/><stop offset="1" stop-color="#ffc86e" stop-opacity="0"/></radialGradient>
</defs></svg>`;
// a scene ends with a rough white wave, as the scenes of the cartoons do
const WAVE = (() => { let d = ''; for (let x = 0; x <= 2400; x += 30) d += `${x ? 'L' : 'M'}${x} ${(34 + 15 * Math.sin(x / 61) + 6 * Math.sin(x / 23 + 1.3)).toFixed(1)}`; return `<svg class="wave" viewBox="0 0 2400 70" aria-hidden="true"><path class="sea" d="${d}V70H0Z"/><path class="foam" d="${d}"/></svg>`; })();
// hands of the cartoons: the thumbs on the phone, the arm in a red sleeve that holds the ticket
const THUMB = '<path class="skin" d="M-70 250Q-92 120-64 30Q-50-34 0-40Q48-36 52 26Q56 90 84 150L120 260Z"/><path class="nail" d="M-34-6Q-30-34 0-36Q30-32 30 0Q14 14 0 12Q-22 12-34-6Z"/>';
const HAND = '<svg class="arm" viewBox="-104 -384 320 418" aria-hidden="true"><path class="skin" d="M60-240L20-110Q-6-100-30-70Q-60-60-86-34Q-92-16-70-18Q-90 4-70 10Q-60 26-42 14Q-26 34-6 14Q30 20 60-10Q86-40 90-80L150-220Z"/><path class="sleeve" d="M40-250L170-216L200-330L70-366Z"/></svg>';
const ARROW = (d, box, cls) => `<svg class="arr ${cls}" viewBox="${box}" aria-hidden="true"><path d="${d}"/><path d="${d}"/></svg>`;

// lang: of the page; t(key): its text; base: the address of the pages; path: of this one; files: the address of the game's files; data: for page.js; css, js, first: what goes
// inside; book: there is a number for bookings; tuk: the drawing of the tuk-tuk (tools/landing/tuk.js)
export function page({ lang, t, base, path, files, data, css, js, first, book, firms = [], priced = false, lengths = [30, 60, 90], names, playUrl, tuk, head = '' }) {
  const T = (key, tag = 'span', attr = '') => `<${tag}${attr ? ` ${attr}` : ''} data-t="${key}">${esc(t(key))}</${tag}>`;
  const A = (key, name) => `${name}="${esc(t(key))}" data-a="${name}:${key}"`;
  const at = (p) => (base ? `${base}/${p}` : p), play = (extra = '') => esc(`${playUrl}?lang=${lang}${extra}`);
  const opts = (name, list) => `<fieldset class="ask">${T(`t.${name}`, 'legend')}<div class="opts" data-ask="${name}">${list}</div></fieldset>`;
  const opt = (v, key) => (key ? T(key, 'button', `type="button" class="opt" data-v="${v}" aria-pressed="false"`) : `<button type="button" class="opt" data-v="${v}" aria-pressed="false">${v}</button>`);
  // words on a coloured label, a little askew; every line of a long one gets its own
  const label = (key, tag = 'span', cls = '') => `<${tag} class="lb${cls ? ` ${cls}` : ''}">${T(key, 'b')}</${tag}>`;
  const far = (state, box) => tuk.svg(state, { box, yaws: [] });   // down the page: his picture comes when he is near
  // the ticket: the lengths that are offered (page.js writes them again in another language), and the companies where there is a choice or a price to show
  const many = firms.length > 1, length = (m) => ([30, 60, 90].includes(m) ? t(`t.${m}`) : m < 60 ? `${m} ${t('t.min')}` : `${String(m / 60).replace('.', lang === 'en' ? '.' : ',')} ${t('t.hr')}`);
  const lengthOpts = () => lengths.map((m) => `<button type="button" class="opt" data-v="${m}" aria-pressed="false">${esc(length(m))}</button>`).join('');
  const firmAsk = () => (many || priced ? `        <fieldset class="ask" id="firmAsk">${T('t.firm', 'legend')}${many && priced ? T('t.firm.first', 'p', 'class="none" id="firmHint"') : ''}<div class="firms">${firms.map((f, i) => `<button type="button" class="opt firm" data-f="${i}" aria-pressed="false"><b>${esc(f.c)}</b><span></span></button>`).join('')}</div></fieldset>\n` : '');
  // the page about the place (make-landing.mjs); the name is there for those who only hear the link
  const about = (id) => (data.about && data.about[id] ? `<a class="about" href="${esc(data.about[id][lang])}" data-about="${id}">${T('p.about')}<span class="vh">: <span data-n="${id}">${esc(names[id])}</span></span></a>` : '');
  const one = PLACES[0][0], set = (id, s) => `img/${id}-${s}-s.webp 1040w, img/${id}-${s}-l.webp 1600w`, wide = '(min-width: 760px) 660px, 340px', alt = (s) => esc(t(`alt.${s}`).replace('{v}', names[one]));

  const out = base ? ' target="_blank" rel="noopener"' : '';   // a page shown before a release opens the links its own way

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(t('doc.title'))}</title>
${head}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(t('doc.desc'))}">
${base ? `<link rel="canonical" href="${at(path)}">
${LANGS.map(([l]) => `<link rel="alternate" hreflang="${l}" href="${at(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${at('')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(data.name)}">
<meta property="og:title" content="${esc(t('doc.title'))}">
<meta property="og:description" content="${esc(t('doc.desc'))}">
<meta property="og:url" content="${at(path)}">
<meta property="og:image" content="${files}/landing/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${{ es: 'es_ES', en: 'en_GB', de: 'de_DE', uk: 'uk_UA' }[lang]}">
<meta name="twitter:card" content="summary_large_image">
` : ''}<meta name="theme-color" content="#030F2E">
${base ? `<link rel="icon" href="../assets/icons/icon-192.png">
<link rel="apple-touch-icon" href="../assets/icons/icon-192.png">
` : ''}<link rel="preload" as="font" type="font/woff2" href="font/unbounded-caps.woff2" crossorigin>
<style>
${css}
</style>
<script>
${first}
</script>
</head>
<body>
${PAINT}
<header class="top"><div class="top-in">
  <a class="logo" href="#top" aria-label="${esc(data.name)}">${data.name === LOGO.of ? LOGO.svg : esc(data.name.toUpperCase())}</a>
  <a class="btn yel go" id="go" href="${play()}" data-play tabindex="-1">${PLAY}${T('play.short')}</a>
  <label class="lang"><span aria-hidden="true">${LANGS.find((l) => l[0] === lang)[1]}</span><select ${A('lang', 'aria-label')}>${LANGS.map(([l, , n]) => `<option value="${l}"${l === lang ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
</div></header>

<main id="top">
<section class="scene hero" id="hero">
  <div class="hero-in">
    <h1>${label('h1.a')} ${label('h1.b', 'span', 'b')}</h1>
    <div class="show" id="show" style="--x:50%">
      <div class="frame">
        <div class="pair on">
          <img class="g" src="img/${one}-game-s.webp" srcset="${set(one, 'game')}" sizes="${wide}" width="1040" height="743" alt="${alt('game')}" fetchpriority="high">
          <img class="r" src="img/${one}-real-s.webp" srcset="${set(one, 'real')}" sizes="${wide}" width="1040" height="743" alt="${alt('real')}" fetchpriority="high">
        </div>
        <div class="pair"><img class="g" sizes="${wide}" width="1040" height="743" alt=""><img class="r" sizes="${wide}" width="1040" height="743" alt=""></div>
        <i class="cut"></i>
      </div>
      <p class="crowd" id="crowd" hidden><span class="now" hidden></span><span class="all" hidden></span></p>
      <p class="where">${PIN}<span id="where" data-n="${one}">${esc(names[one])}</span></p>
      ${label('real', 'span', 'side real')}${label('game', 'span', 'side game')}
      <button type="button" class="me" id="me" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" ${A('me', 'aria-label')}>${tuk.svg({ b: 1.2, t: -.1, y: .1 })}</button>
      <span class="pen pull" id="pull">${T('pull')}${ARROW('M96 8Q30 4 14 52M2 34L14 54L32 40', '-6 -4 112 68', '')}</span>
      <span class="lb wow" id="wow" hidden><b></b></span>
    </div>
    <div class="ten" id="ten" role="group" ${A('ten', 'aria-label')}>
${PLACES.map(([id], i) => `      <button type="button" data-i="${i}" data-id="${id}" data-l="${id}" aria-label="${esc(names[id])}"${i ? '' : ' aria-current="true"'} data-g="${set(id, 'game')}" data-r="${set(id, 'real')}"><i style="background-position:${(i / (PLACES.length - 1) * 100).toFixed(2)}% 0"></i></button>`).join('\n')}
    </div>
    <p class="say" id="say">${T('sub')}</p>
    <div class="yes">
      <a class="btn yel" id="yes" href="${play()}" data-play>${PLAY}<span>${T('yes.game', 'b')}${T('yes.game.p', 'small')}</span></a>
${book ? `      <a class="btn grn" href="#real" id="toTour">${PIN}<span>${T('yes.real', 'b')}${T('yes.real.p', 'small')}</span></a>\n` : ''}    </div>
  </div>
</section>

<section class="scene meet" id="who-am-i"><div class="rays" aria-hidden="true"><i></i></div>${WAVE}
  <div class="wide">
    <h2>${label('i.h', 'span', 'ink')}</h2>
    ${T('i.p', 'p', 'class="talk"')}
    <div class="self" id="self">
      <button type="button" class="host" id="nose" data-act="self" ${A('i.nose', 'aria-label')}>${far({ yaw: 36, x: .1, y: .1, b: 1.2 }, '162 262 1030 660')}</button>
      <span class="pen roof">${T('i.roof')}${ARROW('M8 4Q10 34 50 46M26 54L54 48L40 24', '-6 -8 72 72', '')}</span>
      <span class="pen eyes">${T('i.eyes')}${ARROW('M52 4Q50 34 14 48M20 24L10 50L38 54', '-6 -8 72 72', '')}</span>
      <span class="pen doors">${T('i.doors')}</span>${ARROW('M10 104Q4 38 44 10M17 5L48 8L41 38', '-6 -4 66 114', 'in')}
      <span class="pen nose">${T('i.nose')}</span>${ARROW('M36 112Q74 48 12 10M40 1L8 8L20 38', '-2 -8 72 126', 'up')}
      <span class="lb wow" hidden><b></b></span>
    </div>
  </div>
</section>

<section class="scene drive" id="game"><div class="rays" aria-hidden="true"><i></i></div>${WAVE}
  <div class="wide">
    <h2>${label('g.h')}</h2>
    ${T('g.p', 'p', 'class="talk"')}
    <div class="ride">
      <div class="phone">
        <div class="scr"><video muted loop playsinline preload="none" width="840" height="386" poster="img/drive.webp" data-src="img/drive.mp4" ${A('g.video', 'aria-label')}></video><button type="button" class="hold" id="hold" aria-pressed="false" ${A('pause', 'aria-label')}><i></i></button></div>
        <svg class="thumbs" viewBox="-560 -250 1120 520" aria-hidden="true"><g transform="translate(-404 150) rotate(24)"><g class="th">${THUMB}</g></g><g transform="translate(410 140) rotate(-24) scale(-1 1)"><g class="th two">${THUMB}</g></g></svg>
        <span class="pen thatsme">${T('g.me')}${ARROW('M6 10Q60 -4 86 40M66 34L88 42L96 20', '-6 -10 112 62', '')}</span>
      </div>
      <div class="host" data-act="ride">${far({ x: .15, y: .45, b: 1.6 })}</div>
    </div>
    <a class="btn yel big" href="${play()}" data-play>${PLAY}${T('play')}</a>
    ${T('note', 'p', 'class="note"')}
    <div class="snaps">
${[['race', T('g.cousin', 'span', 'class="pen cousin"')], ['tour', ''], ['fly', '']].map(([n, more]) => `      <figure class="snap"><div class="ph"><img src="img/${n}.webp" width="640" height="480" loading="lazy" ${A(`g.${n}.alt`, 'alt')}>${more}</div><figcaption>${label(`g.${n}`, 'h3')}${T(`g.${n}.p`, 'p')}</figcaption></figure>`).join('\n')}
    </div>
  </div>
</section>

<section class="scene city" id="real">${WAVE}
  <div class="wide">
    <div class="head"><div>
      <h2>${label('r.h', 'span', 'grn')}</h2>
      ${T('r.p', 'p', 'class="talk" id="rp"')}
    </div><div class="host" id="guide" data-act="tour">${far({ yaw: -18, x: -.25, y: -.25, b: 1 })}<span class="lb wow" hidden><b></b></span></div></div>
    <div class="trip${book ? '' : ' solo'}">
      <ul class="places" id="places">
${PLACES.map(([id]) => { const pic = `<img src="img/${id}.webp" width="480" height="384" loading="lazy" alt=""><strong data-n="${id}">${esc(names[id])}</strong>`; return `        <li class="place" data-id="${id}">${book ? `<button type="button" class="pick" aria-pressed="false">${pic}<i class="tick"></i></button>` : `<a class="pick" href="${play(`&place=${id}`)}" data-play="place=${id}">${pic}</a>`}${about(id)}</li>`; }).join('\n')}
      </ul>
${book ? `      <form class="ticket" id="tour" aria-labelledby="tk">
        <div class="yura" aria-hidden="true">${T('r.hand', 'span', 'class="pen"')}${ARROW('M4 22Q46 -10 92 16M70 22L94 18L80 -2', '-6 -8 110 44', '')}${HAND}</div>
        <h3 id="tk">${T('t.h')}</h3>
        ${opts('long', lengthOpts())}
${firmAsk()}        ${opts('day', `${opt('0', 't.today')}${opt('1', 't.tomorrow')}<label class="opt date" data-v="date"><span id="dateText" data-t="t.date">${esc(t('t.date'))}</span><input type="date" id="date" ${A('t.date', 'aria-label')}></label>`)}
        ${opts('when', ['am', 'pm', 'eve'].map((v) => opt(v, `t.${v}`)).join(''))}
        ${opts('people', ['1', '2', '3', '4', '5', '6+'].map((v) => opt(v)).join(''))}
        <div class="ask">${T('t.see', 'h4')}${T('t.wish', 'p', 'class="fine"')}${T('t.none', 'p', 'class="none" id="none"')}<ul class="chips" id="chips"></ul></div>
        <div class="stub">
${priced ? `          <p class="price" id="price">${T('t.price')} <strong id="sum"></strong> <small id="per"></small></p>\n` : ''}          ${T('t.msg', 'p', 'class="lbl"')}
          <div class="bubble" id="bubble"><p id="mine"></p><p id="theirs" lang="es"></p></div>
          <a class="btn grn" id="send"${out} href="#">${CHAT}${T('book.open')}</a>
          ${T('book.how', 'p', 'class="fine"')}
          <p class="fine" id="who" data-t="book.who">${esc(t('book.who'))}</p>
          ${T('t.keep', 'p', 'class="fine"')}
        </div>
      </form>
` : ''}    </div>
  </div>
</section>

<section class="scene asks">${WAVE}
  <div class="wide">
    <div class="head"><h2>${label('q.h')}</h2><div class="host" data-act="think">${far({ yaw: 18, x: .2, y: -.2, b: .8, c: .2 })}</div></div>
    <div class="list">
${(book ? [1, 2, 3, 4, 5] : [1, 2, 3]).map((n) => `      <details${n === 1 ? ' open' : ''}><summary>${T(`q.${n}`)}</summary>${T(n === 5 ? (many ? 'a.5.many' : 'book.who') : `a.${n}`, 'p')}</details>`).join('\n')}
    </div>
  </div>
</section>
</main>

<footer class="scene night">${WAVE}
  <div class="wide">
    <div class="bed"><div class="host" id="sleeper" data-act="sleep">${far({ c: 1, t: -.12, b: -.2 })}<span class="zzz" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span></div>
      <a class="btn yel" id="wake" href="${play()}" data-play>${PLAY}${T('f.wake')}</a></div>
    <p class="plate"><i aria-hidden="true">E</i><span>${esc(data.name.toUpperCase())}</span></p>
    <div class="legal">
      ${data.owner ? `<p>${esc(data.owner)}</p>` : ''}${T('f.count', 'p')}
      ${T('f.map', 'p')}
      <details><summary>${T('f.photos')}</summary>${T('f.cut', 'p')}<ul>${PHOTOS.map(([what, who, lic, url]) => `<li><a href="${esc(url)}">${esc(what)}</a>: ${esc(who)}, <a href="${LICENCES[lic]}">${lic}</a></li>`).join('')}</ul></details>
    </div>
  </div>
</footer>

${book ? `<div class="bar" id="bar"><div class="face" data-act="bar">${far({ b: 1 }, '430 270 540 262')}<span class="lb wow" hidden><b></b></span></div><p id="barT"></p><a class="btn grn" id="barGo"${out} href="#">${CHAT}${T('book.open')}</a></div>\n` : ''}
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
${js}
</script>
</body>
</html>
`;
}
