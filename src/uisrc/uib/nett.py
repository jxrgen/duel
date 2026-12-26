import asyncio
from playwright.async_api import async_playwright
BR="window.__BROKERS=['ws://localhost:8101/mqtt','ws://localhost:8101/m2'];localStorage.setItem('tepotte.set','1');"
DRIVE="""()=>{ PACE.sim=4;PACE.trans=1;if(G&&!G.labNext&&link&&!G.lt){G.lt=1;G.labNext={[link.s.side]:{n:'Prøve '+link.s.side,r:50,h:2,m:0,b:0,s:1,a:0,l:0,u:0,k:1,v:2,g:1,f:0}};}if(!G||!G.st)return ['-',ui]; if(ui==='aim'&&V.phase==='aim'){const r=botThink(G.st,2);commit(r.pre,r.act);cur=null;next();}
 else if(ui==='shop'&&!$('sheet').hidden){const b=[...document.querySelectorAll('.foot .red')][0];if(b){const q=[...document.querySelectorAll('.it button:not(:disabled)')];if(q.length)q[Math.floor(Math.random()*q.length)].click();document.querySelector('.foot .red').click();}}
 return [ui,G.st.round,G.st.turn,G.st.score.join('-'),G.st.phase,link.s.sent,link.s.got,link.s.out.length,anims.length]}"""
FAST="()=>{const o=World.prototype.step;}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        async def ctx(n):
            c=await b.new_context(viewport={'width':390,'height':780});await c.route('**/fonts.g*',lambda r:r.abort());await c.add_init_script(BR)
            g=await c.new_page();g.on('pageerror',lambda e:print('ERR',n,e));g.on('console',lambda m:m.type=='error' and 'FAILED' not in m.text and print('C',n,m.text));return c,g
        ca,A=await ctx('A');cb,B=await ctx('B')
        await A.goto('http://localhost:8101/');await A.click('#hNet');await A.fill('#sheet input','Jørgen');await A.click('text=2 runder');await A.click('.foot .red');await A.wait_for_selector('.link');await A.wait_for_timeout(1000)
        url=await A.inner_text('.link');print(url,await A.inner_text('#ls'));await A.screenshot(path='/tmp/un1.png')
        await B.goto(url);await B.wait_for_timeout(500);await B.screenshot(path='/tmp/un2.png');await B.fill('#sheet input','<b>Gæst');await B.click('.foot .red');await B.wait_for_timeout(1500)
        print('A',await A.evaluate("[ui,G.st.who,G.st.pl.map(p=>p.name)].join()"),'B',await B.evaluate("[ui,G.st.who].join()"))
        # tredje mand
        cc,C=await ctx('C');await C.goto(url);await C.click('.foot .red');await C.wait_for_timeout(2500);print('C:',await C.inner_text('#sheet h2'));await cc.close()
        n=0;last=None
        while n<900:
            n+=1
            a=await A.evaluate(DRIVE);bb=await B.evaluate(DRIVE)
            if a[3:5]!=last: print(n,a,bb);last=a[3:5]
            if n==12: print('genindlæser B');await B.reload();await B.wait_for_timeout(1200)
            if n==20: print('genindlæser A');await A.reload();await A.wait_for_timeout(1200)
            if n==28: print('B offline');await cb.set_offline(True);await B.evaluate("link.ms.forEach(m=>m.ws&&m.ws.close())")
            if n==40: await cb.set_offline(False);print('B online')
            if a[0]=='over' and bb[0]=='over':break
            await A.wait_for_timeout(350)
        print('SLUT',n,a,bb);print('lab',await A.evaluate("JSON.stringify(G.st.pl.map(p=>p.lab&&p.lab.n))"))
        print('ens tilstand:',await A.evaluate("JSON.stringify(G.st)")==await B.evaluate("JSON.stringify(G.st)"))
        await A.screenshot(path='/tmp/un3.png')
        await A.click('#again');await B.wait_for_timeout(800);print(await B.inner_text('#again'));await B.click('#again');await A.wait_for_timeout(1500);print('omkamp',await A.evaluate("[ui,G.st.round,G.st.score,V.st.who].join()"),await B.evaluate("[ui,G.st.round,G.st.score,V.st.who].join()"))
asyncio.run(main())
