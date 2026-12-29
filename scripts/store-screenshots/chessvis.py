# The ChessVis store screens in one language. Usage: chessvis.py LANG OUTDIR WIDTH HEIGHT SCALE
# (run.sh starts the program and calls this; see README.md)
import os, sys, json, re
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
URL=os.environ.get('APP_URL','http://localhost:5199/')
LANG=sys.argv[1]; OUT=sys.argv[2].rstrip('/')+'/'; W,H,DSF=int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5])
TR=json.load(open(os.environ.get('LABELS', os.path.join(HERE,'labels.json')), encoding='utf-8')); T=lambda s: TR[s][LANG]
OWN={'es':'Español (Spanish)','fr':'Français (French)','it':'Italiano (Italian)','de':'Deutsch (German)','pt':'Português (Portuguese)'}
NUM={'1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight'}
spoken=lambda uci: f"{uci[0]} {NUM[uci[1]]} {uci[2]} {NUM[uci[3]]}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':W,'height':H}, device_scale_factor=DSF, has_touch=True, is_mobile=True)
    pg=ctx.new_page(); pg.on('pageerror',lambda e: print('   !!PAGEERROR', str(e)[:160]))
    pg.route(lambda u: 'localhost' not in u and '127.0.0.1' not in u, lambda r: r.abort())
    root="document.querySelector('#app').__vue_app__._instance"
    go=lambda r: (pg.evaluate("(r) => "+root+".setupState.whereNext(r)", r), pg.wait_for_timeout(2200))
    say=lambda w,t=1500: (pg.evaluate("(w) => { const s="+root+".setupState; s.wordsSaid = w; s.wordsSaidTrigger++ }", w), pg.wait_for_timeout(t))
    txt=lambda n=330: pg.inner_text('body').replace('\n',' | ')[:n]
    def click(t,ex=True,to=3000): pg.get_by_text(t, exact=ex).locator('visible=true').first.click(timeout=to); pg.wait_for_timeout(1800)
    def tb(i):          # the i-th toolbar button, left to right
        hs=[h for h in pg.locator('ion-button').locator('visible=true').element_handles() if (h.bounding_box() or {'y':0})['y'] > H-110]
        hs.sort(key=lambda h: h.bounding_box()['x']); hs[i].click(); pg.wait_for_timeout(1800)
    def done(): pg.touchscreen.tap(32,27); pg.wait_for_timeout(1800)
    def rows():
        hs=[h for h in pg.locator('ion-item').locator('visible=true').element_handles() if h.bounding_box()]
        hs.sort(key=lambda h: h.bounding_box()['y']); return hs
    def row(i): rows()[i].click(); pg.wait_for_timeout(1800)
    def leaves():     # the one-line texts in the page body, top to bottom (picker lines, yes / no)
        c=[h for h in pg.locator('ion-content *').locator('visible=true').element_handles() if (h.inner_text() or '').strip() and '\n' not in (h.inner_text() or '').strip() and h.evaluate('e=>e.children.length')==0]
        c=[h for h in c if h.bounding_box() and 50<h.bounding_box()['y']<H-110]; c.sort(key=lambda h: h.bounding_box()['y']); return c
    def endgame():
        tb(0); pg.wait_for_timeout(1200); l=leaves()
        if len(l)==2: l[0].click(); pg.wait_for_timeout(1500)
        else: print('   end game: no yes/no seen:', txt(120))
    def engines(i):   # Play Computer is -5, Play Blindfold -4: counted from the end, since Continue Game can be first
        go('/enginemenu'); rows()[i].click(); pg.wait_for_timeout(1800)
    def ready(lang):
        for t in (TR['Play with Voice'][lang],):
            try: click(t, True, 1500)
            except Exception: pass
        for i in range(60):
            pg.wait_for_timeout(1500)
            if pg.locator('ion-button').locator('visible=true').count()>0 and len(pg.inner_text('body'))<700 and 'megab' not in pg.inner_text('body').lower() and '41' not in pg.inner_text('body')[:400]: break
        try: click(TR['For this device, you must click this button to allow program to speak'][lang], True, 1500)
        except Exception: pass
    def shot(n): pg.wait_for_timeout(600); pg.screenshot(path=OUT+n+'.png'); print('SHOT', n, '|', txt(200))
    pg.goto(URL); pg.wait_for_function("!!(document.querySelector('#app') && document.querySelector('#app').__vue_app__ && document.querySelector('#app').__vue_app__._instance)", timeout=90000); pg.wait_for_timeout(4500)
    def start(lang):
        try: click(TR['Start Training'][lang], True, 2500)
        except Exception: pass
        pg.wait_for_timeout(1500)
    start('en')
    if LANG!='en':
        go('/selectlanguage'); click(OWN[LANG]); click('Update Language'); pg.wait_for_timeout(3000); pg.wait_for_function("!!(document.querySelector('#app') && document.querySelector('#app').__vue_app__ && document.querySelector('#app').__vue_app__._instance)", timeout=90000); pg.wait_for_timeout(5000); start(LANG)
    print('main in', LANG, ':', txt(200))
    VER="""() => { const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const hits=[]; while(w.nextNode()) if(/V\\(\\d+\\.\\d+\\.\\d+\\)/.test(w.currentNode.nodeValue)) hits.push(w.currentNode); hits.forEach(t=>{ t.nodeValue=t.nodeValue.replace(/\\s*V\\(\\d+\\.\\d+\\.\\d+\\)/,'') }) }"""
    go('/'); pg.evaluate(VER); shot('05_menu')
    go('/movefollowing/beginning'); print('  mf toolbar:', len(rows()), txt(260)); tb(0); pg.wait_for_timeout(1500); shot('01_follow')
    go('/whoguardswhom'); pg.wait_for_timeout(1000); shot('02_guard')
    go('/puzzlemenu'); go('/puzzles/blindfold'); tb(0); pg.wait_for_timeout(2500); shot('03_blindfold')
    GET="""() => { let r=null; const walk=(v,d)=>{ if(!v||d>40||r) return; const c=v.component; if(c){ if(c.setupState&&('puzzle' in c.setupState)&&('startPuzzle' in c.setupState)) { r=JSON.stringify(c.setupState.puzzle); return } walk(c.subTree,d+1)} (Array.isArray(v.children)?v.children:[]).forEach(ch=>walk(ch,d+1)); if(v.suspense) walk(v.suspense.activeBranch,d+1) }; walk(document.querySelector('#app').__vue_app__._instance.subTree,0); return r }"""
    for attempt in range(8):
        go('/puzzlemenu'); go('/puzzles/puzzles'); tb(0); pg.wait_for_timeout(2500)
        pz=json.loads(pg.evaluate(GET) or '{}'); mv=pz.get('moves',[])
        if mv and all(len(m)==4 for m in mv) and len(mv)<=4:
            flipped=' w ' in pz['fen']          # the opponent moves first, so the player has the other colour
            bx=pg.evaluate("() => { const r=[...document.querySelectorAll('rect.square')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getBoundingClientRect()); const l=Math.min(...r.map(x=>x.left)), t=Math.min(...r.map(x=>x.top)), rt=Math.max(...r.map(x=>x.right)); return [l,t,(rt-l)/8] }")
            def tap(sq):
                f=ord(sq[0])-97; r=int(sq[1])-1
                x=bx[0]+((7-f if flipped else f)+0.5)*bx[2]; y=bx[1]+((r if flipped else 7-r)+0.5)*bx[2]
                pg.touchscreen.tap(x,y); pg.wait_for_timeout(700)
            for m in mv[1::2]: tap(m[:2]); tap(m[2:]); pg.wait_for_timeout(2800)
            if T('Solved!') in txt(600): break
            print('   not solved:', txt(400)[150:400])
    print('puzzle', pz.get('id'), mv, 'solved' if T('Solved!') in txt(600) else 'NOT SOLVED'); shot('04_puzzle')
    go('/booksmenu'); print('  books rows:', len(rows()), txt(200))
    if rows(): row(0)
    else: leaves()[0].click(); pg.wait_for_timeout(1800)
    pg.get_by_text(re.compile(r'^\s*▸\s*1\. ')).locator('visible=true').first.click(); pg.wait_for_timeout(1500)
    pg.get_by_text(re.compile(r'\b1\s?: ')).locator('visible=true').first.click(); pg.wait_for_timeout(2000); shot('06_book')
    b.close()
