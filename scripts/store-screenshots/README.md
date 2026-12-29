# Store screenshots

Makes the pictures for the App Store and Google Play listings of Verbal Chess and ChessVis: six screens each, in six languages, at three sizes. Written Dec 29, 2026.

The pictures are of the real program. A script runs it in Chrome, goes to each screen, plays the moves, and takes the picture. Then each picture is set under its caption.

## Run it

From the repository's top folder:

```
npm run get-models                                     # once: the speech models, for Verbal Chess
scripts/store-screenshots/run.sh verbal   ../shots     # all six languages
scripts/store-screenshots/run.sh chessvis ../shots
scripts/store-screenshots/run.sh chessvis ../shots es  # or only some
```

One language takes about five minutes for Verbal Chess and two for ChessVis. The pictures land in:

```
shots/verbal-chess/<language>/apple-iphone-6.9/01.png ... 06.png    1320 x 2868
shots/verbal-chess/<language>/apple-ipad-13/                        2064 x 2752
shots/verbal-chess/<language>/google-phone/                         1080 x 2160
shots/chessvis/...
shots/work/                                                         raw pictures and logs
```

Put the pictures outside the repository, or delete them afterwards: they aren't meant to be committed.

## What it needs

- Python 3 with `playwright` and `Pillow` (`pip install playwright Pillow`)
- Google Chrome at `/usr/bin/google-chrome`, or set `CHROME` to where it is
- The Inter Bold font for the captions, or set `CAPTION_FONT` to another font file
- Port 5199 free

It was written and run on Linux. On a Mac, set `CHROME` and `CAPTION_FONT`.

## The screens

| | Verbal Chess | ChessVis |
| --- | --- | --- |
| 1 | A game against the computer, played by voice | Move Following, with the moves above the board |
| 2 | A solved puzzle | Who's Guarding Whom |
| 3 | Play Blindfold at Two Color Discs | A blindfold puzzle |
| 4 | The main menu | A solved puzzle |
| 5 | A First Steps lesson (The Knight) | The main menu |
| 6 | A Capablanca lesson | A Capablanca lesson |

The order and the captions are in `captions.json`. The captions are the ones in the store text (the docs repository, `outreach/store-text.md` and `outreach/store-text/`). Change them in both places.

## The files

| File | What it does |
| --- | --- |
| `run.sh` | Starts the program on port 5199 and runs the rest for each language |
| `verbal.py`, `chessvis.py` | Go to each screen and take the picture |
| `compose.py` | Sets each picture under its caption, at the stores' sizes |
| `captions.json` | The order of the pictures and their captions in six languages |
| `labels.mjs` | Looks up the few labels the scripts press by name, from `translationText.js` |

## How the scripts drive the program

- **Screens** are opened with the program's own `whereNext(route)`, so they don't depend on the language.
- **Moves in Verbal Chess** are given as heard words (`wordsSaid`), in English: the program turns every language's words into English before it reads them.
- **The puzzle in ChessVis** is solved by tapping the squares. The solution is read from the puzzle the screen is holding.
- **Menus and toolbars** are pressed by position (the second toolbar button, the third line), since their words change with the language.
- **The weakest engine** sometimes gives a piece away in the first moves. The game is started again until the opening is 1. e4 e5 2. Nf3 Nc6 3. Bc4.
- **The version number** is taken off the main menu's button, so the picture doesn't date.
- **Everything but localhost is blocked**, so the puzzles, lessons and endgames come from the small samples in `public/`.

## What isn't here, and why

- **The Opening Explorer.** The sample data in `public/explorer_sample/` shows odd numbers. It needs the published tables. Henry, Dec 29: skip it.
- **Visualized Puzzles** (ChessVis). The screen gets the game's earlier moves from Lichess. Move Following is used for that caption.
- **A language screen.** Each store shows the listing in the visitor's language, which says it better.
- **Google Play tablet pictures.** They are optional there.

## If a screen changes

The scripts will stop with a line in `work/<program>_<language>_<kind>.log`. The usual causes: a toolbar button moved (see `tb(i)`), a menu line was added (see `engines(i)`, counted from the end), or a first screen's button was renamed (see `labels.mjs`).

## Sizes

- iPhone: 1320 x 2868, the 6.9-inch size. App Store Connect scales it for the smaller phones.
- iPad: 2064 x 2752, the 13-inch size, taken at the real iPad screen shape (1032 x 1376 points).
- Google Play phone: 1080 x 2160, inside its limit of twice as tall as wide.

Checked against the stores' pages on Dec 29, 2026. They change: look again before a big submission.
