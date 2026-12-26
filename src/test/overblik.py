# Kontaktark i telefonformat: python3 test/overblik.py bygget.html /tmp/ark_ [--hvad verdener,haendelser,vaaben,skaerme] [--world hav] [--size m|d]
# verdener: hver verden ved besøg 1, 3 og 6 (rolig) + 6 under skud. haendelser: varsel + to øjeblikke. vaaben: i luften, nedslag, efter.
import argparse,asyncio,io
from PIL import Image,ImageDraw
from faelles import Spil
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('ud');p.add_argument('--hvad',default='verdener,haendelser,vaaben,skaerme');p.add_argument('--world',default='');p.add_argument('--size',default='m');p.add_argument('--visits',default='1,3,6');a=p.parse_args()
def ark(ims,navn,kol,h=520,snit=None):
    ud=[]
    for t,b in ims:
        i=Image.open(io.BytesIO(b)).convert('RGB')
        if snit: i=i.crop((0,int(i.height*snit[0]),i.width,int(i.height*snit[1])))
        i=i.resize((int(i.width*h/i.height),h));c=Image.new('RGB',(i.width,h+18),'#111');c.paste(i,(0,18));ImageDraw.Draw(c).text((4,3),t,fill='#fff');ud.append(c)
    if not ud: return
    w=ud[0].width;s=Image.new('RGB',(w*kol,(h+18)*((len(ud)+kol-1)//kol)))
    for n,c in enumerate(ud): s.paste(c,(n%kol*w,n//kol*(h+18)))
    s.save(navn);print(navn,s.size,flush=True)
async def main():
    async with Spil(a.html,a.size) as S:
        H=a.hvad.split(',')
        async def proev(t,f):
            try: await f()
            except Exception as e: print('KUNNE IKKE:',t,str(e)[:200])
            for x in dict.fromkeys(S.nyefejl()): print('  ',t,x)
        if 'verdener' in H:
            W=[w for w in await S.js('Object.keys(WORLDS)') if not a.world or w in a.world.split(',')]
            ims=[];n=0
            for w in W:
                async def f():
                    vs=[int(x) for x in a.visits.split(',')]
                    for v in vs:
                        await S.stil(wd=w,visit=v,mode='hot');await S.js('()=>{trans=null}');await S.gaa(5);ims.append((f'{w} besøg {v}',await S.foto()))
                    await S.js("()=>{aim.ang=62;aim.pow=58;fire();}");await S.gaa(1.6);ims.append((f'{w} skud',await S.foto()))
                await proev(w,f)
                if len(ims)>=8: ark(ims,f'{a.ud}verden{n}.png',4,620);ims.clear();n+=1
            ark(ims,f'{a.ud}verden{n}.png',4,620)
        if 'haendelser' in H:
            ims=[];n=0
            for e in await S.js("Object.keys(EVENTS).concat(['ske','pote','baer'])"):
                async def f():
                    # simulér varsel (in:1 vises som "næste tur") og så selve hændelsen efter et fuser-skud
                    await S.js(SETEV,e);await S.gaa(2);ims.append((e+' varsel',await S.foto()))
                    await S.js("()=>{G.st.ev.in=0;V.st.ev&&(V.st.ev.in=0);aim.ang=100;aim.pow=20;fire();}");
                    await S.til("V.phase==='late'||ui!=='anim'",12,.1)
                    for s in (.9,1.6): await S.gaa(s);ims.append((f'{e} +{s}',await S.foto()))
                await proev('hændelse '+e,f)
                if len(ims)>=12: ark(ims,f'{a.ud}ev{n}.png',6,480);ims.clear();n+=1
            ark(ims,f'{a.ud}ev{n}.png',6,480)
        if 'vaaben' in H:
            ims=[];n=0
            for k in await S.js("Object.keys(WEAP)"):
                async def f():
                    await S.stil(w=k,ev=None,seed=77);await S.js("()=>{if(WEAP[aim.w].tx)aim.tx=Math.round(WEAP[aim.w].tx(V.st,0,Math.random));aim.ang=58;aim.pow=61;fire();}")
                    for s in (1.1,1.5,1.4): await S.gaa(s);ims.append((f'{k} +{s}',await S.foto()))
                await proev('våben '+k,f)
                if len(ims)>=18: ark(ims,f'{a.ud}vaaben{n}.png',6,400,(.12,.85));ims.clear();n+=1
            ark(ims,f'{a.ud}vaaben{n}.png',6,400,(.12,.85))
        if 'skaerme' in H:
            ims=[]
            await S.js('()=>goHome()');await S.gaa(6);ims.append(('forside',await S.foto()))
            async def f():
                await S.stil(wd='kage',ev=None);ims.append(('sigter',await S.foto()));await S.g.click('#wep');await S.gaa(.5);ims.append(('våbenvalg',await S.foto()));await S.js('()=>closeSheet()')
                await S.js("()=>{G.st.phase='shop';G.st.win=0;G.st.score=[1,0];G.st.pl.forEach(p=>{p.gain=90;p.sugar=240;});shopFlow();}");await S.gaa(.5);ims.append(('butik',await S.foto()));await S.js('()=>{closeSheet();G.st.phase="play";help();}');await S.gaa(.5);ims.append(('hjælp',await S.foto()));await S.js('()=>HELP.close()')
            await proev('skærme',f)
            async def f2():
                if await S.js("()=>typeof LAB!=='undefined'&&!!LAB"):
                    m=await S.js("()=>Object.keys(LAB)");print('LAB:',m);o=next((x for x in m if x in('open','show','ui','aabn')),None)
                    if o: await S.js(f"()=>LAB['{o}']()");await S.gaa(1.5);ims.append(('laboratoriet',await S.foto()))
            await proev('laboratoriet',f2);ark(ims,a.ud+'skaerme.png',6,700)
SETEV="""(e)=>{const s=newMatch(4242,{name:'Jørgen',pot:'chai'},{name:'Mona',pot:'earl'},3,{n:30,vis:{}});s.order=['lag'];s.round=0;startRound(s);s.round=4;s.who=0;s.turn=7;s.wnext=99;s.mad=90;s.world='kage';const q=new World(s);s.ev=Object.assign({k:e,in:1},EVENTS[e]?EVENTS[e].make(q):e==='ske'?{x:s.pl[1].x}:e==='pote'?{dir:1}:{xs:[400,560,840,1000]});G={mode:'hot',need:3,st:s};$('home').hidden=true;closeSheet();anims=[];cur=null;V=null;trans=null;ui='idle';next();}"""
asyncio.run(main())
