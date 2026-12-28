// Lists words and phrases Verbal Chess translates but has no entry for.
// Usage: npm run check:translations   (or: node scripts/check-translations.mjs)
// Words that are only symbols or numbers (&, -, 1, 2) and the startup word list
// "test dog cat" are expected in the MISSING WORDS list and can be ignored.
import fs from 'node:fs'
import path from 'node:path'

const root = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), "..")
const src = fs.readFileSync(path.join(root, 'src/composables/translationText.js'), 'utf8')
const grab = (name) => {
  const start = src.indexOf(`const ${name} =`)
  const open = src.indexOf('[', start)
  let depth = 0, i = open
  for (; i < src.length; i++) {
    if (src[i] === '[') depth++
    else if (src[i] === ']' && --depth === 0) break
  }
  return eval(src.slice(open, i + 1))
}
const words = grab('rawJson')
const phrases = grab('phraseJson')
const LANGS = ['es', 'fr', 'de', 'it', 'pt']
const wordSet = new Set(words.map((w) => w.en.toLowerCase()))
const phraseSet = new Set(phrases.map((p) => p.en))

const missingWords = new Map()   // word -> [where]
const missingPhrases = new Map() // phrase -> [where]
const add = (map, key, where) => map.set(key, [...(map.get(key) || []), where])

// src/landing/*.js: plain data files of landing-page words (also written into the build as
// plain text, scripts/landingPages.mjs). Every string in them is a phrase, except the keys
// that only name a colour or an icon.
const NOT_WORDS = new Set(["colour", "icon"])
const landingStrings = (value, where, key) => {
  if (typeof value == "string") { if (!NOT_WORDS.has(key) && !phraseSet.has(value)) add(missingPhrases, value, where) }
  else if (Array.isArray(value)) value.forEach((v) => landingStrings(v, where, key))
  else if (value && typeof value == "object") Object.entries(value).forEach(([k, v]) => landingStrings(v, where, k))
}
const landingDir = path.join(root, 'src/landing')
if (fs.existsSync(landingDir))
  for (const name of fs.readdirSync(landingDir).filter((n) => n.endsWith('.js'))) {
    const module = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(landingDir, name), 'utf8')))
    for (const [exported, value] of Object.entries(module))
      landingStrings(value, `landing/${name} (${exported})`, exported)
  }

const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'old_stuff') walk(full); continue }
    if (!/\.(vue|js)$/.test(e.name) || full.endsWith('translationText.js')) continue
    const rel = path.relative(path.join(root, 'src'), full)
    fs.readFileSync(full, 'utf8').split('\n').forEach((line, n) => {
      if (/^\s*(\/\/|\*|<!--)/.test(line)) return
      const where = `${rel}:${n + 1}`
      // translateEnglishWords("literal") and word lists such as const wordlistMenu = "..."
      const wordSources = [...line.matchAll(/translateEnglishWords\(\s*(['"`])([^'"`]*)\1/g)].map((m) => m[2])
      const list = line.match(/\b\w*[wW]ord[lL]ist\w*\s*=\s*(['"`])([^'"`]*)\1/)
      if (list) wordSources.push(list[2])
      for (const s of wordSources)
        for (const w of s.split(/\s+/)) {
          const word = w.toLowerCase().replace(/[.,:;!?()]/g, '')
          if (word && !wordSet.has(word)) add(missingWords, word, where)
        }
      for (const m of line.matchAll(/translatePhrase\(\s*(['"`])([^'"`]*)\1/g))
        if (m[2] && !phraseSet.has(m[2])) add(missingPhrases, m[2], where)
    })
  }
}
walk(path.join(root, 'src'))

const incomplete = [...words, ...phrases].filter((e) => LANGS.some((l) => !e[l] || !String(e[l]).trim()))
console.log(`words: ${words.length} entries, phrases: ${phrases.length} entries`)
console.log(`\nMISSING WORDS (${missingWords.size}):`)
for (const [w, at] of [...missingWords].sort()) console.log(`  ${w.padEnd(18)} ${at.slice(0, 3).join(', ')}${at.length > 3 ? ` +${at.length - 3}` : ''}`)
console.log(`\nMISSING PHRASES (${missingPhrases.size}):`)
for (const [p, at] of missingPhrases) console.log(`  "${p.slice(0, 70)}${p.length > 70 ? '…' : ''}"  ${at[0]}`)
console.log(`\nENTRIES MISSING A LANGUAGE (${incomplete.length}):`)
for (const e of incomplete) console.log(`  "${e.en.slice(0, 60)}" lacks ${LANGS.filter((l) => !e[l] || !String(e[l]).trim()).join(',')}`)
