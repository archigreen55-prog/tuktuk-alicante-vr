// What every drawing uses: the section, its heading, hours written out.
import { esc, nb, phone } from '../text.mjs';
export { esc, nb, phone };
export const sec = (cls, inner) => `<section class="sec own ${cls}" id="own"><div class="w">${inner}</div></section>`;
export const head = (b) => `<h2>${nb(b.title)}</h2>${b.intro ? `<p class="intro">${phone(nb(b.intro))}</p>` : ''}`;
export const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
export const json = (o) => esc(JSON.stringify(o));
