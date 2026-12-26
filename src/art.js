// ===== TEGNING, v3 "FORFALD": blæk, tre flade lysbånd, skravering, afskalning. Dyre ting caches af artSpr =====
const SIDE=['#3fbfa9','#e5607a'],INK='#17111a',CREAM='#e9dfc2';
// wall/mot: tapet · ice/ice2: indtørret glasur og dens lyse kant · lay: lag [farve,tykkelse] · sp: smuld på toppen · sig: banens ene signalfarve
const PAL={lag:{wall:'#7d8268',mot:'#6a7058',ice:'#5f2a33',ice2:'#d9b3a0',lay:[['#a2875a',50],['#3a1f1d',13],['#8b7450',42],['#4d5b45',10],['#b7a67e',22]],sp:['#c9bd9a','#7a7f56','#8a3b1e'],sig:'#cf3f2b'},
 othello:{wall:'#8c7a50',mot:'#796842',ice:'#2b2026',ice2:'#bfae92',lay:[['#94704a',48],['#c2b084',20],['#75543a',38],['#4a1420',13]],sp:['#c2b084','#6b5a5c','#4d5b45'],sig:'#e0a526'},
 krans:{wall:'#6e4f50',mot:'#5d4143',ice:'#c3b998',ice2:'#efe6c8',lay:[['#8f683f',34],['#33200f',8],['#a37d4d',34],['#33200f',8]],sp:['#8a3b1e','#d8cdb0','#4d5b45'],sig:'#4b9dbd'},
 droem:{wall:'#5f6e74',mot:'#515f65',ice:'#55301f',ice2:'#d0a77a',lay:[['#a38b57',62],['#6b3a38',11],['#8d7748',54]],sp:['#c9bd9a','#8c8a3c','#6b3a38'],sig:'#b9c832'},
 bruns:{wall:'#645e69',mot:'#56505b',ice:'#37190f',ice2:'#c4935a',lay:[['#9c7745',58],['#54301a',11],['#ad8a55',52]],sp:['#c4a06a','#2a140c'],sig:'#e8842a'},
 taerte:{wall:'#6a765f',mot:'#5b6651',ice:'#651b27',ice2:'#d99a8c',lay:[['#b1a27b',46],['#33201f',12],['#876240',48],['#583523',28]],sp:['#c9b684','#8c8a3c'],sig:'#dc3b46'}};
const palOf=st=>Object.assign({},PAL[st.map],WORLDS[st.world]&&WORLDS[st.world].pal||{});
const TS=1.5;
function lrand(s){let r=s|0;return()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^(r>>>15),1|r);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function ell(g,x,y,a,b){g.beginPath();g.ellipse(x,y,a>0?a:0,b>0?b:0,0,0,7);}

// ---------- hjælpere ----------
// sprite, der vælger opløsning efter hvor stort der tegnes nu (telefon OG menuer). Kasse: x0,y0,w,h i lokale enheder.
const _as=new Map(),_aq=[1,1.5,2.2,3.3,5,7.5,11,16];
function artSpr(g,key,x0,y0,w,h,draw){const m=g.getTransform(),z=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)),q=_aq.find(v=>v>=z*.98)||16,k=key+'@'+q;let c=_as.get(k);
  if(!c){c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const d=c.getContext('2d');d.scale(q,q);d.translate(-x0,-y0);d.lineJoin=d.lineCap='round';draw(d);while(_as.size>=90)_as.delete(_as.keys().next().value);}
  else _as.delete(k);_as.set(k,c);g.drawImage(c,x0,y0,w,h);}
const _pp={};// én gang bygget Path2D
const pth=d=>_pp[d]||(_pp[d]=new Path2D(d));
const xf=(p,...m)=>{const q=new Path2D();q.addPath(p,new DOMMatrix(m));return q;};
// flade uden for den forskudte form (= skyggesiden). Fyld/klip med 'evenodd'
const cutP=(p,dx,dy)=>{const q=new Path2D();q.rect(-4e3,-4e3,8e3,8e3);q.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));return q;};
// forfaldets toner: mørkt går mod blåsort, lyst mod gammel knogle (aldrig mod lilla/hvid)
const _sh={};function shd(c,f){const k=c+f;if(_sh[k])return _sh[k];const q=hexrgb(c);if(!q)return c;const t=f<0?[17,14,22]:[238,228,198],a=Math.abs(f);return _sh[k]='#'+q.map((v,i)=>Math.round(v+(t[i]-v)*a).toString(16).padStart(2,'0')).join('');}
// tør pensel: konturen går igen som et afbrudt, skævt træk
function dry(g,p,w=1,c=INKC,seed=1){const R=lrand(seed);g.save();g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.setLineDash([9+R()*9,3+R()*5,17+R()*14,6+R()*9,4+R()*4,3]);g.lineDashOffset=R()*40;g.translate(.8,.9);g.stroke(p);g.restore();}
// ROT: grundfladen til alt med form. s = skyggens bredde, h = afstand i skraveringen (0 = ingen), box = [x,y,w,h]
function rot(g,p,c,o={}){const lw=o.lw??2.2,s=o.s??5,b=o.box||[-20,-20,40,40];g.save();g.lineJoin=g.lineCap='round';
  g.strokeStyle=INKC;g.lineWidth=lw*1.5;g.save();g.translate(lw*.25,lw*.3);g.stroke(p);g.restore();g.fillStyle=c;g.fill(p);
  g.save();g.clip(p);if(s){g.fillStyle=shd(c,-.24);g.fill(cutP(p,-s*1.8,-s*1.3),'evenodd');const q=cutP(p,-s*.9,-s*.75);g.fillStyle=shd(c,-.55);g.fill(q,'evenodd');}
  if(o.h!==0){g.save();g.clip(cutP(p,-s*1.8,-s*1.3),'evenodd');hatch(g,p,'rgba(14,9,14,.62)',o.h||3.2,o.a??.95,b,o.hw||.7,o.seed||3);g.restore();}
  if(o.g!==0)grime(g,p,o.seed||7,o.g||1,b);
  g.strokeStyle=shd(c,.45);g.lineWidth=lw*.9;g.fillStyle=shd(c,.45);g.globalAlpha=.75;g.fill(cutP(p,lw*.85,lw*.95),'evenodd');g.restore();
  g.strokeStyle=INKC;g.lineWidth=lw;g.stroke(p);if(o.dry!==0)dry(g,p,lw*.5,INKC,o.seed||2);g.restore();}
// ståltråd / rør
function wire(g,p,col,w,k=1.5){inkLine(g,p,w+k*2);inkLine(g,p,w,shd(col,-.35));g.save();g.translate(-w*.16,-w*.18);inkLine(g,p,w*.45,shd(col,.2));g.restore();}
// hæfteklammer på tværs af en linje: [[x,y,vinkel],...]
function staples(g,L,l=6,c='#a9a491'){for(const[x,y,a]of L){const q=Math.cos(a)*l/2,r=Math.sin(a)*l/2,p=polyP([[x-q,y-r],[x+q,y+r]],false);inkLine(g,p,2.6);inkLine(g,p,1.1,c);g.fillStyle=INKC;ell(g,x-q,y-r,1.3,1.3);g.fill();ell(g,x+q,y+r,1.3,1.3);g.fill();}}
function tape(g,x,y,w,h,a,c='#b3a375'){g.save();g.translate(x,y);g.rotate(a);const p=polyP([[-w/2,-h/2],[-w/6,-h/2-.5],[w/2,-h/2+.4],[w/2-.9,-h/5],[w/2+.1,h/6],[w/2-.8,h/2],[0,h/2+.5],[-w/2,h/2],[-w/2+.8,h/6],[-w/2-.1,-h/6]]);inkLine(g,p,1.7);g.fillStyle=c;g.fill(p);g.save();g.clip(p);g.fillStyle='rgba(40,28,14,.35)';g.fillRect(-w/2,h*.12,w,h);g.strokeStyle='rgba(40,28,14,.5)';g.lineWidth=.6;g.beginPath();g.moveTo(-w*.3,-h/2);g.lineTo(-w*.22,h/2);g.moveTo(w*.2,-h/2);g.lineTo(w*.26,h/2);g.stroke();g.restore();inkLine(g,p,.9);g.restore();}
// menneskelignende tænder mellem x0 og x1; top(f) giver tandkødets y. up=true: undermund
function teeth(g,x0,x1,top,h,n,seed,up){const R=lrand(seed),w=(x1-x0)/n,s=up?-1:1;for(let i=0;i<n;i++){const u=w*(.86+R()*.2),x=x0+i*w,f=(i+.5)/n,y=top(f),l=h*(.78+R()*.4),k=R();if(k<.07)continue;const p=P2(`M${x},${y-s*2} L${x+u},${y-s*2} L${x+u*.97},${y+s*l*.62} Q${x+u*.86},${y+s*l*1.06} ${x+u*.5},${y+s*l} Q${x+u*.1},${y+s*l*1.05} ${x+u*.05},${y+s*l*.6}Z`);g.fillStyle=k<.2?'#8a7446':k<.5?'#bfae80':'#d9cfa8';g.fill(p);g.strokeStyle=INKC;g.lineWidth=.9;g.stroke(p);}}
function peep(k,d){try{return k==='V'?(V?V.st.mad||0:d):k==='W'?V:!!calm;}catch(e){return d;}}// V/calm bor i ui.js og mangler måske

// ---------- kagen: den har stået på bordet i fyrre år ----------
class Cake{
  constructor(st){this.key=Cake.keyOf(st);this.c=document.createElement('canvas');this.c.width=W*TS;this.c.height=H*TS;this.g=this.c.getContext('2d');this.g.scale(TS,TS);this.n=0;this.m=genMap(st.map,st.mseed);this.base(st);for(const o of st.ops)this.op(o);}
  static keyOf(st){const w=WORLDS[st.world]||{};return st.map+st.mseed+(w.pal||w.cake?st.world+(st.vis&&st.vis[st.world]||1):'');}
  base(st){const g=this.g,m=this.m,p=palOf(st),R=lrand(st.mseed),wc=WORLDS[st.world]&&WORLDS[st.world].cake;this.r=1232;
    const trace=(c,d)=>{let on=false;for(let i=0;i<GW;i++){const y=m.top[i];if(y>9000)continue;if(!on){c.moveTo(i*2+1,H+20);on=true;}c.lineTo(i*2+1,y+d);}c.lineTo(this.r,H+20);c.closePath();},path=d=>{g.beginPath();trace(g,d);},SP=new Path2D();trace(SP,0);
    const T0=x=>{const t=m.top[clamp(Math.floor(x/2),86,613)];return t>9000?H:t;},cl=p.lay[0][0];this.d1=shd(cl,-.5);this.d2=shd(cl,-.8);this.lit=shd(cl,.24);
    g.save();g.lineJoin=g.lineCap='round';g.save();g.clip(SP);
    // lag: sunket sammen på midten, skubbet skæve af årene
    const wy=(x,i)=>Math.sin(x*.019+i*2)*4+Math.sin(x*.0061+i*1.7)*9+Math.sin(x*.071+i*5)*1.6+22*Math.max(0,1-Math.abs(x-640-i*30)/420),edge=(a,i,y,d)=>{for(let x=0;x<=W;x+=14)a.lineTo(x,y+wy(x,i)+d);},back=(a,i,y,d)=>{for(let x=W;x>=0;x-=14)a.lineTo(x,y+wy(x,i)+d);};
    const LY=[];{let y=205,i=0;while(y<H+30){const[c,h]=p.lay[i%p.lay.length];LY.push([y,h,c,i]);y+=h;i++;}}
    for(const[y,h,c,i]of LY){const band=new Path2D();edge(band,i,y,-1);back(band,i+1,y+h,3);band.closePath();g.fillStyle=c;g.fill(band);
      if(h>16){g.save();g.clip(band);const k=i%3,lo=shd(c,-.2),ln=shd(c,-.62);
        if(k===0){ // udtørret jord: brudte flager
          for(let n=0;n<34;n++){const x=165+R()*1070,q=y+R()*h+wy(x,i),a=12+R()*R()*46,b=5+R()*10,P=[];for(let j=0;j<7;j++){const t=j*.9,r=.55+R()*.75;P.push([x+Math.cos(t)*a*r,q+Math.sin(t)*b*r]);}patch(g,polyP(P),R()<.3?shd(c,.17):lo,ln,1.2);}
          for(let n=0;n<h*1.5;n++){const x=170+R()*1060,q=y+4+R()*(h-6)+wy(x,i),r=.8+R()*2.2;g.fillStyle=R()<.3?shd(c,.35):ln;g.beginPath();g.moveTo(x-r,q);g.lineTo(x,q-r);g.lineTo(x+r*1.4,q+r*.4);g.lineTo(x,q+r);g.fill();}}
        else if(k===1){ // sammenpressede papirlag, der flosser
          for(let q=3,n=0;q<h;q+=3+R()*3.2,n++){g.strokeStyle=n%3?ln:shd(c,.3);let x=160+R()*60;while(x<1240){const e=x+30+R()*R()*280;g.lineWidth=.8+R()*1.1;g.globalAlpha=.5+R()*.5;g.beginPath();for(let u=x;u<e;u+=14)g.lineTo(u,y+q+wy(u,i)+(R()-.5)*1.4);g.stroke();x=e+R()*36;}}g.globalAlpha=1;
          for(let n=0;n<7;n++){const x=190+R()*1000,q=y+h*.25+R()*h*.5+wy(x,i),w=16+R()*34;patch(g,polyP([[x,q],[x+w,q-2],[x+w-5,q+6],[x+w*.7,q+4],[x+w*.45,q+9],[x+w*.2,q+5],[x+2,q+8]]),shd(c,.3),ln,1.3);}}
        else{ // gammelt tapet med falmet stribe, revet over
          for(let x=165;x<1235;x+=15){if(R()<.25)continue;g.fillStyle=lo;const v=wy(x,i);g.beginPath();g.moveTo(x,y+v);g.lineTo(x+7,y+v);g.lineTo(x+4+R()*2,y+v+h+4);g.lineTo(x-3+R()*2,y+v+h+4);g.fill();}
          for(let n=0;n<9;n++){const x=180+R()*1040,q=y+wy(x,i),w=10+R()*30,d=h*(.3+R()*.6);patch(g,polyP([[x,q-2],[x+w,q-2],[x+w*.8,q+d*.5],[x+w*.55,q+d*.4],[x+w*.4,q+d],[x+w*.2,q+d*.5]]),shd(c,-.45),ln,1.2);}}
        g.restore();
        // mørk sod under laget ovenover
        g.fillStyle=shd(c,-.45);g.beginPath();edge(g,i,y,0);for(let x=W;x>=0;x-=14)g.lineTo(x,y+wy(x,i)+3+R()*5);g.fill();
        for(let n=0;n<3;n++){const x=200+R()*1000;inkLine(g,crackP(x,y+wy(x,i),h*(.6+R()*.8),R()*1e4,1.57+(R()-.5)),1.5+R());}}
      else{ // tyndt lag: gammelt syltetøj, der er sivet ned
        g.fillStyle=shd(c,-.35);g.beginPath();edge(g,i,y,h*.5);back(g,i+1,y+h,3);g.fill();
        for(let x=180;x<1220;x+=22+R()*90){const v=y+h+wy(x,i+1),l=5+R()*R()*34,w=2+R()*4;g.fillStyle=c;g.beginPath();g.moveTo(x-w,v-3);g.quadraticCurveTo(x-w*.2,v+l*.5,x,v+l);g.quadraticCurveTo(x+w*.4,v+l*.4,x+w,v-3);g.fill();}}
      const q=new Path2D();edge(q,i,y,0);inkLine(g,q,1.7);dry(g,q,1.1,INKC,i+3);}
    if(!wc){
      // vandskader, der er løbet ned indefra
      g.globalCompositeOperation='multiply';for(let n=0;n<8;n++){const x=205+R()*990,t=T0(x)+4,l=60+R()*190,w=5+R()*13,A=[],B=[];for(let j=0;j<=8;j++){const f=j/8,q=w*(1-f*.45)*(.65+R()*.7),m=x+Math.sin(j*.9+n)*3+(R()-.5)*4;A.push([m-q,t+l*f]);B.unshift([m+q,t+l*f]);}const q=blobP([...A,...B]);g.fillStyle='#c9baa0';g.fill(q);g.strokeStyle='#a18e70';g.lineWidth=1.3;g.stroke(q);}g.globalCompositeOperation='source-over';
      // skimmel: en mørk plet, tæt lodden kant og sporer yderst
      for(let n=0;n<6;n++){const x=195+R()*1010,q=T0(x)+36+R()*170,r=12+R()*22,P=[];for(let j=0;j<16;j++){const a=j/16*6.283,d=r*(.6+R()*.5);P.push([x+Math.cos(a)*d*1.5,q+Math.sin(a)*d*.8]);}const z=blobP(P);g.fillStyle='#36433a';g.globalAlpha=.82;g.fill(z);g.globalAlpha=1;g.save();g.clip(z);for(let j=0;j<r*1.6;j++){const a=R()*6.28,d=Math.sqrt(R())*r;g.fillStyle=j%3?'#5d6c50':'#222b28';ell(g,x+Math.cos(a)*d*1.4,q+Math.sin(a)*d*.8,1.4+R()*3.4,1+R()*2);g.fill();}g.restore();
        for(let j=0;j<r*9;j++){const a=R()*6.28,k=(j%3)/2,d=r*(.34+k*.3+R()*.16);g.fillStyle=j%4?'#8c9675':'#aab08e';ell(g,x+Math.cos(a)*d*1.45,q+Math.sin(a)*d*.8,.5+R()*.9,.5+R()*.6);g.fill();}for(let j=0;j<r*.9;j++){const a=R()*6.28,d=r*(1.05+R()*.8);g.fillStyle='#36433a';ell(g,x+Math.cos(a)*d*1.4,q+Math.sin(a)*d*.8,.6+R()*1.3,.6+R());g.fill();}}
      // ting, der ikke burde være bagt med - få
      const ks=[0,1,2,3,4,5].sort(()=>R()-.5);let n=0;for(let x=250+R()*120;x<1160&&n<4;x+=215+R()*90){const t=Math.max(T0(x-28),T0(x),T0(x+28)),q=t+88+R()*70;if(q<722)this.junk(g,x,q,ks[n++],R()*1.6-.8,1.25+R()*.3,p);}}
    // siden vender væk fra lyset
    const flank=()=>{g.globalCompositeOperation='multiply';g.fillStyle='#bdb2ae';g.fill(cutP(SP,-54,-12),'evenodd');g.fillStyle='#8a8087';g.fill(cutP(SP,-24,-6),'evenodd');g.globalCompositeOperation='source-over';g.save();g.clip(cutP(SP,-54,-14),'evenodd');hatch(g,SP,'rgba(18,10,14,.6)',7,1.05,[1080,260,170,560],1.5,5);g.restore();g.save();g.clip(cutP(SP,24,-4),'evenodd');hatch(g,SP,'rgba(18,10,14,.42)',8,2.1,[150,260,140,560],1.3,6);g.restore();
      hatch(g,(()=>{const q=new Path2D();q.moveTo(0,H);q.lineTo(0,706);for(let x=0;x<=W;x+=20)q.lineTo(x,694+Math.sin(x*.05)*7+Math.sin(x*.013)*9);q.lineTo(W,H);return q;})(),'rgba(18,10,14,.6)',6,.5,[150,670,1100,140],1.4,8);};
    if(!wc)flank();
    // dyb skygge lige under skorpen, så toppen står frem
    g.globalCompositeOperation='multiply';g.fillStyle='#8c7f82';g.beginPath();for(let x=170;x<=1232;x+=4)g.lineTo(x,T0(x));for(let x=1232;x>=170;x-=6)g.lineTo(x,T0(x)+24+Math.sin(x*.09)*4+Math.sin(x*.31)*3+R()*4);g.fill();g.globalCompositeOperation='source-over';
    // glasuren: indtørrede, knækkede flager med huller imellem og lange tørre løbere
    let x=171;const gl=[];while(x<1230){const w=Math.min(24+R()*92,1232-x),b=9+R()*8,q=new Path2D();q.moveTo(x,T0(x)-3);for(let u=x;u<=x+w;u+=2)q.lineTo(u,T0(u)-3);let u=x+w;q.lineTo(u-1-R()*3,T0(u)+b*.6);const dn=[];while(u>x+3){const s=3+R()*9;u=Math.max(x+2,u-s);if(R()<.17&&u-x>10){const l=16+R()*R()*70,k=2.2+R()*2.6,y=T0(u);dn.push([u,y,l]);q.lineTo(u+k,y+b);q.quadraticCurveTo(u+k*.4,y+b+l*.4,u+k*.5,y+b+l*.86);q.lineTo(u-k*.3,y+b+l);q.quadraticCurveTo(u-k*.8,y+b+l*.4,u-k,y+b-1);}else q.lineTo(u,T0(u)+b*(.62+R()*.7));}q.closePath();gl.push([q,x,w,b]);x+=w+(R()<.3?5+R()*17:1.5+R()*2);}
    g.globalCompositeOperation='multiply';g.fillStyle='#6d6068';for(const[q]of gl)g.fill(xf(q,1,0,0,1,6,8));g.globalCompositeOperation='source-over';
    for(const[q,x,w,b]of gl){inkLine(g,q,3.4);g.fillStyle=p.ice;g.fill(q);g.save();g.clip(q);g.fillStyle=shd(p.ice,-.4);g.fill(cutP(q,-3,-5),'evenodd');g.fillStyle=shd(p.ice,.2);for(let n=0;n<w/16;n++){const X=x+R()*w,Y=T0(X)+5+R()*b*.6;g.beginPath();g.moveTo(X,Y);g.lineTo(X+4+R()*9,Y-1);g.lineTo(X+2+R()*6,Y+3);g.fill();}g.restore();for(let n=0;n<w/40;n++){const X=x+6+R()*(w-8);inkLine(g,crackP(X,T0(X),b*1.1,R()*1e4,1.57),1.2);}inkLine(g,q,1.6);}
    // lysenes slagskygge
    g.fillStyle='rgba(16,10,18,.45)';for(const c of m.candles){g.beginPath();for(let k=0;k<=9;k++)g.lineTo(c.x+k*9,T0(c.x+k*9)-2);for(let k=9;k>=0;k--)g.lineTo(c.x+k*9,T0(c.x+k*9)+9-k*.6);g.fill();}
    // smuld og døde fluer
    for(let k=0;k<46;k++){const x=180+R()*1040,t=T0(x);if(t>700)continue;const y=t+5+R()*9,r=1.2+R()*2;g.fillStyle=INKC;g.beginPath();g.moveTo(x-r-1,y+.6);g.lineTo(x,y-r-1);g.lineTo(x+r+1.6,y);g.lineTo(x,y+r+1.4);g.fill();g.fillStyle=k%9===0?p.sig||p.sp[0]:p.sp[Math.floor(R()*p.sp.length)];g.beginPath();g.moveTo(x-r,y+.4);g.lineTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.fill();}
    if(!wc)for(let k=0;k<4;k++){const x=230+R()*940,y=T0(x)+9;g.save();g.translate(x,y);g.rotate((T0(x+6)-T0(x-6))/12);inkLine(g,pth('M-3,0 L-6,-4 L-8,-3 M0,0 L0,-5 L2,-6 M3,0 L6,-4 L8,-4'),1);g.fillStyle=INKC;ell(g,0,0,5.4,2.8);g.fill();g.fillStyle='rgba(190,196,180,.55)';ell(g,-2,2,5,1.6);g.fill();g.restore();}
    g.restore();
    if(wc){g.save();path(0);wc(g,{top:m.top,R,path,st,pal:p});g.restore();g.save();g.clip(SP);flank();g.restore();}
    // omrids: knogleklar kant indenfor + ét sikkert blæktræk. Det er den linje, man sigter efter.
    g.save();g.clip(SP);g.strokeStyle=p.ice2;g.lineWidth=2.6;g.beginPath();for(let q=86;q<614;q++)if(m.top[q]<9000)g.lineTo(q*2+1,m.top[q]+4.4);g.stroke();g.restore();
    g.strokeStyle=INKC;g.lineWidth=4.6;g.save();g.translate(1,.8);g.stroke(SP);g.restore();g.stroke(SP);
    for(const c of m.candles)this.candle(g,c);g.restore();
  }
  // lys: skævt, sodet, knækket og smeltet ned over sig selv
  candle(g,c){const R=lrand(Math.round(c.x*7+c.h)),t=c.y-c.h,k=(R()-.5)*4,b=c.y+7,L=[[c.x-8,b],[c.x-5.4,b-5]],Rr=[];const n=Math.max(4,Math.round(c.h/8));for(let i=1;i<=n;i++){const f=i/n,o=Math.sin(f*3.1)*k,w=5-R()*1.2+(i%3===1?1.2:0),y=b-5-(b-7-t)*f;L.push([c.x+o-w,y]);Rr.push([c.x+o+w*(.8+R()*.3),y+(i===n?3:0)]);}const p=polyP([...L,[c.x-1,t-1.5],...Rr.reverse(),[c.x+6,b-4],[c.x+9,b]]);
    rot(g,p,['#cfc39d','#b9a787','#c2b793','#a89a7c'][c.col],{lw:2.4,s:4,h:3,box:[c.x-12,t-4,24,c.h+16],g:.5,seed:c.col+3});
    // løbere og sod
    for(let i=0;i<3;i++){const x=c.x-4+i*3.6,l=8+R()*c.h*.5;ink(g,P2(`M${x-1.4},${t+3} L${x+1.4},${t+3} L${x+1.6},${t+l} Q${x},${t+l+4} ${x-1.7},${t+l}Z`),'#d9cfac',{lw:1,s:0,hi:0});}
    g.fillStyle=INKC;g.fill(P2(`M${c.x-5.4},${t-1} L${c.x+5},${t} L${c.x+4.4},${t+5} L${c.x+2},${t+3} L${c.x+.6},${t+10} L${c.x-1.2},${t+4} L${c.x-3},${t+7} L${c.x-5},${t+4}Z`));inkLine(g,P2(`M${c.x},${t} q.6,-3 2.4,-4.6`),1.8);}
  // begravet i kagen
  junk(g,x,y,k,r,s,p={}){g.save();g.translate(x,y);g.rotate(r*.7);g.scale(s,s);const B='#cdbf97',o={lw:1.8,s:4,h:3,box:[-30,-22,60,44],seed:k+4},sg=p.sig||'#cf3f2b';
    // hulrummet omkring
    g.fillStyle='rgba(17,11,16,.8)';g.fill(rough([[-29,-4],[-17,-18],[8,-20],[27,-10],[30,6],[14,20],[-12,19],[-27,9]],k+9,2.4));
    if(k===0){ // fotografi med ansigtet kradset ud
      rot(g,polyP([[-14,-17],[13,-18],[15,16],[2,17],[-1,14],[-13,16]]),'#b7a57c',o);g.fillStyle='#4e4638';g.fillRect(-10,-14,20,23);g.fillStyle='#1c1718';g.fill(pth('M-9,9 C-8,1 -3,0 0,0 C4,0 8,2 9,9Z'));g.fillStyle='#a3977a';ell(g,0,-5,4.4,6);g.fill();inkLine(g,pth('M-6,-10 L6,-1 M-5,-1 L5,-10 M-7,-6 L7,-5 M-2,-12 L3,2 M-4,-8 L6,-7'),1.3,'#e2d7b4');}
    else if(k===1){ // lommeur, standset
      wire(g,pth('M0,-13 C6,-22 18,-20 24,-13'),'#8a7a48',1.2,1);rot(g,ellP(0,1,14,13),'#8d7638',o);g.fillStyle='#d8cdb0';ell(g,0,1,10,9.4);g.fill();inkLine(g,pth('M0,1 L-4,-5 M0,1 L6,3 M0,-7 L0,-5.6 M8.6,1 L7,1 M0,9 L0,7.6 M-8.6,1 L-7,1'),1.4);inkLine(g,crackP(-7,-5,16,4,.7),1);g.fillStyle=sg;ell(g,0,1,1.6,1.6);g.fill();}
    else if(k===2){ // for mange tænder
      rot(g,pth('M-20,-3 C-18,-15 17,-16 21,-3 L16,3 C10,-3 -9,-3 -15,4Z'),'#7a4a46',o);teeth(g,-16,17,f=>-1-Math.sin(f*3.14)*3,9,9,k+5);teeth(g,-13,14,f=>15-Math.sin(f*3.14)*2,6,8,k+9,1);}
    else if(k===3){ // fugl, helt flad
      for(let i=0;i<6;i++)inkLine(g,P2(`M${-4+i*4},-8 Q${-1+i*4},0 ${-5+i*4},8`),3);for(let i=0;i<6;i++)inkLine(g,P2(`M${-4+i*4},-8 Q${-1+i*4},0 ${-5+i*4},8`),1.5,B);wire(g,pth('M-10,0 L20,1'),B,2,1);rot(g,pth('M-10,-7 C-18,-9 -21,-3 -27,3 C-20,3 -13,8 -8,4 C-6,0 -7,-5 -10,-7Z'),B,o);g.fillStyle=INKC;ell(g,-13,-2,2.6,2.4);g.fill();}
    else if(k===4){ // dukkehånd
      rot(g,pth('M-22,5 L-20,-7 L-4,-6 C0,-10 4,-13 6,-16 L9,-14 L6,-6 L19,-8 L20,-5 L10,-2 L22,-1 L22,2 L10,3 L18,7 L16,10 L6,7 C0,9 -8,7 -22,5Z'),'#d6c8ab',o);inkLine(g,crackP(-16,-5,16,8,.5),1.2);}
    else rot(g,pth('M-25,-2 L1,-3 C2,-10 17,-12 21,-3 C23,6 9,12 2,4 L-9,4 L-10,9 L-13,8 L-14,4 L-17,4 L-18,8 L-22,7 L-22,3Z M8,-3 C6,1 12,4 15,0 C16,-4 11,-6 8,-3Z'),'#7d5638',{...o,s:3});
    g.restore();}
  op(o){const g=this.g,[t,x,y,r]=o;this.n++;const S=lrand(Math.round(x*13+y*7+r));g.save();
    if(t){ // ny masse: tegnes BAGVED, så rækkefølgen er omvendt (lys først, blæk sidst). Gammel fløde, der har skilt
      g.globalCompositeOperation='destination-over';const C=(c,dx,dy,q)=>{g.fillStyle=c;g.beginPath();g.arc(x+dx,y+dy,q,0,7);g.fill();};
      g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(r>12){g.strokeStyle='#5d5244';g.lineWidth=1.3;g.lineCap='round';g.beginPath();for(let i=0;i<r/3;i++){const a=.1+S()*1.5,d=r*(.55+S()*.4),q=x+Math.cos(a)*d,w=y+Math.sin(a)*d;g.moveTo(q,w);g.lineTo(q-5-S()*7,w+5+S()*6);}g.stroke();for(let i=0;i<r/4;i++){const a=S()*6.28,d=S()*r*.9;C(i%3?'#7c8160':'#8a6d4a',Math.cos(a)*d,Math.sin(a)*d,.8+S()*2);}}const B=(c,f,k)=>{g.fillStyle=c;g.beginPath();const n=13;for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*f*(.86+S()*.2+(Math.sin(a*3+x)*.07));g.lineTo(x-r*k+Math.cos(a)*q,y-r*k+Math.sin(a)*q);}g.closePath();g.fill();};if(r>12){g.strokeStyle='#4f4537';g.lineWidth=1.5;for(let i=0;i<4;i++){const Y=y-r*.62+i*r*.36+S()*4,w=Math.sqrt(Math.max(0,r*r-(Y-y)*(Y-y)))*.86,sag=r*(.1+S()*.14);g.beginPath();g.moveTo(x-w,Y);g.bezierCurveTo(x-w*.5,Y+sag*2,x-w*.2,Y-sag,x+w*.1,Y+sag);g.quadraticCurveTo(x+w*.4,Y+sag*2,x+w*(.5+S()*.4),Y+sag*.4);g.stroke();}g.fillStyle='#7a6c4c';for(let i=0;i<3;i++){const X=x-r*.5+i*r*.42,Y=y-r*.3+S()*r*.3,l=r*(.2+S()*.4);g.beginPath();g.moveTo(X-3,Y);g.lineTo(X+3,Y);g.quadraticCurveTo(X+1.4,Y+l*.5,X+.6,Y+l);g.quadraticCurveTo(X-1.4,Y+l*.5,X-3,Y);g.fill();}}B('#c4b88f',.72,.3);B('#a3946c',.94,.13);C('#6f624f',0,0,r);g.restore();C(INKC,.6,.8,r+2.6);}
    else{ // hul: brækket ud. Kanten er knækket i skarpe stykker, brudfladen er lysere, og skraveringen peger indad
      const n=Math.max(11,Math.round(r*.62)),J=[];for(let i=0;i<n;i++)J.push([(i+(S()-.5)*.62)/n*6.2832,S()]);const E=(d,j)=>{g.beginPath();for(const[a,k]of J){const q=r+d+(k-.45)*j;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();},w=Math.min(1,.4+r/60);
      g.globalCompositeOperation='source-atop';g.save();g.translate(-3*w,-4*w);g.fillStyle=this.d1;E(15*w,13*w);g.fill();g.restore();g.fillStyle=this.lit;E(5.5*w,8*w);g.fill();g.save();g.translate(-3.5*w,-4.5*w);g.fillStyle=this.d2;E(5.5*w,3*w);g.fill();g.restore();
      if(r>14){g.strokeStyle=INKC;g.lineCap='round';g.beginPath();for(let i=0;i<r*1.1;i++){const a=S()*6.28,l=4+S()*13*w,d=r+S()*3;g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.lineTo(x+Math.cos(a+.05)*(d+l),y+Math.sin(a+.05)*(d+l));}g.lineWidth=1.1;g.stroke();if(r>22)for(let i=0;i<6;i++){const a=i*1.05+S()*.8;inkLine(g,crackP(x+Math.cos(a)*r,y+Math.sin(a)*r,12+r*(.25+S()*.5),S()*1e4,a),2);}}
      g.fillStyle=INKC;E(3.8,2.4);g.fill();g.globalCompositeOperation='destination-out';g.fillStyle='#000';E(.4,2.6);g.fill();}
    g.restore();}
}
// flamme: lille, næsten kvalt, står næsten stille
function drawFlame(g,x,y,t){const f=Math.sin(t*1.7+x)*1.3+Math.sin(t*.63+x*2)*1.2,h=15+Math.sin(t*1.1+x*3)*1.5;ink(g,P2(`M${x+f},${y-h} C${x+2},${y-h*.6} ${x+5.4},${y-h*.4} ${x+4},${y-3} C${x+2.6},${y+1} ${x-2.6},${y+1} ${x-4},${y-3} C${x-5.6},${y-h*.45} ${x-1.6},${y-h*.5} ${x+f},${y-h}Z`),'#c9782a',{lw:1.8,s:0,hi:0});g.fillStyle='#ecd68c';g.fill(P2(`M${x+f*.6},${y-h*.66} Q${x+3.4},${y-4} ${x},${y-1.6} Q${x-3.4},${y-4} ${x+f*.6},${y-h*.66}Z`));}

// ---------- væggen: tapet, som nogen er holdt op med at passe på. Skærmkoordinater, cachet, helt stille ----------
let _wall=null;
function drawWall(g,I){const p=palOf(I.st),w=Math.ceil(I.vw),h=Math.ceil(I.vh),q=Math.min(I.dpr||1,2),k=[p.wall,p.mot,p.sig,I.st.map,w,h,q].join();if(!_wall||_wall.k!==k){const c=document.createElement('canvas');c.width=w*q;c.height=h*q;const d=c.getContext('2d');d.scale(q,q);wallArt(d,w,h,p,I.st.map);_wall={k,c};}g.drawImage(_wall.c,0,0,w,h);}
function wallArt(g,w,h,p,map){const seed=[...map].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7),R=lrand(seed),c=p.wall,m=p.mot,dk=shd(c,-.36),pl=shd(c,.2),wide=w>700,all=rrP(-9,-9,w+18,h+18,0);g.lineJoin=g.lineCap='round';
  const mi=Math.max(0,MAPS.findIndex(m=>m.id===map)),V3=(mi*2+Math.floor(mi/3))%3,jit=k=>(R()-.5)*k,sx=(x,a)=>mi%2?w-x-a:x;g.fillStyle=c;g.fillRect(0,0,w,h);g.save();if(mi%2){g.translate(w,0);g.scale(-1,1);}
  // mønster: stængler og hoveder, falmet i pletter
  const u=58,mo=pth('M0,-24 C9,-18 9,-9 0,-4 C-9,-9 -9,-18 0,-24Z M0,-3 C2,6 2,14 0,24 C-2,14 -2,6 0,-3Z M-3,4 C-14,4 -17,-5 -15,-12 C-9,-9 -5,-4 -3,4Z M3,4 C14,4 17,-5 15,-12 C9,-9 5,-4 3,4Z M-2,15 C-9,17 -14,14 -15,9 C-9,8 -4,10 -2,15Z M2,15 C9,17 14,14 15,9 C9,8 4,10 2,15Z');
  for(let i=0,x=-10;x<w+u;x+=u,i++){g.fillStyle=m;g.globalAlpha=.5;g.fillRect(x-u*.5,0,3,h);g.fillRect(x-u*.5+6,0,1.4,h);for(let y=-20+(i%2)*36;y<h+40;y+=72){g.globalAlpha=.45+R()*.55;g.save();g.translate(x,y);g.fill(mo);g.fillStyle=c;ell(g,-2.6,-14,1.5,2);g.fill();ell(g,2.6,-14,1.5,2);g.fill();g.fillStyle=m;g.restore();}}g.globalAlpha=1;
  // baner i tapetet
  for(let x=wide?140:96;x<w;x+=wide?300:172){g.strokeStyle=dk;g.lineWidth=1.3;g.beginPath();for(let y=0;y<h;y+=30)g.lineTo(x+(R()-.5)*1.5,y);g.stroke();g.strokeStyle=pl;g.lineWidth=.8;g.beginPath();g.moveTo(x+1.6,0);g.lineTo(x+1.6,h);g.stroke();}
  // vandskade fra loftet: tre tidevandsrande
  const stain=(X,Y,a,b,s)=>{const S=lrand(s),P=[];for(let i=0;i<22;i++){const t=i/22*6.283,r=.72+S()*.42+(Math.sin(t)>.4?S()*.55:0);P.push([Math.cos(t)*r,Math.sin(t)*r]);}g.save();g.globalCompositeOperation='multiply';[[1,'#d6ccb2'],[.8,'#dcd3bd'],[.52,'#cfc3a6']].forEach(([f,col])=>{const q=blobP(P.map(v=>[X+v[0]*a*f,Y+v[1]*b*f]));g.fillStyle=col;g.fill(q);g.strokeStyle='#9a8763';g.globalAlpha=.55;g.lineWidth=1.8;g.stroke(q);g.globalAlpha=1;});g.restore();};
  stain(w*(.72+R()*.2),h*.05,wide?250:130,h*.3,seed+1);stain(w*(.02+R()*.12),h*.46,wide?150:74,h*.17,seed+2);if(wide)stain(w*.45,h*.02,170,h*.13,seed+3);
  // lyse skygger, hvor billeder har hængt i fyrre år
  const ghost=(x,y,a,b,oval)=>{const q=oval?ellP(x+a/2,y+b/2,a/2,b/2):rough([[x,y],[x+a,y+1],[x+a-1,y+b],[x+1,y+b-1]],x|0,.6);g.save();g.fillStyle=pl;g.globalAlpha=.75;g.fill(q);g.globalAlpha=1;g.strokeStyle=dk;g.lineWidth=5;g.globalAlpha=.5;g.stroke(q);g.globalAlpha=1;g.lineWidth=1.4;g.stroke(q);g.restore();g.fillStyle=INKC;ell(g,x+a/2,y-9,2.2,2.2);g.fill();inkLine(g,P2(`M${x+a/2},${y-9} l1,5`),1,'rgba(20,8,16,.5)');};
  // ... og ét, der hænger endnu. Altid til højre på skærmen (horror.js har sit portræt til venstre)
  const frame=(x,y,a,b,r)=>{g.save();g.translate(x+a/2,y);g.rotate(r);g.translate(-a/2,0);g.fillStyle='rgba(16,11,18,.4)';g.fillRect(6,9,a,b);rot(g,rough([[0,0],[a,0],[a,b],[0,b]],3,.7),shd(m,-.42),{lw:2.2,s:3,h:4,box:[0,0,a,b],g:1});const i=Math.max(7,a*.12);g.fillStyle='#1b191d';g.fillRect(i,i,a-i*2,b-i*2);g.fillStyle=shd(c,-.62);g.beginPath();g.moveTo(i,b*.7);g.lineTo(a-i,b*.66);g.lineTo(a-i,b-i);g.lineTo(i,b-i);g.fill();if(V3===0){const X=a*.5,Y=b*.72,z=b*.0052;g.save();g.translate(X,Y);g.scale(z,z);g.fillStyle='#0c0a0e';g.fill(pth('M-10,4 C-12,-20 -13,-38 -6,-46 C-9,-60 9,-61 6,-46 C14,-38 12,-20 11,4 L6,4 L5,-10 L-3,-10 L-5,4Z M-10,-40 L-16,2 L-12,3 L-7,-26Z M9,-40 L18,8 L14,9 L6,-26Z'));g.fillStyle='#cfc5a2';ell(g,.4,-51,3.8,5.6);g.fill();g.restore();}else if(V3===1){ // familieportræt. En af dem er klippet ud
      g.fillStyle=shd(c,-.45);g.fillRect(i,i,a-i*2,b-i*2);g.save();g.beginPath();g.rect(i,i,a-i*2,b-i*2);g.clip();g.translate(a/2,b*.6);const z=b*.0062;g.scale(z,z);for(const[x,y,k]of[[-21,0,1],[20,4,.94]]){g.fillStyle='#15121a';g.fill(P2(`M${x-19},70 C${x-19},6 ${x-10},-2 ${x},-3 C${x+10},-2 ${x+19},6 ${x+19},70Z`));g.fillStyle='#b9ad8a';ell(g,x,y-15,8.6*k,12*k);g.fill();g.fillStyle='#15121a';for(const s of[-1,1]){ell(g,x+s*3.4,y-17,2.1,2.5);g.fill();}g.fill(P2(`M${x-9},${y-17} C${x-10},${y-33} ${x+10},${y-33} ${x+9},${y-17} C${x+5},${y-25} ${x-5},${y-25} ${x-9},${y-17}Z`));inkLine(g,P2(`M${x-3},${y-8} L${x+3},${y-8}`),1);}const u=P2('M9,-34 L31,-33 L32,-5 L26,3 L14,2 L8,-8Z');g.fillStyle='#d0c5a2';g.fill(u);inkLine(g,u,1.2);g.restore();}
    else{ // et billede af et vindue. Der er lys i det, og noget, der spærrer for det
      g.fillStyle='#0e0c11';g.fillRect(i,i,a-i*2,b-i*2);g.fillStyle='#a89a63';g.fillRect(a*.3,b*.3,a*.42,b*.4);g.fillStyle='#0e0c11';g.fillRect(a*.495,b*.3,a*.03,b*.4);g.fillRect(a*.3,b*.48,a*.42,b*.02);g.fill(P2(`M${a*.52},${b*.7} C${a*.52},${b*.55} ${a*.56},${b*.53} ${a*.6},${b*.52} C${a*.56},${b*.42} ${a*.7},${b*.42} ${a*.665},${b*.52} C${a*.7},${b*.53} ${a*.72},${b*.55} ${a*.72},${b*.7}Z`));}inkLine(g,P2(`M${i},${i} H${a-i} V${b-i} H${i}Z`),1.6);g.strokeStyle='rgba(216,205,176,.22)';g.lineWidth=1;g.stroke(crackP(a-i,i,b*.7,seed,2.2));g.restore();inkLine(g,P2(`M${x+a*.2},${y+1} L${x+a/2},${y-14} L${x+a*.8},${y+1}`),1);};
  if(wide){ghost(sx(w*.12,120),h*.2,120,160);frame(sx(w*.8,104),h*.16,104,142,.035);ghost(w*.3,h*.13,70,88,1);ghost(w*.915,h*.3,76,96);}
  else{ghost(sx(w*(.07+jit(.05)),70),h*(.28+jit(.06)),66+jit(24),88+jit(30),mi===2||mi===5);frame(sx(w*.785,62),h*.235,62,86,.05);}
  // afskalning: tapetet er sluppet, pudset bagved er gråt og revnet, og fligen hænger
  const peel=(x,y,a,b,s,fl)=>{const S=lrand(s),L=[],T=[];const n=9;for(let i=0;i<=n;i++)L.push([x-a*.5*(.55+S()*.5)*Math.sin(.35+i/n*2.6),y+b*i/n]);for(let i=n;i>=0;i--)T.push([x+a*.5*(.55+S()*.5)*Math.sin(.35+i/n*2.6),y+b*i/n]);const q=rough([...L,...T],s,2.4),P='#9d9684';g.save();g.fillStyle=pl;g.translate(-2,-2);g.lineWidth=4;g.strokeStyle=pl;g.stroke(q);g.restore();g.fillStyle=shd(P,-.25);g.fill(q);g.save();g.clip(q);g.fillStyle='rgba(16,11,18,.5)';g.fill(cutP(q,5,8),'evenodd');for(let v=y+6;v<y+b;v+=15){g.fillStyle=shd(P,-.5);g.fillRect(x-a,v+(S()-.5)*3,a*2,2.6);g.strokeStyle='rgba(20,14,20,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(x-a,v+6+S()*3);g.lineTo(x+a,v+5+S()*3);g.stroke();}hatch(g,q,'rgba(16,11,18,.35)',6,1.1,[x-a,y,a*2,b],1,s);g.restore();inkLine(g,q,1.5);inkLine(g,crackP(x+a*.3,y+b*.5,b*.6,s,.6),1.1,'rgba(20,12,18,.7)');
    if(fl){const X=x-a*.36,Y=y+b*.72,f=polyP([[X,Y],[X+a*.7,Y+b*.05],[X+a*.62,Y+b*.4],[X+a*.4,Y+b*.34],[X+a*.3,Y+b*.5],[X+a*.1,Y+b*.3]]);g.fillStyle='rgba(16,11,18,.35)';g.fill(xf(f,1,0,0,1,6,8));g.fillStyle=shd(c,.34);g.fill(f);g.save();g.clip(f);g.fillStyle=shd(c,-.1);g.fill(cutP(f,-9,-5),'evenodd');hatch(g,f,'rgba(20,12,18,.4)',4.5,.7,[X-4,Y-4,a+8,b*.6],.9,s);g.restore();inkLine(g,f,1.6);}};
  if(wide){peel(w*(.06+jit(.03)),h*(.42+jit(.2)),74+jit(40),190+jit(80),seed+5,1);peel(w*(.68+jit(.12)),-20,120+jit(60),150+jit(60),seed+6,0);peel(w*.96,h*(.54+jit(.14)),90,170+jit(60),seed+7,1);}
  else{peel(w*.965,h*(.42+jit(.08)),64+jit(30),104+jit(50),seed+5,1);peel(w*.05,-10,70+jit(40),160+jit(60),seed+6,0);peel(w*(.33+jit(.22)),h*(.24+jit(.1)),30+jit(16),56+jit(40),seed+8,1);}
  // nogen har skrevet streger på væggen. Banens eneste rene farve.
  {const X=wide?w*.245:w*.075,Y=wide?h*.47:h*.425,s=wide?1.15:.8;g.save();g.translate(X,Y);g.scale(s,s);g.strokeStyle=p.sig||'#cf3f2b';g.globalAlpha=.85;g.lineCap='round';const n=2+mi%3;for(let j=0;j<n;j++){for(let i=0;i<4;i++){g.lineWidth=1.6+R()*1.2;g.beginPath();g.moveTo(j*30+i*5,R()*4);g.lineTo(j*30+i*5+R()*3-1.5,17+R()*5);g.stroke();}if(j<n-1){g.beginPath();g.moveTo(j*30-4,15);g.lineTo(j*30+20,4);g.stroke();}}g.restore();}
  // ridser og revner i pudset
  for(let i=0;i<(wide?7:4);i++)inkLine(g,crackP(R()*w,R()*h*.7,50+R()*130,R()*1e4),1.1,'rgba(20,12,18,.5)');for(let i=0;i<(wide?22:9);i++)grime(g,all,seed+i,.12,[R()*w-60,R()*h*.7-40,150,150]);
  g.restore();
  // hjørnerne forsvinder i skravering
  g.save();g.globalAlpha=.5;for(const[x,a]of[[0,2.25],[w,.9]]){const q=polyP([[x,0],[Math.abs(x-w*.3),0],[Math.abs(x-w*.12),h*.16],[Math.abs(x-w*.05),h*.5],[x,h*.7]]);hatch(g,q,'#1a1218',5,a,[x?w*.6:0,0,w*.4,h*.72],1.3,seed+4);}g.restore();
  const v=g.createRadialGradient(w/2,h*.42,Math.min(w,h)*.3,w/2,h*.42,Math.max(w,h)*.72);v.addColorStop(0,'rgba(16,12,20,0)');v.addColorStop(1,'rgba(16,12,20,.62)');g.fillStyle=v;g.fillRect(0,0,w,h);}

// ---------- potterne: seks ting, nogen burde have smidt ud ----------
// c: gods, a: tilbehør, l: lågets fod, n: halsen [y, x0, x1] hvor kluden i spillerens farve er bundet, p: krop (front mod højre)
const POTD={
 kamille:{c:'#d9ceb2',a:'#4d6078',l:-43,n:[-39,-18,20],p:'M-13,-1 L-18,-3 C-27,-9 -29,-23 -25,-32 L-20,-39 C-13,-45 -5,-43 4,-46 L15,-42 C23,-37 27,-26 25,-17 C24,-9 18,-3 13,-1Z',
  s:'M8,-9 L20,-11 L27,-7 L34,-8 L43,-10 L44,5 L35,4 C27,7 19,10 8,11Z'},
 earl:{c:'#8d2c33',a:'#b08c48',l:-47,n:[-44,-19,19],p:'M-9,-6 C-20,-11 -29,-22 -26,-35 L-22,-43 L-12,-48 L13,-46 L23,-40 C28,-31 23,-16 9,-8 L10,-4 L18,-1 L-16,-1 L-10,-4Z',
  s:'M8,-8 L19,-8 L33,-5 L43,-9 L45,6 L34,4 L20,8 L8,10Z'},
 kurt:{c:'#ab6231',a:'#3b4046',l:-41,n:[-38,-17,17],p:'M-27,-1 L-29,-9 L-23,-26 C-21,-35 -14,-41 -3,-42 L9,-41 L18,-35 L21,-23 L28,-9 L25,-1Z',
  s:'M8,-11 L30,-7 L31,-9 L44,-8 L44,7 L32,7 L30,5 L8,11Z'},
 matcha:{c:'#6e795c',a:'#8a4a26',l:-36,n:[-33.5,-24,24],p:'M-17,-1 L-27,-6 C-35,-14 -34,-24 -28,-29 L-19,-36 L-4,-38 L16,-37 L27,-30 C35,-22 33,-11 25,-5 L16,-1Z',
  s:'M8,-11 L35,-8 L45,-9 L43,6 L34,7 L8,12Z'},
 chai:{c:'#4b968a',a:'#a98543',l:-45,n:[-42.5,-13,13],p:'M-12,-1 C-18,-4 -31,-10 -29,-25 C-27,-35 -14,-37 -12,-46 L10,-47 C13,-38 25,-38 28,-28 C32,-14 19,-5 12,-1Z',
  s:'M8,-9 C17,-14 24,-4 33,-7 L43,-10 L45,6 L34,4 C26,3 20,12 8,11Z'},
 tove:{c:'#95a0a2',a:'#8a3b1e',l:-49,n:[-45.5,-15,15],p:'M-18,-1 L-21,-13 L-18.5,-37 L-15,-45 L-13,-51 L11,-50 L14,-44 L20,-37 L17,-20 L19,-1Z',
  s:'M8,-9 L30,-8 L30,-10 L44,-10 L43,7 L31,8 L30,6 L8,9Z'}};
const PBOX=[-58,-84,116,100],BBOX=[-36,-56,72,60],FLIP=[-1,0,0,1,0,0],WAX='#cbbf95';
const fl=(d,dir)=>dir>0?pth(d):xf(pth(d),...FLIP);
function potBack(g,kind,D,dir){const F=d=>fl(d,dir);
  if(kind==='matcha'){const p=F('M-22,-33 C-25,-52 -20,-62 -8,-64 L6,-61 C19,-60 23,-48 21,-33');wire(g,p,'#4d463c',2.8,1.6);inkLine(g,F('M-12,-65 L-9,-58 M-7,-66 L-4,-59 M-1,-65 L1,-58 M4,-64 L6,-57'),2.2,'#9d8c62');}
  else if(kind==='kurt'){wire(g,F('M-18,-35 L-17,-57 L-9,-61 L12,-56 L18,-34'),D.a,3.4,1.6);inkLine(g,F('M-10,-65 L-7,-56 M10,-61 L7,-53'),1.4);}
  else if(kind==='tove'){wire(g,F('M-17,-40 L-31,-41 L-33,-31'),D.a,5,1.6);wire(g,F('M-17,-12 L-28,-11 L-31,-17'),D.a,5,1.6);inkLine(g,F('M-33,-31 L-36,-27 M-31,-17 L-29,-21'),2);wire(g,F('M-32,-36 C-39,-28 -27,-24 -32,-14'),'#8a8677',.9,.9);}
  else if(kind==='earl')wire(g,F('M-22,-41 L-34,-46 L-41,-37 L-32,-29 L-37,-19 L-19,-15'),D.a,2.8,1.6);
  else if(kind==='chai')wire(g,F('M-20,-35 C-38,-48 -47,-24 -37,-15 C-30,-9 -26,-17 -32,-21'),shd(D.c,-.25),3.4,1.6);
  else{ // hanken er knækket af; nogen har bundet ståltråd i stumperne
    wire(g,F('M-19,-37 C-28,-43 -35,-41 -37,-35'),D.c,5,1.6);wire(g,F('M-20,-10 C-27,-9 -31,-11 -33,-14'),D.c,5,1.6);g.fillStyle=INKC;ell(g,-37*dir,-34,2.6,2);g.fill();wire(g,F('M-31,-42 C-44,-38 -45,-10 -28,-8 M-34,-40 C-40,-30 -41,-18 -31,-9'),'#8a8677',.8,.9);}}
function potLid(g,kind,D,dir,hat,sc){const F=d=>fl(d,dir),o={lw:2,s:3.4,h:2.6,box:[-26,-24,52,34],g:.7,seed:4};
  if(hat){ // tehætten: en sæk, trukket ned og bundet til
    const p=F('M-22,8 L-25,-4 L-17,-14 L-8,-18 L-3,-26 L3,-24 L4,-17 L15,-14 L23,-3 L21,9Z');rot(g,p,'#8d7a58',{...o,s:6});g.save();g.clip(p);g.strokeStyle='rgba(20,12,14,.35)';g.lineWidth=.6;for(let i=-26;i<27;i+=2.6){g.beginPath();g.moveTo(i,-28);g.lineTo(i+3,10);g.moveTo(-26,i*.7-9);g.lineTo(26,i*.7-7);g.stroke();}g.restore();inkLine(g,F('M-8,-17 L5,-17'),4.6);inkLine(g,F('M-8,-17 L5,-17'),2.4,sc);inkLine(g,F('M-14,-6 L-9,-2 M-14,-2 L-9,-6 M7,-7 L13,-3 M8,-2 L12,-8'),1.6);return;}
  if(kind==='kamille'){g.rotate(-.1*dir);rot(g,F('M-15,4 L-16,-2 L-9,-7 L-2,-6 L0,-9 L8,-7 L16,-1 L16,4Z'),D.c,o);rot(g,F('M-1,-8 L-2,-12 L2,-15 L4,-12 L6,-13 L6,-8Z'),D.a,{...o,s:2,h:0});g.fillStyle=INKC;g.fill(F('M7,-9 L13,-6 L9,-4 L11,-1 L5,-4Z'));}
  else if(kind==='earl'){const p=F('M-9,3 L-10,-6 L-8,-11 L-13,-21 L4,-24 L9,-13 L9,3Z');rot(g,p,'#3a3338',{...o,s:4});inkLine(g,F('M-9,-10 L0,-8 L9,-12'),1.6);inkLine(g,F('M-10,-3 L9,-3'),2.2,D.a);rot(g,F('M-18,-1 L19,-2 L18,3 L-17,4Z'),'#3a3338',{...o,s:1.6,h:0});}
  else if(kind==='kurt'){rot(g,F('M-15,4 L-13,-4 L-3,-7 L9,-6 L16,4Z'),D.c,o);rot(g,F('M-3,-6 L-4,-12 L5,-13 L6,-7Z'),D.a,{...o,s:2,h:0});}
  else if(kind==='matcha'){rot(g,F('M-19,4 L-15,-4 L-3,-6 L12,-5 L20,4Z'),shd(D.c,-.2),o);rot(g,F('M-4,-5 L-6,-9 L-2,-13 L4,-12 L6,-8 L3,-5Z'),D.a,{...o,s:2,h:0});}
  else if(kind==='chai'){rot(g,F('M-12,4 C-18,-4 -6,-7 -3,-15 L2,-27 L4,-15 C6,-8 18,-5 12,4Z'),D.a,{...o,s:3});inkLine(g,F('M-11,-1 L11,-2 M-4,-12 L5,-13'),1.3);}
  else{rot(g,F('M-14,3 L-15,-11 L-11,-14 L9,-13 L14,-10 L13,3Z'),D.a,{...o,s:5});inkLine(g,F('M-9,-12 L-9,1 M-3,-12 L-3,1 M4,-12 L4,1 M9,-11 L9,1'),1.1);g.fillStyle=shd(D.c,-.1);g.fill(F('M2,-13 L10,-13 L13,-10 L12,-5 L9,-7 L6,-11Z'));inkLine(g,F('M2,-13 L6,-11 L9,-7 L12,-5'),1);}}
function edgeX(g,p,y,s){g.save();g.setTransform(1,0,0,1,0,0);let x=4;while(x<37&&g.isPointInPath(p,s*x,y))x+=.5;g.restore();return x*s;}
// sort hul med brudflade: en lys kant forneden (godsets tykkelse), kulsort indeni
function hole(g,q,c){g.save();inkLine(g,q,2.6);g.fillStyle='#0a070b';g.fill(q);g.clip(q);g.fillStyle=shd(c,.32);g.fill(cutP(q,-1.7,-2.1),'evenodd');g.strokeStyle=INKC;g.lineWidth=.9;g.stroke(xf(q,1,0,0,1,-1.7,-2.1));g.restore();inkLine(g,q,1.4);}
// alt fast: gods, mønster, ansigt, reparationer, skader. lv = 0..9 skade, q = 0..3 vanvid, m = humør
const HOLES={kamille:'M-22,-34 L-14,-39 L-4,-37 L-1,-31 L-3,-26 L0,-20 L-6,-16 L-13,-17 L-18,-21 L-23,-26Z',
 earl:'M-1,-35 L5,-40 L13,-39 L18,-34 L18,-26 L13,-21 L5,-21 L0,-26Z',
 chai:'M-16,-28 L-9,-34 L0,-35 L8,-33 L17,-29 L20,-20 L14,-10 L5,-7 L-6,-8 L-15,-13 L-19,-21Z',
 matcha:['M-24,-20 L-12,-23 L4,-22 L18,-24 L27,-20 L24,-14 L12,-12 L-3,-11 L-16,-12 L-26,-16Z','M-26,-22 L-12,-25 L4,-24 L18,-26 L29,-22 L25,-12 L12,-9 L-3,-8 L-16,-9 L-27,-14Z']};
function potBody(g,kind,D,dir,lv,au,hat,side,q,m){const F=d=>fl(d,dir),p=F(D.p),R=lrand(kind.length*31+kind.charCodeAt(1)),seed=kind.charCodeAt(1)+kind.length;
  if(kind==='matcha')for(const x of[-17,16])rot(g,polyP([[x-5,-4],[x+5,-4],[x+3,2],[x-4,2]]),shd(D.c,-.3),{lw:2,s:2,h:0,g:0});
  g.strokeStyle=INKC;g.lineWidth=5;g.save();g.translate(.9,1);g.stroke(p);g.restore();g.fillStyle=D.c;g.fill(p);g.save();g.clip(p);
  // gods
  if(kind==='kamille'){ // slidt blåmalet mønster, næsten vasket af
    g.strokeStyle=D.a;g.globalAlpha=.65;g.lineWidth=1.3;for(const[x,y,r]of[[19,-9,1],[-20,-9,1.1],[22,-24,.8],[-11,-7,.7]]){g.save();g.translate(x*dir,y);g.scale(r,r);g.beginPath();g.moveTo(-7,6);g.quadraticCurveTo(0,2,1,-6);g.moveTo(0,0);g.quadraticCurveTo(6,0,7,-5);g.moveTo(-3,3);g.quadraticCurveTo(-8,0,-7,-5);g.stroke();g.fillStyle=D.a;for(let i=0;i<4;i++){ell(g,1+Math.cos(i*1.7)*3,-7+Math.sin(i*1.7)*3,2,1.4);g.fill();}g.restore();}g.globalAlpha=1;}
  if(kind==='earl'){g.fillStyle=D.a;g.fillRect(-30,-41,60,2.4);g.fillRect(-30,-9,60,2.2);inkLine(g,pth('M-30,-41.2 L30,-41.2 M-30,-38.4 L30,-38.4 M-30,-9 L30,-9 M-30,-6.6 L30,-6.6'),.9);g.fillStyle=shd(D.c,-.3);for(const x of[-20,-12,20])g.fillRect(x*dir,-38,2,29);}
  if(kind==='kurt'){ // ir og sod
    g.fillStyle='#5f8f7c';for(const[x,y,a,b]of[[-20,-12,7,8],[22,-8,6,9],[-8,-40,12,4],[2,-2,12,3]]){g.fill(rough([[x*dir-a,y],[x*dir-a*.3,y-b],[x*dir+a,y-b*.4],[x*dir+a*.6,y+b],[x*dir-a*.5,y+b*.8]],a*9+b,2));}inkLine(g,F('M-29,-9 L28,-9 M-22,-28 L-20,-9'),1.1,shd(D.c,-.6));g.fillStyle=INKC;for(let i=-24;i<27;i+=8){ell(g,i,-5,1.3,1.3);g.fill();}}
  if(kind==='matcha'){for(let j=0;j<5;j++)for(let i=-5;i<6;i++){const x=i*6.6+(j%2)*3.3,y=-4-j*7.4;if(R()<.15)continue;g.fillStyle=shd(D.c,-.6);ell(g,x+.8,y+.9,1.9,1.9);g.fill();g.fillStyle=shd(D.c,.22);ell(g,x-.2,y-.2,1.2,1.2);g.fill();}g.fillStyle=D.a;for(const[x,y,a,b]of[[-22,-28,8,5],[17,-7,10,5],[25,-26,5,6]])g.fill(rough([[x*dir-a,y],[x*dir,y-b],[x*dir+a,y-b*.2],[x*dir+a*.4,y+b],[x*dir-a*.6,y+b*.7]],a*7+b,2));}
  if(kind==='chai'){g.fillStyle='#a98543';g.fillRect(-30,-38.6,60,2);g.strokeStyle=shd(D.c,-.45);g.lineWidth=.7;for(let i=0;i<9;i++)g.stroke(crackP((R()-.5)*52,-3-R()*34,10+R()*12,i*17+3));}
  if(kind==='tove'){g.fillStyle=D.a;g.fill(rough([[-24,-9],[24,-10],[24,1],[-24,1]],4,1));g.fill(rough([[-24,-43],[24,-43],[24,-40],[-24,-40]],5,.7));inkLine(g,pth('M-24,-9 L24,-10 M-24,-43.4 L24,-43.4 M-24,-39.6 L24,-39.6'),1);g.fillStyle=shd(D.c,-.2);for(const[x,y,a,b]of[[-14,-5,6,3],[9,-2,8,2.4]])g.fill(rough([[x-a,y],[x,y-b],[x+a,y],[x,y+b]],a+b,1.2));}
  // tre flade bånd + skravering i mørket
  const w=kind==='tove'?.82:1;g.globalCompositeOperation='multiply';g.fillStyle='#bdb3b1';g.fill(cutP(p,-21*w,-4),'evenodd');g.fillStyle='#8a8088';g.fill(cutP(p,-11*w,-4.5),'evenodd');g.globalCompositeOperation='source-over';
  g.save();g.clip(cutP(p,-19*w,-6),'evenodd');hatch(g,p,'rgba(14,9,14,.6)',3,.95,BBOX,.75,seed);g.restore();grime(g,p,seed,.9,BBOX);
  g.fillStyle=shd(D.c,.5);g.globalAlpha=.8;g.fill(cutP(p,1.7,1.6),'evenodd');g.globalAlpha=1;
  // afskalning: glasuren er sprunget af, og det rå ler ses
  if(kind!=='kurt'&&kind!=='matcha')for(const[x,y,a]of[[-22,-15,6],[14,-4,7],[21,-34,4]].slice(0,2+(lv>2))){const z=rough([[x*dir-a,y],[x*dir-a*.2,y-a*.7],[x*dir+a,y-a*.3],[x*dir+a*.5,y+a*.7],[x*dir-a*.6,y+a*.5]],a*11+x,1.4);patch(g,z,kind==='tove'?'#5b3b2a':shd('#8d6a4a',kind==='kamille'?.1:-.2),INKC,1);}
  // ---- ansigterne
  if(kind==='kamille'){ // malet dukkeansigt; den ene halvdel er faldet ind
    g.save();const E=F('M1,-28 C4,-34 13,-35 18,-29 C14,-24 5,-23 1,-28Z');
    if(m==='x'||m==='o'){inkLine(g,F('M2,-29 C6,-25 13,-25 18,-29 M4,-27 L2,-24 M8,-26 L7,-22 M13,-26 L14,-22'),1.7);}
    else{g.fillStyle='#ede4c9';g.fill(E);g.save();g.clip(E);g.fillStyle='#5b7187';ell(g,10.4*dir,-29,4.1,4.5);g.fill();g.fillStyle=INKC;ell(g,10.4*dir,-29,1.5+(q>1?-.5:.4),2);g.fill();g.fillStyle='rgba(20,12,18,.45)';g.fill(cutP(E,0,2.4),'evenodd');g.restore();inkLine(g,E,1.2);inkLine(g,F('M1,-28 C4,-34 13,-35 18,-29'),2.1);inkLine(g,F('M4,-32 L2,-35 M8,-34 L7,-37.4 M13,-34 L14,-37 M17,-31 L20,-33 M6,-24.6 L5,-22.6 M12,-24.4 L13,-22.4'),1);}
    inkLine(g,F('M3,-39 C8,-41 14,-40 17,-37'),1.2,'#5a4438');
    // munden er malet lille og pæn. Den er begyndt at gå op.
    if(q<1){g.fillStyle='#7c2530';g.fill(F('M3,-14 L6,-16.4 L8.4,-15.4 L11,-16.6 L14,-14 C12,-10 6,-10 3,-14Z'));inkLine(g,F('M2,-14 L8,-13.4 L15,-14.4'),1.2);}
    else{const o=[0,3,5.5,8][q],M=P2(`M${1*dir},-15 L${6*dir},-17.4 L${8.4*dir},-16.4 L${11*dir},-17.6 L${17*dir},-15 L${14*dir},${-12+o} L${8*dir},${-10+o} L${4*dir},${-11+o}Z`);g.fillStyle='#7c2530';g.fill(M);inkLine(g,M,3);inkLine(g,M,1.7,'#7c2530');const I=xf(M,.76,0,0,.8,2*dir,-2.9+o*.1);g.fillStyle='#0a070b';g.fill(I);g.save();g.clip(I);teeth(g,dir>0?3:-15,dir>0?15:-3,()=>-14.6,3+q,5,8);g.restore();}
    // malingen er løbet
    inkLine(g,F(q>1?'M6,-24 L5.6,-19 L6.4,-9 M13,-24 L13.6,-18':'M6,-24 L5.8,-18'),1.2,'rgba(20,14,24,.75)');g.restore();
    hole(g,F(HOLES.kamille),D.c);inkLine(g,crackP(-3*dir,-17,17,5,dir>0?.9:2.24),1.5);staples(g,[[-1*dir,-13,-.5*dir],[3*dir,-8.4,-.4*dir]],6.4);}
  else if(kind==='earl'){ // en syet flænge og et hul med en monokel nittet fast om
    hole(g,F(HOLES.earl),D.c);
    const o=[0,1.4,3.4,5.5][q],M=P2(`M${-20*dir},-19 L${-12*dir},${-17-o*.4} L${-2*dir},${-15.4-o*.5} L${8*dir},${-16-o*.3} L${15*dir},-18 L${8*dir},${-13.6+o*.7} L${-2*dir},${-13+o} L${-12*dir},${-14.8+o*.7}Z`);inkLine(g,M,1.8);g.fillStyle='#0a070b';g.fill(M);if(q>1){g.save();g.clip(M);teeth(g,-14,12,()=>-15.4-o*.5,3.4+q*.4,8,5);g.restore();}
    [-16,-10,-4,2,8,12].forEach((x,i)=>{if(q>1&&i===3||q>2&&i===1){inkLine(g,P2(`M${x*dir},-20 l${2*dir},-3`),1.1,'#c9bd9a');return;}const z=P2(`M${(x-1.6)*dir},${-19.6-o*.4} L${(x+1.4)*dir},${-11.4+o*.7}`);inkLine(g,z,2.6);inkLine(g,z,1.1,'#c9bd9a');});
    // øjet på den anden side er malet over
    {const z=F('M-21,-35 L-7,-37.5 L-5,-25 L-19,-23.4Z');inkLine(g,F('M-16,-24 L-16.6,-19 M-10,-25 L-9.4,-17'),1.8,'rgba(16,10,14,.8)');rot(g,z,'#5a5450',{lw:1.7,s:2.6,h:2.2,box:BBOX,g:1,seed:9});g.fillStyle=q>1?'#0a070b':'#8a4a26';g.fill(F('M-16,-31 L-10,-32 L-9,-29 L-15,-28Z'));for(const[x,y]of[[-18.6,-33],[-8.6,-35],[-7,-27],[-17,-25.4]]){g.fillStyle=INKC;ell(g,x*dir,y,1.4,1.4);g.fill();g.fillStyle='#a9a491';ell(g,x*dir-.3,y-.3,.6,.6);g.fill();}}}
  else if(kind==='kurt'){ // jernmaske. Den er ikke til pynt.
    const K=F('M-13,-36 L-2,-38 L16,-36 L20,-28 L18,-14 L9,-4 L-4,-4 L-12,-13 L-15,-26Z');rot(g,K,'#6b7378',{lw:2,s:5,h:2.8,box:BBOX,g:1.2,seed:5});g.save();g.clip(K);g.fillStyle='#8a4a26';g.fill(rough([[8*dir,-10],[19*dir,-16],[18*dir,-4],[6*dir,-3]],7,1.6));inkLine(g,F('M2,-38 L3,-20'),1.2);g.restore();
    g.fillStyle=INKC;g.fill(F('M-10,-31 L-1,-29.6 L-1,-23.6 L-9,-24Z'));g.fill(F('M5,-30 L15,-31.6 L14,-24 L5,-23.6Z'));
    g.fillStyle='#0a070b';const G=F('M-6,-17 L13,-18 L10,-8 L-3,-7.6Z');g.fill(G);if(q>0){g.save();g.clip(G);teeth(g,-7,13,()=>-17,4+q,6,11);teeth(g,-7,13,()=>-7,3+q,6,13,1);g.restore();}inkLine(g,G,1.6);for(const x of[-3,1,5,9]){const b=q>2&&x===5?P2(`M${x*dir},-18 q${4*dir},4 ${3*dir},11`):P2(`M${x*dir},-18 L${x*dir},-7`);inkLine(g,b,2.8);inkLine(g,b,1.1,'#8b9296');}
    for(const[x,y]of[[-10,-34],[2,-35.6],[14,-34],[17,-24],[14,-12],[7,-6],[-3,-6],[-10,-14],[-13,-26]]){g.fillStyle=INKC;ell(g,x*dir+.3,y+.4,1.7,1.7);g.fill();g.fillStyle='#a9adab';ell(g,x*dir-.2,y-.3,.9,.9);g.fill();}}
  else if(kind==='matcha')hole(g,F(HOLES.matcha[q>1?1:0]),D.c);
  else if(kind==='chai')hole(g,F(HOLES.chai),D.c);
  else{ // noget har presset sit ansigt ud gennem stålet indefra
    const dent=(d,hi)=>{const z=F(d);g.fillStyle=shd(D.c,.38);g.fill(xf(z,1,0,0,1,1.5,1.7));inkLine(g,z,1.6);g.fillStyle='#120d13';g.fill(z);};
    g.fillStyle=shd(D.c,.22);g.globalAlpha=.75;g.fill(F('M-12,-34 C-10,-42 13,-42 15,-33 C15,-22 12,-9 3,-8 C-6,-8 -12,-22 -12,-34Z'));g.globalAlpha=1;hatch(g,F('M4,-40 C12,-40 16,-36 15,-31 C15,-20 11,-9 4,-8 C9,-16 10,-30 4,-40Z'),'rgba(14,9,14,.7)',2.4,.95,BBOX,.8,3);
    dent('M-9,-34 C-8,-38 -1,-38 0,-33 C0,-28 -3,-26 -5,-27 C-8,-28 -10,-30 -9,-34Z');dent('M5,-33 C6,-37 12,-37 13,-33 C13,-29 11,-27 9,-27.4 C6,-28 4,-30 5,-33Z');
    const o=m==='o'?6:[0,1.6,3.6,5.6][q];dent(`M-3,-20 C-1,${-23-o*.3} 7,${-23-o*.3} 8,-19 C9,-15 8,${-11+o*.8} 3,${-10+o*.8} C-2,${-11+o*.8} -4,-15 -3,-20Z`);inkLine(g,F('M1.6,-28 L1,-25 L4,-24.6'),1.2);
    tape(g,-4*dir,-31.5,24,5.6,-.5*dir);if(q<3)tape(g,2*dir,-15,30,5,.24*dir);if(q<2&&m!=='o')tape(g,3*dir,-16,26,4.6,-.42*dir,'#a4946a');}
  // friske revner fra kanten og indad; guldlim først
  for(let i=0;i<Math.min(4,Math.ceil(lv*.6))+au;i++){const a=[2.5,.5,3.9,5.4,1.4,3.2,.05,4.7,2][i%9],c=crackP(Math.cos(a)*27,-23+Math.sin(a)*21,13+(i%3)*5,seed*7+i,a+3.14);if(i<au){inkLine(g,c,3.8);inkLine(g,c,2.2,'#a87a1e');g.save();g.translate(-.4,-.4);inkLine(g,c,.8,'#e6c46a');g.restore();}else{g.save();g.translate(.8,.9);inkLine(g,c,1.1,shd(D.c,.5));g.restore();inkLine(g,c,1.5);}}
  if(lv>=6&&kind!=='chai')hole(g,F(kind==='matcha'?'M-28,-33 L-17,-35 L-13,-29 L-19,-26 L-29,-27Z':'M-23,-13 L-17,-16 L-12,-12 L-13,-6 L-18,-3 L-24,-5Z'),D.c);
  if(lv>=4)tape(g,dir*(kind==='matcha'?18:-13),kind==='matcha'?-30:-40,17,4.6,.5*dir);
  g.restore();g.strokeStyle=INKC;g.lineWidth=2.5;g.stroke(p);dry(g,p,1.5,INKC,seed);
  // skår i kanten
  [[1,-dir,-30,4.5],[3,-dir,-37,7],[4,dir,-8,6],[6,dir,-38,6.5],[8,-dir,-20,7]].forEach(([n,s,y,r])=>{if(lv<n||hat&&y<-34)return;const x=edgeX(g,p,y,s),c=polyP([[x+s*7,y-r-2],[x-s*r*.3,y-r],[x-s*r*.5,y-r*.2],[x-s*r*1.2,y],[x-s*r*.4,y+r*.5],[x+s*7,y+r+2]]);g.save();g.globalCompositeOperation='source-atop';inkLine(g,c,5.6);inkLine(g,xf(c,1,0,0,1,0,.6),2.2,'#a58a68');g.globalCompositeOperation='destination-out';g.fill(c);g.restore();});
  // kluden i spillerens farve
  if(side!==undefined){const c=SIDE[side]||D.a,[y,a,b]=D.n,z=F(`M${a},${y-3} L${(a+b)/2},${y-1.6} L${b},${y-3.4} L${b+1.4},${y+1.6} L${(a+b)/2},${y+3.6} L${a-1.4},${y+2}Z`),tl=F(`M${a+1},${y+1} L${a-6},${y+7} L${a-7},${y+15} L${a-4},${y+13} L${a-2.4},${y+18} L${a+.6},${y+9} L${a+4},${y+3}Z`);for(const s of[tl,z])rot(g,s,c,{lw:1.8,s:1.8,h:0,box:BBOX,g:.3,seed:6});inkLine(g,F(`M${a+6},${y-1} L${a+10},${y+2} M${(a+b)/2+4},${y-1} L${(a+b)/2+9},${y+2}`),1);}}
// et dybtliggende øje: mælket, uden glimt. Pupillen følger sigtet, langsomt og ikke helt rigtigt
function deadEye(g,x,y,r,lx,ly,M,t,sd,m){const e=ellP(x,y,r,r*.96),bl=(t+sd*3)%8.2<.2;if(m==='x'){inkLine(g,P2(`M${x-r*.6},${y-r*.6} L${x+r*.6},${y+r*.6} M${x+r*.6},${y-r*.6} L${x-r*.6},${y+r*.6}`),1.6,'#8f876c');return;}
  g.save();g.fillStyle='#bfb997';g.fill(e);g.clip(e);if(M>.5){g.strokeStyle='#7a4038';g.lineWidth=.6;g.beginPath();for(let i=0;i<7;i++){const a=i*.9+sd;g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a+.2)*r*.7,y+Math.sin(a+.2)*r*.7);g.lineTo(x+Math.cos(a-.1)*r*.5,y+Math.sin(a-.1)*r*.5);}g.stroke();}
  const px=x+lx*r*.36,py=y+ly*r*.36;g.fillStyle='#98a094';ell(g,px,py,r*.55,r*.55);g.fill();g.strokeStyle='#76807a';g.lineWidth=.7;g.stroke();g.fillStyle=INKC;ell(g,px,py,r*(.24-M*.1),r*(.24-M*.1));g.fill();
  g.fillStyle='rgba(10,7,11,.8)';g.fill(cutP(e,r*.12,r*(.7-M*.42)),'evenodd');if(bl||m==='o'){g.fillStyle='#6d5a50';g.fillRect(x-r,y-r,r*2,r*2);inkLine(g,P2(`M${x-r},${y+1} Q${x},${y+3} ${x+r},${y+1}`),1.2);}g.restore();inkLine(g,e,1.2);}
// lang slagskygge, der følger kagens overflade (kun i spillet, hvor potten står et sted)
function potShadow(g,o){const w=peep('W',null),p=o.p;if(!w||!p||p.air||p.hop||typeof w.topAt!=='function')return;const L=[];for(let k=-2;k<9;k++){const y=w.topAt(p.x+k*8.5);if(k>-1&&L.length&&Math.abs(y-L[L.length-1][2])>13)break;if(Math.abs(y-p.y)>60)continue;L.push([k*7.6,(y-p.y)/1.12-1,y]);}if(L.length<3)return;g.fillStyle='rgba(14,9,16,.5)';g.beginPath();for(const q of L)g.lineTo(q[0],q[1]);for(let i=L.length-1;i>=0;i--)g.lineTo(L[i][0]+3,L[i][1]+8.5-i*.45);g.closePath();g.fill();}
function drawPot(g,kind,o={}){
  if(!POTD[kind])kind='kamille';const D=POTD[kind],ang=o.ang??40,cs=Math.cos(rad(ang)),sn=Math.sin(rad(ang)),dir=cs>=-1e-9?1:-1,hp=clamp(o.hp??1,0,1),t=o.t||0,still=peep('calm',false);
  const mad=clamp((typeof o.frenzy==='number'?o.frenzy:peep('V',30))/100,0,1),M=clamp(mad*.9+(hp<.5?(.5-hp)*.9:0),0,1),sd=(o.side||0)*3+1,m=o.mood||'n',mq=clamp(Math.floor(M*3.7),m==='o'?1:0,3);
  const lv=Math.round((1-hp)*9),au=Math.min(3,Math.ceil((o.gold||0)/14)),hat=o.cosy>13?1:0,sc=o.side===undefined?D.a:SIDE[o.side]||D.a,F=d=>fl(d,dir);
  g.save();g.lineJoin=g.lineCap='round';if(o.p)potShadow(g,o);if(o.tilt)g.rotate(o.tilt);const sq=o.sq||0;g.scale(1+sq*.16,1-sq*.16);
  // sjældent: den lægger hovedet på skrå, bliver sådan lidt for længe og retter sig igen. Tuden (sigtet) rører sig aldrig
  const per=11-M*3,u=(t+sd*2.7)%per,e=u<.25?u/.25:u<2.4?1:u<3.4?3.4-u:0,tic=still||M<.25?0:e*e*.075*(sd%2?1:-1)*M,shk=f=>{g.save();if(tic)g.rotate(tic);f();g.restore();};
  shk(()=>artSpr(g,'pb'+kind+dir+(o.side===undefined?'':1),...PBOX,d=>{if(o.side!==undefined){d.strokeStyle='rgba(232,221,190,.34)';d.lineWidth=7.4;d.stroke(F(D.p));}potBack(d,kind,D,dir);}));
  const lh=(o.lid||0)*13+(M>.55&&!still?Math.max(0,Math.sin(t*.7+sd)-.55)*7*M:0);
  // under låget er der mørkt
  shk(()=>{if(lh>1){g.fillStyle='#0a070b';ell(g,0,D.l+1,13,3.4);g.fill();}g.translate(0,D.l-lh);if(lh)g.rotate(dir*lh*.018);artSpr(g,'pl'+kind+dir+hat+(hat?sc:''),-34,-40,68,56,d=>potLid(d,kind,D,dir,hat,sc));});
  // tud: drejes som sti, så lyset bliver ved at komme oppefra; ring i spillerens farve og sort munding
  {const R=(p)=>xf(p,cs,-sn,dir*sn,dir*cs,0,-25),c=kind==='tove'?'#5e666a':kind==='kurt'?shd(D.c,-.1):D.c,S=R(pth(D.s));ink(g,S,c,{lw:2.4,s:4.6,hi:1,mid:true,dark:shd(c,-.55),midc:shd(c,-.25),light:shd(c,.4)});inkLine(g,R(pth('M25,-7 L27,-1 L24,3 L26,7')),1.2);
   if(kind==='kamille'||kind==='chai'){const w=R(pth('M29,-8 L31,6 M32,-8 L34,6'));inkLine(g,w,2.2);inkLine(g,w,.9,'#a9a491');}
   ink(g,R(pth('M35,-11 L45.5,-11.5 L46.6,8 L36,8Z')),sc,{lw:2.2,s:3.4,hi:0,mid:true,dark:shd(sc,-.55),midc:shd(sc,-.22)});g.fillStyle='#0a070b';g.fill(R(pth('M44.2,-8.6 C47.6,-8 48.4,5 45.6,5.8 C42.6,5 42.2,-7 44.2,-8.6Z')));}
  shk(()=>{artSpr(g,['pk',kind,dir,lv,au,hat,o.side,mq,m].join('|'),...PBOX,d=>potBody(d,kind,D,dir,lv,au,hat,o.side,mq,m));
   const lx=cs,ly=-sn,br=still?.5:.5+.5*Math.sin(t*1.15+sd);
   if(kind==='kamille'){g.save();g.clip(F(HOLES.kamille));deadEye(g,-11.5*dir,-26.5,4.5+M*1.9,lx,ly,M,t,sd,m);g.restore();}
   else if(kind==='earl'){g.save();g.clip(F(HOLES.earl));deadEye(g,9*dir,-29.6,5.6+M*1.8,lx,ly,M,t,sd,m);g.restore();artSpr(g,'pm'+dir,-4+(dir<0?-22:0),-42,30,42,d=>{const c=ellP(9*dir,-30,9.8,10);d.strokeStyle=INKC;d.lineWidth=4;d.stroke(c);d.lineWidth=2;d.strokeStyle=D.a;d.stroke(c);for(const a of[.6,2.4,4.4])staples(d,[[9*dir+Math.cos(a)*10,-30+Math.sin(a)*10,a]],3.6);wire(d,F('M12,-20 C18,-14 10,-10 14,-3'),D.a,.9,.9);});}
   else if(kind==='kurt'){const sx=still?lx*1.6:lx*1.4+Math.sin(t*.4+sd)*.8;for(const x of[-5.4,9.6]){if(m==='x')break;g.save();g.clip(F(x<0?'M-10,-31 L-1,-29.6 L-1,-23.6 L-9,-24Z':'M5,-30 L15,-31.6 L14,-24 L5,-23.6Z'));deadEye(g,x*dir+sx,-26.8,3.5+M*.7,lx,ly,M,t,sd,m);g.restore();}}
   else if(kind==='matcha'){ // hele revnen er en mund, og den tygger meget langsomt
     const H=F(HOLES.matcha[mq>1?1:0]),op=(mq>1?3.4:.6)+(still?0:br*(.7+M*1.6))+(m==='o'?1.5:0);g.save();g.clip(H);g.fillStyle='#54262a';g.fillRect(-30,-27,60,mq>1?4.4:5);teeth(g,-27,27,f=>-20.6+Math.sin(f*9)*.6-(mq>1?1.6:0),6,11,21);g.translate(0,op);g.fillStyle='#54262a';g.fillRect(-30,-12.4,60,9);teeth(g,-26,26,f=>-11.6+Math.sin(f*7)*.6,5.4,10,33,1);g.restore();}
   else if(kind==='chai'){ // noget folder sig sammen derinde og trækker vejret
     g.save();g.clip(F(HOLES.chai));g.translate(0,-19);const k=1+br*.07+M*.1;g.scale(k,k);artSpr(g,'pi'+dir,-24,-20,48,40,d=>{const q=F('M-15,14 C-19,2 -12,-8 -2,-8 C8,-9 16,-2 15,14Z');rot(d,q,'#8d7f72',{lw:1.6,s:5,h:2.4,box:[-24,-20,48,40],g:.8});inkLine(d,F('M-13,1 C-6,-4 -1,-3 2,1 M-14,6 C-7,1 0,1 4,5 M-14,11 C-7,6 1,6 5,10'),1.5,'#3c2e30');});if(M>.3)deadEye(g,5*dir,-4,2.6+M*2.6,lx,ly,M,t,sd,m);g.restore();
     // fingre om kanten
     const n=lv>5||M>.6?5:4;artSpr(g,'pf'+dir+n,-30,-22,60,30,d=>{for(let i=0;i<n;i++){const x=-13+i*5.6,l=[8,10,9,7,9][i],y=[-9,-6.6,-6,-5.6,-7.4][i],q=F(`M${x-1.7},${y-6} L${x-2},${y+l*.35} L${x-1.4},${y+l*.75} L${x},${y+l*.92} L${x+1.7},${y+l*.7} L${x+2.2},${y+l*.3} L${x+1.9},${y-6}Z`);rot(d,q,'#c2b496',{lw:1.4,s:1.4,h:0,g:0,dry:0});inkLine(d,F(`M${x-1.4},${y} L${x+1.4},${y-.4} M${x-1.3},${y+l*.5} L${x+1.3},${y+l*.5}`),.8);}});}
   else if(M>.35&&m!=='x'){for(const x of[-4.6,9]){g.fillStyle='#d8cda8';ell(g,x*dir+lx*1.6,-31+ly*1.4,1+M*.5,1+M*.5);g.fill();}}
   if(lv>=7&&kind!=='chai'&&kind!=='matcha'){ // en finger føler sig frem
     const a=still?.6:.45+.35*Math.sin(t*.8+sd);wire(g,P2(`M${-17*dir},-8 L${(-20-a*4)*dir},${-10+a*2} L${(-22-a*8)*dir},${-4+a*3}`),'#b5a788',2.2,1.1);}});
  g.restore();}

// ---------- våben: ikon/projektil, ca. 14 enheder i radius. Lyse nok til mørk knap og mørk stue ----------
const AO={lw:1.9,s:4.2,h:2.5,hw:.6,g:.45};
// lille øje i et hul
const AEYE=(g,x,y,r,dx=.5,dy=.3)=>{g.fillStyle='#0a070b';g.fill(rough([[x-r-2,y],[x-r*.4,y-r-1.6],[x+r+1.4,y-r*.6],[x+r+1,y+r],[x-r*.6,y+r+1.4]],x+y*3+9,.7));g.fillStyle='#cdc7a6';ell(g,x,y,r,r*.95);g.fill();g.fillStyle='#7f8d86';ell(g,x+dx,y+dy,r*.5,r*.5);g.fill();g.fillStyle='#0a070b';ell(g,x+dx,y+dy,r*.22,r*.22);g.fill();};
const AMMO={
  te(g){rot(g,pth('M2,-15 C3,-6 11,0 10,6 C9,15 -8,15 -10,7 C-11,0 -1,-5 2,-15Z'),'#c07a2c',{...AO,s:5,h:0});g.fillStyle='#e8c67e';g.fill(pth('M-7,5 C-7,1 -4,-2 -2,-4 C-3,-1 -5,2 -5,6Z'));g.fillStyle='#4a2412';for(const[x,y,r]of[[2,6,1.5],[-2,9,1],[5,2,1]]){ell(g,x,y,r,r);g.fill();}},
  sukker(g){const p=pth('M-12,-6 L-1,-13 L12,-7 L13,6 L6,9 L5,13 L0,14 L-12,7Z');rot(g,p,'#d6ccb0',{...AO,s:0,h:0});g.fillStyle='#7d7463';g.fill(pth('M0,1 L12,-6 L12.6,6 L6,9 L5,13 L0,14Z'));g.fillStyle='#b3a88b';g.fill(pth('M0,1 L-12,-6 L-12,7 L0,14Z'));hatch(g,pth('M0,1 L12,-6 L12.6,6 L6,9 L5,13 L0,14Z'),'rgba(14,9,14,.6)',2.4,.95,[-14,-14,28,28],.6);inkLine(g,pth('M-12,-6 L0,1 L12,-6 M0,1 L0,14 M-12,-6 L-1,-13 L12,-7 L13,6 L6,9 L5,13 L0,14 L-12,7Z'),1.8);inkLine(g,crackP(-9,-1,13,5,.9),1.1);g.fillStyle=INKC;ell(g,-3,-6,1.6,.9);g.fill();inkLine(g,pth('M-5,-6 L-7,-8 M-3,-6 L-3,-9 M-1,-6 L1,-8'),.8);},
  kage(g){rot(g,pth('M4,-12 L-4,-13 C-15,-9 -16,1 -10,8 C-4,15 10,12 12.6,3 L8,4 L9,-1 L4,-3 L6,-7Z'),'#a87a48',AO);g.fillStyle='#241413';for(const[x,y,r]of[[-3,-8,2],[-9,0,2.2],[4,8,2],[-3,5,2.4],[2,0,1.4]]){g.fill(rough([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],x*3+y,.6));}g.fillStyle='#65745a';for(const[x,y]of[[-7,-6],[-9,-4],[-6,-3],[5,5],[7,6]]){ell(g,x,y,1.3,1.1);g.fill();}},
  bolle(g){rot(g,pth('M-12,8 C-14,-9 -7,-14 -1,-15 C9,-14 13,-5 12,8Z'),'#5e3024',{...AO,s:6});rot(g,polyP([[-14,6],[14,7],[13,12],[-13,13]]),'#a98a55',{...AO,s:2,h:0});g.fillStyle='#d9ceac';g.fill(pth('M-6,-6 L1,-9 L4,-3 L8,1 L3,5 L-4,4 L-3,0 L-8,-1Z'));inkLine(g,pth('M-6,-6 L1,-9 L4,-3 L8,1 L3,5 L-4,4 L-3,0 L-8,-1Z'),1.4);g.fillStyle='#0a070b';g.fill(pth('M-3,-5 L1,-6 L3,-1 L4,2 L0,2 L-1,-2Z'));inkLine(g,pth('M-10,-3 L-7,-7'),1.5,'#b0785f');},
  skold(g){for(const d of['M-6,-5 C-10,-9 -2,-11 -6,-15','M4,-5 C0,-9 8,-11 3,-16'])inkLine(g,pth(d),4),inkLine(g,pth(d),1.8,'#c9bd9a');wire(g,pth('M10,-1 C17,-3 16,8 8,6'),'#8d8674',1.8,1.4);rot(g,pth('M-12,-4 L11,-5 C11,6 7,13 0,13 C-8,13 -12,6 -12,-4Z'),'#cdbf97',AO);g.fillStyle='#b5401f';g.fill(pth('M-11,-3.4 L10.4,-4.2 L9,1 L6,-1 L4,6 L2,-1 L-3,1 L-5,8 L-8,0 L-10,0Z'));inkLine(g,pth('M-11,-3.4 L-10,0 L-8,0 L-5,8 L-3,1 L2,-1 L4,6 L6,-1 L9,1 L10.4,-4'),1);},
  citron(g){const t=[];for(let i=0;i<11;i++){const a=i*.5712;t.push([Math.cos(a)*10.4,Math.sin(a)*10.4],[Math.cos(a+.1)*(13.6+i%3),Math.sin(a+.1)*(13.6+i%3)],[Math.cos(a+.42)*11.4,Math.sin(a+.42)*11.4]);}rot(g,polyP(t),'#8d8a80',{...AO,s:2.4});g.fillStyle='#b5a24a';ell(g,0,0,9,9);g.fill();for(let i=0;i<7;i++){const a=i*.898;g.fillStyle=i<3||i===6?'#6f6428':'#938436';g.beginPath();g.moveTo(Math.cos(a)*2,Math.sin(a)*2);g.lineTo(Math.cos(a-.36)*8,Math.sin(a-.36)*8);g.lineTo(Math.cos(a+.36)*8,Math.sin(a+.36)*8);g.fill();}g.fillStyle='#5a6a4e';for(const[x,y,r]of[[-4,4,2],[-6,2,1.3],[-3,6.4,1.2]]){ell(g,x,y,r,r);g.fill();}ell(g,0,0,9,9);g.strokeStyle=INKC;g.lineWidth=1.4;g.stroke();g.fillStyle='#0a070b';ell(g,0,0,2,2);g.fill();},
  espresso(g){g.rotate(.6);rot(g,pth('M-2,-14 C7,-14 11,-5 10,3 C9,10 5,14 -1,13.6 C-8,13 -11,6 -9.6,-3 C-9,-9 -7,-13 -2,-14Z'),'#6e4128',AO);g.fillStyle='#0a070b';g.fill(pth('M2,-13 C9,-5 -2,1 1.6,12.6 C-9,5 0,-1 -4,-6 C-3,-9 0,-11 2,-13Z'));AEYE(g,-.6,2.6,2.2,.3,.2);inkLine(g,pth('M-7,-6 L-8,0'),1.4,'#b0785f');},
  brev(g){inkLine(g,pth('M0,-8 C4,-17 -8,-15 -7,-10'),1.6,'#b3a884');rot(g,pth('M-6,-9 L6,-9 L10,-3 L9,12 L3,13 L1,11 L-3,13 L-9,12 L-10,-3Z'),'#c2b083',AO);g.fillStyle='#5b321c';g.fill(pth('M-8,7 L-3,4 L3,6.6 L8,5 L7.6,10 L2,10 L-3,11.4 L-7.6,10.4Z'));AEYE(g,0,-.6,3.8,.8,.6);inkLine(g,pth('M-7,-6 L-4,-4 M-7,-4 L-4,-6 M4,-6 L7,-4 M4,-4 L7,-6'),1.2);},
  hvirvel(g){const q=ellP(0,0,14,14);rot(g,q,'#5b7076',{...AO,s:0,h:0});for(let i=0;i<3;i++){g.strokeStyle=['#d8cdb0','#23303a','#9fb0a4'][i];g.lineWidth=[2,3,1.4][i];g.beginPath();for(let a=.5;a<5.2;a+=.25)g.lineTo(Math.cos(a+i*2.1)*a*2.6,Math.sin(a+i*2.1)*a*2.6);g.stroke();}g.fillStyle='#0a070b';ell(g,0,0,4,4);g.fill();g.lineWidth=2;g.strokeStyle=INKC;g.stroke(q);},
  skum(g){rot(g,pth('M-13,5 C-17,0 -13,-6 -9,-5 C-9,-11 -2,-12 1,-9 C5,-13 11,-9 10,-4 C15,-4 16,3 13,5 C14,9 10,10 9,8 L8,14 L5,9 C2,12 -1,12 -2,9 L-5,13 L-7,8 C-10,10 -14,8 -13,5Z'),'#cbbf95',AO);g.fillStyle='#7c8160';for(const[x,y,r]of[[-7,-2,2],[-5,0,1.4],[5,-5,1.7],[3,5,1.6],[-9,2,1]]){ell(g,x,y,r,r*.8);g.fill();}g.fillStyle='#0a070b';g.fill(pth('M-2,-3 L4,-2 L6,2 L1,3 L-3,1Z'));},
  bakke(g){rot(g,pth('M-15,8 L-10,5 L11,4 L15,7 L9,12 L-9,12Z'),'#7f8582',{...AO,s:2.4});g.fillStyle='#0a070b';g.fill(pth('M-10,7 L-9,1 L9,0 L10,6Z'));for(const s of[-1,1]){const f=P2(`M${s*4},8 L${s*4.4},3`);inkLine(g,f,3.6);inkLine(g,f,2,'#c2b496');}g.save();g.translate(0,-2);g.rotate(-.18);rot(g,pth('M-12,4 C-13,-10 11,-11 12,4Z'),'#a9a995',AO);rot(g,ellP(0,-8.6,2.4),'#8d7638',{lw:1.4,s:1,h:0,g:0});inkLine(g,crackP(5,-6,9,3,1.4),1.1);g.restore();},
  laser(g){inkLine(g,ellP(0,0,11,11),4.4);inkLine(g,ellP(0,0,11,11),2,'#b9ad8c');inkLine(g,pth('M0,-15 L0,-7 M0,15 L0,7 M-15,0 L-7,0 M15,0 L7,0'),4);inkLine(g,pth('M0,-15 L0,-7 M0,15 L0,7 M-15,0 L-7,0 M15,0 L7,0'),1.8,'#b9ad8c');g.fillStyle=INKC;ell(g,0,0,5,5);g.fill();g.fillStyle='#d8321f';ell(g,0,0,3.6,3.6);g.fill();g.fillStyle='#0a070b';ell(g,0,0,.9,3.4);g.fill();},
  kringle(g){const p=pth('M-9,11 C17,-3 13,-17 0,-6 C-13,-17 -17,-3 9,11');for(const[c,w,d]of[[INKC,8.6,.4],['#4e2c17',5.4,0],['#93602f',3.6,-.6],['#c9a066',1.2,-1.2]]){g.save();g.translate(d,d);inkLine(g,p,w,c);g.restore();}for(const[x,y,r]of[[-10,-6,1.6],[9.6,-7,1.9],[0,-5.6,1.4],[-5,8.4,1.7],[5.4,7.8,1.3],[-4,1.4,1.5]]){g.fillStyle=INKC;ell(g,x,y,r+1,r+1);g.fill();g.fillStyle='#b9c832';ell(g,x,y,r,r);g.fill();}inkLine(g,pth('M-13,0 L-10,1 M11,-2 L13,0 M4,2 L6,4'),1.2);},
  berry(g){rot(g,pth('M1,14.5 C-15,3 -14,-10 -4,-10 L2,-8 C12,-11 17,-1 1,14.5Z'),'#8e2230',AO);g.fillStyle='#d9b96a';for(const[x,y]of[[-9,-2],[8,-4],[-5,6],[5,5],[0,-5],[-1,1]]){ell(g,x,y,.9,1.5);g.fill();}g.fillStyle='#8f9a78';for(const[x,y,r]of[[3,8,2],[5,6,1.4],[1,10,1.4],[6,2,1]]){ell(g,x,y,r,r);g.fill();}g.fillStyle='#0a070b';g.fill(pth('M-7,-6 L-3,-7 L-2,-3 L-6,-2Z'));rot(g,pth('M-10,-10 L-3,-10 L0,-15 L3,-10 L9,-12 L4,-6 L0,-8 L-4,-5.6Z'),'#5b6a48',{...AO,s:2,h:0});},
  hp(g){rot(g,pth('M-3,-13 L4,-14 L3,-8 L8,-3 C11,5 8,13 -1,13 C-9,13 -11,4 -7,-3 L-3,-8Z'),'#b8912f',AO);g.fillStyle='#e6c46a';g.fill(pth('M-7,3 C-7,0 -5,-2 -3,-3 L-4,7Z'));rot(g,polyP([[-6,1],[7,0],[7,8],[-5,9]]),'#cdbf97',{...AO,s:1.5,h:0});inkLine(g,pth('M-4,4 L-1,6 L2,3 L5,5'),1.3);staples(g,[[-2.4,5,2.2],[2,3.4,1.2]],3.4,'#8a7a48');},
  su(g){rot(g,pth('M-9,-7 C-15,3 -13,13 0,13 C13,13 15,3 9,-7Z'),'#b7a57c',AO);rot(g,pth('M-7,-7 L-11,-14 L-4,-11 L1,-15 L4,-11 L11,-13 L8,-6Z'),'#a08e66',{...AO,s:2,h:0});inkLine(g,pth('M-9,-7 L9,-7'),3.4);inkLine(g,pth('M-9,-7 L9,-7'),1.5,'#8a3b1e');rot(g,polyP([[-5,1],[1,-2],[6,2],[0,5.6]]),'#ddd3b8',{...AO,s:1.6,h:0});inkLine(g,pth('M-9,5 L-6,9 M-6,5 L-9,9'),1.2);},
  _jaw(g){rot(g,pth('M-13,0 C-14,-8 -6,-11 0,-10 C7,-11 14,-8 13,0Z'),'#87504e',{...AO,s:3.2});teeth(g,-12,12.4,f=>-3.4+Math.sin(f*3.1)*.8,7.4,7,14);},
  _(g){rot(g,ellP(0,2,11.4),'#6f6a5c',AO);rot(g,rrP(-4,-12.6,8,5,1),'#a98543',{...AO,s:1.6,h:0});inkLine(g,pth('M1,-13 C2,-17 6,-15 8,-17'),1.6,'#c9bd9a');AEYE(g,-1,1,4);}
};
function drawAmmo(g,k,t=0){const S=n=>artSpr(g,'am'+n,-19,-19,38,38,AMMO[n]);g.save();g.lineJoin=g.lineCap='round';
  if(k==='gebis'||k==='teeth'){const o=Math.abs(Math.sin(t*7))*6;for(const s of[1,-1]){g.save();g.translate(0,-s*(2+o/2));g.scale(1,s);S('_jaw');g.restore();}}
  else if(k==='hvirvel'){g.rotate(-t*4%6.2832);S(k);}
  else if(k==='drop')S('te');else if(k==='drill')S('citron');
  else S(Object.prototype.hasOwnProperty.call(AMMO,k)?k:'_');
  g.restore();}

// ---------- poten og skeen ----------
// (x,y) = hvor trædepuden rammer; len = hvor langt armen går op. For tynd, for mange led, og tæerne er næsten fingre
function drawPaw(g,x,y,len,rot=0){len=Math.ceil(len);g.save();g.translate(x,y);g.rotate(rot);artSpr(g,'paw'+len,-120,-len,240,len+64,d=>pawArt(d,len));g.restore();}
function pawArt(g,len){const F='#3a333c',R=lrand(9),box=[-120,-len,240,len+64],O={lw:4,s:11,h:4.6,hw:1.3,box,g:0},J=[[0,-46,25],[-6,-150,16],[-13,-238,27],[-4,-330,17],[13,-470,20],[22,-560,34],[12,-680,21],[-4,-900,28],[0,-len-40,34]];
  // arm: knogle, led, hud
  const L=[],Q=[];for(let i=0;i<J.length-1;i++){const[a,b,c]=J[i],[d,e,f]=J[i+1],n=Math.max(2,Math.round((b-e)/22));for(let k=0;k<n;k++){const u=k/n,s=u*u*(3-2*u),X=a+(d-a)*s,Y=b+(e-b)*u,W0=c+(f-c)*s;if(Y<-len-30)break;L.push([X-W0-(R()<.4?5+R()*7:0),Y+R()*8]);Q.push([X+W0+(R()<.4?5+R()*7:0),Y+R()*8]);}}
  const arm=polyP([...L,...Q.reverse()]);rot(g,arm,F,O);
  g.save();g.clip(arm);for(const[a,b,r]of[[-24,-205,15],[26,-440,19],[2,-600,13]]){const z=blobP(Array.from({length:14},(_,i)=>{const t=i*.4488,q=r*(.6+R()*.75);return[a+Math.cos(t)*q,b+Math.sin(t)*q*2.1];}));g.fillStyle='#8b6f68';g.fill(z);hatch(g,z,'rgba(14,9,14,.55)',4.5,.3,[a-30,b-40,60,80],1.1,r);inkLine(g,z,1.6);}
  for(let i=0;i<len/7;i++){const Y=-60-R()*Math.min(len-60,1200),X=(R()-.5)*44;inkLine(g,P2(`M${X},${Y} l${(R()-.5)*7},${9+R()*12}`),1.3,i%3?INKC:'#6d6470');}g.restore();
  // syet på
  inkLine(g,pth('M-22,-112 L20,-108'),3);staples(g,[[-14,-111,1.4],[-4,-110,1.7],[7,-109,1.5],[16,-108,1.6]],17,'#b3a884');
  // tæer
  for(const[a,b,l,r]of[[-34,-36,72,.62],[-14,-22,98,.2],[11,-22,92,-.12],[33,-38,64,-.72]]){g.save();g.translate(a,b);g.rotate(r);const k=l*.62;rot(g,P2(`M-9,-16 L-7,${k*.35} L-10,${k*.5} L-6,${k*.72} L-5,${k} L6,${k} L8,${k*.7} L11,${k*.48} L8,${k*.3} L10,-16Z`),F,{lw:3.2,s:6,h:3.4,box:[-20,-20,40,90],g:0});inkLine(g,P2(`M-6,${k*.46} L6,${k*.44} M-5,${k*.56} L5,${k*.54}`),1.8);rot(g,P2(`M-5,${k-3} L6,${k-3} L5,${k+12} L-1,${k+27} L-5,${k+10}Z`),'#b9a978',{lw:2.4,s:3,h:0,g:0});g.restore();}
  const palm=pth('M-36,-62 C-54,-48 -52,-20 -36,-12 L-18,-4 L2,-9 L20,-4 L38,-13 C52,-24 52,-50 34,-64 C14,-74 -18,-74 -36,-62Z');rot(g,palm,F,{...O,s:10});g.save();g.clip(palm);const pad=rough([[-20,-20],[-13,-37],[4,-42],[19,-34],[23,-20],[6,-15]],4,2.4);g.fillStyle='#8b6f68';g.fill(pad);inkLine(g,pad,2);inkLine(g,crackP(-10,-34,30,5,.7),1.8);g.restore();inkLine(g,palm,3);}
// (x,y) = lidt over skeens bund
function drawSpoon(g,x,y){g.save();g.translate(x,y);g.rotate(.12);artSpr(g,'ske',-70,-900,140,940,g=>{const box=[-70,-320,140,360],S='#8e948c';
  rot(g,pth('M-9,-900 L-8,-250 L-17,-232 L-8,-214 L-6,-86 L8,-86 L8,-214 L16,-230 L8,-250 L10,-900Z'),S,{lw:3.6,s:5,h:4,box:[-20,-900,40,820],g:1});inkLine(g,pth('M-3,-262 L-3,-640 M-8,-250 L8,-250 M-8,-214 L8,-214'),1.8);
  rot(g,pth('M-9,-92 C-66,-74 -62,16 -4,27 C20,28 34,20 42,8 L38,2 L49,-4 C62,-40 52,-80 9,-92Z'),S,{lw:4,s:16,h:4.6,hw:1.1,box,g:1.6});
  const b=pth('M-5,-80 C-50,-62 -46,8 0,15 C46,8 48,-62 5,-80Z');g.save();g.fillStyle='#5d655f';g.fill(b);g.clip(b);g.fillStyle='#2f3535';g.fill(cutP(b,-20,-10),'evenodd');
  // spejlbilledet: en dør, der står åben, og nogen i den
  g.fillStyle='#a9a78f';g.fill(pth('M-20,-64 L14,-66 L18,10 L-16,12Z'));g.fillStyle='#0c0a0e';g.fill(pth('M-10,12 L-8,-20 C-12,-34 -9,-40 -5,-42 C-8,-56 8,-57 5,-42 C10,-40 13,-32 9,-20 L12,12Z'));g.fillStyle='#cfc5a2';ell(g,0,-49,3,5);g.fill();hatch(g,b,'rgba(14,9,14,.45)',5,.95,box,1,4);g.restore();inkLine(g,b,2.4);
  g.fillStyle='#4d4238';for(const[X,Y,r]of[[-44,-40,5],[-40,-52,3],[36,-14,4],[-20,16,5]])g.fill(rough([[X-r,Y],[X,Y-r],[X+r,Y],[X,Y+r*1.4]],r*5,1.4));
  g.fillStyle='rgba(226,220,198,.8)';g.fill(pth('M-46,-44 C-42,-62 -32,-72 -20,-77 C-32,-64 -38,-52 -41,-36Z'));});g.restore();}
