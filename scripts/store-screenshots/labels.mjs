// Writes labels.json: the program's own translations of the few labels the scripts press by name.
// Usage: node labels.mjs OUTFILE   (run from the repository's top folder)
import fs from 'fs'
const s=fs.readFileSync('src/composables/translationText.js','utf8')
const want=["Play with Voice","For this device, you must click this button to allow program to speak","Start Training","Solved!"]
const re=/"en"\s*:\s*"((?:[^"\\]|\\.)*)"/g
let m, idx=[]
while((m=re.exec(s))) idx.push([m.index,m[1]])
const out={}
for (const w of want){
  const hit=idx.findIndex(([i,t])=>t===w)
  if(hit<0){out[w]=null;continue}
  const seg=s.slice(idx[hit][0], idx[hit+1]?idx[hit+1][0]:undefined)
  const o={en:w}
  for (const mm of seg.matchAll(/"(es|fr|de|it|pt)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) o[mm[1]]=JSON.parse('"'+mm[2]+'"')
  out[w]=o
}
fs.writeFileSync(process.argv[2], JSON.stringify(out,null,1))
for (const w of want) if (!out[w]) { console.error('no translation found for: '+w); process.exit(1) }
