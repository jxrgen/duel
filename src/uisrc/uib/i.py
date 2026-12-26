import sys;sys.path.insert(0,'/tmp/uib')
from t import *
async def m():
    async with P('file:///tmp/uiall.html') as p:
        for off in(0,1):
            c=await p.b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);g=await c.new_page();g.on('pageerror',lambda e:p.err.append(str(e)))
            await g.add_init_script("window.__HELP=1;localStorage.setItem('tepotte.rundtur','\"slut\"');localStorage.setItem('tepotte.kortfra','%s')"%('true' if off else 'false'));await g.goto(p.url);await g.wait_for_timeout(300);await g.evaluate(SET,{'round':4,'ev':'baer'})
            await g.wait_for_timeout(1500);print(off,'hændelse:',(await g.inner_text('#card')).replace('\n',' ')[:80])
            if not off:await g.click('#card .gold');await g.wait_for_timeout(500);print('samme tur igen:',repr(await g.inner_text('#card')))
            await g.evaluate("(()=>{const q=new World(G.st);q.st.turn++;q.toWorld('vhs');G.st=cleanState(q);next()})()");await g.wait_for_timeout(5600);print('verden:',(await g.inner_text('#card')).replace('\n',' ')[:80])
        await g.screenshot(path='/tmp/i0.png')
        g=await p.page(1280,760,set={'round':3});await g.click('#bMenu');await g.click('button.lab');await g.wait_for_timeout(500);b=await g.locator('.lx').bounding_box();await g.mouse.move(b['x']+8,b['y']+9);await g.mouse.move(b['x']+10,b['y']+9);await g.wait_for_timeout(1200);print('lab-tip',await g.inner_text('#tip'));await g.keyboard.press('Escape');await g.wait_for_timeout(200);print(await g.evaluate("[LAB.isOpen(),$('sheet').hidden,$('sheet').innerText.slice(0,6)]"));await g.keyboard.press('Escape');print(await g.evaluate("[$('sheet').hidden,ui]"))
        # demo: ingen verdener, rolig
        g=await p.page(390,780);await g.wait_for_timeout(9000);print('demo',await g.evaluate("[G.st.world,G.st.ev,G.st.mad,G.st.turn,parts.length]"));
        print('ms/billede',await g.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++)draw(.016);return((performance.now()-t)/20).toFixed(1)})()"))
asyncio.run(m())
