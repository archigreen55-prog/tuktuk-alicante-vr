// The addresses on the printed cards: <address of the game>/q/<card>, answered by functions/q/[card].js on the game's own address and by worker.js on the server's.
// Paper cannot be changed, this table can: a card leads where the line below says, from the next release on. The name of a card is <where it lies>-<its language>
// and is also what the counter remembers (?from=, src/count.js): tuk = in the tuk-tuk, port = at the ship. A new card = a new line; never remove one that has been printed.
import { FLEET, linkWord } from '../src/vehicle/fleet.js';

export const SERVER = 'https://crazy-tuk.archigreen55.workers.dev';   // the Worker: rooms, town, table, sums; the same as "live" in data/races/index.json
const GAME = '/play', game = (from, lang) => `${GAME}?from=${from}&lang=${lang}`;   // straight into the game, not to the landing page at the root: every step more loses guests
export const CARDS = Object.fromEntries(['tuk', 'port'].flatMap((place) => ['es', 'en', 'de'].map((lang) => [`${place}-${lang}`, game(`${place}-${lang}`, lang)])));

// where a card leads: [its name or 'other', the address]; an unknown card still opens the game
export function follow(id) { const c = String(id || '').toLowerCase(); return Object.hasOwn(CARDS, c) ? [c, CARDS[c]] : ['other', GAME]; }
// a driver's short address on the address of the game (_redirects: /alicante-tours-nl opens the game on his vehicle) sends his guests here with ?from=drv-<his word>
export const DRIVERS = FLEET.map((c) => `drv-${linkWord(c.brand)}`);
// what the counter takes for ?from=: a card, 'page', the landing page (tools/landing/page.js), 'google', the pages about places and ships (docs/pages.md), or a driver's link
export const isSource = (id) => id === 'page' || id === 'google' || DRIVERS.includes(id) || Object.hasOwn(CARDS, id);
