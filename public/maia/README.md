# Maia (preview)

The files below let the standalone app play Maia on the device
(`src/composables/maiaEngine.js`). They aren't kept in git: the build takes them
from the installed npm packages (`maiaFiles` in `vite.config.js` serves the model
from this folder; Vite bundles the runtime into `assets/`).

| File | From | Licence |
| --- | --- | --- |
| `maia3_5m.onnx` | the npm package [`maia3-js`](https://www.npmjs.com/package/maia3-js) (`models/`) | The Maia3 weights are by the University of Toronto's Computational Social Science Lab ([CSSLab/maia3](https://github.com/CSSLab/maia3)), under the GNU Affero General Public License v3. |
| `ort-wasm-simd-threaded.wasm` | the npm package [`onnxruntime-web`](https://www.npmjs.com/package/onnxruntime-web) (`dist/`) | MIT, Microsoft. |

The code that runs them, `maia3-js` (by Cem Unuvar) and ONNX Runtime Web, is
MIT licensed and bundled with the app.

Verbal Chess's source, including how these files are used, is public at
https://github.com/verbalchess/verbalchess.github.io.
