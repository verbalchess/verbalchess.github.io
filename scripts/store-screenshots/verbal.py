# The Verbal Chess store screens in one language. Usage: verbal.py LANG OUTDIR WIDTH HEIGHT SCALE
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
    b=p.chromium.launch(executable_path=CHROME,args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    ctx=b.new_context(viewport={'width':W,'height':H}, device_scale_factor=DSF, has_touch=True, is_mobile=True, permissions=['microphone'])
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
    pg.goto(URL); pg.wait_for_function("!!(document.querySelector('#app') && document.querySelector('#app').__vue_app__ && document.querySelector('#app').__vue_app__._instance)", timeout=90000); pg.wait_for_timeout(4500); ready('en')
    if LANG!='en':
        go('/selectlanguage'); click(OWN[LANG]); click('Update Language'); pg.wait_for_timeout(3000); pg.wait_for_function("!!(document.querySelector('#app') && document.querySelector('#app').__vue_app__ && document.querySelector('#app').__vue_app__._instance)", timeout=90000); pg.wait_for_timeout(5000); ready(LANG)
    print('main in', LANG, ':', txt(260))
    go('/')
    pg.evaluate("""() => { const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const hits=[]; while(w.nextNode()) if(/V\\(\\d+\\.\\d+\\.\\d+\\)/.test(w.currentNode.nodeValue)) hits.push(w.currentNode); hits.forEach(t=>{ t.nodeValue=t.nodeValue.replace(/\\s*V\\(\\d+\\.\\d+\\.\\d+\\)/,'') }) }""")
    shot('02_menu')
    for attempt in range(6):
        engines(-5); tb(0)
        for w in ('pawn e four','knight f three','bishop c four'): say(w, 4500)
        t=txt(700); mm=re.search(r"1\. .{0,60}", t); print('   try', attempt+1, ':', mm.group(0) if mm else t[150:330])
        if re.search(r"1\. e4 e5 2\. \S?f3 \S?c6 3\. \S?c4", t): break
        endgame()
    print('game after', attempt+1, 'tries'); shot('01_game')
    endgame()
    go('/firststeps_knight'); shot('03_lesson')
    go('/booksmenu'); row(0)
    pg.get_by_text(re.compile(r'^\s*▸\s*1\. ')).locator('visible=true').first.click(); pg.wait_for_timeout(1500)
    pg.get_by_text(re.compile(r'\b1\s?: ')).locator('visible=true').first.click(); pg.wait_for_timeout(2000); shot('04_book')
    GET="""() => { let r=null; const walk=(v,d)=>{ if(!v||d>40||r) return; const c=v.component; if(c){ if(c.setupState&&('puzzle' in c.setupState)&&('startPuzzle' in c.setupState)) { r=JSON.stringify(c.setupState.puzzle); return } walk(c.subTree,d+1)} (Array.isArray(v.children)?v.children:[]).forEach(ch=>walk(ch,d+1)); if(v.suspense) walk(v.suspense.activeBranch,d+1) }; walk(document.querySelector('#app').__vue_app__._instance.subTree,0); return r }"""
    for attempt in range(8):
        go('/puzzlemenu'); go('/puzzles/puzzles'); tb(0); pg.wait_for_timeout(2500)
        pz=json.loads(pg.evaluate(GET) or '{}'); mv=pz.get('moves',[])
        if mv and all(len(m)==4 for m in mv) and len(mv)<=4:
            for m in mv[1::2]: say(spoken(m), 3500)
            if T('Solved!') in txt(600): break
    print('puzzle', pz.get('id'), mv, 'solved' if T('Solved!') in txt(600) else 'NOT SOLVED'); shot('05_puzzle')
    engines(-4); tb(1); print('  options rows:', len(rows()), '|', txt(200)); row(0); print('  picker:', txt(300))
    cand=leaves(); print('  picker items:', [h.inner_text().strip()[:24] for h in cand][:7]); cand[2].click(); pg.wait_for_timeout(1800)
    if len(rows())==0: done()      # still on the picker
    if len(rows())>3: done()                        # the options
    print('  blindfold screen:', txt(160))
    tb(0)
    for w in ('pawn d four','pawn c four','knight c three'): say(w, 4500)
    shot('06_blindfold')
    b.close()
