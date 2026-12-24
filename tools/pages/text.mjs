// Words into HTML: escaped, numbers kept with their units, telephone numbers that can be tapped.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// numbers stay with their units: 40 minutes, 6 €, 1.2 km
const MONTH = 'enero|marzo|abril|diciembre|January|March|April|December|Januar|März|Dezember|січня|березня|квітня|грудня';
export const nb = (s) => esc(s).replace(new RegExp(`(\\d{1,2}\\.?) (?:(de) )?(${MONTH})(?: (de))?(?= (\\d{4}))? ?(\\d{4})?`, 'g'), (m) => m.trimEnd().replace(/ /g, '\u00a0') + (/ $/.test(m) ? ' ' : '')).replace(/(\d) (?=(€|%|°C|°F|km|m|min|Min\.|хв|minut|metr|Meter|кілом|метр|Uhr|horas|hours|Jahr|años|годин|хвилин)(?![a-zа-яіїє]*[-–]))/g, '$1\u00a0').replace(/(St\.|C\.) /g, '$1\u00a0').replace(/tuk-tuks?|тук-тук[а-яіїє]*/gi, '<span class="nw">$&</span>').replace(/(^|[^\d:])(\d{1,2}\.) (?=[A-ZÄÖÜ])/g, '$1$2\u00a0');
export const phone = (s) => s.replace(/\+34(?:[ \u00a0]\d{2,3}){3,4}/g, (n) => `<a href="tel:${n.replace(/[^+\d]/g, '')}" style="white-space:nowrap">${n.replace(/[ \u00a0]/g, '&nbsp;')}</a>`);
