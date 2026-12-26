import sys;sys.path.insert(0,'/tmp/uib')
from t import *
TIP="(()=>{const t=$('tip');if(t.hidden)return null;const r=t.getBoundingClientRect();return {t:t.textContent.slice(0,90),in:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,r:[r.left,r.top,r.right,r.bottom].map(Math.round)}})()"
S="(x,y)=>[(x-cam.x)*cam.z+mid().x,(y-cam.y)*cam.z+mid().y]"
async def m():
    async with P() as p:
        g=await p.page(1280,760,set={'ev':'baer','turn':14});k=g.keyboard
        async def hov(x,y,name,ms=1150):
            await g.mouse.move(5,400);await g.mouse.move(x-3,y);await g.mouse.move(x,y);await g.wait_for_timeout(500);e=await g.evaluate(TIP);await g.wait_for_timeout(ms-500);t=await g.evaluate(TIP);over=t and t['r'][0]<x<t['r'][2] and t['r'][1]<y<t['r'][3];print(name,'TIDLIGT!' if e else '','DÆKKER' if over else '',t)
        for s in['#p0','#p1 .pips','#wind','#rule','#warn','#bZoom','#bHelp','#bMenu','#mL','#wep','#aM','#sA span','#kP','#sK span','#fire']:
            b=await g.locator(s).bounding_box();await hov(b['x']+b['width']/2,b['y']+b['height']/2,s)
        P0=await g.evaluate("V.st.pl.map(p=>[p.x,p.y])")
        for n,(x,y) in {'potte':(P0[0][0],P0[0][1]-24),'mona':(P0[1][0],P0[1][1]-24),'kat':(700,370),'jord':(700,650),'kaffe':(700,775),'væg':(250,360),'kasse':(560,470),'baer':(400,370),'sigte':(P0[0][0]+60,P0[0][1]-130)}.items():
            if n=='kasse':y=await g.evaluate("V.st.crates[0].y-14")
            q=await g.evaluate("([x,y])=>(%s)(x,y)"%S,[x,y]);await hov(q[0],q[1],n)
            if n=='potte':await g.screenshot(path='/tmp/c0.png')
        await g.mouse.move(400,400);print('væk:',await g.evaluate(TIP))
        # tastatur
        st="[aim.ang,aim.pow,V.st.pl[0].x,aim.w,ui,document.activeElement.id]"
        print(await g.evaluate(st));
        await k.press('ArrowLeft');await k.press('ArrowUp');print('1 trin',await g.evaluate(st))
        await k.press('Shift+ArrowLeft');await k.press('Shift+ArrowUp');print('fint',await g.evaluate(st),await g.inner_text('#aV'))
        await k.down('ArrowUp');await g.wait_for_timeout(1000);await k.up('ArrowUp');print('hold 1s',await g.evaluate(st))
        await k.down('d');await g.wait_for_timeout(500);await k.up('d');print('gå D',await g.evaluate(st))
        await k.press('E');print('e',await g.evaluate(st))
        await g.click('#aM');await k.press('ArrowRight');print('efter klik',await g.evaluate(st))
        await g.click('#wep');print('ark',await g.evaluate("$('sheet').hidden"));await k.press('Escape');await k.press('ArrowDown');print('luk',await g.evaluate(st))
        await k.press('?');print('hjælp åben',await g.evaluate("!$('codex').hidden"));await k.press('Escape');await k.press('Escape');print('pause',await g.evaluate("$('sheet').innerText.slice(0,20)"))
        await k.press('ArrowDown');print('fokus',await g.evaluate("document.activeElement.textContent||document.activeElement.type"));await k.press('Space');print('boks fra?',await g.evaluate("HELP.off"));await k.press('Space');await k.press('Escape')
        await g.evaluate("window.dispatchEvent(new Event('blur'))");o=await g.context.new_page();await o.bring_to_front();await g.wait_for_timeout(200);await g.bring_to_front();await o.close();await k.press('ArrowLeft');print('faneskift',await g.evaluate(st))
        await g.click('#wep');await k.press('Escape');await k.press('Space');print('skud',await g.evaluate("[ui,$('sheet').hidden]"))
        # telefon: langt tryk
        g=await p.page(390,780,set={'turn':14});c=await g.context.new_cdp_session(g)
        async def lang(x,y,ms,n):
            await c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});await g.wait_for_timeout(ms);t=await g.evaluate(TIP);await c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await g.wait_for_timeout(150);print(n,t,'| efter slip:',bool(await g.evaluate(TIP)),await g.evaluate("[ui,$('sheet').hidden,aim&&aim.ang,aim&&aim.pow]"))
        for s in['#fire','#wep','#bMenu','#wind','#sA span']:
            b=await g.locator(s).bounding_box();await lang(b['x']+b['width']/2,b['y']+b['height']/2,1200,s)
        q=await g.evaluate("(()=>{const p=V.st.pl[1];return (%s)(p.x,p.y-24)})()"%S);await lang(q[0],q[1],1200,'potte');await g.screenshot(path='/tmp/c1.png')
        await lang(q[0],q[1],100,'kort tryk potte');await lang(200,300,1200,'kat')
        b=await g.locator('#bMenu').bounding_box();await lang(b['x']+20,b['y']+20,80,'kort menu')
        print(await g.evaluate("[$('hud').offsetHeight,$('ctl').offsetHeight]"))
asyncio.run(m())
