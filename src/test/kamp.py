# Spiller en hel kamp mod bot til ende: python3 test/kamp.py bygget.html [--size m|d|begge] [--meta 0] [--need 3] [--lvl 1] [--kampe 1] [--rute] [--billeder mappe]
# Starter som en ny spiller (tom hukommelse, medmindre --meta) gennem forsiden, trykker på rigtige knapper og logger, hvad der sker hvornår.
# Tider er spiltid (kunstigt ur), uden spillerens egen betænkningstid (vi venter 1 s, før vi skyder).
import argparse,asyncio,json,os
from faelles import Spil
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('--size',default='begge');p.add_argument('--meta',type=int,default=0);p.add_argument('--need',type=int,default=3);p.add_argument('--lvl',type=int,default=1);p.add_argument('--kampe',type=int,default=1);p.add_argument('--billeder',default='');p.add_argument('--udenhjaelp',action='store_true');p.add_argument('--hjaelpfra',action='store_true',help='spilleren har slået hjælpebokse fra');a=p.parse_args()
KIG="""()=>{window.__L={toast:[],boks:[],verden:[],ev:[]};const n=()=>G&&G.st?'r'+G.st.round+'/t'+G.st.turn:'-';
 new MutationObserver(m=>{for(const x of m)for(const e of x.addedNodes)__L.toast.push(n()+' '+e.textContent);}).observe($('msg'),{childList:true});
 for(const id of ['card','pop','codex']){const e=$(id);if(!e)continue;let vis=!e.hidden,txt='';new MutationObserver(()=>{const v=!e.hidden,t=(e.querySelector('h3,h2,b')||e).textContent.slice(0,40);if(v&&(!vis||t!==txt))__L.boks.push(n()+' '+id+(e.className?'.'+e.className:'')+': '+t);vis=v;txt=t;}).observe(e,{childList:true,attributes:true,subtree:true});}
 let lw='',le='';__L.iv=setInterval(()=>{if(!V||!G||G.mode==='demo')return;const s=V.st;if(s.world!==lw){lw=s.world;__L.verden.push('r'+s.round+'/t'+s.turn+' '+lw);}const e=s.ev?s.ev.k+s.round+'/'+s.turn:'';if(s.ev&&s.ev.k+s.round!==le){le=s.ev.k+s.round;__L.ev.push('r'+s.round+'/t'+s.turn+' '+s.ev.k);}},200);}"""
HUD="""()=>{const h=id=>{const e=$(id);return e&&!e.hidden?e.offsetHeight:0;};const set=new Set();let n=0;const st=5;for(let y=2;y<vh;y+=st)for(let x=2;x<vw;x+=st){n++;const e=document.elementFromPoint(x,y);if(e&&e!==cv&&e!==document.body&&e!==document.documentElement&&!(e.id==='msg'))set.add(x+','+y);}
 return {top:100*h('hud')/vh,strip:100*h('strip')/vh,bund:100*(h('ctl')||h('wait'))/vh,areal:100*set.size/n};}"""
LAAS="""()=>{if(typeof avail!=='function')return null;const s=G.st;return [...Object.keys(WEAP),...Object.keys(UPS)].filter(k=>avail(s,k));}"""
async def spil(size,nr,storage):
    print(f'=== {a.html} {size} kamp {nr+1} meta {storage.get("meta",{}).get("n",0) if storage else 0}')
    async with Spil(a.html,size,storage,js='' if a.udenhjaelp else 'window.__HELP=1;') as S:
        await S.gaa(6);demo=await S.js("()=>[G.mode,V.st.world,V.st.ev&&V.st.ev.k]");await S.js(KIG);
        if a.billeder: os.makedirs(a.billeder,exist_ok=True);await S.foto(f'{a.billeder}/{size}_forside.png')
        await S.g.click('#hBot');await S.gaa(.3);await S.g.click(f'text="{a.need} runder"');await S.g.locator('#sheet button',has_text=['Lunken','Varm','Kogende'][a.lvl]).first.click();await S.g.locator('.foot .red').click()
        tid=0;ture=[];hud=[];laast=set();opl=[];nys=None;t0=None;sidst=None;slut=None;haeng=0;skrevet=[]
        for n in range(6000):
            q=await S.js("()=>[ui,G.st.round,G.st.turn,G.st.phase,!$('sheet').hidden,G.st.who,!!trans,G.st.pl.map(p=>Math.round(p.hp)).join('/'),G.st.pl.map(p=>p.sugar).join('/'),G.st.pl.map(p=>Object.values(p.up).reduce((x,y)=>x+y,0)).join('/')]");u,rd,tu,ph,sh,who,tr=q[:7]
            if sidst!=q[:6]: haeng=0
            sidst=q[:6];haeng+=1
            if haeng>200: skrevet.append('HÆNGER: '+json.dumps(q));await S.foto('/tmp/kamp_haenger.png');break
            if u=='over': slut=await S.js("()=>[G.st.score.join('-'),G.st.win,G.st.pl.map(p=>p.total).join('/')]");break
            if u=='shop' and sh:
                l=await S.js(LAAS)
                if l is not None:
                    ny=[k for k in l if k not in laast];laast|=set(l);opl.append(f'butik efter runde {rd}: {len(l)} mulige, nye: '+' '.join(ny))
                bk=await S.js("()=>{let n=0;for(let i=0;i<8;i++){const q=[...document.querySelectorAll('#sheet .it button:not(:disabled)')];if(!q.length)break;q[Math.floor(Math.random()*q.length)].click();n++;}return n;}")
                skrevet.append(f'butik {rd}: sukker {q[8]}, opgraderinger {q[9]}, købte {bk}')
                if a.billeder: await S.foto(f'{a.billeder}/{size}_butik{rd}.png')
                await S.g.locator('.foot .red').click();await S.gaa(.4);t0=None;continue
            if u=='aim' and not tr:
                if t0 is not None: ture.append(tid-t0)
                await S.gaa(1);tid+=1
                if tu%4<2: hud.append(await S.js(HUD))
                if a.billeder and tu<3: await S.foto(f'{a.billeder}/{size}_r{rd}t{tu}.png')
                await S.js("()=>{for(let i=0;i<9;i++){const c=$('card');if(!c||c.hidden)break;const b=[...c.querySelectorAll('button')].pop();if(!b)break;b.click();}}") # luk hjælpekort som en spiller
                r=await S.js("()=>{if(ui!=='aim'||!aim)return null;const{pre,act}=botThink(G.st,1);aim.w=act.k;aim.ang=act.ang;aim.pow=act.pow;if(act.tx!==undefined)aim.tx=act.tx;knobs();const f=$('fire'),b=f.getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);const d=e&&(e===f||f.contains(e))?null:(e?(e.id||e.className||e.tagName):'intet');f.click();return d;}")
                if r: skrevet.append(f'r{rd}/t{tu} skydeknap dækket af {r}')
                t0=tid
            await S.gaa(.4);tid+=.4
        L=await S.js("()=>{clearInterval(__L.iv);return __L}")
        print('forsiden:',demo,'FEJL: verden/hændelse på demo' if demo[1]!='kage' or demo[2] else 'ok')
        print('verdener:',', '.join(x for x in L['verden']) );print('hændelser varslet:',', '.join(L['ev']))
        for x in opl: print('  ',x)
        for x in dict.fromkeys(skrevet): print('  ',x)
        print(f"automatiske bokse {len(L['boks'])}: ",' | '.join(L['boks'][:14]));print(f"toasts {len(L['toast'])}: ",' | '.join(dict.fromkeys(x.split(' ',1)[1] for x in L['toast'])) [:500])
        if hud: m=lambda k:sum(h[k] for h in hud)/len(hud);print(f"HUD i % af skærmhøjden: top {m('top'):.0f} + regelstribe {m('strip'):.0f} + bund {m('bund'):.0f}; dækket areal i alt {m('areal'):.0f} % (maks {max(h['areal'] for h in hud):.0f})")
        if ture: t=sorted(ture);print(f'sek. fra skud til din næste tur (begges skud + modstander): median {t[len(t)//2]:.1f}, længste {t[-1]:.1f}, antal {len(t)}; hele kampen {tid/60:.1f} min')
        print('slut (score, vinder, skade):',slut)
        f=S.nyefejl();print('konsolfejl:',len(f));[print('  ',x) for x in dict.fromkeys(f)]
        return await S.js("()=>{const o={};for(const k in localStorage)if(k.startsWith('tepotte.'))try{o[k.slice(8)]=JSON.parse(localStorage[k]);}catch(e){}return o;}")
async def main():
    for size in (['m','d'] if a.size=='begge' else [a.size]):
        st={'meta':{'n':a.meta,'vis':{}}};a.hjaelpfra and st.update(kortfra=True)
        for i in range(a.kampe):
            st=await spil(size,i,st);st.pop('solo',None);st['set']=1
asyncio.run(main())
