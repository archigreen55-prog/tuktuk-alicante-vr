// What is on in the town (0.78.0): data/events.json by the date. The same answer hangs on the poster columns (src/city/real/kiosk.js), stands on their card
// (src/ui/placeDetail.js) and is read aloud. An event comes by itself some days before it begins and goes by itself when it is over. No DOM here:
// tools/test-agenda.mjs runs this file in Node.
//   { id, icon, poster, from, to: 'YYYY-MM-DDTHH:MM' by the clock of Alicante, days: how long before it hangs, story: its place on the map,
//     cartel: { title, date, lines }: the Spanish words of the poster, uk, en, es, de: { name, when, place, text: [sentence, ...] }, sources: [{ title, url }] }
export const FACES = 3;   // posters on a column

// the clock of Alicante wherever the phone is; such strings are compared as they are
export function madrid(d = new Date()) { const p = {}; for (const q of new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d)) p[q.type] = q.value; return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;   // the number of the day
// a feast of a few days goes before an exhibition that hangs for months; of two exhibitions first the one that closes first
const LONG = 40, long = (e) => +(day(e.to) - day(e.from) > LONG), by = (k) => (a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0), order = (a, b) => long(a) - long(b) || by(long(a) ? 'to' : 'from')(a, b);

export class Agenda {
  // at: a fixed moment instead of the clock (?day=2027-01-08T12:00, the tests)
  constructor(data, at = null) { this.days = data.days ?? 14; this.events = [...data.events].sort(order); this.at = /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(at || '') ? (at.length > 10 ? at : at + 'T12:00') : null; this.said = null; }
  get now() { return this.at || madrid(); }
  first(e) { return day(e.from) - (e.days ?? this.days); }   // the day on which it is put up
  current(now = this.now) { return this.events.filter((e) => now <= e.to && day(now) >= this.first(e)); }
  later(now = this.now) { return this.events.filter((e) => day(now) < this.first(e)).sort(by('from')); }
  // three posters: the nearest events, then the map of the centre and the ride through the town
  faces(now = this.now) { return [...this.current(now), 'map', 'tuk', 'map'].slice(0, FACES); }
  // how long there is to wait: whole days, 0 today, -1 while it goes on
  wait(e, now = this.now) { return now >= e.from ? -1 : day(e.from) - day(now); }
  // the card and the voice in a language; t: the words of the interface
  text(lang, t) {
    const now = this.now, key = `${lang} ${now}`; if (this.said && this.said.key === key) return this.said; const rel = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
    const line = (e) => { const q = e[lang] || e.en, n = this.wait(e, now); return { id: e.id, event: e, icon: e.icon, name: q.name, when: q.when, place: q.place, text: q.text, story: e.story, sources: e.sources, now: n < 0, soon: n < 0 ? t('ag.now') : rel.format(n, 'day'), head: `${q.name}. ${q.when}.` }; };
    const events = this.current(now).map(line), later = this.later(now).map(line), one = events[0], none = t('ag.none');
    return (this.said = { key, lang, name: t('ag.name'), title: t('ag.title'), sub: one ? `${one.icon} ${one.name}` : '', fact: one ? '' : none, long: [], events, later, say: one ? events.flatMap((e) => [e.head, ...e.text]) : [none] });
  }
}
