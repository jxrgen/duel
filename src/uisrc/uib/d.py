import sys;sys.path.insert(0,'/tmp/uib')
from t import *
async def m():
    async with P('file:///tmp/uiall.html') as p:
        n=[]
        g=await p.page(390,780,set={'round':3});
        await g.evaluate("(()=>{const q=new World(G.st);q.toWorld('kaelder');G.st=cleanState(q);next()})()")
        for i,t in enumerate([500,900,1500,2600]):
            await g.wait_for_timeout(t);f=f'/tmp/d{i}.png';await g.screenshot(path=f);n.append(f)
        side(n,'/tmp/d.png')
        g=await p.page(1280,760,set={'round':3});await g.evaluate("(()=>{const q=new World(G.st);q.toWorld('hav');G.st=cleanState(q);next()})()");await g.wait_for_timeout(2600);await g.screenshot(path='/tmp/dd.png')
        n=[];g=await p.page(390,780,set={'w':'kage','hp':[72,30]})
        for i in range(4):
            if i==0:await g.evaluate("aim.ang=52;aim.pow=78;fire()")
            await g.wait_for_timeout([400,1500,1300,1200][i]);f=f'/tmp/dx{i}.png';await g.screenshot(path=f);n.append(f)
        side(n,'/tmp/dx.png')
asyncio.run(m())
