// Site settings the owner fills in by hand (no build step: plain values).

// The name of the game, and the city after it when the name does not say it itself ('' = it does): "Crazy Tuk: Alicante". Not by hand: node tools/set-name.mjs writes it
// here and into the pages that are no modules (index.html, landing, manifest, sw.js, 404.html, stats.html); tools/test-address.mjs compares them.
export const GAME = { name: 'Alicantuk', city: '' };
export const fullName = ({ name, city } = GAME) => (city ? `${name}: ${city}` : name);

// The address of the game for everybody, without a slash at the end ('https://name.pages.dev', docs/address.md): links to friends lead there from every public copy.
// Empty = every copy gives its own address. Not by hand: node tools/set-site.mjs <address> writes it here and into the previews for messengers.
export const SITE = '';
// a link to give away; hash: '#k=<room>', '#t=<town>', '#r=<race>'. A private copy or a developer's machine always gives itself
export function shareUrl(hash, at = location, site = SITE) {
  return (site && /\.(github\.io|workers\.dev|pages\.dev)$/.test(at.hostname) ? `${site}/` : `${at.origin}${at.pathname}`) + hash;
}

export const BOOKING = {
  // WhatsApp Business number for the "Book the real tour" button (src/ui/bookButton.js): international format, digits only, no "+" (for example '34600123456').
  // Only a business number, never a private one. Empty = there is no such button anywhere in the game.
  whatsapp: '',
  // who drives the real tour: the name of the company and its tax number, for the line under the button (the game only shows the tour and passes the guest on).
  // Empty = no line; the owner gives them together with the number
  company: '', nif: '',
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
// the link for the button, or null while the number is not set; place: the name of what he has just read about
export function bookingLink(lang = 'en', place = '') {
  const n = String(BOOKING.whatsapp || '').replace(/\D/g, ''), say = (o) => o[lang] || o.en;
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(say(BOOKING.text) + (place ? `. ${say(BOOKING.see)}${place}` : ''))}`;
}
