from playwright.sync_api import sync_playwright
from PIL import Image
W,H=2172,584
exec(open('rio.py').read()); exec(open('audi.py').read()); exec(open('serena.py').read()); exec(open('zafira.py').read()); car=open('jazz.svg').read()+open('rio.svg').read()+open('audi.svg').read()+open('serena.svg').read()+open('zafira.svg').read()
bay=lambda x:f'M{x} 511 {x+134} 558'
xs=[635+128*k for k in range(6)]
def carat(sym,x,y,w,r=475/780,k=3): h=w*r; return f'<g transform="translate({x} {y}) skewY({k})"><ellipse cx="{w*.52}" cy="{h*.86}" rx="{w*.5}" ry="{h*.14}" fill="#1b2340" opacity=".38" transform="rotate(6 {w*.5} {h*.86})"/><use href="#{sym}" width="{w}" height="{h}"/></g>'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{car}<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#63b54b"/><stop offset="1" stop-color="#3f9440"/></linearGradient><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4bbc8"/><stop offset="1" stop-color="#a3abba"/></linearGradient></defs>
<path d="M0 483H{W}V{H}H0z" fill="url(#g)"/><path d="M604 483H1262Q1282 483 1300 490L1448 556Q1464 566 1440 567H700Q676 567 660 556L594 494Q588 483 604 483z" fill="url(#t)"/>
<path d="{' '.join(bay(x) for x in xs)}" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" fill="none"/>
<g font-family="Liberation Serif" font-weight="700" font-size="33.5" word-spacing="7" transform="rotate(-1.6 1010 350)"><text x="842" y="353" textLength="336" lengthAdjust="spacing" fill="#55617b" id="s1">AS-SUFFA INSTITUTE</text><text x="841" y="352" textLength="336" lengthAdjust="spacing" fill="#7c88a0">AS-SUFFA INSTITUTE</text><text x="840" y="351" textLength="336" lengthAdjust="spacing" fill="#fff" stroke="#5b6782" stroke-width="1.1">AS-SUFFA INSTITUTE</text></g>
{carat('serena',1251,452,164,.6258,5)}{carat('rio',1108,470,156,.5604)}{carat('zafira',986,470,129,.674,-1)}{carat('jazz',858,469,150)}{carat('audi',703,467,160,.5895,0)}</svg>'''
open('scene.html','w').write(f'<body style="margin:0;background:url(/as.png) no-repeat"><div style="position:relative">{svg}</div>')
import base64
b=base64.b64encode(open('bld2.png','rb').read()).decode()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); q=br.new_page(viewport={"width":W,"height":H},device_scale_factor=1)
    q.set_content(f'<body style="margin:0;background:url(data:image/png;base64,{b}) no-repeat">{svg}'); q.wait_for_timeout(500); q.screenshot(path='scene.png')
    q.set_content(f'<body style="margin:0;background:#8f9bb0"><svg width="1170" height="720">{car}<use href="#zafira" width="980" height="660" x="30" y="50"/></svg>'); q.set_viewport_size({"width":1170,"height":720}); q.screenshot(path='car.png')
