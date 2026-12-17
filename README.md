# SleeveUp

Preview any Magic: The Gathering card in Dragon Shield sleeve colors. Search for a card, then flip through Matte and Dual Matte colors to see how it looks sleeved.

## Running it

It's a static site with no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server
```

## Files

```
index.html          Page structure
css/styles.css      All styling
js/sleeves.js       Sleeve color list (Matte and Dual Matte)
js/scryfall.js      Scryfall API client (card lookup, caching, request spacing)
js/app.js           Page behavior: search, color picker, sleeve preview
images/             Icon, default card, back sleeve shape, page background
```

Scripts load in that order with `defer`; `app.js` uses the globals from the other two.

## Adding a sleeve color

Add a line to the right range in `js/sleeves.js`, where it should appear in the grid:

```js
{ id: 'lagoon', name: 'Lagoon', color: '#6b9cc3', inner: '#0b0d0d' },
```

`inner` is only for Dual Matte sleeves.

## Scryfall API rules

Card data and images come from the [Scryfall API](https://scryfall.com/docs/api). `js/scryfall.js` follows its rules:

- Every request sends an `Accept` header. The browser's own `User-Agent` is left as is, which Scryfall asks of browser-based apps.
- Requests are at least 100 ms apart.
- Each lookup is cached for 24 hours in `localStorage`.
- Card images are shown whole (`object-fit: contain`, at Scryfall's 672 × 936 proportions), with no cropping, stretching, recoloring or overlays, so the artist and copyright lines stay visible.
- No Scryfall logos, and the site doesn't suggest that Scryfall endorses it.

The footer carries the Wizards of the Coast Fan Content Policy notice, which has to stay on the page.
