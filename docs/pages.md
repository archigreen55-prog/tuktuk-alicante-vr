# Pages for Google

People look for "msc divina alicante" or "basilica santa maria alicante" and should find a page of ours, and from it the way into the game or to a real tour.
Each page is one file with its own words in `tools/pages/`, and stands on the site in Spanish, English and German. **No page goes on the site without the owner's yes.**

| What | Where |
| --- | --- |
| a place (what to see, hours, prices, ways) | `tools/pages/basilica.mjs`; the texts of the things come from `data/stories.json` by id |
| a call of a ship (the day hour by hour, open and shut doors) | `tools/pages/msc-divina.mjs` |
| the look, the drawings, the parts of a page | `page.css`, `draw.mjs`, `template.mjs`, `page.js`, `city-view.json` (the route over the picture of the town) |
| pictures and the font (Alegreya Sans, OFL) | `assets/pages/` |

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
