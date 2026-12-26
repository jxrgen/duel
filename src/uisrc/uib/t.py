import asyncio,sys,json
from playwright.async_api import async_playwright
from PIL import Image
SET="""o=>{o=Object.assign({world:'kage',map:'lag',turn:6,round:2,w:'te',ev:'',mode:'hot',hp:[72,55],n:0},o);const s=newMatch(4242,{name:'Jørgen',pot:'chai'},{name:'Mona',pot:'earl'},3,{n:o.n});s.order=[o.map,'lag','krans','bruns','othello','droem'];s.round=0;startRound(s);s.round=o.round;s.who=0;s.turn=o.turn;s.pl[0].hp=o.hp[0];s.pl[1].hp=o.hp[1];for(const k in WEAP)if(k!=='te')s.pl[0].inv[k]=3;s.pl[0].w=o.w;s.mad=o.mad??madOf(s);if(o.world!=='kage'){const q=new World(s);q.toWorld(o.world);Object.assign(s,cleanState(q));}if(o.ev){const q=new World(s);s.ev=Object.assign({k:o.ev,in:0},EVENTS[o.ev]?EVENTS[o.ev].make(q):{xs:[400,800],x:600});}s.crates=[{x:560,y:400,g:'citron'}];G={mode:o.mode,lvl:1,need:3,st:s};$('home').hidden=true;closeSheet();anims=[];cur=null;V=null;trans=null;ui='idle';next();}"""
class P:
    def __init__(s,url='file:///tmp/ui.html'):s.url=url
    async def __aenter__(s):
        s.pw=await async_playwright().start();s.b=await s.pw.chromium.launch(args=['--no-sandbox']);s.err=[];return s
    async def __aexit__(s,*a):await s.b.close();await s.pw.stop();print('FEJL:' if s.err else 'ingen fejl',set(s.err))
    async def page(s,w=390,h=780,touch=None,help=False,set=None,store=None):
        touch=w<900 if touch is None else touch
        c=await s.b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch);g=await c.new_page();g.on('pageerror',lambda e:s.err.append(str(e)));g.on('console',lambda m:m.type=='error' and s.err.append(m.text))
        await g.add_init_script("window.__HELP=%s;localStorage.getItem('x')||(localStorage.setItem('x',1),%s)"%('true' if help else 'false','0' if help else "localStorage.setItem('tepotte.rundtur','\"slut\"')"))
        await g.goto(s.url);await g.wait_for_timeout(400)
        if set is not None:await g.evaluate(SET,set);await g.wait_for_timeout(1500)
        return g
def side(names,out,h=780):
    a=[Image.open(n).convert('RGB') for n in names];a=[i.resize((int(i.width*h/i.height),h)) if i.height!=h else i for i in a]
    w=Image.new('RGB',(sum(i.width+8 for i in a),h),'#fff');x=0
    for i in a:w.paste(i,(x,0));x+=i.width+8
    w.save(out)
