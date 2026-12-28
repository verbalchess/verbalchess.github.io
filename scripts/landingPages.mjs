// Pages of plain text, written when the program is built (vite.config.js), for search
// engines, link previews and anyone else who reads a page without running it.
//
// Why: the program is one page that draws everything with script, so its landing pages
// have no text of their own until the script has run. And since December 28, 2026 there
// is one published copy for Verbal Chess, ChessVis and EyeGaze Chess, so ChessVis has no
// address of its own any more: this gives it one, verbalchess.github.io/chessvis/.
//
// The words come from the same file as the landing page in the program
// (src/landing/chessvisText.js). English only for now.
//
// A page links into the program with the link for its mode (?a=chessvis: touch only).

import * as cv from "../src/landing/chessvisText.js"

const text = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const attr = (s) => text(s).replace(/"/g, "&quot;")

export const CHESSVIS_PATH = "chessvis/"
const CHESSVIS_TITLE = "ChessVis (free): visualization training, puzzles and openings"
const CHESSVIS_DESCRIPTION =
    "Free chess training: 5 million puzzles, visualization tools like Who's Guarding Whom and "
  + "visualized puzzles, and opening preparation from games at your rating. Build and drill "
  + "your repertoire, play Stockfish or Lichess. No subscription, no cost, no account."

// siteUrl: "https://verbalchess.github.io/"
export function chessvisPage(siteUrl) {
  const address = siteUrl + CHESSVIS_PATH
  const start = siteUrl + "?a=chessvis"
  const structured = {
    "@context" : "https://schema.org", "@type" : "SoftwareApplication",
    name : "ChessVis", url : address, description : CHESSVIS_DESCRIPTION,
    applicationCategory : "GameApplication", operatingSystem : "Web, Android, iOS",
    offers : { "@type" : "Offer", price : "0", priceCurrency : "USD" },
    author : { "@type" : "Person", name : "Henry Feldman" },
    license : "https://opensource.org/license/mit",
  }
  const card = (c) => `
      <article class="card ${attr(c.colour)}">
        <p class="step">${text(c.label)}</p>
        <h3>${text(c.title)}</h3>
        <p>${text(c.body)}</p>
        <ul>${c.features.map((f) => `<li>${text(f)}</li>`).join("")}</ul>
      </article>`
  const fact = ([title, body]) => `
        <div class="fact"><h3>${text(title)}</h3><p>${text(body)}</p></div>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(CHESSVIS_TITLE)}</title>
<meta name="description" content="${attr(CHESSVIS_DESCRIPTION)}">
<link rel="canonical" href="${address}">
<link rel="icon" href="/chessvis/favicon.png">
<link rel="apple-touch-icon" href="/chessvis/icon_180.png">
<meta name="theme-color" content="#12122a">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ChessVis">
<meta property="og:title" content="${attr(CHESSVIS_TITLE)}">
<meta property="og:description" content="${attr(CHESSVIS_DESCRIPTION)}">
<meta property="og:url" content="${address}">
<meta property="og:image" content="${siteUrl}chessvis/icon_512.png">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, "\\u003c")}</script>
<style>
  * { box-sizing : border-box; }
  body { margin : 0; background : #1a1a2e; color : #e8e8f0; line-height : 1.6;
         font-family : system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width : 46rem; margin : 0 auto; }
  section { padding : 2rem 1.5rem; border-bottom : 1px solid #2a2a4a; }
  h1 { font-size : 2.6rem; margin : 0.5rem 0 0; color : #fff; }
  h1 em { font-style : normal; color : #9FE1CB; }
  h2 { font-size : 1.5rem; color : #fff; text-align : center; margin : 0 0 1.2rem; text-wrap : balance; }
  h3 { font-size : 1.1rem; color : #fff; margin : 0 0 0.3rem; }
  p { margin : 0 0 0.8rem; }
  .hero { text-align : center; background : linear-gradient(135deg, #085041, #3C3489); }
  .hero img { width : 7rem; height : 7rem; border-radius : 1.4rem; }
  .tagline { font-size : 1.35rem; font-weight : 600; color : #fff; margin-top : 1rem; }
  .free { color : #9FE1CB; font-weight : 600; }
  .same { color : #c9c6ee; font-size : 0.95rem; }
  .start { display : inline-block; background : #1D9E75; color : #fff; font-weight : 700; font-size : 1.2rem;
           text-decoration : none; padding : 0.9rem 2.2rem; border-radius : 0.7rem; margin : 0.6rem 0; }
  .start:hover, .start:focus { background : #168a64; }
  .origin { font-size : 1.05rem; color : #c9c6ee; }
  .origin em { color : #fff; }
  .facts { display : grid; grid-template-columns : repeat(auto-fit, minmax(14rem, 1fr)); gap : 0.8rem; }
  .fact, .card, .why { background : #22223c; border-radius : 0.8rem; padding : 1rem 1.1rem; }
  .fact p, .why p { margin : 0; color : #c9c6ee; font-size : 0.95rem; }
  .card { margin-bottom : 1rem; border-left : 4px solid #1D9E75; }
  .card.purple { border-left-color : #AFA9EC; }
  .card.ai { border-left-color : #e0b96a; }
  .step { font-size : 0.85rem; font-weight : 700; letter-spacing : 0.03em; color : #9FE1CB; margin : 0 0 0.3rem; }
  .card ul { margin : 0.4rem 0 0; padding-left : 1.2rem; color : #c9c6ee; }
  .why { margin-bottom : 0.8rem; }
  .whyfree { background : #22223c; border-radius : 0.8rem; padding : 1.2rem 1.3rem; margin-top : 1rem; }
  .whyfree a, footer a { color : #AFA9EC; }
  .final { text-align : center; }
  footer { padding : 1.5rem; text-align : center; font-size : 0.9rem; color : #9a98b8; }
</style>
</head>
<body>
<main>
  <section class="hero">
    <img src="/chessvis/hero.png" alt="" width="112" height="112">
    <h1>Chess<em>Vis</em></h1>
    <p class="tagline">${text(cv.TAGLINE)}</p>
    <p>${text(cv.PITCH)}</p>
    <p class="free">${text(cv.FREE_LINE)}</p>
    <p><a class="start" href="${attr(start)}">${text(cv.START)}</a></p>
    <p class="same">ChessVis is <a href="${attr(siteUrl)}" style="color:#fff">Verbal Chess</a> played by touch: the same program, with the voice off.</p>
  </section>

  <section>
    <p class="origin">${cv.ORIGIN}</p>
  </section>

  <section>
    <h2>${text(cv.FACTS_TITLE)}</h2>
    <div class="facts">${cv.FACTS.map(fact).join("")}
    </div>
    <div class="whyfree">
      <h3>${text(cv.WHY_FREE_TITLE)}</h3>
      ${cv.WHY_FREE.map((p) => `<p>${text(p)}</p>`).join("\n      ")}
      <p>Henry Feldman · <a href="mailto:henry@chessvis.com">henry@chessvis.com</a></p>
    </div>
  </section>

  <section>
    <h2>${text(cv.JOURNEY_TITLE)}</h2>${cv.CARDS.map(card).join("")}
  </section>

  <section>
    <h2>${text(cv.WHYS_TITLE)}</h2>
    ${cv.WHYS.map(([title, body]) => `<div class="why"><h3>${text(title)}</h3><p>${text(body)}</p></div>`).join("\n    ")}
  </section>

  <section class="final">
    <h2>${text(cv.FINAL_TITLE)}</h2>
    <p>${text(cv.FINAL_TEXT)}</p>
    <p><a class="start" href="${attr(start)}">${text(cv.START)}</a></p>
  </section>
</main>
<footer>
  <a href="/privacy.html">Privacy</a> · <a href="/tos.html">Terms</a> ·
  <a href="https://github.com/verbalchess/verbalchess.github.io">Source code (MIT)</a>
</footer>
</body>
</html>
`
}
