// The words, the pictures and the drawings put together into a page. body() gives what is between <body> and </body>, head() what search engines read.
import { plan, crownSee, crownWalk, doorOpen, doorShut } from './draw.mjs';
export const NAMES = { es: 'Español', en: 'English', de: 'Deutsch', uk: 'Українська' };
const LIST = { es: 'Idioma', en: 'Language', de: 'Sprache', uk: 'Мова' };
const W = { es: { by: 'Fotos', src: 'Fuentes', map: 'Distancias medidas en OpenStreetMap', cut: 'recortada', city: 'La vista de la ciudad es nuestra', height: 'relieve', data: 'datos de', from: 'fachada', home: 'Alicante' }, en: { by: 'Photos', src: 'Sources', map: 'Distances measured on OpenStreetMap', cut: 'cut out of its background', city: 'The view of the city is ours', height: 'terrain', data: 'data from', from: 'facade', home: 'Alicante' }, de: { by: 'Fotos', src: 'Quellen', map: 'Entfernungen gemessen auf OpenStreetMap', cut: 'freigestellt', city: 'Die Stadtansicht ist von uns', height: 'Gelände', data: 'Daten von', from: 'Fassade', home: 'Alicante' }, uk: { by: 'Фото', src: 'Джерела', map: 'Відстані виміряно на OpenStreetMap', cut: 'вирізано з тла', city: 'Вид міста наш', height: 'рельєф', data: 'дані', from: 'фасад', home: 'Аліканте' } };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// numbers stay with their units: 40 minutes, 6 €, 1.2 km
const MONTH = 'enero|marzo|abril|diciembre|January|March|April|December|Januar|März|Dezember|січня|березня|квітня|грудня';
export const nb = (s) => esc(s).replace(new RegExp(`(\\d{1,2}\\.?) (?:(de) )?(${MONTH})(?: (de))?(?= (\\d{4}))? ?(\\d{4})?`, 'g'), (m) => m.trimEnd().replace(/ /g, '\u00a0') + (/ $/.test(m) ? ' ' : '')).replace(/(\d) (?=(€|%|°C|°F|km|m|min|Min\.|хв|minut|metr|Meter|кілом|метр|Uhr|horas|hours|Jahr|años|годин|хвилин)(?![a-zа-яіїє]*[-–]))/g, '$1\u00a0').replace(/(St\.|C\.) /g, '$1\u00a0').replace(/(^|[^\d:])(\d{1,2}\.) (?=[A-ZÄÖÜ])/g, '$1$2\u00a0');
const img = (c, file, alt, sizes, small = 440, big = 880, h = 0.75) => `<img src="${c.img}${file}.webp" srcset="${c.img}${file}-${small}.webp ${small}w, ${c.img}${file}.webp ${big}w" sizes="${sizes}" width="${big}" height="${Math.round(big * h)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const one = (c, file, alt) => `<img src="${c.img}${file}.webp" width="640" height="480" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const PIC = '(min-width:900px) 300px, 94vw', SINGLE = new Set(['firepaint', 'castle', 'postiguet']);
const pic = (c, file, alt) => (SINGLE.has(file) ? one(c, file, alt) : img(c, file, alt, PIC));

const top = (c, page) => `<header class="top w"><a class="brand" href="${c.game()}">${esc(c.name)}</a><nav class="langs" aria-label="${LIST[c.lang]}">${['es', 'en', 'de'].map((l) => `<a href="${c.page(page, l)}" hreflang="${l}" lang="${l}" data-lang="${l}" title="${NAMES[l]}"${l === c.lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`).join('')}</nav></header>`;
const facts = (t, note) => `<section class="facts"><div class="w"><dl>${t.facts.map(([k, b, s]) => `<div><dt>${esc(k)}</dt><dd><b>${nb(b)}</b>${nb(s)}</dd></div>`).join('')}</dl>${note ? `<p class="note">${phone(nb(note))}</p>` : ''}</div></section>`;
const phone = (s) => s.replace(/\+34 965 216 026/g, '<a href="tel:+34965216026" style="white-space:nowrap">+34&nbsp;965&nbsp;216&nbsp;026</a>');
const faq = (t) => `<section class="sec faq"><div class="w"><h2>${esc(t.faqTitle)}</h2><dl>${t.faq.map(([q, a]) => `<div><dt>${nb(q)}</dt><dd>${phone(nb(a))}</dd></div>`).join('')}</dl></div></section>`;
const tour = (c, text, place) => { const u = c.tour(place); return u ? `<a class="btn line" href="${esc(u)}" data-tour>${nb(text)}</a>` : ''; };
const game = (c, t, file, place, h) => `<section class="sky game">${img(c, file, t.gameAlt, '(min-width:760px) 58vw, 100vw', 760, h === 0.525 ? 1200 : 1440, h)}<div><h2>${esc(t.game)}</h2><p>${esc(t.gameText(c.name))}</p><div class="btns"><a class="btn" href="${c.game(place)}">${esc(t.play)}</a>${tour(c, t.tour, place)}</div></div></section>`;
const links = (L) => L.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join(', ');
const credit = (w, L) => L.map(([what, q, extra]) => `${esc(what)}: <a href="${esc(q.sourceUrl)}" rel="noopener">${esc(q.author)}</a>, ${esc(q.license)}${extra ? `, ${extra}` : ''}`).join('; ');
const foot = (c, page, photos, view) => { const w = W[c.lang]; return `<div class="waves" aria-hidden="true"></div><footer class="foot"><div class="w">${page.t.notMsc ? `<p><b>${esc(page.t.notMsc)}</b></p>` : ''}<p>${w.src}: ${links(page.sources)}. ${w.map}, © OpenStreetMap contributors, ODbL.${view ? ` ${w.city}: ${w.data} OpenStreetMap; ${w.height} © IGN (CNIG), CC BY 4.0.` : ''}</p><p>${w.by}: ${credit(w, photos)}.</p></div></footer>`; };

export function church(c, page) {
  const t = page.t, say = (id) => { const s = c.story(id), q = s[c.lang]; return { id, name: q.name, title: q.title || q.name, short: q.short, long: q.long || [], credit: s.photo && s.photo.credit }; };
  const S = page.stops.map((s) => ({ ...s, ...say(s.id) })), others = page.more.flatMap(([, ids]) => ids).map((id) => c.spot(id)), w = W[c.lang];
  const stop = (s, i) => { const n = i + 1, text = `<h3><span class="num">${n}</span>${nb(s.title)}</h3><p>${nb(s.short.join(' '))}</p><details><summary>${esc(t.rest)}</summary>${s.long.map((p) => `<p>${nb(p)}</p>`).join('')}</details>`;
    if (!s.crown) return `<li class="stop" id="stop-${n}" data-n="${n}"><div class="pic">${pic(c, s.id, s.name)}</div><div>${text}</div></li>`;
    const k = t.crown; return `<li class="stop wide" id="stop-${n}" data-n="${n}"><div>${text}</div><figure class="crown" data-far="${esc(k.far)}" data-mid="${esc(k.mid)}" data-near="${esc(k.near)}"><div class="views">${crownSee()}${crownWalk()}</div><div class="ctl"><label for="walk-${c.lang}">${esc(k.walk)}</label><output for="walk-${c.lang}">${esc(k.far)}</output><input id="walk-${c.lang}" type="range" min="0" max="100" step="1" value="0"></div></figure><p class="fine">${esc(k.note)}</p></li>`; };
  const min = (m) => (m ? t.min(Math.max(1, Math.round(m / 75))) : t.next);
  const price = (p) => (p ? (c.lang === 'en' ? `€${p}` : `${p}\u00a0€`) : t.free);
  const F = c.story('crownvirgin').photo.credit;
  return `<div class="pg"><div class="sky hero church">${top(c, page)}<div class="w"><div class="copy"><h1>${esc(t.h1).replace(/Санта-Марія/, '<span style="white-space:nowrap">$&</span>')}</h1><p class="lead">${nb(t.lead)}</p><div class="btns"><a class="btn" href="${c.game(page.id)}">${esc(t.play)}</a>${tour(c, t.tour, page.id)}</div></div>`
    + `<figure><img src="${c.img}facade-1000.webp" srcset="${c.img}facade-1000.webp 1000w, ${c.img}facade-1400.webp 1400w, ${c.img}facade-1800.webp 1800w" sizes="(min-width:1180px) 780px, (min-width:760px) 66vw, 118vw" width="1000" height="677" alt="${esc(c.story('santaMaria')[c.lang].name)}" fetchpriority="high"></figure></div></div>${facts(t, t.note)}`
    + `<main><section class="sec"><div class="w"><h2>${esc(t.stops)}</h2><p class="intro">${nb(t.stopsIntro)}</p><div class="walk"><figure class="plan">${plan({ stops: S, others, t })}<figcaption>${esc(t.plan)}</figcaption></figure><ol class="stops">${S.map(stop).join('')}</ol></div></div></section>`
    + `<section class="sec rest"><div class="w"><h2>${esc(t.moreTitle)}</h2><div class="groups">${page.more.map(([g, ids]) => `<section><h3>${esc(t.groups[g])}</h3><ul>${ids.map(say).map((s) => `<li><b>${esc(s.title)}.</b> ${nb(s.short[0])}</li>`).join('')}</ul></section>`).join('')}</div></div></section>`
    + `<section class="sec"><div class="w"><h2>${esc(t.before)}</h2><div class="two"><div><h3>${esc(t.tickets)}</h3><dl class="rows">${t.ticketRows.map((r, i) => `<div><dt>${nb(r)}</dt><dd>${price(page.prices[i])}</dd></div>`).join('')}</dl><p class="fine">${esc(t.audio)}</p></div><div><h3>${esc(t.foot)}</h3><ul class="rows">${page.walks.map(([k, m]) => `<li><span>${nb(t.ways[k])}</span><b>${esc(min(m)).replace(' ', '\u00a0')}</b></li>`).join('')}</ul></div></div></div></section>`
    + game(c, t, 'nave', page.id, 0.5625) + faq(t) + '</main>' + foot(c, page, [[w.from, F, w.cut], ...S.filter((s) => !s.crown && s.credit).map((s) => [s.name, s.credit])]) + '</div>';
}

export function liner(c, page) {
  const t = page.t, w = W[c.lang], view = c.view, day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString(c.lang === 'en' ? 'en-GB' : c.lang, { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const stage = (v) => { const R = view[v], P = R.route.map((p) => p.map(([x, y]) => `${(x * R.w).toFixed(0)} ${(y * R.h).toFixed(0)}`).join('L')).map((d) => `M${d}`); return P; };
  const dots = (v) => Object.entries(view[v].dots).map(([n, [x, y, l]]) => `<a class="dot${['', ' l', ' u', ' d'][l || 0]} ${v}" href="#stop-${n}" style="left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;--d:${(0.9 + n * 0.36).toFixed(1)}s" aria-label="${n}. ${esc(t.labels[n])}">${n}<span>${esc(t.labels[n])}</span></a>`).join('');
  const lines = (v) => { const P = stage(v).join(''); return `<svg class="${v}" viewBox="0 0 ${view[v].w} ${view[v].h}" preserveAspectRatio="none" aria-hidden="true"><path class="c1 draw" pathLength="1" d="${P}"/><path class="c2 draw" pathLength="1" d="${P}"/></svg>`; };
  const leg = (s) => { const [name, text, more] = t.s[s.key], mark = s.n ? `<span class="mark">${s.n}</span>` : '<span class="mark small"></span>';
    return `<li class="leg"${s.n ? ` id="stop-${s.n}"` : ''}><time datetime="${page.date}T${s.time}">${s.time}</time>${mark}<div class="txt"><h3>${esc(name)}</h3><p>${phone(nb(text))}</p>${more ? `<a class="go" href="${c.page(page.other, c.lang)}" data-page="basilica">${nb(more)}</a>` : ''}</div>${s.photo && page.pics[s.photo] ? `<div class="pic">${pic(c, page.pics[s.photo].file, name)}</div>` : ''}</li>`; };
  const list = (L) => `<ul>${L.map(([a, b]) => `<li><b>${esc(a)}</b>${nb(b)}</li>`).join('')}</ul>`;
  return `<div class="pg"><div class="sky hero city">${top(c, page)}<div class="box"><div class="copy"><h1>${esc(t.h1)}</h1><p class="when">${nb(t.when)}</p><p class="lead">${nb(t.lead)}</p><div class="btns"><a class="btn" href="#day">${esc(t.toDay)}</a></div></div>`
    + `<div class="stage"><picture><source media="(max-width:759px)" srcset="${c.img}city-tall-760.webp 760w, ${c.img}city-tall-1080.webp 1080w" sizes="100vw" width="1080" height="1180"><img src="${c.img}city-wide-2000.webp" srcset="${c.img}city-wide-1300.webp 1300w, ${c.img}city-wide-2000.webp 2000w" sizes="100vw" width="2000" height="1000" alt="${esc(t.picAlt)}" fetchpriority="high"></picture>${lines('wide')}${lines('tall')}${dots('wide')}${dots('tall')}<b class="ship wide" style="left:${view.wide.ship[0] * 100}%;top:${view.wide.ship[1] * 100}%">${esc(t.terminal)}</b><b class="ship tall" style="left:${view.tall.ship[0] * 100}%;top:${view.tall.ship[1] * 100}%">${esc(t.terminal)}</b></div></div></div>${facts(t)}`
    + `<main><section class="sec" id="day"><div class="w"><h2>${esc(t.dayTitle)}</h2><p class="intro">${nb(t.dayIntro)}</p><ol class="day">${page.stops.map(leg).join('')}</ol></div></section>`
    + `<section class="sec doors"><div class="w"><h2>${esc(t.doorsTitle)}</h2><div class="two"><div class="door"><h3>${doorOpen}${esc(t.open)}</h3>${list(t.openList)}</div><div class="door"><h3>${doorShut}${esc(t.shut)}</h3>${list(t.shutList)}</div></div><p class="tip">${esc(t.doorsTip)}</p></div></section>`
    + `<section class="sec"><div class="w two" style="margin-top:0"><div class="ways"><h2>${esc(t.wayTitle)}</h2><ul>${t.way.map(([a, b]) => `<li><b>${esc(a)}</b>${nb(b)}</li>`).join('')}</ul></div><div><h2>${esc(t.shortTitle)}</h2><p style="margin-top:1rem;max-width:48ch">${nb(t.short)}</p></div></div></section>`
    + game(c, t, 'tuk', '', 0.525) + faq(t)
    + `<section class="sec ships" style="padding-top:0"><div class="w"><h2>${esc(t.shipsTitle)}</h2><p class="intro">${esc(t.shipsText)}</p><ul class="rows">${page.ships.map(([d, n, h]) => `<li><span><b>${esc(n)}</b>, ${esc(day(d))}</span><b>${esc(h)}</b></li>`).join('')}</ul></div></section></main>`
    + foot(c, page, Object.values(page.pics).map((p) => [p.name[c.lang] || p.name.en, p.credit]), true) + '</div>';
}

export const body = (c, page) => (page.kind === 'place' ? church : liner)(c, page);

// what search engines and messengers read
export function data(c, page, url) {
  const t = page.t, crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: c.name, item: c.root }, { '@type': 'ListItem', position: 2, name: t.h1, item: url }] };
  const at = { '@type': 'PostalAddress', streetAddress: 'Plaza de Santa María 1', postalCode: '03001', addressLocality: 'Alicante', addressCountry: 'ES' };
  const main = page.kind === 'place' ? { '@type': ['Church', 'TouristAttraction'], name: t.h1, description: t.desc, url, image: c.share, address: at, geo: { '@type': 'GeoCoordinates', latitude: page.geo[0], longitude: page.geo[1] }, telephone: page.phone, isAccessibleForFree: false, openingHoursSpecification: page.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes })) }
    : { '@type': 'TouristTrip', name: t.title, description: t.desc, url, image: c.share, itinerary: { '@type': 'ItemList', itemListElement: page.stops.filter((s) => s.n).map((s) => ({ '@type': 'ListItem', position: s.n, item: { '@type': 'TouristAttraction', name: t.s[s.key][0] } })) } };
  return { '@context': 'https://schema.org', '@graph': [main, crumbs] };
}
