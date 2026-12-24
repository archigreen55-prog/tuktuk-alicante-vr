# Pages for Google

People look for "msc divina alicante" or "basilica santa maria alicante" and should find a page of ours, and from it the way into the game or to a real tour.
Each page is one file with its own words in `tools/pages/`, and stands on the site in Spanish, English and German. **No page goes on the site without the owner's yes.** The 29 pages of 24 December 2026 have it: they go out together with the game's own address.

| What | Where |
| --- | --- |
| a place (what to see, hours, prices, ways) | `tools/pages/places/<place>.mjs`, one file each; the basilica, the first one, is `tools/pages/basilica.mjs`; the texts of the things come from `data/stories.json` by id |
| the drawing a visitor can try on the page of a place | `tools/pages/blocks/<name>.mjs`: `html`, `css` and `js` of one drawing |
| the parts of a place page, the words they share | `tools/pages/place.mjs` |
| a call of a ship (the day hour by hour, open and shut doors) | `tools/pages/calls/<ship>.mjs`, one file each; the first one, a public holiday with words of its own, is `tools/pages/msc-divina.mjs` |
| the words that all calls share, the photos, the ports | `tools/pages/liner.mjs` |
| opening hours by weekday (0 is a public holiday) | `tools/pages/doors.mjs`; a page asks it what is open on its date |
| the look, the drawings, the parts of a page | `page.css`, `draw.mjs`, `template.mjs`, `text.mjs` (numbers kept with their units, telephone numbers that can be tapped) |
| what a stop of a ship says about its place and where it leads | `MORE` and `ROOMS` in `tools/pages/liner.mjs` |
| the walk over the picture of the town | `city-view.json` (every leg between two points, projected for the wide and the tall picture, and its metres along the streets), `view.mjs` joins them and keeps numbers and labels apart |
| pictures, the font (Alegreya Sans, OFL), `share-<page>.jpg` 1200x630 for messengers | `assets/pages/` |

```
node tools/build-pages.mjs --out <folder>       # the pages with their addresses, hreflang, data for Google and sitemap.xml
node tools/build-pages.mjs --sample <folder>    # the same as pieces for a private preview, with Ukrainian
node tools/build-pages.mjs --here               # into the repository itself: es/, en/, de/, sitemap.xml, robots.txt
node tools/test-pages.mjs                       # builds them and reads them back
```

While `SITE` in `src/config.js` is empty there are no pages in the repository. `tools/set-site.mjs` writes the address and builds them with it, so they go out in the same release as the address, and the ten places of the landing page get a link to their page. From then on run `--here` after a change of the stories, of the hours in `tools/pages/` or of the number: `test-pages` says when it has been forgotten. A stop with a last day leaves the page by itself on the phone; the next build takes it out of the file.

The name of the game, its address and the WhatsApp number come from `src/config.js`. Without a number there is no tour button.

Where the buttons lead depends on what stands at the root of the site (`ways` in `build-pages.mjs`):

| | today: the game at the root | with the landing page (`_redirects` has `/play`, docs/address.md) |
|---|---|---|
| the logo | the game | the landing page in the language of the page, `/es` |
| “Open in the game” | `?place=<id>&lang=es` | `/play?place=<id>&from=google&lang=es`; `google` is the source for the counter |
| the tour | WhatsApp | the ticket of the landing page with the place, or the day of the ship, `/es?game=google&see=<id>#tour`, `/es?game=google&day=2027-04-05#tour` |

The folders `es/`, `en/`, `de/` of the pages and the addresses `/es`, `/en`, `/de` of the landing page live side by side: the rules in `_redirects` are for the exact address, so never write `/es/*` there. With the landing page `sitemap.xml` names its five addresses as well, `robots.txt` names the sitemap, and a guest who comes to a page from outside is one more in the sums of the day (`{ e: 'page', from: 'google' }`, `stats.html`).

A new page needs, before anything is written:

- hours and prices from the place itself or from two sources that agree; the day they were looked at goes into `checked` and into the note on the page;
- for a ship: the date and the hours from two schedules, the weekday, public holidays, what is shut on that day, the port before and after;
- distances along the streets, 75 m a minute;
- photos with a free licence and their author in the footer;
- a line that the page is ours and not the shipping company's.

## A place

```js
export default {
  kind: 'place', id: 'luceros', checked: '2026-12-24', path: { es: 'es/plaza-de-los-luceros/', en: …, de: … },
  geo: [38.34602, -0.49068], street: 'Plaza de los Luceros', post: '03004', free: true, hours: [{ days: 'all', opens: '00:00', closes: '23:59' }],   // for the data Google reads
  first: 'block',                                                            // the drawing stands above the list of stops
  block: { kind: 'zoom', … },                                                // tools/pages/blocks/zoom.mjs and what it needs
  stops: ['luceros', 'mascleta', …],                                         // ids of data/stories.json; a page's own words in own[id]: [label, title, text]
  pics: { luceros: 'fountain', mascleta: null },                             // another photo (photos.mjs) or none
  walks: [['teatro', 538], ['santacruzbarrio', 686, 11]],                    // metres along the streets; minutes by hand where it goes uphill
  week: { days: [[], [[600, 1140]], …], shut: ['01-01'], short: { … }, quiet: ['12-24'], alt: { from: '07-01', to: '09-30', days } },   // Monday first, minutes of the day
  until: { gold: '2027-05-02' },                                             // a stop that leaves the page after its last day
  pass: ['luceros'],                                                         // the stops of the ships' walks that come past
  sources: [[name, url], …], es: {…}, en: {…}, de: {…}, uk: {…},
};
```

- A drawing looks only for its own element. Its attribute needs a name of its own: `data-tour` once meant the tour button and the corridor of the shelter, and the script of every page with the button stopped.
- `week.short` is a day with other hours, `week.quiet` a day on which the page does not say whether the door is open, `week.alt` the hours of another season.
- A door that is shut for a while gets `closed` in `tools/pages/doors.mjs`, in four languages; take the line out when it opens again.
- Before the pages go out, and again in early March, look at every hour, price and shut door once more.

`assets/pages/`: `air-*` and `game-*` are taken in our own game, `share-*` are the cards for messengers with the logo (`logo.svg`).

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
