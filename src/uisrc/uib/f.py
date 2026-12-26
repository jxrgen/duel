import sys;sys.path.insert(0,'/tmp/uib')
from t import *
SHOP="G.st.phase='shop';G.st.win=1;G.st.pl.forEach((q,i)=>{q.gain=120+i*6;q.sugar=q.gain;q.rn=3;q.mt=0;q.shop={};q.inv={}});next()"
STUB="(LAB.open||(LAB.open=o=>{window.LO=[o.where,!!o.st,o.side,!!o.cfg];o.done(LAB.clean({n:'Naboen',r:60,h:2}))}),0)"
async def m():
    async with P('file:///tmp/uiall.html') as p:
        n=[];g=await p.page(390,780,set={'round':2});await g.evaluate(STUB);await g.evaluate(SHOP);await g.wait_for_timeout(300)
        await g.screenshot(path='/tmp/f0.png');n.append('/tmp/f0.png')
        stub=await g.evaluate("/LO/.test(LAB.open+'')")
        await g.click('button.lab');await g.wait_for_timeout(600);print('stub' if stub else 'ægte');await g.screenshot(path='/tmp/f1.png');n.append('/tmp/f1.png')
        g=await p.page(390,780);await g.evaluate(STUB);await g.evaluate("homeBtn()");await g.wait_for_timeout(1000);await g.screenshot(path='/tmp/f2.png');n.append('/tmp/f2.png')
        g=await p.page(360,640);await g.evaluate(STUB);await g.evaluate("homeBtn()");await g.wait_for_timeout(1000);await g.screenshot(path='/tmp/f3.png');n.append('/tmp/f3.png')
        side(n,'/tmp/f.png')
        g=await p.page(1280,760,set={'round':2});await g.evaluate(STUB);await g.evaluate(SHOP);await g.mouse.move(300,520);await g.wait_for_timeout(200);await g.mouse.move(305,520);await g.wait_for_timeout(1300);await g.screenshot(path='/tmp/f5.png')
        # tastatur gennem butikken
        k=g.keyboard;out=[]
        for q in['ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowRight','Enter','ArrowDown','Enter']:
            await k.press(q);await g.wait_for_timeout(60);out.append(await g.evaluate("(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent).slice(0,26)"))
        print(out);print(await g.evaluate("$('sheet').querySelector('.sug').textContent"))
        # touch-rul i butikken giver ikke forklaring; langt tryk gør
        g=await p.page(844,390);await g.wait_for_timeout(800);await g.screenshot(path='/tmp/f4.png')
        g=await p.page(1280,760);await g.evaluate(STUB);await g.evaluate("homeBtn()");await g.wait_for_timeout(800);await g.screenshot(path='/tmp/f6.png')
asyncio.run(m())
