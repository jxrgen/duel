import sys;sys.path.insert(0,'/tmp/uib')
from t import *
async def m():
    async with P() as p:
        n=[]
        for i,(o,sz) in enumerate([({'ev':'baer','turn':14,'w':'bolle'},(390,780)),({'w':'laser','round':5,'mad':100},(360,640)),(None,(390,780))]):
            g=await p.page(*sz,set=o);await g.wait_for_timeout(700);f=f'/tmp/a{i}.png';await g.screenshot(path=f);n.append(f)
            print(await g.evaluate("[$('hud').offsetHeight,document.querySelector('.hr').offsetHeight,$('ctl').offsetHeight]"))
        side(n,'/tmp/a.png')
        g=await p.page(1280,760,set={'ev':'baer','turn':14,'w':'bolle'});await g.screenshot(path='/tmp/ad.png');print(await g.evaluate("[$('hud').offsetHeight,$('ctl').offsetHeight]"))
        g=await p.page(844,390,set={'ev':'baer','turn':14,'w':'bolle'});await g.screenshot(path='/tmp/al.png');print(await g.evaluate("[$('hud').offsetHeight,$('ctl').offsetHeight]"))
asyncio.run(m())
