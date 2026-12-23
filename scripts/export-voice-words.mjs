// Collects the voice command word lists from the source and translates them the
// way translateEnglishWords(list, true) does at runtime. Prints JSON:
//   { "<lang>": { "<word the recognizer listens for>": ["<english>", "<file:line>", ...] } }
// Used by scripts/check_voice_words.py; also handy on its own:
//   node scripts/export-voice-words.mjs > voice-words.json
//
// Limits: it reads word lists written as string literals assigned to a variable
// whose name contains "wordlist" (e.g. const wordlistMenu = "command done ...").
// Lists assembled at runtime from other values are not seen.
import fs from 'node:fs'
import path from 'node:path'
import { SPEECH_MODELS } from '../src/composables/speechModels.mjs'

const root = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..')
const LANGS = ['en', 'es', 'fr', 'de', 'it', 'pt']

const text = fs.readFileSync(path.join(root, 'src/composables/translationText.js'), 'utf8')
function grab(name) {
  const start = text.indexOf(`const ${name} =`)
  const open = text.indexOf('[', start)
  let depth = 0, i = open
  for (; i < text.length; i++) {
    const c = text[i]
    if (c === '"') { i++; while (text[i] !== '"') i += text[i] === '\\' ? 2 : 1 }
    else if (c === '[') depth++
    else if (c === ']' && --depth === 0) break
  }
  return eval(text.slice(open, i + 1))
}
const table = new Map(grab('rawJson').map((e) => [e.en, e]))

// English word -> where it is used
const english = new Map()
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'old_stuff') walk(full); continue }
    if (!/\.(vue|js)$/.test(e.name) || full.endsWith('translationText.js')) continue
    const rel = path.relative(path.join(root, 'src'), full)
    fs.readFileSync(full, 'utf8').split('\n').forEach((line, n) => {
      if (/^\s*(\/\/|\*|<!--)/.test(line)) return
      if (!/\b\w*[wW]ord[lL]ist\w*\s*=\s*['"`]/.test(line)) return
      const literals = [...line.slice(line.search(/=\s*['"`]/)).matchAll(/(['"`])([^'"`]*)\1/g)].map((m) => m[2])
      for (const lit of literals)
        for (const w of lit.split(/\s+/)) {
          const word = w.toLowerCase()
          if (!word || word.startsWith('[')) continue
          english.set(word, [...(english.get(word) || []), `${rel}:${n + 1}`])
        }
    })
  }
}
walk(path.join(root, 'src'))
// Select Language's words for the languages, made from the list
for (const { english : name } of SPEECH_MODELS)
  english.set(name.toLowerCase(), [...(english.get(name.toLowerCase()) || []), 'composables/speechModels.mjs'])

// Same rules as translateEnglishWords(list, true) in src/composables/translation.js
const out = {}
for (const lang of LANGS) {
  const words = {}
  for (const [word, where] of english) {
    let spoken
    if (lang === 'en') spoken = [word]
    else {
      const entry = table.get(word)
      spoken = entry && entry[lang] ? entry[lang].toLowerCase().split(' ') : [word.toUpperCase()]
    }
    for (const s of spoken) words[s] = [...(words[s] || []), word, ...where.slice(0, 3)]
  }
  out[lang] = words
}
process.stdout.write(JSON.stringify(out, null, 1) + '\n')
