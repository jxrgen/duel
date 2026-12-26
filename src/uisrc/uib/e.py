import sys;sys.path.insert(0,'/tmp/uib')
from t import *
async def m():
    async with P('file:///tmp/uiall.html') as p:
        n=[]
        g=await p.page(390,780,set={'w':'te','hp':[72,90]})
        await g.evaluate("V.st.pl[1].x=V.st.pl[0].x+150;G.st=cleanState(V);next();aim.ang=80;aim.pow=20;window.TX=[];setInterval(()=>TX.push(texts.length),50)")
        for i in range(3):
            await g.evaluate("word(400,400,'−14','#f4ead0',30,{k:'h1',n:14,f:n=>'−'+n});word(500,300,'Hallo','#fff',30);word(600,300,'tre','#fff',30);word(400,400,'−6','#f4ead0',30,{k:'h1',n:6,f:n=>'−'+n})" if i==0 else "0")
            await g.wait_for_timeout([500,1500,1500][i]);f=f'/tmp/e{i}.png';await g.screenshot(path=f);n.append(f)
        print('maks tekster',await g.evaluate("Math.max(...TX)"))
        g=await p.page(help=True);await g.wait_for_timeout(300);await g.click('#hBot');await g.click('.foot .red');await g.wait_for_timeout(5200)
        for i in range(12):
            if await g.evaluate("ui==='aim'"):break
            await g.wait_for_timeout(1500)
        await g.wait_for_timeout(700);await g.screenshot(path='/tmp/e3.png');n.append('/tmp/e3.png')
        await g.evaluate("[...document.querySelectorAll('#card button')].find(b=>b.textContent==='Vis ikke flere').click()");await g.wait_for_timeout(1500);print('kort væk',await g.evaluate("[$('card').hidden,HELP.off]"))
        side(n,'/tmp/e.png')
        g=await p.page(1280,760,help=True);await g.click('#hBot');await g.click('.foot .red')
        for i in range(12):
            await g.wait_for_timeout(1500)
            if await g.evaluate("ui==='aim'"):break
        await g.wait_for_timeout(700);await g.keyboard.press('ArrowLeft');await g.wait_for_timeout(500);await g.screenshot(path='/tmp/ed.png')
asyncio.run(m())
