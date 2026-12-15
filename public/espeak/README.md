# eSpeak-NG

The voice Verbal Chess uses for a line its cloud voices have no recording for, in
place of the device's own voice (`src/composables/espeakVoice.js`). Speaking through
the page's audio player like the recordings, it keeps the microphone open on iPhone
and avoids switching Bluetooth headphones between music and call mode.

The files below are served from this folder, loaded only when needed. They aren't
kept in git: the build takes them from the installed npm package (`MAIA_FILES` in
`vite.config.js`).

| File | From | Licence |
| --- | --- | --- |
| `espeak-ng.js`, `espeak-ng.wasm` | the npm package [`espeak-ng`](https://www.npmjs.com/package/espeak-ng) 1.0.2, built from [eSpeak-NG](https://github.com/espeak-ng/espeak-ng) by [ianmarmour/espeak-ng.js](https://github.com/ianmarmour/espeak-ng.js) | GNU General Public License v3.0 or later (`LICENSE` here) |

eSpeak-NG is a separate program: the app runs it with a command line (the text and
a voice) and plays the WAV it writes. Its source is at the links above; Verbal Chess's
source, including how it's used, is public at
https://github.com/verbalchess/verbalchess.github.io.
