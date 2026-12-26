import sys;sys.path.insert(0,'/tmp/uib')
from t import *
AUD="(()=>[...document.querySelectorAll('button,input,.it,.duo,.sug,.pc,#wind,#wait,#msg div,.link')].filter(e=>e.offsetWidth&&!e.closest('[data-tip]')&&!e.closest('#codex .it')).map(e=>e.className+'|'+(e.id||'')+'|'+(e.textContent||'').slice(0,24)))()"
SHOP="G.st.phase='shop';G.st.win=1;G.st.pl.forEach((q,i)=>{q.gain=120+i*6;q.sugar=q.gain;q.rn=3;q.mt=0;q.shop={};q.inv={}});next()"
async def m():
    async with P('file:///tmp/uiall.html') as p:
        n=[]
        g=await p.page(1280,760);print('hjem',await g.evaluate(AUD));await g.click('#hHot');print('valg',await g.evaluate(AUD));await g.click('.foot .red');print('spiller 2',await g.evaluate(AUD))
        g=await p.page(1280,760,set={});print('spil',await g.evaluate(AUD))
        for a,js in{'pause':"$('bMenu').click()",'våben':"closeSheet();$('wep').click()",'hjælp':"closeSheet();help()",'hj-våben':"HELP.open('vaaben')",'butik':"HELP.close();"+SHOP}.items():
            await g.evaluate(js);await g.wait_for_timeout(200);print(a,await g.evaluate(AUD))
        k=g.keyboard;out=[]
        for q in['ArrowDown']*4+['ArrowRight','ArrowUp']+['ArrowDown']*8:
            await k.press(q);await g.wait_for_timeout(40);out.append(await g.evaluate("(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent).slice(0,22)"))
        print(out)
        await g.evaluate("G.st.phase='over';G.st.win=0;G.st.score=[3,1];closeSheet();next()");await g.wait_for_timeout(500);print('slut',await g.evaluate(AUD));await g.screenshot(path='/tmp/h4.png')
        # første gang i en verden, med hjælpebokse
        g=await p.page(390,780,help=True,set={'round':4});await g.evaluate("store.set('rundtur','slut');(()=>{const q=new World(G.st);q.toWorld('vhs');G.st=cleanState(q);next()})()")
        await g.wait_for_timeout(5600);await g.screenshot(path='/tmp/h0.png');n.append('/tmp/h0.png');print('kort',await g.inner_text('#card'))
        g=await p.page(390,780,set={'round':4,'world':'arkade'});await g.wait_for_timeout(300);await g.screenshot(path='/tmp/h1.png');n.append('/tmp/h1.png')
        g=await p.page(390,780,set={'round':3});await g.wait_for_timeout(1500);q=await g.evaluate("[(V.st.pl[0].x-cam.x)*cam.z+mid().x,(V.st.pl[0].y-24-cam.y)*cam.z+mid().y]");await g.touchscreen.tap(*q);await g.wait_for_timeout(300);await g.screenshot(path='/tmp/h2.png');n.append('/tmp/h2.png')
        g=await p.page(390,780);await g.evaluate(SET,{'round':3});await g.evaluate(SHOP);await g.evaluate("$('sheet').querySelectorAll('.chips button')[1].click();$('sheet').scrollTop=900");await g.wait_for_timeout(300);await g.screenshot(path='/tmp/h3.png');n.append('/tmp/h3.png')
        side(n,'/tmp/h.png')
        g=await p.page(844,390,set={'round':3,'ev':'baer','w':'lab'});await g.wait_for_timeout(1500);await g.screenshot(path='/tmp/h5.png')
        print('hook',await g.evaluate("HOOK.tip.length"))
asyncio.run(m())
