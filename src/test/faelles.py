# Fælles for testværktøjerne: åbner et bygget spil med kunstigt ur (spillets tid står stille, til vi skruer på det),
# så målinger er ens, uanset hvor travl maskinen er. Én "billedopdatering" pr. 40 ms spiltid.
import os
from playwright.async_api import async_playwright
SIZES={'m':(390,780),'d':(1280,760)}
# opstiller en kamp. o={wd,visit,turn,round,w,ev,map,mode,meta,need,seed}
SET="""(o)=>{const s=newMatch(o.seed||4242,{name:'Jørgen',pot:'chai'},{name:'Mona',pot:'earl'},o.need||3,{n:o.meta??30,vis:{}});
 s.order=[o.map||'lag','lag','krans','bruns','othello','droem'];s.round=0;startRound(s);s.round=o.round||4;s.who=o.who||0;s.turn=o.turn??6;s.pl[0].hp=72;s.pl[1].hp=55;
 for(const k in WEAP)if(k!=='te')s.pl[0].inv[k]=3;s.pl[0].w=o.w||'te';s.mad=Math.min(100,(s.round-1)*22+s.turn*4);s.wnext=99;s.ev=null;
 if(o.wd&&o.wd!=='kage'){s.vis=s.vis||{};s.vis[o.wd]=(o.visit||1)-1;const q=new World(s);q.toWorld(o.wd);Object.assign(s,cleanState(q));s.wleft=99;}
 if(o.ev){const q=new World(s);s.ev=Object.assign({k:o.ev,in:o.evin??1},EVENTS[o.ev]?EVENTS[o.ev].make(q):{});}
 G={mode:o.mode||'hot',lvl:1,need:s.need,st:s};$('home').hidden=true;closeSheet();anims=[];cur=null;V=null;trans=null;ui='idle';next();return Object.keys(s.wd||{});}"""
class Spil:
    def __init__(s,html,size='m',storage=None,js=''): s.html,s.size,s.storage,s.init=html,size,storage,js;s.fejl=[]
    async def __aenter__(s):
        s.pw=await async_playwright().start();s.b=await s.pw.chromium.launch(args=['--no-sandbox','--mute-audio']);w,h=SIZES[s.size]
        s.c=await s.b.new_context(viewport={'width':w,'height':h},has_touch=s.size=='m');g=s.g=await s.c.new_page()
        g.on('pageerror',lambda e:s.fejl.append('FEJL '+str(e)+' '+' | '.join((e.stack or '').split('\n')[1:3])))
        g.on('console',lambda m:m.type=='error' and s.fejl.append('KONSOL '+m.text[:300]))
        st={'set':1,'rundtur':'slut'} if s.storage is None else s.storage
        await g.add_init_script("try{if(!sessionStorage.t0){sessionStorage.t0=1;const o=%s;for(const k in o)localStorage.setItem('tepotte.'+k,JSON.stringify(o[k]));}}catch(e){}"%__import__('json').dumps(st))
        await g.clock.install(time=1700000000)
        # spillet får ~25 billeder i sekundet (nok til simulationen: højst 5 skridt a 1/60 s pr. billede)
        await g.add_init_script("window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),40);window.cancelAnimationFrame=clearTimeout;"+s.init)
        await g.goto('file://'+os.path.abspath(s.html));await g.clock.pause_at(1700000003);return s
    async def __aexit__(s,*a):
        await s.b.close();await s.pw.stop()
    async def gaa(s,sek): await s.g.clock.run_for(int(sek*1000))
    async def js(s,k,*a): return await s.g.evaluate(k,*a)
    async def stil(s,**o): r=await s.js(SET,o);await s.gaa(.3);return r
    async def foto(s,p=None): return await s.g.screenshot(path=p,type='png') if p else await s.g.screenshot(type='png')
    # vent (spiltid) til betingelse er sand
    async def til(s,cond,maks=30,trin=.2):
        t=0
        while t<maks:
            if await s.js('()=>!!('+cond+')'): return t
            await s.gaa(trin);t+=trin
        return None
    def nyefejl(s): r=s.fejl[:];s.fejl.clear();return r
