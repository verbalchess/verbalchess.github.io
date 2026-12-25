#!/usr/bin/env python3
"""
What Stockfish thinks of a book's games, to read before writing "you're winning": its score for
the player after each of his moves, at the end of the lesson and at the end of each side line
(100 is a pawn). (!250 Nxe5) after a move: it loses more than a pawn, and Stockfish preferred that.
Old books are often wrong; say so in the text, or leave the claim out.

  STOCKFISH=/usr/games/stockfish python3 scripts/score_lessons.py src/lessons/<book>.source.json [lesson ids]
"""
import json,os,sys,chess,chess.engine
from multiprocessing import Pool
def go(l):
    e=chess.engine.SimpleEngine.popen_uci(os.environ.get('STOCKFISH','stockfish')); out=[]
    sc=lambda b:(0 if b.is_stalemate() else 9999*(-1 if b.turn else 1)) if b.is_game_over() else e.analyse(b,chess.engine.Limit(depth=16))['score'].white().score(mate_score=10000)
    sg=1 if l["side"]=="w" else -1
    b=chess.Board(l["fen"]); fens=[b.fen()]; T=[]
    if "first" in l: b.push_san(l["first"]); fens=[b.fen()]
    for s in l["steps"]:
        if "move" not in s: continue
        for x in s.get("lead",[]): b.push_san(x); fens.append(b.fen())
        a=sc(b)*sg; b.push_san(s["move"]); fens.append(b.fen()); z=sc(b)*sg; T.append(s["move"]+":"+str(z))
        if a-z>120 and z<500: 
            c=b.copy(); c.pop(); i=e.analyse(c,chess.engine.Limit(depth=16)); T.append("(!"+str(a)+" "+c.san(i["pv"][0])+")")
        if "reply" in s: b.push_san(s["reply"]); fens.append(b.fen())
    out.append(l["id"]+" "+l["name"]+" | "+" ".join(T)+" | END "+str(sc(b)*sg))
    def line(x,fen,d=1):
        c=chess.Board(fen); t=[]
        for k in x["moves"]:
            if "ask" in k:
                a=sc(c)*sg
            c.push_san(k["move"])
            if "ask" in k:
                z=sc(c)*sg
                if a-z>120 and z<900: t.append(k["move"]+f" loses {a}->{z}")
            for y in k.get("lines",[]): line(y,c.fen(),d+1)
        out.append("   "*d+x["ask"][:52]+" -> "+str(sc(c)*sg)+" "+"; ".join(t))
    for s in l["steps"]:
        for x in s.get("lines",[]): line(x,fens[x["at"]])
    e.quit(); return "\n".join(out)
if __name__=="__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    L=json.load(open(sys.argv[1]))["lessons"]; want=sys.argv[2:]
    with Pool(2) as p:
        for x in p.imap(go,[l for l in L if l["task"]!="quiz" and (not want or l["id"] in want)]): print(x,flush=True)
