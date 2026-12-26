import glob,os,json
from playwright.sync_api import sync_playwright
h='<body style="background:#1a1c1d;color:#d8cdb0;margin:10px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px 20px">'
for d in sorted(glob.glob('node_modules/@fontsource/*')):
    n=os.path.basename(d);fs=[f for f in glob.glob(d+'/files/*-latin-*-normal.woff2') if 'latin-ext' not in f]
    f=sorted(fs)[-1] if fs else None
    if not f: continue
    h+=f'<style>@font-face{{font-family:"{n}";src:url({f})}}</style><div><small style="font:11px sans-serif">{n} {os.path.getsize(f)}</small><div style="font:44px/1 \'{n}\'">Storm i en tepotte</div><div style="font:20px/1.2 \'{n}\'">Våbenlaboratoriet 72 48° ÆØÅ Affyr</div></div>'
open('f.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1300,'height':760});g.goto('file:///tmp/uif/f.html');g.wait_for_timeout(500);g.screenshot(path='f.png')
