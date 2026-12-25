#!/usr/bin/env python3
"""
Reads the moves of an old chess book (descriptive notation: P-K4, Kt-KB3, BxPch, Castles) and
writes them as the lessons need them (e4, Nf3, Bxf7+, O-O).

  python3 scripts/read_descriptive.py "P-K4 P-K4 Kt-KB3 Kt-QB3 B-B4"
  python3 scripts/read_descriptive.py --fen "<position>" "Q-R5ch K-K2"

White's and Black's moves in turn, without numbers; the knight is Kt. A move that could mean two
things is settled by the moves after it: all the readings that fit are shown, and where they
differ. When none fits, it says where it got stuck: usually a misprint, or a scan read wrongly.
"""
import argparse, re
import chess

P={'K':6,'Q':5,'R':4,'B':3,'Kt':2,'P':1}
F={'QR':[0],'QKt':[1],'QB':[2],'Q':[3],'K':[4],'KB':[5],'KKt':[6],'KR':[7],'R':[0,7],'Kt':[1,6],'B':[2,5]}
def piece(t):          # "QKt" -> (type, side), "KBP"
    for n in ('Kt','R','B','Q','K','P'):
        if t.endswith(n) and (t[:-len(n)] in ('','K','Q') or n=='P'):
            return P[n],t[:-len(n)]
    raise ValueError(t)
def sq(t,white):
    m=re.fullmatch(r'(QR|QKt|QB|KR|KKt|KB|R|Kt|B|Q|K)([1-8]?)',t); r=int(m[2] or 1)
    return [chess.square(f,r-1 if white else 8-r) for f in F[m[1]]]
def cands(b,t):
    t0=t; ch=bool(re.search(r'(ch|mate)',t)); t=re.sub(r'(dis\.?|double)?\.?ch\.?|mate|!|\?|e\.p\.?','',t).strip()
    L=list(b.legal_moves)
    if t=='Castles': return [m for m in L if b.is_castling(m)]
    out=[]
    m=re.fullmatch(r'(\w+?)-(\w+?)(=(\w+))?',t); x=re.fullmatch(r'(\w+?)x(\w+?)(=(\w+))?',t)
    if m or x:
        g=m or x; ty,side=piece(g[1]); 
        for q in L:
            if b.is_castling(q) or b.piece_type_at(q.from_square)!=ty: continue
            if q.promotion and q.promotion!=P[g[4] or 'Q']: continue
            if m:
                if b.is_capture(q) or q.to_square not in sq(g[2],b.turn): continue
            else:
                if not b.is_capture(q): continue
                vt,vs=piece(g[2]); v=b.piece_type_at(q.to_square) or 1
                if v!=vt: continue
                if vt==1 and vs and chess.square_file(q.to_square) not in F.get(vs,range(8)): continue
            if ty==1 and side and chess.square_file(q.from_square) not in F.get(side,range(8)): continue
            if ty!=1 and side in('K','Q'):
                same=[y for y in L if b.piece_type_at(y.from_square)==ty and y.to_square==q.to_square]
                if len({y.from_square for y in same})>1:
                    f=chess.square_file(q.from_square); o=[chess.square_file(y.from_square) for y in same if y.from_square!=q.from_square]
                    if side=='K' and f<max(o): continue
                    if side=='Q' and f>min(o): continue
            if ch!=b.gives_check(q) and ch: continue
            out.append(q)
        ck=[q for q in out if b.gives_check(q)==ch]
        return ck or out
    raise ValueError(t0)
def solve(fen,text):
    T=text.split(); best=[0,None,'']; sols=[]
    def go(b,i,san):
        if len(sols)>3: return
        if i==len(T): sols.append(list(san)); return
        try: c=cands(b,T[i])
        except Exception as e: c=[]
        if i>=best[0]: best[:]=[i,T[i],b.fen()]
        for q in c:
            s=b.san(q); b.push(q); go(b,i+1,san+[s]); b.pop()
    go(chess.Board(fen) if fen else chess.Board(),0,[]); return sols,best,T

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("moves")
    ap.add_argument("--fen", default=None, help="the position it starts from")
    a = ap.parse_args()
    readings, best, words = solve(a.fen, a.moves)
    print(len(words), "moves;", len(readings), "reading" + ("" if len(readings) == 1 else "s"))
    for x in readings[:3]: print(" ".join(x))
    if not readings:
        print("stuck at move", best[0] + 1, best[1], "| after", " ".join(words[max(0, best[0] - 4):best[0]]), "|", best[2])
    elif len(readings) > 1:
        print("they differ at", [words[i] for i in range(len(words)) if len({x[i] for x in readings}) > 1][:5])

if __name__ == "__main__":
    main()
