// Site settings the owner fills in by hand (no build step: plain values).

// The name of the game, and the city after it when the name does not say it itself ('' = it does): "Crazy Tuk: Alicante". Not by hand: node tools/set-name.mjs writes it
// here and into the pages that are no modules (index.html, manifest, sw.js, 404.html, stats.html) and builds the landing page again; tools/test-address.mjs compares them.
export const GAME = { name: 'Alicantuk', city: '' };
export const fullName = ({ name, city } = GAME) => (city ? `${name}: ${city}` : name);

// The address for everybody, without a slash at the end ('https://name.pages.dev', docs/address.md): the landing page is at its root and the game at /play (_redirects).
// Links to friends lead there from every public copy. Empty = every copy gives its own address. Not by hand: node tools/set-site.mjs <address> writes it here, into the
// previews for messengers and into the landing page.
export const SITE = 'https://alicantuk.pages.dev';
// the proof for Google Search Console that the site is the owner's (its "HTML tag" way), put on the home page of the site. Google reads it again now and then: keep it
export const GOOGLE_VERIFY = 'oABZCVOrVKMAcYLcTz749kGCL0JKczl9wrzakSBKpts';
const PUBLIC = /\.(github\.io|workers\.dev|pages\.dev)$/, LOCAL = /^(localhost|127\.0\.0\.1)$/;
// a link to give away; hash: '#k=<room>', '#t=<town>', '#r=<race>'. A private copy or a developer's machine always gives itself
export function shareUrl(hash, at = location, site = SITE) {
  return (site && PUBLIC.test(at.hostname) ? `${site}/play` : `${at.origin}${at.pathname}`) + hash;
}
// The landing page in his language, or null where there is none beside the game: GitHub Pages while SITE is empty, a private copy.
// from: the printed card he came with ('' = none); see: places he has seen, by the ids of their stories; ticket: straight to the ticket of the real tour
export function sitePage(lang = 'en', { from = '', see = [], ticket = false } = {}, at = location, site = SITE) {
  const root = site && !LOCAL.test(at.hostname) ? site : at.pathname === '/play' ? at.origin : null;
  return root && `${root}/${lang}?game=${from || 1}${see.length ? `&see=${see.join(',')}` : ''}${ticket ? '#tour' : ''}`;
}

export const BOOKING = {
  // WhatsApp Business number for the "Book the real tour" button (src/ui/bookButton.js): international format, digits only, no "+" (for example '34600123456').
  // Only a business number, never a private one. Empty = there is no such button anywhere in the game.
  whatsapp: '',
  // who drives the real tour: the name of the company and its tax number, for the line under the button (the game only shows the tour and passes the guest on).
  // Empty = no line; the owner gives them together with the number
  company: '', nif: '',
  // the tours of that company as the ticket offers them: the length in minutes and the price in euros, with per: 'tuk' (for the whole tuk-tuk) or 'person' when it should be said which.
  // The price depends only on the length and the company (the owner, 24.12.2026). Empty = the guest says how long, the company answers with the price
  tours: [],   // [{ min: 60, price: 0, per: 'tuk' }]
  // further companies that sell tours of their own, each written like this: { company, nif, whatsapp, tours }
  more: [],
  // the message the player's WhatsApp opens with, by language; the name of the game in it tells the company where the guest comes from
  text: {
    uk: `Хочу справжній тур після гри ${GAME.name}`,
    en: `I want the real tour after playing ${GAME.name}`,
    es: `Quiero el tour real después de jugar a ${GAME.name}`,
    de: `Ich habe ${GAME.name} gespielt und möchte die echte Tour machen`,
  },
  // what is added when he comes from the card of a place; the name after it is the Spanish one, which the company knows
  see: { uk: 'Хочу побачити: ', en: 'I would like to see: ', es: 'Quiero ver: ', de: 'Ich möchte sehen: ' },
};
const digits = (b) => String(b.whatsapp || '').replace(/\D/g, '');
// the ticket on the landing page is there once all three are known: who sells the tour has to stand beside it
export const hasTicket = (b = BOOKING) => !!(digits(b) && b.company && b.nif);
// the link straight into WhatsApp, or null while the number is not set; place: the name of what he has just read about
export function bookingLink(lang = 'en', place = '') {
  const n = digits(BOOKING), say = (o) => o[lang] || o.en;
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(say(BOOKING.text) + (place ? `. ${say(BOOKING.see)}${place}` : ''))}`;
}
