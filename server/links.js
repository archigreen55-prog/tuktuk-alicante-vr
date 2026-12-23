// The addresses on the printed cards: https://<this worker>/q/<card>. Paper cannot be changed, this table can: a card leads where the line below says, from the next
// deploy of the worker on. The name of a card is <where it lies>-<its language> and is also what the counter remembers (?from=, src/count.js): tuk = in the
// tuk-tuk, port = at the ship. A new card = a new line; never remove one that has been printed.
const game = (from, lang) => `/?from=${from}&lang=${lang}`;
export const CARDS = Object.fromEntries(['tuk', 'port'].flatMap((place) => ['es', 'en', 'de'].map((lang) => [`${place}-${lang}`, game(`${place}-${lang}`, lang)])));

// where a card leads: [its name or 'other', the address]; an unknown card still opens the game
export function follow(id) { const c = String(id || '').toLowerCase(); return Object.hasOwn(CARDS, c) ? [c, CARDS[c]] : ['other', '/']; }
