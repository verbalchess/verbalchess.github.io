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

## Everything on the device

There is no account and no server to set up. Stockfish runs in the browser,
games and history are kept on the device, the Lichess sign-in stays on the
device, and speech recognition (Vosk) runs in the browser.

The program used to have a second mode, "Classic", which kept accounts, games
and voices on the Verbal Chess server. It came out in 4.2.0. The tag
`archive/classic-4.1.68` is the last version with it.

The few calls still made to the ChessVis server are listed under
[What still talks to a server](#what-still-talks-to-a-server).

## Getting started

You need Node.js 20.19 or later (or 22.12+).

```
npm install
npm run get-models        # the speech models, about 250 MB, into public/
npm run dev               # http://localhost:5173
```

Speech recognition needs the microphone, so open the app on `localhost` or
over https (browsers only allow the microphone there).

### Scripts

| | |
|---|---|
| `npm run dev` | development server (`dev:standalone` is the same) |
| `npm run devhost` | development server reachable from a phone on your network |
| `npm run build` | production build into `dist/` (`build:standalone` is the same) |
| `npm run build:fun` | the same, for www.verbalchess.fun |
| `npm run build:chessvis` | the ChessVis build, into `dist-chessvis/` |
| `npm run get-models` | download the Vosk speech models into `public/` |
| `npm run check:translations` | check the translation tables |

### Local settings

Settings for your own machine go in `.env.development.local`, which git
ignores:

```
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
`HONEYBADGER_UPLOAD=yes`. That's set in `npm run build:fun`
and the GitHub publish step
(`.github/workflows/publish.yml`). **In a fork, take it out of the workflow
unless you've put in your own key**; without it a build uploads nothing.

## Publishing

- **verbalchess.github.io**: `.github/workflows/publish.yml`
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
- **www.verbalchess.fun and www.chessvis.com**: neither will hold a copy of the program.
  Until they are switched they still show Classic and the old ChessVis, from files
  uploaded long ago. This repository no longer builds Classic.

### Pages search engines can read

The program draws everything with script, so its landing pages have no text of their
own until the script has run. Some search engines, link previews and AI assistants
don't run it. And with one published copy, ChessVis and EyeGaze Chess have no address
of their own. So the build writes the landing pages' words as plain text
(`scripts/landingPages.mjs`):

| Address | What is there |
| --- | --- |
| `/` | the program. Verbal Chess's landing words are also in the page as plain text, where only a reader that runs no script sees them |
| `/es/` `/fr/` `/de/` `/it/` `/pt/` | Verbal Chess's landing page in the other five languages |
| `/chessvis/`, `/chessvis/es/` ... | ChessVis. Its button opens the program in touch mode (`?a=chessvis`) |
| `/eyegaze/`, `/eyegaze/es/` ... | EyeGaze Chess. Its button opens the program with `?a=eyegaze` |

Each page has its own title and description, names its other languages, and is in
`sitemap.xml`. The words come from `src/landing/*.js`, which the landing pages in the
program also use, through the same translation table. `npm run check:translations`
reads those files, so a phrase changed there and not in the table is reported. The
program's offline cache leaves these folders alone.

These pages get store buttons from the same two switches as the landing pages in the
program (`src/composables/newApps.js`): turn a program's switch on and the next build
puts the buttons on its pages, in every language. To see them before:
`LANDING_APPS=new npm run build`.

### Sending www.verbalchess.fun and www.chessvis.com here (January 2027)

One published copy, at verbalchess.github.io (Henry, December 28, 2026). Each of the two
older addresses gets a small page that sends people here with the sign-in the old
program kept in their browser, so their old data comes over by itself. The pages, the
steps and the way back are in [`handover/`](handover/README.md). No build is uploaded
to either address: `npm run build:fun` and the web use of `npm run build:chessvis` are
no longer part of the plan (the ChessVis phone apps still use the ChessVis build).

## How it fits together

- `src/App.vue` switches between the screens (`whereNext`), runs speech
  recognition (Vosk) and speaks (mp3 or device voices).
- `src/stores/connectionStore.js` holds settings and state, saved in
  localStorage.
- `src/views/` the screens: `Engines/` (play the computer, history, review),
  `Lichess/`, `Account/`.
- `src/composables/` the logic shared by screens:

  | | |
  |---|---|
  | `localGame.js` | games against Stockfish |
  | `stockfishEngine.js` | Stockfish in a Web Worker |
  | `localLichess.js`, `lichessLogin.js` | Lichess (OAuth with PKCE) |
  | `lichessBots.js` | Robot Challenge opponents |
  | `localTour.js` | explanation pages from `public/assets/doc_html/` |
  | `otbGames.js` | the player's over-the-board games, read from PGN files (My Over-the-Board Games), kept apart from the online ones |
  | `deviceVoices.js` | the device's voices |
  | `pieceOdds.js`, `pgnExport.js` | piece odds, game export |
  | `boardColors.js`, `pieceSprites.js` | board color schemes, piece styles |
  | `whoGuardsWhom.js`, `visualizationProgress.js` | the Visualization exercises: Who's Guarding Whom, ported from ChessVis; progress on the device |
  | `puzzleData.js` | Puzzles: Lichess puzzles (CC0) chosen on the device by category and rating, the player's Glicko-2 rating, and the history (IndexedDB) so none repeat. The files come from `cli_build_puzzles.php` in the server repo, published as the `verbalchess/puzzles` repo; `public/puzzles_sample` is a small sample for development |
  | `userData.js`, `dataRules.js` | the user's data as a change log on each device (IndexedDB), and what follows the user between devices. See the doc "Your data in one place you own" |
  | `dropboxSync.js` | sync through the user's own Dropbox: each device's log as files in `Apps/Verbal Chess/.sync/devices/`, PKCE sign-in with offline access |
  | `boardRebuild.js`, `moveFollowing.js` | Static Board and Move Following: putting pieces back (tap or voice), and the games to follow, including Specific Pieces made up on the device. Their data, `public/static_boards`, `public/move_games` and `public/move_random`, comes from `cli_export_visualization.php` in the server repo |

- Everything said and shown is translated (English, Spanish, French, German,
  Italian, Portuguese) from `translationText.js`. Every word the app listens
  for must be in it.

## What still talks to a server

Playing, training and saving all happen on the device. These are the only calls the
program makes to the ChessVis server (the PHP is in a separate, private repository):

| Program | Called from | What for |
|---|---|---|
| `chessvis_export_user_data.php` | `chessvisImport.js` | brings an old ChessVis or Verbal Chess player's data over, once |
| `chessvis_login.php`, `chessvis_password_reset_code.php`, `chessvis_password_reset_verify_check.php`, `chessvis_password_reset_with_code.php` | `chessvisImport.js` | the sign-in form shown when that data can't be fetched without one |
| `get_mp3_cached.php` | `App.vue` (`requestMp3`) | the recorded voices, on our own addresses only |
| `app_usage_ping.php` | `usagePing.js` | one count a day: a device used the program (no name, no id) |
| `/redirect.php` (`process8a_password_reset.php`, `process_email_verification.php`) | `getData.js`, `views/Urlactions/` | links in the old phone apps' emails, at www.verbalchess.fun only; they go when the old apps do |

The recorded voices and the daily count run only on our own addresses; a copy of the
program somewhere else uses the device's voices and reports nothing. Lichess and Dropbox
are reached directly from the browser.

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
change. If you change words the app listens for,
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
