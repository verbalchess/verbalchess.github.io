# Verbal Chess (web)

Verbal Chess lets you play chess by voice: say your moves, hear the
opponent's, with or without a board in front of you. You can play Stockfish
on your own device or real games on [Lichess](https://lichess.org), and train
blindfold play at several levels.

This is the web app (Vue 3 + Ionic, installable as a PWA).

**Play the free version: https://verbalchess.github.io**. It's built from
this repository and published automatically on every change to `main`.

The iOS and Android apps and the Verbal Chess server are separate projects.

**News about the programs:** sign up at
[henryfeldman.substack.com](https://henryfeldman.substack.com).
Questions, ideas, something missing? Just email me (see Contact in the app).

## Two modes

| | **Server mode** | **Standalone mode** |
|---|---|---|
| Used by | verbalchess.fun | anyone, offline too |
| Account, subscription | on the Verbal Chess server | none |
| Engine games, history, review | server | Stockfish in the browser; games kept on the device |
| Voices | mp3 voices made on the server | the device's own voices |
| Lichess | token kept on the server too | token kept on the device |
| Speech recognition | Vosk, in the browser | Vosk, in the browser |

Contributors work in **standalone mode**: it needs no server.

A production build has one mode for good. **Standalone is the default**
(December 26, 2026): `npm run build` and `npm run dev` give the free version,
as at verbalchess.github.io. Classic (server mode) is only built or run on
purpose, with `npm run build:classic` and `npm run dev:classic`, so it can't
be uploaded by accident. During development, add `?a=standalone` or
`?a=server` to the address to switch.

## Getting started

You need Node.js 20.19 or later (or 22.12+).

```
npm install
npm run get-models        # the speech models, about 250 MB, into public/
npm run dev:standalone    # http://localhost:5173
```

Speech recognition needs the microphone, so open the app on `localhost` or
over https (browsers only allow the microphone there).

### Scripts

| | |
|---|---|
| `npm run dev` | development server, standalone mode (`dev:standalone` is the same) |
| `npm run dev:classic` | development server, server mode (see below) |
| `npm run devhost` | development server reachable from a phone on your network |
| `npm run build` | production build of the standalone version into `dist/` (`build:standalone` is the same) |
| `npm run build:fun` | the same, for www.verbalchess.fun |
| `npm run build:chessvis` | the ChessVis build, into `dist-chessvis/` |
| `npm run build:classic` | Classic (server mode), on purpose only; uploads source maps to Honeybadger |
| `npm run get-models` | download the Vosk speech models into `public/` |
| `npm run check:translations` | check the translation tables |

### Local settings

Settings for your own machine go in `.env.development.local`, which git
ignores:

```
# server mode: the server to send requests to (default https://www.verbalchess.fun)
VITE_SERVER=http://your-test-server:8888
# other host names allowed to reach the dev server, e.g. a tunnel for a phone
VITE_ALLOWED_HOSTS=your-name.ngrok-free.dev
# the cloud voices (Verbal Chess's recordings) on this machine; without it, the
# device's own voices
VITE_CLOUD_VOICES=yes
```

The cloud voices are only for verbalchess.github.io and verbalchess.fun. A copy
of the app on any other site speaks with the device's own voices.

### Error reports (Honeybadger), if you run your own copy

A production build reports errors to [Honeybadger](https://www.honeybadger.io),
to the Verbal Chess project, **but only when it runs at our addresses**
(verbalchess.github.io, verbalchess.fun, chessvis.com) or inside the
ChessVis store apps. A copy you publish anywhere else reports nothing, and
neither does `npm run dev`.

A report has the error, where it happened in the code, the page and the
version. It has no trail of what came before (`breadcrumbsEnabled : false`),
because the console holds what the player said. A player can turn the
reports, and the daily count, off for a device: Preferences > Your Data,
Sync & Connections > Send the daily count and error reports
(`src/composables/reportsSetting.js`).

To get error reports from your own copy, Honeybadger has a free plan: make
an account, add a JavaScript project, and copy its API key. Then change
three things:

| File | What to change |
|---|---|
| `src/composables/errorReports.js` | `OUR_SITE`: your site's address |
| `src/main.js`, `honeybadgerConfig.apiKey` | your key, for the errors the app reports while it runs |
| `vite.config.js`, `hbOptions.apiKey` | your key, for uploading the source maps during a build, so a report shows the real file and line |

Source maps are uploaded only when a build is run with
`HONEYBADGER_UPLOAD=yes`. That's set in `npm run build:fun`,
`npm run build:classic` and the GitHub publish step
(`.github/workflows/publish.yml`). **In a fork, take it out of the workflow
unless you've put in your own key**; without it a build uploads nothing.

## Publishing

- **verbalchess.github.io** (standalone): `.github/workflows/publish.yml`
  builds with `npm run build:standalone` and publishes on every push to
  `main`. Nothing to do by hand.
- **Speech models**: `npm run get-models` downloads them from this
  repository's `speech-models` release, or from Alpha Cephei if that's
  missing. The *Speech models* workflow (run by hand from the Actions tab)
  refreshes the release.
- **Kids' versions** (a trial, English only): `?ui=fun` opens Fun Screen,
  `?ui=fun_text` the usual screens with kids' words, `?ui=original` the usual
  program. The choice is saved, as in Preferences > Kids' Version.
- **EyeGaze Chess** (nothing shows without the link; www.eyegazechess.com
  sends people here with it): `?a=eyegaze`
  turns it on and keeps it on that device, for people who play with an eye
  tracker. The toolbar is twice as high and has Done, and Up and Down under
  a long list; lists are big blocks; the menus are short; there is no voice.
  Preferences > Board & Pieces > EyeGaze Chess turns it off. The first visit
  shows its landing page (`EyeGazeLandingView.vue`); `?a=eyegazelanding`
  always shows it. The code starts in `src/composables/eyegaze.js`.
- **Touch only, straight in**: `?a=chessvis` turns voice off on that device
  (the same as Touch Only on the landing page), skips the landing page from
  then on and turns EyeGaze Chess off, so every menu shows as big tiles with
  no microphone question. The name stays Verbal Chess; ChessVis itself is a
  build of its own. Preferences > Language & Voices > Use Voice turns voice
  back on.
- **Preview**: features not public yet (now: Visualization and Puzzles)
  are in the published build but hidden from the main menu. Open the app
  once with `?preview=on` to see them on that device; `?preview=off` hides
  them again. To make them public, remove the `v-if="preview"` from the
  two main menu items (MainMenuView.vue) and the `if (preview)` checks
  under them.
- **verbalchess.fun** (server mode, Classic, until the switch below): `npm run build:classic`, then upload
  `dist/` to the server. Only on purpose: `npm run build` now makes the free version.

### Switching www.verbalchess.fun to the free version (January 2027)

Rehearsed on December 23, 2026 with both builds at one address in the same browser.

1. On the server, copy `public_html` to `public_html/old` for old.verbalchess.fun (Classic).
   That copy is also the way back.
2. `npm run build:fun`, then upload `dist/` over `public_html`, **without deleting what's
   already there**. These aren't in the build and are still needed: `redirect.php`
   (Classic's last visits, below), `say/` (the recordings), the speech models
   (`vosk-model-small-*.zip`, unless `npm run get-models` put them in the build) and the
   landing page's `*.mp4`.
3. Check in a private window: voice, a Lichess sign-in, a Dropbox connection, and one
   signed-in Classic browser (its data comes over at the first start).

What to expect: someone who has Classic installed sees it once more while the new version
downloads, and gets the new one from then on. Dropbox already accepts
`https://www.verbalchess.fun/`; the address without www doesn't show Verbal Chess.
Each address keeps its own data in the browser, so verbalchess.github.io isn't redirected.

To go back: upload Classic's files over `public_html` again.

## How it fits together

- `src/App.vue` switches between the screens (`whereNext`), runs speech
  recognition (Vosk) and speaks (mp3 or device voices).
- `src/stores/connectionStore.js` holds settings and state, saved in
  localStorage.
- `src/views/` the screens: `Engines/` (play the computer, history, review),
  `Lichess/`, `Account/`.
- `src/composables/` the logic shared by screens. Standalone mode lives in:

  | | |
  |---|---|
  | `localGame.js` | games against Stockfish, answering like the server's PHP |
  | `stockfishEngine.js` | Stockfish in a Web Worker |
  | `localLichess.js`, `lichessLogin.js` | Lichess without the server (OAuth with PKCE) |
  | `lichessBots.js` | Robot Challenge opponents |
  | `localTour.js` | explanation pages from `public/assets/doc_html/` |
  | `deviceVoices.js` | the device's voices |
  | `pieceOdds.js`, `pgnExport.js` | piece odds, game export |
  | `boardColors.js`, `pieceSprites.js` | board color schemes, piece styles (both modes) |
  | `whoGuardsWhom.js`, `visualizationProgress.js` | the Visualization exercises (both modes): Who's Guarding Whom, ported from ChessVis; progress on the device |
  | `puzzleData.js` | Puzzles: Lichess puzzles (CC0) chosen on the device by category and rating, the player's Glicko-2 rating, and the history (IndexedDB) so none repeat. The files come from `cli_build_puzzles.php` in the server repo, published as the `verbalchess/puzzles` repo; `public/puzzles_sample` is a small sample for development |
  | `userData.js`, `dataRules.js` | the user's data as a change log on each device (IndexedDB), and what follows the user between devices (both modes). See the doc "Your data in one place you own" |
  | `dropboxSync.js` | sync through the user's own Dropbox: each device's log as files in `Apps/Verbal Chess/.sync/devices/`, PKCE sign-in with offline access |
  | `boardRebuild.js`, `moveFollowing.js` | Static Board and Move Following: putting pieces back (tap or voice), and the games to follow, including Specific Pieces made up on the device. Their data, `public/static_boards`, `public/move_games` and `public/move_random`, comes from `cli_export_visualization.php` in the server repo |

- Server calls go through `useGetData()` in `getData.js`. In standalone mode
  each screen calls the matching `local...` function instead, which answers
  with the same JSON.
- Everything said and shown is translated (English, Spanish, French, German,
  Italian, Portuguese) from `translationText.js`. Every word the app listens
  for must be in it.

## Board colors and piece styles

Both are chosen in Board Preferences, saved on the device, and shown with a
preview next to each name. Their number in the list is their position in
the list in the code, and that number is what the player says to choose
one. Once a color scheme or style is released, keep its `pref` value: it's
what devices have saved.

**Adding a board color scheme:** one line in `BOARD_COLOR_SCHEMES` in
`src/composables/boardColors.js`, with the light and dark square colors.
The app writes the CSS for it, picks black or white coordinate letters, and
draws the preview. While developing, the console warns if the two squares
are too alike to tell apart.

**Adding a piece style:**

1. Get the 12 piece SVGs (`wK.svg wQ.svg wR.svg wB.svg wN.svg wP.svg`, then
   the same with `b`). Lichess's sets are in
   [lila/public/piece](https://github.com/lichess-org/lila/tree/master/public/piece).
   Check the license in Lichess's
   [COPYING.md](https://github.com/lichess-org/lila/blob/master/COPYING.md):
   verbalchess.fun is commercial, so nothing marked NC (non-commercial).
2. Make the sprite:

   ```
   node scripts/make-piece-sprite.mjs <folder> public/assets/pieces/<name>.svg "<Name> pieces by <author>, <license>, <link>"
   ```

   It puts all 12 in one file, with each piece's styles and ids made its
   own so they don't clash.
3. Add one line to `PIECE_STYLES` in `src/composables/pieceSprites.js`.
4. Credit it under License below; if the license asks for its text (MIT,
   Apache), put that in `public/assets/pieces/`.

One-color and rotated pieces (blindfold stepping stones, playing across
the table) are built from the style's sprite when a board is made, so a new
style works with them automatically.

## Contributing

Contributions are by invitation for now. Please open an issue before a large
change. Test in standalone mode, and if you change words the app listens for,
run `npm run check:translations`.

## License

MIT, see [LICENSE](LICENSE). Some parts are other people's work under their
own licenses:

- `public/stockfish/`: Stockfish.js 19 (Stockfish), **GPL-3.0**. It runs as a
  separate Web Worker; its license and source links are in
  `public/stockfish/`.
- `src/cm-chessboard/`: cm-chessboard by Stefan Haack, MIT.
- `public/assets/pieces/standard.svg`: the Wikimedia Commons pieces by
  Cburnett and Rfc1394, CC BY-SA 3.0, as modified for cm-chessboard.
- The other piece styles in `public/assets/pieces/`, from the sets
  [Lichess](https://github.com/lichess-org/lila/blob/master/COPYING.md)
  uses, converted by `scripts/make-piece-sprite.mjs`:
  - `fantasy.svg`, `spatial.svg`, `celtic.svg`: Maurizio Monge,
    [MIT](https://github.com/maurimo/chess-art) (`LICENSE-chess-art.txt`).
  - `chessnut.svg`: Alexis Luengas,
    [Apache 2.0](https://github.com/LexLuengas/chessnut-pieces) (`LICENSE-chessnut.txt`).
  - `kiwen-suwi.svg`: neverRare, CC BY 4.0.
  - `totoy.svg`: Kosal Sen, CC BY 4.0.
  - `papercut.svg`: Nikolay Anzarov, CC BY 4.0.
- `public/vosk.js`: [vosk-browser](https://github.com/ccoreilly/vosk-browser)
  0.0.8 by Ciaran O'Reilly, Apache 2.0, with one addition by Henry Feldman:
  `KaldiRecognizer.setGrammar(grammar, sampleRate)`, which the app uses to
  change the word list. It's served from this site so speech works offline.
- The Vosk speech models (downloaded, not in the repository): Apache 2.0,
  from [alphacephei.com/vosk/models](https://alphacephei.com/vosk/models).
- `public/openings.json`: the opening book, Henry Feldman's analysis of
  Lichess rapid games ([Lichess database](https://database.lichess.org),
  CC0), exported by `cli_export_opening_book.php` on the Verbal Chess server.
