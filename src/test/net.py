# Online-kamp mellem to browsere: python3 test/net.py bygget.html [--port 8102] [--need 2]
# Forskellig hukommelse (antal kampe/besøg) og eget lab-design hos de to; genindlæsning, offline, tredjemand, omkamp. Tilstandene skal ende ens.
import argparse,asyncio,json,os,subprocess,sys,time
from playwright.async_api import async_playwright
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('--port',type=int,default=8102);p.add_argument('--need',type=int,default=2);p.add_argument('--maks',type=int,default=420);a=p.parse_args()
U=f'http://localhost:{a.port}/';BR=f"window.__BROKERS=['ws://localhost:{a.port}/mqtt','ws://localhost:{a.port}/m2'];"
DRIVE="""()=>{try{ if(!G||!G.st)return {ui};if(trans)trans.t=99;
 if(typeof LAB!=='undefined'&&G.st.round===1&&!window.__skift){window.__skift=1;G.labNext=G.labNext||{};G.labNext[link.s.side]=LAB.clean({n:'Ombygget'+link.s.side,h:link.s.side?3:0,l:1,r:50});save();} // nyt design i første butik
 if(ui==='anim'&&cur){cur.t=99;if(cur.stage===1){let n=0;while(!V.done&&n++<6000)V.step();V.evs=[];cur.after=9;}} // spring animationen over (tilstanden er allerede regnet ud)
 if(ui==='aim'&&V.phase==='aim'){const ks=Object.keys(V.st.pl[V.st.who].inv).filter(k=>/lab|egen|eget/i.test(k));const r=botThink(G.st,2);if(ks.length&&!window.__brugt){window.__brugt=ks[0];r.act={k:ks[0],ang:r.act.ang,pow:r.act.pow};}commit(r.pre,r.act);cur=null;next();}
 else if(ui==='shop'&&!$('sheet').hidden&&!$('ws')){const q=[...document.querySelectorAll('.it button:not(:disabled)')];if(q.length)q[Math.floor(Math.random()*q.length)].click();const b=document.querySelector('.foot .red');if(b)b.click();}
 return {ui,r:G.st.round,t:G.st.turn,sc:G.st.score.join('-'),ph:G.st.phase,sent:link.s.sent,got:link.s.got,out:link.s.out.length,q:anims.length};}catch(e){return {fejl:String(e.stack||e).slice(0,300)}}}"""
ok=True
def tjek(n,b,x=''):
    global ok;ok&=bool(b);print(('OK   ' if b else 'FEJL ')+n,x,flush=True)
DIFF="""([a,b])=>{const f=(x,y,p)=>{if(typeof x!=='object'||typeof y!=='object'||!x||!y)return x===y?[]:[p+': '+JSON.stringify(x)+' / '+JSON.stringify(y)];return [...new Set([...Object.keys(x),...Object.keys(y)])].flatMap(k=>f(x[k],y[k],p+'.'+k));};return f(JSON.parse(a),JSON.parse(b),'').slice(0,6);}"""
async def main():
    srv=subprocess.Popen(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'srv.js'),os.path.abspath(a.html),str(a.port)],stdout=subprocess.PIPE,text=True)
    try:
        if 'klar' not in srv.stdout.readline(): print('serveren startede ikke');return
        async with async_playwright() as pw:
            b=await pw.chromium.launch(args=['--no-sandbox','--mute-audio']);fejl=[]
            async def ctx(n,ls):
                c=await b.new_context(viewport={'width':390,'height':780});await c.add_init_script(BR+"try{if(!localStorage.getItem('t.0')){localStorage.setItem('t.0',1);const o=%s;for(const k in o)localStorage.setItem('tepotte.'+k,JSON.stringify(o[k]));}}catch(e){}"%json.dumps(ls))
                g=await c.new_page();g.on('pageerror',lambda e:fejl.append(f'{n}: {e} '+' | '.join((e.stack or '').split('\n')[1:3])));g.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and 'vibrate' not in m.text and 'WebSocket' not in m.text and fejl.append(f'{n} konsol: {m.text[:200]}'));return c,g
            ca,A=await ctx('A',{'set':1,'rundtur':'slut','meta':{'n':3,'vis':{'hav':4,'film':1}}});cb,B=await ctx('B',{'set':1,'rundtur':'slut','meta':{'n':12,'vis':{'hav':1,'vhs':5}}})
            await A.goto(U);await A.wait_for_timeout(800)
            # eget design: prøv LAB's egne funktioner; ellers springes der over
            await B.goto(U);await B.wait_for_timeout(400)
            for n,g,i in (('A',A,1),('B',B,2)): print('lab-design',n,await g.evaluate(LABSET,i))
            await A.reload();await A.wait_for_timeout(500)
            await A.click('#hNet');await A.fill('#sheet input','Jørgen');await A.click(f'text="{a.need} runder"');await A.click('.foot .red');await A.wait_for_selector('.link');url=await A.inner_text('.link')
            await B.goto('about:blank');await B.goto(url);await B.wait_for_timeout(600);await B.fill('#sheet input','<b>Gæst');await B.click('.foot .red')
            await A.wait_for_function('G&&G.st',timeout=15000);await B.wait_for_function('G&&G.st&&ui!=="lobby"',timeout=15000);await B.wait_for_timeout(600)
            q=[await g.evaluate("[G.st.meta,JSON.stringify(G.st.vis),JSON.stringify(G.st)]") for g in (A,B)]
            tjek('start ens',q[0][2]==q[1][2],await A.evaluate(DIFF,[q[0][2],q[1][2]]) if q[0][2]!=q[1][2] else '');tjek('meta er den højeste',q[0][0]==12,q[0][0]);v=json.loads(q[0][1]);tjek('besøg er de højeste',v.get('hav')==4 and v.get('vhs')==5,v)
            tjek('navn vises som tekst',await A.evaluate("!document.querySelector('#p1 b b, #hud b b')"));l=await A.evaluate(LABTJEK);print('lab hos spillerne:',l);tjek('design lovligt og eget',l is None or (all(l) and l[0][0]=='Syre-A' and all(q[1] for q in l)),l)
            cc,C=await ctx('C',{'set':1});await C.goto(url);await C.wait_for_timeout(400);await C.click('.foot .red');await C.wait_for_timeout(2500);t=await C.inner_text('#sheet');tjek('tredjemand afvises','optaget' in t.lower(),t[:30].replace('\n',' '));await cc.close()
            last=None;hist={};n=0;t0=time.time();lt=t0
            while time.time()-t0<a.maks:
                n+=1;x=await A.evaluate(DRIVE);y=await B.evaluate(DRIVE)
                for m,z in (('A',x),('B',y)):
                    if 'fejl' in z: tjek('kørsel '+m,False,z['fejl']);return
                k=(x.get('sc'),x.get('ph'),x.get('t'));
                if k!=last: last=k;lt=time.time()
                if time.time()-lt>45: tjek('kampen går videre',False,[x,y]);break
                # sammenlign hver gang begge er i ro på samme sted
                if n%3==0 and x.get('sent')==y.get('got') and y.get('sent')==x.get('got'):
                    s,u=[await g.evaluate('JSON.stringify(G.st)') for g in (A,B)]
                    if s!=u:
                        x2=[await g.evaluate('link.s.sent+"/"+link.s.got') for g in (A,B)]
                        if x2[0].split('/')==x2[1].split('/')[::-1] and await A.evaluate('JSON.stringify(G.st)')==s and not hist.get('d'): hist['d']=1;tjek('ens undervejs',False,(k,await A.evaluate(DIFF,[s,u])))
                if n==12: print('genindlæser B');await B.reload();await B.wait_for_timeout(1200);tjek('B vender tilbage til kampen',await B.evaluate('!!(G&&G.mode==="net"&&G.st)'))
                if n==20: print('genindlæser A');await A.reload();await A.wait_for_timeout(1200);tjek('A vender tilbage til kampen',await A.evaluate('!!(G&&G.mode==="net"&&G.st)'))
                if n==28: print('B offline');await cb.set_offline(True);await B.evaluate("link.ms.forEach(m=>m.ws&&m.ws.close())")
                if n==42: await cb.set_offline(False);print('B online')
                if x['ui']=='over' and y['ui']=='over': break
                await A.wait_for_timeout(300)
            s,u=[await g.evaluate('JSON.stringify(G.st)') for g in (A,B)];tjek('kampen spillet til ende',x['ui']=='over' and y['ui']=='over',(x,y,round(time.time()-t0)));tjek('ens til sidst',s==u,await A.evaluate(DIFF,[s,u]) if s!=u else '')
            l=await A.evaluate(LABTJEK);tjek('ombygning i butikken slog igennem',l is None or all(q and q[0]=='Ombygget'+str(i) for i,q in enumerate(l)),l)
            print('eget våben brugt:',await A.evaluate('window.__brugt||null'),await B.evaluate('window.__brugt||null'))
            if x['ui']=='over' and y['ui']=='over':
                await A.click('#again');await B.wait_for_timeout(1200);tjek('omkamp tilbydes','omkamp' in (await B.inner_text('#again')).lower());await B.click('#again');await A.wait_for_timeout(2500)
                s,u=[await g.evaluate('JSON.stringify([G.st,ui==="over"])') for g in (A,B)];tjek('omkamp ens',s==u and '"round":1' in s and s.endswith('false]'),s[:60]);print('meta i omkamp',await A.evaluate('G.st.meta'),'lab',await A.evaluate("G.st.pl.map(p=>JSON.stringify(p.lab||null)).join(' ')"))
            tjek('ingen konsolfejl',not fejl,list(dict.fromkeys(fejl))[:6]);await b.close()
    finally: srv.terminate();print('RESULTAT:','ALT OK' if ok else 'FEJL')
LABSET="""(i)=>{if(typeof LAB==='undefined'||!LAB)return 'intet laboratorium i bygget';const m=store.get('mig')||{name:'',pot:'chai'};
 // A har et ærligt design, B prøver at snyde med alt på maks (skal renses af reglerne)
 m.lab=i===1?{n:'Syre-A',r:60,a:2}:{n:'<b>Snyd',r:9999,h:4,s:5,m:1,b:2,a:2,l:1,u:2,k:2,f:1,d:500};store.set('mig',m);return JSON.stringify(m.lab);}"""
LABTJEK="()=>typeof LAB==='undefined'?null:G.st.pl.map(p=>p.lab?[p.lab.n,JSON.stringify(LAB.clean(p.lab,G.st.meta))===JSON.stringify(p.lab)&&LAB.total(p.lab)>=LAB.FLOOR-.01,p.lab.r]:null)"
asyncio.run(main())
