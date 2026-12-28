# insertnocoin.eu

The showcase site of [insertnocoin.eu](https://insertnocoin.eu/): four free browser games, one arcade cabinet each, and a coin slot that refuses your money. In English and French.

| Game | Play | Code |
| --- | --- | --- |
| BREACH | [breach.insertnocoin.eu](https://breach.insertnocoin.eu/) | [breach-game/breach](https://github.com/breach-game/breach) |
| The Lost Property Office | [odilon.insertnocoin.eu](https://odilon.insertnocoin.eu/) | [mmornati/odilon](https://github.com/mmornati/odilon) |
| Hermetic | [hermetic.insertnocoin.eu](https://hermetic.insertnocoin.eu/) | [mmornati/hermetic](https://github.com/mmornati/hermetic) |
| Dead by Heart | [deadbyheart.insertnocoin.eu](https://deadbyheart.insertnocoin.eu/) | coming soon |

## Run it

Node 22 or later.

```sh
npm install
npm run dev      # http://localhost:5173, French at /fr/
npm run build    # static files in dist/
```

## How it works

- **The page is plain HTML.** `scripts/pages.mjs` writes the two pages from `src/content.mjs`. Without WebGL or JavaScript, everything can still be read and played.
- **The cabinets are code.** `src/cabinet.js` builds each machine from a side profile, with three.js. There is no 3D model to download.
- **Scrolling moves the camera.** Each section carries a `data-pose`; `src/world.js` turns it into a camera stop.
- **It adapts.** Reduced motion removes the travelling and idle movements. On slow machines, resolution drops first, then shadows.
- **No cookie, no third party.** Fonts and images are served from here.
- **Page views are counted, people are not followed.** `public/hit.js` sends the page, the previous page, the language, the window width and the time spent to the author's own server. No cookie, no storage, no identifier, and nothing under Do Not Track or Global Privacy Control.

## Edit it

- **A text:** `src/content.mjs`, in both languages.
- **Dead by Heart goes public:** set its `repo` in `src/content.mjs`. The source links then appear by themselves. Update its row in `code.rows` too.
- **A new game:** add it to `games` and `text` in `src/content.mjs`, its shots to `public/img/`, its cabinet to `specs`, `HOME` and `LOOK` in `src/world.js`, and its colours to `src/style.css`.

## Publishing

`.github/workflows/site.yml` builds each push to `main` and publishes it to GitHub Pages. In the repository settings, Pages must use "GitHub Actions" as its source.

## Licence

The code is under the [MIT licence](LICENSE). The images in `public/img/` come from the games and keep their terms: the drawings of The Lost Property Office are [all rights reserved](https://github.com/mmornati/odilon/blob/main/LICENSE-CONTENT.md). The Anybody and Hanken Grotesk fonts are under the SIL Open Font License 1.1 (`public/fonts/`).
