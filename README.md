# SleeveUp

Preview any Magic: The Gathering card in sleeve colors from Dragon Shield (Matte, Dual Matte, Classic) and Ultimate Guard (Katana). Search for a card, then flip through colors to see how it looks sleeved.

## Running it

It's a static site with no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server
```

## Files

```
index.html          Page structure
css/styles.css      All styling
js/sleeves.js       Sleeve color list (Matte, Dual Matte, Classic, Katana)
js/scryfall.js      Scryfall API client (card lookup, caching, request spacing)
js/app.js           Page behavior: search, color picker, sleeve preview
images/             Icon, default card, back sleeve shape, page background
```

Scripts load in that order with `defer`; `app.js` uses the globals from the other two.

## Adding a sleeve color

Add a line to the right range in `js/sleeves.js`. Ranges are sorted by color, neutrals first.

```js
{ id: 'lagoon', name: 'Lagoon', color: '#6b9fc8', inner: '#151514' },
```

`color` is the back of the sleeve. `inner` is only for two-color sleeves (Dual Matte): the front color that frames the card. Add `finish: 'sparkle'` for glitter sleeves.

Colors were sampled from each maker's product photos in December 2026, so they're close but not exact.

A new range also needs a button in the range toggle in `index.html` with a matching `data-range`.

## Scryfall API rules

Card data and images come from the [Scryfall API](https://scryfall.com/docs/api). `js/scryfall.js` follows its rules:

- Every request sends an `Accept` header. The browser's own `User-Agent` is left as is, which Scryfall asks of browser-based apps.
- Requests are at least 100 ms apart.
- Each lookup is cached for 24 hours in `localStorage`.
- Card images are shown whole (`object-fit: contain`, at Scryfall's 672 × 936 proportions), with no cropping, stretching, recoloring or overlays, so the artist and copyright lines stay visible.
- No Scryfall logos, and the site doesn't suggest that Scryfall endorses it.

The footer carries the Wizards of the Coast Fan Content Policy notice, which has to stay on the page.
