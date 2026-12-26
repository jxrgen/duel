# python3 build.py [ud.html] [--only weapons,cat]   (--only: medtag kun disse af modulerne)
import base64,sys,os
M=['weapons','lab','events','worlds_a','worlds_b','worlds_c','cat','horror','audio']
a=sys.argv[1:];only=None
if '--only' in a:
    i=a.index('--only');only=[x for x in a[i+1].split(',') if x];del a[i:i+2]
out=a[0] if a else 'index.html'
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F=['reg','core','kit','art']+[m for m in M if only is None or m in only]+['net','ui','help']
h=open('page.html').read()
js=''.join('<script>\n%s// ----- %s.js -----\n%s\n</script>\n'%('"use strict";\n' if f in M else '',f,open(f+'.js').read()) for f in F if os.path.exists(f+'.js'))
css=''.join(open(f+'.css').read() for f in F if os.path.exists(f+'.css'))
d='fonts/'
f=lambda p:base64.b64encode(open(d+p,'rb').read()).decode()
h=h.replace('/*__FONT__*/',"@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,"+f('shrikhand-latin-400-normal.woff2')+") format('woff2')}\n@font-face{font-family:Figtree;font-weight:300 900;src:url(data:font/woff2;base64,"+f('figtree-latin-wght-normal.woff2')+") format('woff2')}")
h=h.replace('/*__CSS__*/',css).replace('<!--__SCRIPTS__-->',js)
open(out,'w').write(h);print(out,len(h))
