// Writes index.html (English) and fr/index.html (French) from src/content.mjs.
// PREVIEW=1 makes a variant that can be served from any folder, without the language redirect.
import { mkdirSync, writeFileSync } from 'node:fs';
import { games, text } from '../src/content.mjs';

const SITE = 'https://insertnocoin.eu/';
const preview = !!process.env.PREVIEW;
const file = preview ? 'index.html' : '';

const page = (lang, sub) => {
  const t = text[lang];
  const fr = lang === 'fr';
  const root = sub ? '../' : './';
  const other = sub ? `../${file}` : `./fr/${file}`;
  const here = SITE + (fr ? 'fr/' : '');

  const game = (g, i) => {
    const c = t.games[g.id];
    return `
    <section class="game ${g.id}" id="${g.id}" data-game="${g.id}" data-side="${i % 2 ? 'left' : 'right'}" aria-labelledby="${g.id}-name">
      <div class="stop pitch" data-pose="stand">
        <div class="copy">
          <h2 id="${g.id}-name">${c.name}</h2>
          <p class="kind">${c.kind}</p>
          <p>${c.pitch}</p>
          <ul>${c.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
          <a class="slot" href="${g.url}"><span>${c.play}</span></a>
        </div>
      </div>
      <div class="stop dive" data-pose="dive">
        <img class="still" src="/img/${g.shots[lang][0]}.webp" alt="${c.alt}" loading="lazy" width="1600" height="1000">
        <div class="card">
          <h3>${t.hood}</h3>
          <p>${c.hood}</p>
          ${g.repo ? `<a href="${g.repo}">${t.source}</a>` : `<p class="soon">${t.soon}</p>`}
        </div>
      </div>
    </section>`;
  };

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${preview ? 'Insert No Coin' : t.title}</title>
${preview ? '<meta name="claude:search" content="Bilingual showcase site for a set of free browser games. A 3D arcade cabinet refuses your coin, and scrolling moves from one machine to the next, then into its screen.">\n' : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${t.description}">
<meta name="theme-color" content="#ee4328">
<link rel="canonical" href="${here}">
<link rel="alternate" hreflang="en" href="${SITE}">
<link rel="alternate" hreflang="fr" href="${SITE}fr/">
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<meta property="og:url" content="${here}">
<meta property="og:image" content="${SITE}og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<script>
document.documentElement.classList.add('js');
${fr || preview ? '' : `try { if (!localStorage.getItem('lang') && !document.referrer.startsWith(location.origin) && /^fr/i.test(navigator.language)) location.replace('fr/' + location.hash); } catch (e) {}`}
</script>
<link rel="stylesheet" href="/src/style.css">
</head>
<body>
<a class="skip" href="#breach">${t.skip}</a>
<header>
  <a class="brand" href="#top">insertnocoin</a>
  <nav>
    <a href="#breach">${t.nav.games}</a>
    <a href="#code">${t.nav.code}</a>
    <button type="button" id="sound" aria-pressed="true">${t.nav.sound}</button>
    <a id="lang" href="${other}" lang="${fr ? 'en' : 'fr'}" hreflang="${fr ? 'en' : 'fr'}" aria-label="${t.nav.otherLabel}">${t.nav.other}</a>
  </nav>
</header>
<main id="top">
  <section class="hero stop" data-pose="hero">
    <h1><span>Insert</span> <span>no</span> <span>coin</span></h1>
    <div class="copy">
      <p>${t.hero.lead}</p>
      <div class="acts">
        <a class="slot" href="#breach"><span>${t.hero.cta}</span></a>
        <button type="button" id="coin" class="text">${t.hero.coin}</button>
      </div>
      <p id="said" role="status"></p>
    </div>
  </section>

  <section class="why stop" data-pose="door">
    <div class="copy">
      <h2>${t.why.title}</h2>
      ${t.why.body.map((p) => `<p>${p}</p>`).join('\n      ')}
      <p class="sign">${t.why.sign}</p>
      <dl>${t.why.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
  </section>
${games.map(game).join('')}

  <section class="code" id="code">
    <h2>${t.code.title}</h2>
    <p class="lead">${t.code.lead}</p>
    <ul>
${games.map((g) => {
    const [stack, licence] = t.code.rows[g.id];
    const inner = `<b>${t.games[g.id].name}</b><span>${stack}</span><span>${licence}</span>`;
    return `      <li>${g.repo ? `<a href="${g.repo}">${inner}<i>${t.code.open}</i></a>` : `<div>${inner}<i>${t.soon}</i></div>`}</li>`;
  }).join('\n')}
    </ul>
  </section>

  <section class="end stop" data-pose="lineup">
    <p class="huge" aria-hidden="true"><span>Free</span> <span>play</span></p>
    <div class="copy">
      <h2>${t.end.lead}</h2>
      <ul>
${games.map((g) => `        <li><a class="slot" href="${g.url}"><span>${t.games[g.id].name}</span></a></li>`).join('\n')}
      </ul>
    </div>
  </section>
</main>
<footer>
  <p>${t.end.foot}</p>
  <nav><a href="https://github.com/mmornati">${t.end.github}</a><a href="https://blog.mornati.net/">${t.end.blog}</a></nav>
</footer>
<script type="application/json" id="data">${JSON.stringify({
    root, lang, refusals: t.refusals, screen: t.screen,
    games: games.map((g) => ({ id: g.id, url: g.url, shots: g.shots[lang] })),
  })}</script>
<script type="module" src="/src/main.js"></script>
${preview ? '' : `<script src="${root}hit.js" defer></script>
`}</body>
</html>
`;
};

mkdirSync('fr', { recursive: true });
// The preview opens in French: its two languages trade places.
writeFileSync('index.html', page(preview ? 'fr' : 'en', false));
writeFileSync('fr/index.html', page(preview ? 'en' : 'fr', true));
