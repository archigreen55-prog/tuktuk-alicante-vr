// Which doors are open on a day: the hours of the places by weekday, as the places themselves or the city give them (looked at on 24 December 2026; the table with the sources is docs/pages.md).
// days: 1 Monday … 7 Sunday, 0 a public holiday (like a Sunday unless it is said otherwise); minutes from midnight
const h = (s) => s.split(' ').map((r) => r.split('-').map((t) => { const [a, b] = t.split(':'); return +a * 60 + +(b || 0); }));
const every = (list, s) => Object.fromEntries(list.map((d) => [d, h(s)]));
const FREE = { es: 'gratis', en: 'free', de: 'Eintritt frei', uk: 'безплатно' }, ALL = [0, 1, 2, 3, 4, 5, 6, 7];
export const DOORS = {
  castle: { name: { es: 'Castillo de Santa Bárbara', en: 'Santa Bárbara Castle', de: 'Burg Santa Bárbara', uk: 'Замок Санта-Барбара' }, days: every(ALL, '10-20'), note: FREE },
  // the last ride up is 40 minutes before the castle closes
  lift: { name: { es: 'Ascensor del castillo', en: 'The lift to the castle', de: 'Aufzug zur Burg', uk: 'Ліфт до замку' }, days: every(ALL, '10-19:20'), say: { es: '2,70 € ida y vuelta, última subida a las 19:20', en: '€2.70 there and back, last ride up at 19:20', de: '2,70 € hin und zurück, letzte Fahrt nach oben um 19:20 Uhr', uk: '2,70 € туди й назад, останній підйом о 19:20' } },
  maria: { name: { es: 'Basílica de Santa María', en: 'Basilica of Santa María', de: 'Basilika Santa María', uk: 'Базиліка Санта-Марія' }, days: { ...every([1, 2, 3, 4, 5, 6], '10-19'), ...every([0, 7], '14-19') }, note: { es: '6 € con audioguía', en: '€6 with the audio guide', de: '6 € mit Audioguide', uk: '6 € з аудіогідом' } },
  nicolas: { name: { es: 'San Nicolás', en: 'San Nicolás', de: 'San Nicolás', uk: 'Сан-Ніколас' }, days: { ...every([1, 2, 3, 4, 5, 6], '8:30-13'), ...every([0, 7], '8:30-13:45') }, say: { es: 'para rezar, gratis hasta las 13:00; de visita, 8 €, desde las 10:30, y la nave central de 13:00 a 17:00', en: 'for prayer, free until 13:00; for a visit, €8, from 10:30, and the central nave from 13:00 to 17:00', de: 'zum Beten kostenlos bis 13 Uhr; zur Besichtigung, 8 €, ab 10:30 Uhr, das Hauptschiff von 13 bis 17 Uhr', uk: 'помолитися безплатно до 13:00; на огляд, 8 €, з 10:30, а головна нава з 13:00 до 17:00' }, sunday: { es: 'misas a las 9, 10, 11, 12 y 13 h; de visita, 8 €, desde las 13:30', en: 'Mass at 9, 10, 11, 12 and 1 o’clock; for a visit, €8, from 13:30', de: 'Messen um 9, 10, 11, 12 und 13 Uhr; zur Besichtigung, 8 €, ab 13:30 Uhr', uk: 'меси о 9, 10, 11, 12 і 13 годині; на огляд, 8 €, з 13:30' } },
  market: { name: { es: 'Mercado Central', en: 'Central Market', de: 'Zentralmarkt', uk: 'Центральний ринок' }, days: { ...every([1, 2, 3, 4, 5], '7-14:30'), ...every([6], '7-15') } },
  hall: { name: { es: 'Ayuntamiento, con la cota cero', en: 'Town Hall, with the zero mark', de: 'Rathaus, mit der Nullmarke', uk: 'Мерія з нульовою позначкою' }, days: every([1, 2, 3, 4, 5], '9-14') },
  maca: { name: { es: 'MACA, arte contemporáneo', en: 'MACA, contemporary art', de: 'MACA, zeitgenössische Kunst', uk: 'MACA, сучасне мистецтво' }, days: { ...every([2, 3, 4, 5, 6], '10-20'), ...every([0, 7], '10-14') }, note: FREE },
  race: { name: { es: 'Museo The Ocean Race', en: 'The Ocean Race Museum', de: 'Museum The Ocean Race', uk: 'Музей The Ocean Race' }, days: { ...every([3, 4], '10-16'), ...every([5, 6], '10-18'), ...every([0, 7], '10-14') }, note: FREE },
  marq: { name: { es: 'MARQ, museo arqueológico', en: 'MARQ, the archaeological museum', de: 'MARQ, archäologisches Museum', uk: 'MARQ, археологічний музей' }, days: { ...every([2, 3, 4, 5, 6], '10-19'), ...every([0, 7], '10-14') } },
  fogueres: { name: { es: 'Museo de Hogueras', en: 'Museum of the Hogueras', de: 'Museum der Hogueras', uk: 'Музей свята Hogueras' }, days: { ...every([2, 3, 4, 5], '10-13:30 17-19:30'), ...every([0, 6, 7], '10-13:30') }, note: FREE,
    // shut since the rains of October 2026 (alicante.es/es/node/714); take this line out when it opens again
    closed: { es: 'cerrado hasta nuevo aviso, visto el 24 de diciembre de 2026', en: 'shut until further notice, as of 24 December 2026', de: 'bis auf Weiteres geschlossen, Stand 24. Dezember 2026', uk: 'зачинено до окремого повідомлення, станом на 24 грудня 2026' } },
  shelters: { name: { es: 'Refugios de la Guerra Civil, visita guiada', en: 'Civil War shelters, guided tour', de: 'Luftschutzkeller aus dem Bürgerkrieg, Führung', uk: 'Сховища часів громадянської війни, екскурсія' }, days: every(ALL, '9-20'), say: { es: 'solo con guía, 4,95 €; la hora te la dan al reservar', en: 'only with a guide, €4.95; you get the time when you book', de: 'nur mit Führung, 4,95 €; die Uhrzeit bekommst du bei der Anmeldung', uk: 'лише з гідом, 4,95 €; годину скажуть, коли записуватимешся' } },   // a tour every day, but the hours change with the season
  teulada: { name: { es: 'Mercadillo de la calle Teulada', en: 'Street market on Calle Teulada', de: 'Straßenmarkt in der Calle Teulada', uk: 'Вуличний ринок на Calle Teulada' }, days: every([4, 6], '8-14') },
  stamps: { name: { es: 'Sellos y monedas, plaza del Ayuntamiento', en: 'Stamps and coins, Plaza del Ayuntamiento', de: 'Briefmarken und Münzen, Plaza del Ayuntamiento', uk: 'Марки й монети, Plaza del Ayuntamiento' }, days: every([0, 7], '9-14') },
  crafts: { name: { es: 'Artesanía, plaza de la Santísima Faz', en: 'Crafts, Plaza de la Santísima Faz', de: 'Kunsthandwerk, Plaza de la Santísima Faz', uk: 'Ремесла, Plaza de la Santísima Faz' }, days: every([0, 7], '10-15') },
  street: { name: { es: 'Playa, Explanada, Santa Cruz', en: 'Beach, Explanada, Santa Cruz', de: 'Strand, Explanada, Santa Cruz', uk: 'Пляж, Еспланада, Санта-Крус' }, days: every(ALL, '0-24'), say: { es: 'siempre', en: 'always', de: 'immer', uk: 'завжди' } },
  shops: { name: { es: 'Tiendas', en: 'Shops', de: 'Geschäfte', uk: 'Магазини' }, days: every([1, 2, 3, 4, 5, 6], '10-20'), say: { es: 'las pequeñas suelen cerrar a mediodía, más o menos de 14:00 a 17:00', en: 'small ones usually shut for lunch, from about 14:00 to 17:00', de: 'kleine machen mittags meist zu, etwa von 14 bis 17 Uhr', uk: 'малі зазвичай зачиняються на обід, приблизно з 14:00 до 17:00' }, shut: { es: 'Tiendas grandes', en: 'Big shops', de: 'Große Geschäfte', uk: 'Великі магазини' } },
};
const WEEK = { es: ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], en: ['', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'], de: ['', 'montags', 'dienstags', 'mittwochs', 'donnerstags', 'freitags', 'samstags', 'sonntags'], uk: ['', 'щопонеділка', 'щовівторка', 'щосереди', 'щочетверга', 'щоп’ятниці', 'щосуботи', 'щонеділі'] }, AND = { es: ' y ', en: ' and ', de: ' und ', uk: ' і ' };
const clock = (m, lang) => { const a = Math.floor(m / 60), b = String(m % 60).padStart(2, '0'); return lang === 'de' && b === '00' ? `${a}` : `${a}:${b}`; };
export const range = ([a, b], lang) => (lang === 'de' ? `${clock(a, lang)}–${clock(b, lang)} Uhr` : `${clock(a, lang)}–${clock(b, lang)}`);
export const weekday = (date) => new Date(date + 'T12:00:00Z').getUTCDay() || 7;
export const hours = (id, date, holiday) => DOORS[id].days[holiday ? 0 : weekday(date)] || null;
// the two lists of a page: what is open while the ship is in, and what is not, with the reason; the id is for the link to the page of the place
export function lists(ids, { date, port, holiday }, lang) {
  const open = [], shut = [], day = weekday(date), [from, to] = port.map((t) => { const [a, b] = t.split(':'); return +a * 60 + +b; });
  for (const id of ids) {
    const d = DOORS[id], H = hours(id, date, holiday), name = d.name[lang]; if (d.closed) { shut.push([name, d.closed[lang], id]); continue; }
    if (!H || !H.some(([a, b]) => Math.min(b, to) - Math.max(a, from) >= 30)) { const off = [1, 2, 3, 4, 5, 6, 7].filter((k) => !d.days[k]); shut.push([d.shut ? d.shut[lang] : name, off.length > 3 ? WEEK[lang][day] : off.map((k) => WEEK[lang][k]).join(AND[lang]), id]); continue; }
    if (day === 7 && d.sunday) { open.push([name, d.sunday[lang], id]); continue; }
    if (d.say) { open.push([name, d.say[lang], id]); continue; }
    const time = H.map((r) => range(r, lang)).join(AND[lang]);
    open.push([name, d.note ? `${time}, ${d.note[lang]}` : time, id]);
  }
  return { open, shut };
}
