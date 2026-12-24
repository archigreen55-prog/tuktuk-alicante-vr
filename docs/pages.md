# Pages for Google

People look for "msc divina alicante" or "basilica santa maria alicante" and should find a page of ours, and from it the way into the game or to a real tour.
Each page is one file with its own words in `tools/pages/`, and stands on the site in Spanish, English and German. **No page goes on the site without the owner's yes.**

| What | Where |
| --- | --- |
| a place (what to see, hours, prices, ways) | `tools/pages/basilica.mjs`; the texts of the things come from `data/stories.json` by id |
| a call of a ship (the day hour by hour, open and shut doors) | `tools/pages/calls/<ship>.mjs`, one file each; the first one, a public holiday with words of its own, is `tools/pages/msc-divina.mjs` |
| the words that all calls share, the photos, the ports | `tools/pages/liner.mjs` |
| opening hours by weekday (0 is a public holiday) | `tools/pages/doors.mjs`; a page asks it what is open on its date |
| the look, the drawings, the parts of a page | `page.css`, `draw.mjs`, `template.mjs`, `page.js` |
| the walk over the picture of the town | `city-view.json` (every leg between two points, projected for the wide and the tall picture, and its metres along the streets), `view.mjs` joins them and keeps numbers and labels apart |
| pictures, the font (Alegreya Sans, OFL), `share-<page>.jpg` 1200x630 for messengers | `assets/pages/` |

```
node tools/build-pages.mjs --out <folder>       # the pages with their addresses, hreflang, data for Google and sitemap.xml
node tools/build-pages.mjs --sample <folder>    # the same as pieces for a private preview, with Ukrainian
node tools/test-pages.mjs                       # builds them and reads them back
```

The name of the game, its address and the WhatsApp number come from `src/config.js`. Without a number there is no tour button.

A new page needs, before anything is written:

- hours and prices from the place itself or from two sources that agree; the day they were looked at goes into `checked` and into the note on the page;
- for a ship: the date and the hours from two schedules, the weekday, public holidays, what is shut on that day, the port before and after;
- distances along the streets, 75 m a minute;
- photos with a free licence and their author in the footer;
- a line that the page is ours and not the shipping company's.

## A call of a ship

```js
export default call({
  slug: 'costa-pacifica', ship: 'Costa Pacifica', by: { es, en, de, uk }, date: '2027-04-05', port: ['09:00', '19:00'], variant: 1,
  before: ['malaga', date, from, to], after: ['valencia', date, from, to],
  walk: 'terminal pdm expl hall nicolas market lift castle lift beach pdm terminal',      // points of city-view.json in the order of the feet
  stops: [{ n: 1, key: 'expl', time: '09:40', m: 163, photo: 'carbonell' }, …],
  doors: ['castle', 'lift', …], sources: […], es: {…}, en: {…}, de: {…}, uk: {…},
});
```

- `time` is when the reader arrives; `m` is the walk to the next stop. The time of the last row is when he starts back, not when he is on board.
- `outside: true`: he only looks at it from the street, so the door may be shut. `at` puts the number of a stop on another point of the walk.
- `variant` 0, 1 or 2 chooses among the shared words, so that neighbours do not read the same.
- `holiday: true` gives the hours of a public holiday.

`node tools/test-pages.mjs` walks each day minute by minute: the metres against the streets, enough time at every stop, an open door on arrival, on board at least 40 minutes before the ship leaves. A new leg between two points needs its line and its metres in `city-view.json`.

Google does not like many pages that say the same. A new call is worth a page only if its day is really different: the hour, the weekday, the walk, the questions.
