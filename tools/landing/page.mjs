// The markup of the landing page (tools/make-landing.mjs). The page is a tuk-tuk in the colours of the logo: the blue roof with its fringe on top, the windscreen with the wiper, the yellow
// dashboard with the two ways on (play, book), the windows with the game, the city outside, and the back with the number plate. Every text carries its key in
// data-t, so that page.js can change the language in place.
import { LOGO } from './logo.mjs';
import { LANGS, PLACES, PHOTOS, LICENCES } from './text.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.6v14.8c0 .8.9 1.3 1.6.8l11-7.4c.6-.4.6-1.2 0-1.6l-11-7.4C5.9 1.3 5 1.8 5 2.6z" fill="currentColor"/></svg>';
const CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a9.3 9.3 0 0 0-8 14l-1.3 4.7 4.9-1.2A9.3 9.3 0 1 0 12 2.5zM8.2 10h7.6M8.2 14h5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// lang: of the page; t(key): its text; base: the address of the pages; path: of this one; files: the address of the game's files; data: for page.js; css, js, first: what goes
// inside; book: there is a number for bookings
export function page({ lang, t, base, path, files, data, css, js, first, book, facts, playUrl, head = '' }) {
  const T = (key, tag = 'span', attr = '') => `<${tag}${attr ? ` ${attr}` : ''} data-t="${key}">${esc(t(key))}</${tag}>`;
  const A = (key, name) => `${name}="${esc(t(key))}" data-a="${name}:${key}"`;
  const at = (p) => (base ? `${base}/${p}` : p), play = (extra = '') => esc(`${playUrl}?lang=${lang}${extra}`);
  const opts = (name, list) => `<fieldset class="ask">${T(`t.${name}`, 'legend')}<div class="opts" data-ask="${name}">${list}</div></fieldset>`;
  const opt = (v, key) => (key ? T(key, 'button', `type="button" class="opt" data-v="${v}" aria-pressed="false"`) : `<button type="button" class="opt" data-v="${v}" aria-pressed="false">${v}</button>`);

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
` : ''}<meta name="theme-color" content="#1B45F0">
${base ? `<link rel="icon" href="../assets/icons/icon-192.png">
<link rel="apple-touch-icon" href="../assets/icons/icon-192.png">
` : ''}<link rel="preload" as="font" type="font/woff2" href="font/${lang === 'uk' ? 'onest-cyrillic' : 'outfit-latin'}.woff2" crossorigin>
<style>
${css}
</style>
<script>
${first}
</script>
</head>
<body>
<header class="roof">
  <div class="roof-in">
    <a class="logo" href="#top" aria-label="${esc(data.name)}">${data.name === LOGO.of ? LOGO.svg : esc(data.name.toUpperCase())}</a>
    <a class="btn play go" id="go" href="${play()}" data-play tabindex="-1">${PLAY}${T('play.short')}</a>
    <label class="lang"><span aria-hidden="true">${LANGS.find((l) => l[0] === lang)[1]}</span><select ${A('lang', 'aria-label')}>${LANGS.map(([l, , n]) => `<option value="${l}"${l === lang ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
  </div>
  <div class="fringe" aria-hidden="true"></div>
</header>

<main id="top">
<section class="cab">
  <div class="glass" id="glass">
    <img class="shot" src="img/glass-game-s.webp" srcset="img/glass-game-s.webp 1040w, img/glass-game-l.webp 1600w" sizes="(min-width: 760px) 60vw, 100vw" width="1040" height="743" ${A('alt.game', 'alt')} fetchpriority="high">
    <img class="shot true" src="img/glass-real-s.webp" srcset="img/glass-real-s.webp 1040w, img/glass-real-l.webp 1600w" sizes="(min-width: 760px) 60vw, 100vw" width="1040" height="743" ${A('alt.real', 'alt')}>
    ${T('real', 'span', 'class="side a"')}${T('game', 'span', 'class="side b"')}
    <div class="wiper"><i></i><b></b><button type="button" class="knob" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" ${A('wiper', 'aria-label')}><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M8 2 2 8l6 6M20 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
  </div>
  <div class="dash">
    ${T('h1', 'h1')}
    ${T('sub', 'p', 'class="sub"')}
    <div class="acts">
      <a class="btn play" href="${play()}" data-play>${PLAY}${T('play')}</a>
${book ? `      <a class="btn book" href="#real" id="toTour">${T('sum.book')}</a>\n` : ''}    </div>
    ${T('note', 'p', 'class="note" id="note"')}
  </div>
</section>

<section class="game" id="game">
  <div class="wide">
    <div class="say">${T('g.h', 'h2')}${T('g.p', 'p')}</div>
    <div class="windows">
      <figure class="w big"><div class="pane"><video muted loop playsinline preload="none" width="720" height="404" poster="img/ride.webp" data-src="img/ride.mp4" ${A('g.race.alt', 'aria-label')}></video><button type="button" class="hold" id="hold" aria-pressed="false" ${A('pause', 'aria-label')}><i></i></button></div><figcaption>${T('g.race', 'h3')}${T('g.race.p', 'p')}</figcaption></figure>
      <figure class="w"><div class="pane"><img src="img/tour.webp" width="800" height="600" loading="lazy" ${A('g.tour.alt', 'alt')}></div><figcaption>${T('g.tour', 'h3')}${T('g.tour.p', 'p')}</figcaption></figure>
      <figure class="w"><div class="pane"><img src="img/fly.webp" width="800" height="600" loading="lazy" ${A('g.fly.alt', 'alt')}></div><figcaption>${T('g.fly', 'h3')}${T('g.fly.p', 'p')}</figcaption></figure>
    </div>
    <a class="btn play" href="${play()}" data-play>${PLAY}${T('play')}</a>
  </div>
</section>

<div class="waves" aria-hidden="true"></div>

<section class="city" id="real">
  <div class="wide">
    <div class="say">${T('r.h', 'h2')}${T('r.p', 'p', 'id="rp"')}</div>
    <div class="trip${book ? '' : ' solo'}">
      <ul class="places" id="places">
${PLACES.map(([id]) => `        <li class="place" data-id="${id}">
          ${book ? `<button type="button" class="pick" aria-pressed="false">` : '<div class="pick">'}<span class="ph"><img src="img/${id}.webp" width="480" height="640" loading="lazy" alt="">${book ? `<span class="mark">${T('r.add', 'span', 'class="no"')}${T('r.on', 'span', 'class="yes"')}</span>` : ''}</span><strong data-n="${id}">${esc(facts[id][0])}</strong>${book ? '</button>' : '</div>'}
          <p data-f="${id}">${esc(facts[id][1])}</p>
          <a class="drive" href="${play(`&place=${id}`)}" data-play="place=${id}">${T('r.drive')}</a>
        </li>`).join('\n')}
      </ul>
${book ? `      <form class="ticket" id="tour" aria-labelledby="tk">
        ${T('t.h', 'h3', 'id="tk"')}
        <div class="ask">${T('t.see', 'h4')}${T('t.none', 'p', 'class="none" id="none"')}<ul class="chips" id="chips"></ul></div>
        ${opts('day', `${opt('0', 't.today')}${opt('1', 't.tomorrow')}<label class="opt date" data-v="date"><span id="dateText" data-t="t.date">${esc(t('t.date'))}</span><input type="date" id="date" ${A('t.date', 'aria-label')}></label>`)}
        ${opts('when', ['am', 'pm', 'eve'].map((v) => opt(v, `t.${v}`)).join(''))}
        ${opts('long', ['30', '60', '90'].map((v) => opt(v, `t.${v}`)).join(''))}
        ${opts('people', ['1', '2', '3', '4', '5', '6+'].map((v) => opt(v)).join(''))}
        <div class="stub">
          ${T('t.msg', 'p', 'class="lbl"')}
          <div class="bubble" id="bubble"><p id="mine"></p><p id="theirs" lang="es"></p></div>
          <a class="btn book" id="send"${out} href="#">${CHAT}${T('book.open')}</a>
          ${T('book.how', 'p', 'class="fine"')}
          <p class="fine" id="who" data-t="book.who">${esc(t('book.who'))}</p>
          ${T('t.keep', 'p', 'class="fine"')}
        </div>
      </form>
` : ''}    </div>
  </div>
</section>

<section class="asks">
  <div class="wide">
    ${T('q.h', 'h2')}
    <div class="list">
${(book ? [1, 2, 3, 4, 5] : [1, 2, 3]).map((n) => `      <details${n === 1 ? ' open' : ''}><summary>${T(`q.${n}`)}</summary>${T(n === 5 ? 'book.who' : `a.${n}`, 'p')}</details>`).join('\n')}
    </div>
  </div>
</section>
</main>

<footer class="rear">
  <div class="wide">
    <p class="plate"><i aria-hidden="true">E</i><span>${esc(data.name.toUpperCase())}</span></p>
    <div class="legal">
      ${data.owner ? `<p>${esc(data.owner)}</p>` : ''}${T('f.count', 'p')}
      ${T('f.map', 'p')}
      <details><summary>${T('f.photos')}</summary>${T('f.cut', 'p')}<ul>${PHOTOS.map(([what, who, lic, url]) => `<li><a href="${esc(url)}">${esc(what)}</a>: ${esc(who)}, <a href="${LICENCES[lic]}">${lic}</a></li>`).join('')}</ul></details>
    </div>
  </div>
</footer>

${book ? `<div class="bar" id="bar"><p id="barT"></p><a class="btn book" id="barGo"${out} href="#">${CHAT}${T('book.open')}</a></div>\n` : ''}
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
${js}
</script>
</body>
</html>
`;
}
