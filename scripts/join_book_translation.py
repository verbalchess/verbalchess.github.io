#!/usr/bin/env python3
"""
Makes a book's translation file from plain text files, one translated line per English text.

  python3 scripts/join_book_translation.py <language> <book> <folder> [-l]
  python3 scripts/join_book_translation.py fr common_sense ~/tr/fr/common_sense -l

The folder holds .txt files: a line "# <lesson id>", then that lesson's texts translated, in the
order they first appear in the book (a text that came in an earlier lesson isn't repeated). The
last block is "# book": the chapters, sections and the book's own title.
-l lists the English of the lessons that aren't translated yet, in just that form: translate
those lines and save them. A lesson whose number of lines doesn't match is shown side by side and
left out. Squares or moves that differ from the English are shown. Writes
src/lessons/<language>/<book>.json. Then: python3 scripts/book_texts.py <book> --check <language>
"""
import glob, json, os, re, sys
import book_texts as b

if len(sys.argv) < 4: sys.exit(__doc__)
lang, book, folder = sys.argv[1:4]
show = '-l' in sys.argv
d=json.load(open(os.path.join(b.HERE, book + '.source.json'))); L={l['id']:l for l in d['lessons']}
order=[l['id'] for l in d['lessons']]; blocks={}; k=None
for f in sorted(glob.glob(os.path.join(os.path.expanduser(folder), '*.txt'))):
    for x in open(f).read().split('\n'):
        if x.startswith('# '): k=x[2:].strip(); blocks[k]=[]
        elif x.strip(): blocks[k].append(x.strip())
seen=set(); out={}
rest={kk:v for kk,v in d.items() if kk!='lessons'}
for i in order+['book']:
    new=[]
    for t in b.texts(L[i] if i!='book' else rest):
        if t not in seen: seen.add(t); new.append(t)
    if i not in blocks: 
        if show: print('#',i); print('\n'.join(new))
        continue
    g=blocks[i]
    if len(g)!=len(new):
        print('!!',i,len(new),'English',len(g),lang)
        for n in range(max(len(g),len(new))): print('  ',new[n][:60] if n<len(new) else '-','|',g[n][:60] if n<len(g) else '-')
        continue
    for a,z in zip(new,g):
        if a.endswith(' '): z+=' '
        out[a]=z
        if sorted(b.MOVE.findall(a))!=sorted(b.MOVE.findall(z)): print('squares',i,'|',a,'|',z)
        if abs(len(z)-len(a))>25+0.6*len(a): print('length',i,'|',a,'|',z)
os.makedirs(os.path.join(b.HERE, lang), exist_ok=True)
json.dump(out,open(os.path.join(b.HERE, lang, book + '.json'),'w'),ensure_ascii=False,indent=0); print(len(out),'of',len(seen))
