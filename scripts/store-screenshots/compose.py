# Puts each screen under its caption, at the sizes the stores take.
# Usage: compose.py RAWDIR OUTDIR PROGRAM LANG phone|ipad    (PROGRAM: verbal or chessvis)
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
RAW,OUT,PROGRAM,LANG,KIND=sys.argv[1:6]
CAPS=json.load(open(os.path.join(HERE,'captions.json'),encoding='utf-8'))[PROGRAM]
CAPS=[[shot,text[LANG]] for shot,text in CAPS]
BG=(24,52,110); FG=(255,255,255)
FONT=os.environ.get('CAPTION_FONT','/usr/share/fonts/opentype/inter/Inter-Bold.otf')
def wrap(d,text,font,maxw):
    words=text.split(); lines=[]; cur=''
    for w in words:
        t=(cur+' '+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    lines.append(cur); return lines
def make(raw,caption,size,capH,shotW,fontpx,radius):
    W,H=size; c=Image.new('RGB',size,BG); d=ImageDraw.Draw(c)
    f=ImageFont.truetype(FONT,fontpx); lines=wrap(d,caption,f,W-120)
    while len(lines)>2: fontpx-=4; f=ImageFont.truetype(FONT,fontpx); lines=wrap(d,caption,f,W-120)
    lh=int(fontpx*1.22); y=(capH-lh*len(lines))//2
    for ln in lines:
        d.text(((W-d.textlength(ln,font=f))/2,y),ln,font=f,fill=FG); y+=lh
    s=Image.open(raw).convert('RGB'); shotH=round(s.height*shotW/s.width); s=s.resize((shotW,shotH),Image.LANCZOS)
    m=Image.new('L',(shotW,shotH),0); ImageDraw.Draw(m).rounded_rectangle((0,0,shotW-1,shotH-1),radius,fill=255)
    c.paste(s,((W-shotW)//2,capH),m)
    assert capH+shotH<=H, (capH,shotH,H)
    return c
LAYOUTS={'phone':(('apple-iphone-6.9',(1320,2868),470,1188,88,54),('google-phone',(1080,2160),330,950,70,44)),
         'ipad':(('apple-ipad-13',(2064,2752),400,1740,104,60),)}
for n,(raw,cap) in enumerate(CAPS,1):
    for name,size,capH,shotW,fpx,rad in LAYOUTS[KIND]:
        os.makedirs(f'{OUT}/{name}',exist_ok=True)
        im=make(f'{RAW}/{raw}.png',cap,size,capH,shotW,fpx,rad)
        im.save(f'{OUT}/{name}/{n:02d}.png')
print('made',len(CAPS),KIND,'in',OUT)
