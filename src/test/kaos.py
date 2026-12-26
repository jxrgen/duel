# Måler uro på skærmen: python3 test/kaos.py bygget.html [--world hav|alle] [--round 4] [--visit 3] [--size m|d] [--sek 5] [--billeder mappe] [--kamera]
# Billede hvert 0,25 s SPILTID. Tal = % af områdets pixels, der ændrer sig mellem to billeder. "områder" = adskilte bevægelser på én gang.
# baggrund = alt uden for kage/potter/skud; bane = kage, potter, skud og 60 px omkring; HUD = paneler (DOM).
# Kameraet står stille (så der måles animation, ikke panorering), medmindre --kamera.
import argparse,asyncio,io,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
from faelles import Spil
p=argparse.ArgumentParser();p.add_argument('html');p.add_argument('--world',default='alle');p.add_argument('--round',type=int,default=4);p.add_argument('--visit',type=int,default=3);p.add_argument('--size',default='m');p.add_argument('--sek',type=float,default=5);p.add_argument('--w',default='te');p.add_argument('--billeder',default='');p.add_argument('--kamera',action='store_true');a=p.parse_args()
FRYS="""()=>{camera=function(){if(!V)return;areas();const w=vw-area.l,h=vh-area.t-area.b,z=Math.max(.16,Math.min(w/900,h/560));cam.x=cam.tx=700;cam.y=cam.ty=520;cam.z=cam.tz=z;};}"""
# kort (1 celle = 4 px): 1 bane, 2 HUD, 0 baggrund
KORT="""()=>{const w=Math.ceil(vw/4),h=Math.ceil(vh/4),r=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=toWorld(i*4+2,j*4+2);if(V.solid(q.x,q.y))r[j*w+i]=1;}
 const pt=[...V.st.pl.filter(p=>p.hp>0).map(p=>[p.x,p.y-24]),...V.pr.filter(o=>isFinite(o.x)&&isFinite(o.y)).map(o=>[o.x,o.y])],m=mid();
 for(const[x,y]of pt){const sx=((x-cam.x)*cam.z+m.x)/4,sy=((y-cam.y)*cam.z+m.y)/4;for(let j=Math.max(0,Math.floor(sy-15));j<Math.min(h,sy+15);j++)for(let i=Math.max(0,Math.floor(sx-15));i<Math.min(w,sx+15);i++)r[j*w+i]=1;}
 for(const id of ['hud','strip','side','msg','wait','ctl','pop','card']){const e=$(id);if(!e||e.hidden)continue;for(const k of e.children.length?[e,...e.children]:[e]){if(k===e&&getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')continue;const b=k.getBoundingClientRect();if(b.width<2||b.height<2)continue;for(let j=Math.max(0,Math.floor(b.top/4));j<Math.min(h,b.bottom/4);j++)for(let i=Math.max(0,Math.floor(b.left/4));i<Math.min(w,b.right/4);i++)r[j*w+i]=2;}}
 let s='';for(const v of r)s+=v;return[w,h,s,ui,!!trans];}"""
async def maal(S,n,stop=None):
    ud=[];gl=None
    for i in range(n):
        await S.gaa(.25);im=np.asarray(Image.open(io.BytesIO(await S.foto())).convert('RGB')).astype(np.int16)
        w,h,s,u,tr=await S.js(KORT);k=np.frombuffer(s.encode(),np.uint8).reshape(h,w)-48
        if gl is not None:
            d=np.abs(im-gl).max(2)>24;H,W=d.shape;c=d[:H//4*4,:W//4*4].reshape(H//4,4,W//4,4).mean((1,3));k=k[:H//4,:W//4]
            r=[100*c[k==z].mean() if (k==z).any() else 0 for z in (0,1,2)]
            m=nd.binary_dilation((c>.15),iterations=3);lb,q=nd.label(m);st=nd.sum(c>.15,lb,range(1,q+1)) if q else [];r.append(int(sum(np.asarray(st)>=6)));ud.append(r)
        gl=im
        if a.billeder: Image.fromarray(im.astype(np.uint8)).save(f'{a.billeder}/{stop}_{i:02d}.png')
        if stop and stop.endswith('skud') and u!='anim' and i>3: break
    return np.array(ud or [[0,0,0,0]],float)
def linje(n,f,x): g=x.mean(0);q=np.percentile(x,95,axis=0);print(f'{n:9}{f:7}'+''.join(f'{g[i]:7.1f}/{q[i]:5.1f}' for i in (0,1,2))+f'   {g[3]:4.1f}/{q[3]:.0f}',flush=True);return g
async def main():
    if a.billeder: os.makedirs(a.billeder,exist_ok=True)
    async with Spil(a.html,a.size) as S:
        W=await S.js('Object.keys(WORLDS)') if a.world=='alle' else a.world.split(',');print(a.html,a.size,'besøg',a.visit);print('verden   fase     baggrund        bane          HUD      områder   (gennemsnit/95 %)')
        alle={'sigter':[],'skud':[]}
        for w in W:
            try:
                await S.stil(wd=w,visit=a.visit,round=a.round,w=a.w,mode='bot');await S.js('()=>{trans=null}')
                if not a.kamera: await S.js(FRYS)
                await S.gaa(4);x=await maal(S,int(a.sek*4)+1,w+'_sigter');alle['sigter'].append(linje(w,'sigter',x))
                await S.js("()=>{aim.ang=62;aim.pow=58;fire();}");x=await maal(S,int(a.sek*4)+1,w+'_skud');alle['skud'].append(linje(w,'skud',x))
            except Exception as e: print(w,'KUNNE IKKE MÅLES',str(e)[:200])
            for f in dict.fromkeys(S.nyefejl()): print('   ',f)
        for f in alle:
            if alle[f]: linje('ALLE',f,np.array(alle[f]))
asyncio.run(main())
