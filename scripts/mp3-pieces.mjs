// Lists every text the app can send to get_mp3_tab.php for a chess move, as the
// pieces get_mp3_tab.php makes into MP3 files (the app separates pieces with a tab:
// "rook on file A" <tab> "to B eight" <tab> "check"). It runs the app's own code
// (buildVerbalSan for announced moves, parsePlay for repeat-backs of a move heard),
// over every move, in every language and every way of saying files, so the list
// matches the app exactly.
//
//   node scripts/mp3-pieces.mjs [out-dir]        (default: mp3-pieces/)
//
// Writes, for each language and way of saying files (letters, words: "alfa bravo",
// names: "anna bella"): pieces_<lang>_<saying>.txt, one text per line, each once.
// Repeat-backs of a move heard always use letters, so they're in the letters file.
// Also writes voices.txt: "vendor language voice" for every voice in mp3Support.js.
// The server's generate_mp3_pieces.php reads both and makes the missing files.

import { createServer } from 'vite'
import fs from 'fs'
import path from 'path'

const outDir = process.argv[2] || 'mp3-pieces'
const LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'pt']
const FILE_SAYINGS = ['letters', 'words', 'names']      // Board & Play Preferences: how files are said

const vite = await createServer({ server : { middlewareMode : true }, appType : 'custom', logLevel : 'error' })
try {
  const { setTranslationLanguage } = await vite.ssrLoadModule('/src/composables/translation.js')
  const { buildVerbalSan } = await vite.ssrLoadModule('/src/composables/blindfoldSupport.js')
  const { parsePlay } = await vite.ssrLoadModule('/src/composables/parsePlay.js')
  const mp3 = await vite.ssrLoadModule('/src/composables/mp3Support.js')

  const FILES = 'abcdefgh'.split('')
  const RANKS = '12345678'.split('')
  const RANK_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
  const ENDINGS = ['', '+', '#']

  // every SAN a move can have, possible or not (legality doesn't matter), with two
  // exceptions that would only add pieces almost never spoken: a king never needs
  // "on file / on rank" (there's only one), and a full square ("knight on file G and
  // on rank one") is needed only when three of the same piece can reach a square.
  // Those moves are spoken with the device's voice instead.
  function allSans() {
    const out = []
    for (const end of ENDINGS) {
      out.push({ piece : 'k', san : 'O-O' + end }, { piece : 'k', san : 'O-O-O' + end })
      for (const p of ['N', 'B', 'R', 'Q', 'K']) {
        const from = (p == 'K') ? [''] : ['', ...FILES, ...RANKS]
        for (const d of from) for (const x of ['', 'x']) for (const tf of FILES) for (const tr of RANKS)
          out.push({ piece : p.toLowerCase(), san : p + d + x + tf + tr + end })
      }
      for (const f of FILES) for (const r of RANKS) {
        out.push({ piece : 'p', san : f + r + end })
        for (const g of FILES) if (Math.abs(g.charCodeAt(0) - f.charCodeAt(0)) == 1)
          out.push({ piece : 'p', san : g + 'x' + f + r + end })
      }
      for (const f of FILES) for (const r of ['1', '8']) for (const promo of ['Q', 'R', 'B', 'N']) {
        out.push({ piece : 'p', san : f + r + '=' + promo + end, promotion : promo.toLowerCase() })
        for (const g of FILES) if (Math.abs(g.charCodeAt(0) - f.charCodeAt(0)) == 1)
          out.push({ piece : 'p', san : g + 'x' + f + r + '=' + promo + end, promotion : promo.toLowerCase() })
      }
    }
    return out
  }

  // every move heard that parsePlay repeats back ("No" <tab> what was heard), with
  // nothing on the move list, so each one is "not possible" and comes back as text.
  // As above: no king with "on file / on rank", and no piece from a full square
  // ("knight g one f three" heard wrong is repeated back with the device's voice).
  function allHeard() {
    const out = []
    for (const piece of ['knight', 'bishop', 'rook', 'queen', 'king', 'pawn', '']) {
      const isPiece = piece != 'pawn' && piece != ''
      for (const f of FILES) for (const r of RANK_WORDS) {
        out.push([piece, f, r])
        if (piece == 'king')
          continue
        for (const g of FILES) {
          out.push([piece, f, g, r])                        // file, then square
          if (!isPiece)
            for (const s of RANK_WORDS) out.push([piece, f, r, g, s])   // pawn: square to square
        }
        for (const s of RANK_WORDS) out.push([piece, r, f, s])        // rank, then square
      }
    }
    return out.map((w) => w.filter((x) => x != ''))
  }

  fs.mkdirSync(outDir, { recursive : true })
  const sans = allSans()
  const heard = allHeard()
  for (const lang of LANGUAGES) {
    setTranslationLanguage(lang)
    for (const saying of FILE_SAYINGS) {
      const pieces = new Set()
      const add = (text) => text.split('\t').map((t) => t.trim()).filter((t) => t != '').forEach((t) => pieces.add(t))
      for (const m of sans)
        add(buildVerbalSan({ piece : m.piece, san : m.san, promotion : m.promotion }, saying))
      if (saying == 'letters')
        for (const words of heard) {
          const result = parsePlay(words, 0, { value : [] }, false)
          if (result[0] == 'ambiguous' && result[2]) add(result[2])
        }
      const list = [...pieces].sort()
      fs.writeFileSync(path.join(outDir, `pieces_${lang}_${saying}.txt`), list.join('\n') + '\n')
      console.log(lang, saying, list.length, 'pieces,', list.reduce((n, t) => n + t.length, 0), 'characters')
    }
  }

  // every voice the apps offer: "vendor language voice"
  const voices = []
  for (const lang of LANGUAGES)
    for (const v of mp3.getMp3Voices(lang)) voices.push(`${v.vendor} ${v.lang} ${v.name}`)
  fs.writeFileSync(path.join(outDir, 'voices.txt'), voices.join('\n') + '\n')
  console.log(voices.length, 'voices')
} finally {
  await vite.close()
}
