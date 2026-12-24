// A page about a place in the town: the picture from the air with its numbers, what to find, one drawing that only this page has, hours, the way on.
// The words and the facts are in places/<id>.mjs, the drawings in blocks.mjs, the points of the picture in places-view.json (projected with the camera that took it).
import { esc, nb, phone } from './text.mjs'; import { top, facts, faq, game, foot } from './template.mjs'; import { SIDES, airView } from './view.mjs'; import { BLOCKS } from './blocks.mjs';

export const PLACES = {   // the names of the places in the lists "on foot from here"
  castle: { es: 'Castillo de Santa Bárbara', en: 'Santa Bárbara Castle', de: 'Burg Santa Bárbara', uk: 'Замок Санта-Барбара' },
  lift: { es: 'Ascensor del castillo', en: 'Lift to the castle', de: 'Aufzug zur Burg', uk: 'Ліфт до замку' },
  explanada: { es: 'Explanada de España', en: 'Explanada, the wavy promenade', de: 'Explanada, die Wellenpromenade', uk: 'Еспланада з хвилястою мозаїкою' },
  casaCarbonell: { es: 'Casa Carbonell', en: 'Casa Carbonell', de: 'Casa Carbonell', uk: 'Casa Carbonell' },
  santacruzbarrio: { es: 'Barrio de Santa Cruz', en: 'Santa Cruz, the white quarter', de: 'Santa Cruz, das weiße Viertel', uk: 'Санта-Крус, білий квартал' },
  mercado: { es: 'Mercado Central', en: 'Central Market', de: 'Zentralmarkt', uk: 'Центральний ринок' },
  nicolas: { es: 'Concatedral de San Nicolás', en: 'San Nicolás, the cathedral', de: 'San Nicolás, die Kathedrale', uk: 'Собор Сан-Ніколас' },
  townHall: { es: 'Ayuntamiento y la cota cero', en: 'Town Hall and the zero mark', de: 'Rathaus mit der Nullmarke', uk: 'Мерія з нульовою позначкою' },
  postiguet: { es: 'Playa del Postiguet', en: 'Postiguet Beach', de: 'Strand Postiguet', uk: 'Пляж Постігет' },
  luceros: { es: 'Plaza de los Luceros', en: 'Plaza de los Luceros', de: 'Plaza de los Luceros', uk: 'Площа Лусерос' },
  plazaDeToros: { es: 'Plaza de toros', en: 'Bullring', de: 'Stierkampfarena', uk: 'Арена для кориди' },
  marq: { es: 'MARQ, museo arqueológico', en: 'MARQ, the archaeological museum', de: 'MARQ, archäologisches Museum', uk: 'MARQ, археологічний музей' },
  sanFernando: { es: 'Castillo de San Fernando', en: 'San Fernando Castle', de: 'Burg San Fernando', uk: 'Замок Сан-Фернандо' },
  canalejas: { es: 'Parque de Canalejas', en: 'Canalejas Park and its giant fig trees', de: 'Canalejas-Park mit den Riesenfeigen', uk: 'Парк Каналехас із велетенськими фікусами' },
  sanFrancisco: { es: 'Calle de las Setas', en: 'Mushroom Street', de: 'Pilzstraße', uk: 'Вулиця грибів' },
  teatro: { es: 'Teatro Principal', en: 'Teatro Principal', de: 'Teatro Principal', uk: 'Театр Прінсіпаль' },
  caradelmoro: { es: 'Cara del Moro', en: 'The Moor’s Face', de: 'Das Gesicht des Mauren', uk: 'Обличчя мавра' },
  rambla: { es: 'Rambla de Méndez Núñez', en: 'The Rambla', de: 'Die Rambla', uk: 'Рамбла' },
  seneca: { es: 'Refugios de la Guerra Civil', en: 'Civil War shelters', de: 'Luftschutzkeller aus dem Bürgerkrieg', uk: 'Сховища громадянської війни' },
  santaMaria: { es: 'Basílica de Santa María', en: 'Basilica of Santa María', de: 'Basilika Santa María', uk: 'Базиліка Санта-Марія' },
  terminal: { es: 'Terminal de cruceros', en: 'Cruise terminal', de: 'Kreuzfahrtterminal', uk: 'Причал круїзних лайнерів' },
  station: { es: 'Estación de tren', en: 'Railway station', de: 'Bahnhof', uk: 'Залізничний вокзал' },
};
const WEEK = {
  es: { title: 'Horario', days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], shut: 'cerrado', now: 'Abierto ahora, hasta las {b}.', soon: 'Hoy abre a las {a}.', none: 'Hoy está cerrado.', done: 'Hoy ya ha cerrado.' },
  en: { title: 'Opening hours', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], shut: 'closed', now: 'Open now until {b}.', soon: 'Opens today at {a}.', none: 'Closed today.', done: 'Already closed for today.' },
  de: { title: 'Öffnungszeiten', days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], shut: 'geschlossen', now: 'Jetzt geöffnet bis {b} Uhr.', soon: 'Öffnet heute um {a} Uhr.', none: 'Heute geschlossen.', done: 'Für heute schon geschlossen.' },
  uk: { title: 'Години роботи', days: ['Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота', 'Неділя'], shut: 'зачинено', now: 'Зараз відчинено, до {b}.', soon: 'Сьогодні відчиняється о {a}.', none: 'Сьогодні зачинено.', done: 'На сьогодні вже зачинено.' },
};
// page.week: { days: seven lists of [from, to] in minutes, Monday first; shut: ['12-25'], short: { days: ['12-24', '2027-03-29'], hours: [[600, 840]] }, quiet: ['12-24'] (says nothing about today), alt: { from: '06-15', to: '09-15', days } }; the script lights today and says whether the door is open now
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const week = (c, page, t) => { const w = WEEK[c.lang], q = page.week; if (!q) return ''; return `<div class="week" data-week='${esc(JSON.stringify({ ...q, say: { now: w.now, soon: w.soon, none: w.none, done: w.done, shut: w.shut } }))}'><h3>${esc((t.week && t.week[0]) || w.title)}</h3><p class="today" data-now hidden></p><ol>${q.days.map((L, i) => `<li><b>${esc(w.days[i])}</b><span>${L.length ? L.map(([a, b]) => `${hm(a)}–${hm(b)}`).join('<br>') : esc(w.shut)}</span></li>`).join('')}</ol>${t.week && t.week[1] ? `<p class="fine">${phone(nb(t.week[1]))}</p>` : ''}</div>`; };
const K = {
  es: { rest: 'Seguir leyendo', before: 'Antes de ir', foot: 'A pie desde aquí', next: 'al lado', min: (n) => `${n} min`, faq: 'Preguntas frecuentes', from: 'Así se ve desde el aire en nuestro juego', map: 'Las paradas, vistas desde el aire', tour: 'Pide un tour en tuk-tuk', ships: '¿Llegas en crucero?', shipsText: (n) => (n > 1 ? 'Estas escalas pasan por aquí. El día está pensado hora a hora:' : 'Esta escala pasa por aquí. El día está pensado hora a hora:'), more: 'Ver la página' },
  en: { rest: 'Read the rest', before: 'Before you go', foot: 'On foot from here', next: 'next door', min: (n) => `${n} min`, faq: 'Questions people ask', from: 'How it looks from the air in our game', map: 'The stops, seen from the air', tour: 'Ask for a tuk-tuk tour', ships: 'Coming on a cruise?', shipsText: (n) => (n > 1 ? 'These calls come past here. We have planned each day hour by hour:' : 'This call comes past here. We have planned the day hour by hour:'), more: 'See the page' },
  de: { rest: 'Weiterlesen', before: 'Bevor du losgehst', foot: 'Zu Fuß von hier', next: 'nebenan', min: (n) => `${n} Min.`, faq: 'Häufige Fragen', from: 'So sieht es in unserem Spiel aus der Luft aus', map: 'Die Stationen aus der Luft', tour: 'Tuk-Tuk-Tour anfragen', ships: 'Kommst du mit dem Schiff?', shipsText: (n) => (n > 1 ? 'Diese Anläufe kommen hier vorbei. Jeder Tag ist Stunde für Stunde geplant:' : 'Dieser Anlauf kommt hier vorbei. Der Tag ist Stunde für Stunde geplant:'), more: 'Zur Seite' },
  uk: { rest: 'Читати далі', before: 'Перед тим як іти', foot: 'Пішки звідси', next: 'поруч', min: (n) => `${n} хв`, faq: 'Що питають найчастіше', from: 'Так це видно з повітря в нашій грі', map: 'Зупинки з повітря', tour: 'Запитати про тур на тук-туку', ships: 'Приїздиш лайнером?', shipsText: (n) => (n > 1 ? 'Ці лайнери проходять тут. Кожен день розписано по годинах:' : 'Цей лайнер проходить тут. День розписано по годинах:'), more: 'Відкрити сторінку' },
};

export function place(c, page) {
  const t = page.t, k = K[c.lang], shot = page.air || c.slug, credits = [], day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString(c.lang === 'en' ? 'en-GB' : c.lang, { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
  // until: { gold: '2027-05-02' } takes a stop away after its last day
  // a stop is either a story of the game (by its id) or the page's own words: own[id] = [label, title, text, more]; titles[id] = another title for a story
  const S = page.stops.filter((id) => !page.until || !(page.until[id] < new Date().toISOString().slice(0, 10))).map((id, i) => {
    const own = t.own && t.own[id], s = own ? null : c.story(id), q = s && s[c.lang]; if (s && !q) throw new Error(`${page.id}: ${id} has no ${c.lang}, write it in own`);
    const key = page.pics && id in page.pics ? page.pics[id] : id, pic = key && c.hasStory(key) ? c.photo(key) : null, title = own ? own[1] : (t.titles && t.titles[id]) || q.title || q.name; if (pic) credits.push([title, pic.credit]);
    return { id, n: i + 1, label: own ? own[0] : t.labels[id], title, text: [].concat(own ? own[2] : q.short.join(' ')), more: own ? [].concat(own[3] || []) : (page.brief || []).includes(id) ? [] : q.long || [], pic, to: page.to && c.has(page.to[id]) ? page.to[id] : null };
  });
  const V = airView(c.air[shot] || { pts: {} }, S), num = (s, cls = '') => { const p = V.dots[s.id]; return p ? `<a class="dot ${cls || SIDES[V.side[s.id]] || ''}" href="#stop-${s.n}" data-stop="${s.n}" style="left:${(p[0] * 100).toFixed(1)}%;top:${(p[1] * 100).toFixed(1)}%" aria-label="${s.n}. ${esc(s.label)}">${s.n}${cls ? '' : `<span>${esc(s.label)}</span>`}</a>` : ''; };
  const lines = V.lines.length ? `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${V.lines.map(([id, L]) => `<path class="c1 draw" pathLength="1" d="${L}"/><path class="c2 draw ${id}" pathLength="1" d="${L}"/>`).join('')}</svg>` : '';
  const shotImg = (sizes, alt, eager) => `<img src="${c.img}air-${shot}.webp" srcset="${c.img}air-${shot}-640.webp 640w, ${c.img}air-${shot}.webp 1200w" sizes="${sizes}" width="1200" height="1200" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
  const stop = (s) => `<li class="stop${s.pic ? '' : ' plain'}" id="stop-${s.n}" data-n="${s.n}"${page.until && page.until[s.id] ? ` data-until="${page.until[s.id]}"` : ''}>${s.pic ? `<div class="pic"><img src="${s.pic.src}" width="640" height="480" alt="${esc(s.title)}" loading="lazy" decoding="async"></div>` : ''}<div><h3><span class="num">${s.n}</span>${nb(s.title)}</h3>${s.text.map((p) => `<p>${phone(nb(p))}</p>`).join('')}${s.more.length ? `<details><summary>${esc(k.rest)}</summary>${s.more.map((p) => `<p>${nb(p)}</p>`).join('')}</details>` : ''}${s.to ? `<a class="go" href="${c.page(s.to, c.lang)}">${esc(k.more)}</a>` : ''}</div></li>`;
  const min = (m) => (m ? k.min(Math.max(1, Math.round(m / 75))) : k.next).replace(' ', '\u00a0');
  const walks = page.walks.map(([id, m, up]) => { const name = nb(PLACES[id][c.lang]), u = c.has(id) && c.page(id, c.lang); return `<li><span>${u ? `<a href="${u}">${name}</a>` : name}</span><b>${esc(up ? k.min(up).replace(' ', '\u00a0') : min(m))}</b></li>`; }).join('');
  const lead = page.first === 'block';   // the drawing comes before the stops
  const block = page.block ? BLOCKS[page.block.kind].html(c, page, t.block) : '', ships = c.ships(page.pass || []);
  return `<div class="pg"><div class="sky hero air">${top(c, page)}<div class="box"><div class="copy"><h1>${nb(t.h1)}</h1><p class="lead">${nb(t.lead)}</p><div class="btns"><a class="btn" href="#${lead ? 'own' : 'see'}">${esc(t.go)}</a>${c.tour(page.id) ? `<a class="btn line" href="${esc(c.tour(page.id))}" data-tour><span>${nb(k.tour)}</span></a>` : ''}</div></div>`
    + `<figure class="scene">${shotImg('(min-width:760px) min(58vw, 860px), 100vw', t.alt, true)}${lines}${S.map((s) => num(s)).join('')}<figcaption>${esc(k.from)}</figcaption></figure></div></div>${facts(t, t.note)}`
    + `<main>${lead ? block : ''}<section class="sec" id="see"><div class="w"><h2>${nb(t.stops)}</h2><p class="intro">${nb(t.stopsIntro)}</p><div class="walk"><figure class="plan aerial"><div>${shotImg('370px', k.map)}${lines.replace(/ draw/g, '')}${S.map((s) => num(s, 'small')).join('')}</div></figure><ol class="stops">${S.map(stop).join('')}</ol></div></div></section>`
    + (lead ? '' : block)
    + `<section class="sec"><div class="w"><h2>${esc(k.before)}</h2>${week(c, page, t)}<div class="two"><div><h3>${esc(t.rows[0])}</h3><dl class="rows">${t.rows[1].map(([a, b]) => `<div><dt>${nb(a)}</dt><dd>${phone(nb(b))}</dd></div>`).join('')}</dl>${t.rows[2] ? `<p class="fine">${phone(nb(t.rows[2]))}</p>` : ''}</div><div><h3>${esc(k.foot)}</h3><ul class="rows">${walks}</ul></div></div></div></section>`
    + game(c, { game: t.game[0], gameText: (g) => t.game[1].replace('{g}', g), play: t.game[2], gameAlt: t.game[3], tour: k.tour }, page.shot || `game-${c.slug}`, page.id, 0.5625) + faq({ faqTitle: k.faq, faq: t.faq })
    + (ships.length ? `<section class="sec ships" style="padding-top:0"><div class="w"><h2>${esc(k.ships)}</h2><p class="intro">${esc(k.shipsText(ships.length))}</p><ul class="rows">${ships.map(([d, n, h, id]) => `<li><span><a href="${c.page(id, c.lang)}">${esc(n)}</a>, ${nb(day(d))}</span><b>${esc(h)}</b></li>`).join('')}</ul></div></section>` : '')
    + '</main>' + foot(c, page, credits, true) + '</div>';
}
