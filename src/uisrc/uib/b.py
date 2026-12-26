import sys;sys.path.insert(0,'/tmp/uib')
from t import *
async def m():
    async with P() as p:
        n=[]
        async def sh(g,js,i):
            if js:await g.evaluate(js)
            await g.wait_for_timeout(500);f=f'/tmp/b{i}.png';await g.screenshot(path=f);n.append(f)
        g=await p.page(set={})
        await sh(g,"$('bMenu').click()",0)
        await sh(g,"closeSheet();$('wep').click()",1)
        await sh(g,"closeSheet();G.st.phase='shop';G.st.win=1;G.st.pl.forEach((q,i)=>{q.gain=120+i*6;q.sugar=q.gain;q.rn=3;q.mt=0;q.shop={}});next()",2)
        await sh(g,"document.querySelectorAll('.chips button')[1].click();$('sheet').scrollTop=1500",3)
        side(n,'/tmp/b.png');n.clear()
        g=await p.page(set={'ev':'baer'})
        await sh(g,"help()",4);await sh(g,"$('codex').scrollTop=2000",5);await sh(g,"HELP.close();HELP.show({t:'Kælderen',x:'Her er mørkt. Lyset følger kun den, der har skudt sidst. Stå ikke stille for længe.',pic:el('canvas',{width:10,height:10})})",6)
        g=await p.page();await sh(g,"$('hBot').click()",7)
        side(n,'/tmp/bb.png');n.clear()
asyncio.run(m())
