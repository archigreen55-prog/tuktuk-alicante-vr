// The tuk-tuks of real drivers (0.90.0): one row each, so that a driver can ride his own vehicle and send the game to a colleague.
// Data only (no three.js): the links, the physics and the tools read it too. How to add one more: docs/fleet.md. A name or a logo only with the consent of its owner.
// The ORDER travels in the challenge links and to the server: add rows only at the end, never remove one, never rename an id.
//   id      the key of the vehicle, for ever
//   base    the model it is built on: a key of MODELS in tuktuk.js ('gt' = the electric tour tuk-tuk with three rows of seats, gt.js;
//           'euro' = the open one with a board across the back, euro.js, which takes only `body` and `plate` from its row)
//   brand   the name written on it; the garage shows the same name
//   plate   what stands on its number plate while the player has typed no name of their own; never a real number; `\n` makes two lines
//   body, canvas, hide   the paint, the roof and the cover of the spare wheel, the seats
//   art     what the emblem looks like: sky (its colours from the top down), ink (the letters), small (the line under the name)
// the word of a driver's link: the name written on his vehicle, in small latin letters with hyphens: 'Alicante Tours NL' -> 'alicante-tours-nl'
export const linkWord = (brand) => brand.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const FLEET = [
  // consent of the driver, passed on by the owner of the game, 24.12.2026
  { id: 'blanco', base: 'gt', brand: 'Alicante Tours NL', plate: 'MARK', body: 0xf2f3f4, canvas: 0xe9e4c2, hide: 0x9c5a43, art: { sky: ['#0f9aa8', '#7cc7a4', '#f6b545', '#ee7a2f'], ink: '#12333d', small: 'TUK TUK · ALICANTE' } },
  // consent of the company (its name, logo and phone in the game), passed on by the owner of the game, 26.12.2026
  { id: 'vamos', base: 'euro', brand: 'Vamos City Tour', plate: 'VAMOS CITY\nRAOUF', body: 0xf2f3f4 },
];
// what the physics must know about a model: m ahead of the driver's hip to one more collision circle, because the front wheel stands farther ahead than in the game's own tuk-tuk
const NOSE = { gt: 1.0 };

export const fleetCar = (id) => FLEET.find((f) => f.id === id) || null;
export const noseOf = (id) => { const f = fleetCar(id); return f ? NOSE[f.base] || 0 : 0; };
