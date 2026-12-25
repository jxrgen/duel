// ===== TEGNING i tegneserieblæk: moderat kontur, tre flade lysbånd, tegnede pletter. Dyre ting caches af artSpr =====
const SIDE=['#19c2ad','#ff6f9c'],INK='#2a1020',CREAM='#fff6e4';
const PAL={lag:{wall:'#ecb188',mot:'#df9b70',ice:'#e4568c',ice2:'#ffb4cc',lay:[['#f0bf55',50],['#b3222c',15],['#f5cf74',42],['#86ad2a',10],['#f8e6ba',20]],sp:['#fff6dc','#a9d13a','#ffc531','#4fc7b8']},
 othello:{wall:'#efa62f',mot:'#dc8d20',ice:'#4b2032',ice2:'#a4607a',lay:[['#e79a40',48],['#f9de8e',22],['#da8330',38],['#a02733',14]],sp:['#fff3dc','#e4568c','#a9d13a']},
 krans:{wall:'#a93444',mot:'#8e283a',ice:'#f3f2da',ice2:'#ffffff',lay:[['#dd8730',34],['#84400f',8],['#eda446',34],['#84400f',8]],sp:['#d2342a','#ffffff','#3f8fd0']},
 droem:{wall:'#4a9cc2',mot:'#3a86ac',ice:'#9a4a1a',ice2:'#e0924a',lay:[['#f2ca4c',62],['#d8687a',11],['#e4b037',54]],sp:['#fff3dc','#ffd9a0','#c5d94a']},
 bruns:{wall:'#4d4fa3',mot:'#3d3f8a',ice:'#73300e',ice2:'#d07a30',lay:[['#efb24a',58],['#bf6a24',11],['#f4c968',52]],sp:['#ffe9a8','#3d170b']},
 taerte:{wall:'#5bae78',mot:'#479864',ice:'#cf2233',ice2:'#f7808a',lay:[['#f9e8b0',46],['#5b2142',12],['#de8d34',48],['#ac5a1b',30]],sp:['#ffe08a','#ffe08a']}};
const palOf=st=>Object.assign({},PAL[st.map],WORLDS[st.world]&&WORLDS[st.world].pal||{});
const TS=1.5;
function lrand(s){let r=s|0;return()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^(r>>>15),1|r);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function ell(g,x,y,a,b){g.beginPath();g.ellipse(x,y,a,b,0,0,7);}

// ---------- hjælpere ----------
// sprite, der vælger opløsning efter hvor stort der tegnes nu (telefon OG menuer). Kasse: x0,y0,w,h i lokale enheder.
const _as=new Map(),_aq=[1,1.5,2.2,3.3,5,7.5,11,16];
function artSpr(g,key,x0,y0,w,h,draw){const m=g.getTransform(),z=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)),q=_aq.find(v=>v>=z*.98)||16,k=key+'@'+q;let c=_as.get(k);
  if(!c){c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const d=c.getContext('2d');d.scale(q,q);d.translate(-x0,-y0);d.lineJoin=d.lineCap='round';draw(d);while(_as.size>=90)_as.delete(_as.keys().next().value);}
  else _as.delete(k);_as.set(k,c);g.drawImage(c,x0,y0,w,h);}
const _pp={};// én gang bygget Path2D
const pth=d=>_pp[d]||(_pp[d]=new Path2D(d));
const xf=(p,...m)=>{const q=new Path2D();q.addPath(p,new DOMMatrix(m));return q;};
// flade uden for den forskudte form (= skyggesiden)
const cutP=(p,dx,dy)=>{const q=new Path2D();q.rect(-4e3,-4e3,8e3,8e3);q.addPath(p,new DOMMatrix([1,0,0,1,dx,dy]));return q;};
// rør/hank i tre toner
function tube(g,p,col,w,k=2.1){g.save();g.lineJoin=g.lineCap='round';const S=(c,l,d)=>{g.save();g.translate(d,d);g.strokeStyle=c;g.lineWidth=l;g.stroke(p);g.restore();};S(INKC,w+k*2,.5);S(shade(col,-.4),w,0);S(shade(col,-.14),w*.7,-w*.12);S(shade(col,.12),w*.34,-w*.24);g.restore();}
function peep(k,d){try{return k==='V'?(V?V.st.mad||0:d):k==='W'?V:!!calm;}catch(e){return d;}}// V/calm bor i ui.js og mangler måske

// ---------- kagen ----------
class Cake{
  constructor(st){this.key=Cake.keyOf(st);this.c=document.createElement('canvas');this.c.width=W*TS;this.c.height=H*TS;this.g=this.c.getContext('2d');this.g.scale(TS,TS);this.n=0;this.m=genMap(st.map,st.mseed);this.base(st);for(const o of st.ops)this.op(o);}
  static keyOf(st){const w=WORLDS[st.world]||{};return st.map+st.mseed+(w.pal||w.cake?st.world:'');}
  base(st){const g=this.g,m=this.m,p=palOf(st),R=lrand(st.mseed),wc=WORLDS[st.world]&&WORLDS[st.world].cake;this.r=1232;
    const trace=(c,d)=>{let on=false;for(let i=0;i<GW;i++){const y=m.top[i];if(y>9000)continue;if(!on){c.moveTo(i*2+1,H+20);on=true;}c.lineTo(i*2+1,y+d);}c.lineTo(this.r,H+20);c.closePath();},path=d=>{g.beginPath();trace(g,d);},SP=new Path2D();trace(SP,0);
    const cl=p.lay[0][0];this.d1=shade(cl,-.34);this.d2=shade(cl,-.58);this.lit=shade(cl,.5);
    g.save();g.lineJoin=g.lineCap='round';g.save();g.clip(SP);
    const wy=(x,i)=>Math.sin(x*.021+i*2)*3+Math.sin(x*.0063+i)*5,edge=(a,i,y,d)=>{for(let x=0;x<=W;x+=20)a.lineTo(x,y+wy(x,i)+d);},back=(a,i,y,d)=>{for(let x=W;x>=0;x-=20)a.lineTo(x,y+wy(x,i)+d);};
    let y=250,i=0;while(y<H+30){const[c,h]=p.lay[i%p.lay.length],band=(a,b,f,e)=>{g.fillStyle=f;g.beginPath();edge(g,i,y,a);e?back(g,i+1,y+h,b):back(g,i,y,b);g.fill();};band(0,2,c,1);
      if(h>16){const s1=shade(c,-.13),ln=shade(c,-.42);
        // tegnede pletter med tynd kant, som jorden i referencen
        for(let k=0;k<h*.42;k++){const x=170+R()*1060,q=y+12+R()*(h-20)+wy(x,i),a=9+R()*R()*52,b=3+R()*7,pts=[];for(let n=0;n<9;n++){const t=n*.698,r=.6+R()*.6;pts.push([x+Math.cos(t)*a*r,q+Math.sin(t)*b*r]);}patch(g,blobP(pts),R()<.2?shade(c,.28):s1,ln,1.3);}
        // skygge under laget ovenover, lys nederst
        band(0,Math.min(8,h*.2),shade(c,-.3));g.fillStyle=shade(c,.36);g.beginPath();edge(g,i+1,y+h,-5);back(g,i+1,y+h,-1);g.fill();
        // krummer, huller og små snit
        for(let k=0;k<h*.9;k++){const x=175+R()*1050,q=y+13+R()*(h-22)+wy(x,i);if(R()<.4){const r=2+R()*3.4;g.fillStyle=shade(c,-.4);ell(g,x,q,r*1.3,r*.8);g.fill();g.strokeStyle=INKC;g.lineWidth=1.3;g.beginPath();g.ellipse(x,q,r*1.3,r*.8,0,2.8,6);g.stroke();}else inkLine(g,polyP([[x,q],[x+5+R()*9,q-1.5+R()*3],[x+12+R()*12,q-1+R()*3]],false),1.2,ln);}
        // sprækker
        for(let k=0;k<4;k++){let x=200+R()*1000,q=y+4+wy(x,i),L=[[x,q]];for(let n=0;n<4;n++){x+=(R()-.5)*18;q+=h*.16+R()*5;L.push([x,q]);}inkLine(g,polyP(L,false),2.2);const z=L[2];inkLine(g,polyP([z,[z[0]+(R()<.5?-11:11),z[1]+7]],false),1.6);}}
      else{g.fillStyle=shade(c,-.28);g.beginPath();edge(g,i,y,h*.55);back(g,i+1,y+h,2);g.fill();for(let x=175;x<1230;x+=26+R()*80){g.fillStyle=shade(c,.45);g.beginPath();g.ellipse(x,y+h*.3+wy(x,i),5+R()*7,1.6,0,0,7);g.fill();}}
      inkLine(g,(()=>{const q=new Path2D();edge(q,i,y,0);return q;})(),2);y+=h;i++;}
    // ting, der ikke burde være bagt med
    if(!wc)for(let x=215+R()*60;x<1190;x+=95+R()*105){const t=Math.max(m.top[Math.floor(x/2)],m.top[Math.floor(x/2)-14],m.top[Math.floor(x/2)+14]),q=t+82+R()*90;if(q<728)this.junk(g,x,q,Math.floor(R()*6),R()*2-1,1.05+R()*.4);}
    // kagens skyggeside i to flade trin
    const flank=()=>{g.globalCompositeOperation='multiply';g.fillStyle='#c2b3cc';g.fill(cutP(SP,-46,-14),'evenodd');g.fillStyle='#9484ad';g.fill(cutP(SP,-20,-6),'evenodd');g.globalCompositeOperation='source-over';g.fillStyle='rgba(255,244,205,.5)';g.fill(cutP(SP,7,0),'evenodd');};
    if(!wc)flank();
    // glasur med dryp, slagskygge skråt ned mod højre
    const G2=new Path2D();let on=false;for(let q=0;q<GW;q++){const t=m.top[q];if(t>9000)continue;on?G2.lineTo(q*2+1,t-1.5):G2.moveTo(q*2+1,t-1.5);on=true;}
    const drip=[];for(let x=172;x<1228;){const wd=Math.min(18+R()*24,1232-x);drip.push([x,wd,8+R()*R()*64]);x+=wd;}
    G2.lineTo(1232,H);const dt=[];for(let q=drip.length-1;q>=0;q--){const[x,wd,h]=drip[q],t=Math.min(m.top[clamp(Math.floor((x+wd/2)/2),86,613)],H)+13,b=t+h,r=wd*.42;dt.push([x,wd,h,t]);G2.lineTo(x+wd,t);G2.bezierCurveTo(x+wd*.8,t+3,x+wd*.88,b-r,x+wd*.86,b-r*.4);G2.bezierCurveTo(x+wd*.84,b+r*.7,x+wd*.16,b+r*.7,x+wd*.14,b-r*.4);G2.bezierCurveTo(x+wd*.12,b-r,x+wd*.2,t+3,x,t);}G2.closePath();
    g.globalCompositeOperation='multiply';g.fillStyle='#8f7ba6';g.fill(xf(G2,1,0,0,1,13,15));g.globalCompositeOperation='source-over';
    ink(g,G2,p.ice,{lw:2.8,s:7,hi:0,mid:true});
    g.save();g.clip(G2);g.strokeStyle=p.ice2;g.lineWidth=4;for(let q=86;q<612;){const n=8+Math.floor(R()*34);g.beginPath();for(let k=q;k<Math.min(q+n,612);k++)g.lineTo(k*2,m.top[k]+8);g.stroke();q+=n+6+Math.floor(R()*9);}
    g.lineWidth=3;for(const[x,wd,h,t]of dt)if(h>16&&wd>19){g.beginPath();g.moveTo(x+wd*.34,t+3);g.lineTo(x+wd*.32,t+h*.6);g.stroke();}
    // lange slagskygger fra lysene hen over glasuren
    g.fillStyle='rgba(30,14,44,.38)';for(const c of m.candles){g.beginPath();for(let k=0;k<=9;k++)g.lineTo(c.x+k*9,(m.top[clamp(Math.floor((c.x+k*9)/2),0,GW-1)]||0)-2);for(let k=9;k>=0;k--)g.lineTo(c.x+k*9,m.top[clamp(Math.floor((c.x+k*9)/2),0,GW-1)]+9-k*.6);g.fill();}g.restore();
    // krymmel
    for(let k=0;k<120;k++){const x=180+R()*1040,t=m.top[Math.floor(x/2)];if(t>700)continue;const yy=t+5+R()*10,a=R()*3,big=st.map==='taerte',l=big?1.4:3.6,dx=Math.cos(a)*l,dy=Math.sin(a)*l;for(const[c,w]of[[INKC,big?5:6],[p.sp[Math.floor(R()*p.sp.length)],big?2.8:3.4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-dx,yy-dy);g.lineTo(x+dx,yy+dy);g.stroke();}}
    g.restore();
    if(wc){g.save();path(0);wc(g,{top:m.top,R,path,st,pal:p});g.restore();g.save();g.clip(SP);flank();g.restore();}
    // omrids: et enkelt sikkert træk, tungest på skyggesiden
    g.strokeStyle=INKC;g.lineWidth=5;g.save();g.translate(1.2,1);g.stroke(SP);g.restore();g.stroke(SP);
    for(const c of m.candles)this.candle(g,c);g.restore();
  }
  // lys: stribet, løbende stearin og et ansigt, der har set for meget
  candle(g,c){const col=['#ffc531','#2aa897','#d94b7e','#5a63c4'][c.col],t=c.y-c.h,b=rrP(c.x-5.5,t,11,c.h+8,2);g.save();ink(g,b,'#fbf0d4',{lw:2.8,s:0,hi:0});g.save();g.clip(b);g.strokeStyle=col;g.lineWidth=5;for(let q=-6;q<c.h+22;q+=11){g.beginPath();g.moveTo(c.x-8,t+q+7);g.lineTo(c.x+8,t+q-3);g.stroke();}g.fillStyle='rgba(50,20,80,.42)';g.fillRect(c.x+1.6,t,6,c.h+9);g.restore();
    ink(g,P2(`M${c.x-6},${t+1} Q${c.x},${t-4} ${c.x+6},${t+1} L${c.x+6},${t+9} Q${c.x+4},${t+14} ${c.x+2.5},${t+7} Q${c.x},${t+4} ${c.x-2},${t+8} L${c.x-2.6},${t+16} Q${c.x-5},${t+20} ${c.x-6},${t+15}Z`),'#fbf0d4',{lw:1.8,s:2,hi:0});
    g.fillStyle=INKC;ell(g,c.x-2.6,t+22,1.6,2.2);g.fill();ell(g,c.x+2.6,t+22,1.6,2.2);g.fill();ell(g,c.x,t+28,1.9,2.8);g.fill();g.restore();}
  // fossiler i dejen
  junk(g,x,y,k,r,s){g.save();g.translate(x,y);g.rotate(r*.7);g.scale(s,s);const o={lw:2,s:4,hi:0,mid:true},B='#efdcae';
    g.fillStyle='rgba(50,18,50,.34)';ell(g,4,5,k===3||k===5?28:20,k===3||k===5?12:17);g.fill();
    if(k===0){ink(g,ellP(0,0,15,14),'#f7ecd0',o);inkLine(g,pth('M-13,3 Q-8,3 -7,6 M-12,-4 L-7,-3 M12,5 L8,4'),1.4,'#b3222c');ink(g,ellP(2,-1,7),'#7da62a',{lw:1.8,s:2,hi:0});g.fillStyle=INKC;ell(g,3,-1,3.4,4);g.fill();g.fillStyle='#fff';ell(g,0,-4,1.8,1.8);g.fill();}
    else if(k===1)ink(g,pth('M-18,-5 C-25,-12 -13,-16 -12,-7 L11,-5 C13,-14 25,-9 18,-2 C25,5 13,11 11,3 L-12,2 C-14,11 -26,5 -18,-5Z'),B,o);
    else if(k===2){ink(g,pth('M-12,-10 C-6,-15 -2,-11 0,-11 C3,-11 9,-15 13,-9 C16,-2 11,4 10,12 C9,17 5,16 4,9 C3,4 -2,4 -3,9 C-4,17 -9,16 -10,10 C-11,3 -15,-3 -12,-10Z'),'#f7ecd0',o);inkLine(g,pth('M-7,-6 Q-4,-3 0,-6'),1.6);}
    else if(k===3){inkLine(g,pth('M-12,0 L16,0'),6);inkLine(g,pth('M-12,0 L16,0'),3,B);for(let i=0;i<5;i++){const q=polyP([[-6+i*5,-9+i],[-4+i*5,0],[-6+i*5,9-i]],false);inkLine(g,q,4.4);inkLine(g,q,1.9,B);}ink(g,pth('M-12,-9 C-26,-9 -28,8 -12,8 L-9,0Z'),B,o);g.fillStyle=INKC;ell(g,-17,-2,2.6,2.6);g.fill();ink(g,pth('M15,0 L25,-9 L23,0 L25,9Z'),B,o);}
    else if(k===4){ink(g,pth('M-15,-2 C-17,-19 15,-20 15,-3 C15,4 11,5 10,8 L9,14 L-8,14 L-9,8 C-13,6 -15,3 -15,-2Z'),B,o);g.fillStyle=INKC;ell(g,-6,-2,4.4,5);g.fill();ell(g,7,-2,3.6,4.6);g.fill();g.fill(pth('M0,3 L3,8 L-2,8Z'));inkLine(g,pth('M-4,10 L-4,14 M1,10 L1,14 M5,10 L5,14'),1.5);}
    else ink(g,pth('M-24,-3 L0,-3 L0,-9 L18,-9 L18,-6 L6,-5 L6,-2 L19,-2 L19,1 L6,1 L6,4 L18,5 L18,8 L0,8 L0,3 L-24,3 C-28,3 -28,-3 -24,-3Z'),'#9fb0be',o);
    g.restore();}
  op(o){const g=this.g,[t,x,y,r]=o;this.n++;g.save();
    if(t){ // ny masse: tegnes BAGVED, så rækkefølgen er omvendt (lys først, blæk sidst)
      g.globalCompositeOperation='destination-over';const C=(c,dx,dy,q)=>{g.fillStyle=c;g.beginPath();g.arc(x+dx,y+dy,q,0,7);g.fill();};
      g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();if(r>12){g.strokeStyle='#c9a98f';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.arc(x-r*.1,y+r*.1,r*.5,3.6,5.2);g.stroke();}C('#fdf3dc',-r*.3,-r*.26,r*.92);C('#ecd2bd',-r*.13,-r*.11,r*.97);C('#bd9ab0',0,0,r);g.restore();C(INKC,.6,.8,r+2.8);}
    else{ // hul: to flade skyggetrin, sprækker og blækrand males på det, der er tilbage; så skæres der
      const n=Math.max(16,Math.round(r*.9)),E=(d,j)=>{g.beginPath();for(let i=0;i<n;i++){const a=i/n*PI*2,q=r+d+j*(Math.sin(a*5+x)*.8+Math.sin(a*9+y)*.7+(r>20?Math.sin(a*2+x+y)*.6:0));g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();},w=Math.min(1,.4+r/60);
      g.globalCompositeOperation='source-atop';g.save();g.translate(-4*w,-5*w);g.fillStyle=this.d1;E(13*w,2.2*w);g.fill();g.restore();g.save();g.translate(-3*w,-4*w);g.fillStyle=this.d2;E(5.5*w,1.2);g.fill();g.restore();
      if(r>20){g.strokeStyle=this.lit;g.lineWidth=3;g.beginPath();g.arc(x,y,r+4.6,.1,1.35);g.stroke();g.strokeStyle=INKC;g.lineWidth=1.9;g.lineCap='round';g.beginPath();for(let i=0;i<7;i++){const h=Math.sin(x*3.1+y*1.7+i*47.3)*43758.5,q=h-Math.floor(h),a=i*.9+q*.7,L=r+8+q*r*.34,b=a+.09*(q>.5?1:-1);g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(b)*(r+L)/2,y+Math.sin(b)*(r+L)/2);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);}g.stroke();}
      g.fillStyle=INKC;E(3.6,1.2);g.fill();g.globalCompositeOperation='destination-out';g.fillStyle='#000';E(0,1.2);g.fill();}
    g.restore();}
}
// flamme til kagelys: to flade farver med blækkant (ui må gerne bruge den)
function drawFlame(g,x,y,t){const f=Math.sin(t*13+x)*3,h=22+Math.sin(t*9+x*2)*3;ink(g,P2(`M${x+f},${y-h} C${x+3},${y-h*.6} ${x+9},${y-h*.55} ${x+6.5},${y-5} C${x+4},${y+1} ${x-4},${y+1} ${x-6.5},${y-5} C${x-9},${y-h*.5} ${x-3},${y-h*.45} ${x+f},${y-h}Z`),'#f07a1e',{lw:2,s:0,hi:0});g.fillStyle='#ffe27a';g.fill(P2(`M${x+f*.6},${y-h*.6} Q${x+6},${y-5} ${x},${y-2} Q${x-6},${y-5} ${x+f*.6},${y-h*.6}Z`));}

// ---------- potterne ----------
const CR=[];{const R=lrand(77);for(let i=0;i<9;i++){const a=R()*6.28,L=[[Math.cos(a)*26,Math.sin(a)*23]];let d=a+3.14+(R()-.5);for(let k=0;k<4;k++){const q=L[k];d+=(k%2?1:-1)*(.35+R()*.7);L.push([q[0]+Math.cos(d)*(5+R()*4),q[1]+Math.sin(d)*(5+R()*4)]);}CR.push(L);}}
// c: krop, a: accent, b: anden accent, l: lågets fod, e: øjeæble, i: iris, r: [forreste øje, bageste øje]
const POTD={
 kamille:{c:'#f7edd3',a:'#2f62c9',b:'#ffc531',l:-43,e:'#fffdf0',i:'#c2282a',r:[8.6,6],p:'M-4,-1 C-30,-1 -31,-29 -23,-38 C-13,-47 13,-47 22,-38 C32,-27 27,-1 6,-1Z'},
 earl:{c:'#c92a2c',a:'#ffc531',b:'#7d1626',l:-48,e:'#fff3d2',i:'#1c0a18',r:[7.4,5.8],p:'M-14,-1 C-16,-6 -28,-16 -27,-32 C-26,-44 -20,-49 -12,-49 L12,-49 C20,-49 26,-44 27,-32 C28,-16 16,-6 14,-1Z'},
 kurt:{c:'#ec7d1c',a:'#7a3110',b:'#8fa3b0',l:-41,e:'#fff3d2',i:'#2c74b8',r:[9.4,6.4],p:'M-27,-1 C-31,-12 -27,-20 -22,-27 C-19,-38 -10,-43 0,-43 C12,-43 20,-36 22,-29 C23,-25 20,-22 24,-16 C29,-10 28,-4 26,-1Z'},
 matcha:{c:'#4c8a3c',a:'#b4dc3c',b:'#29502c',l:-37,e:'#f6ee7a',i:'#3a1030',r:[7.4,7.4],p:'M-16,-1 C-30,-4 -34,-17 -28,-25 L-22,-35 C-10,-41 10,-41 22,-35 L28,-25 C34,-17 30,-4 16,-1Z'},
 chai:{c:'#1fb39b',a:'#ffc531',b:'#e0568c',l:-46,e:'#fffdf0',i:'#d43a78',r:[8.8,7],p:'M-11,-1 C-17,-4 -33,-12 -29,-26 C-26,-37 -15,-40 -11,-47 L11,-47 C15,-40 26,-37 29,-26 C33,-12 17,-4 11,-1Z'},
 tove:{c:'#b7c3cf',a:'#d2342a',b:'#5b6f86',l:-49,e:'#fffdf0',i:'#d2342a',r:[11,0],p:'M-19,-1 L-21,-38 C-21,-44 -14,-46 -13,-50 L13,-50 C14,-46 21,-44 21,-38 L19,-1Z'}};
const PBOX=[-58,-84,116,100],HATC='#46305c';
function potBack(g,kind,D,dir){const h=-dir;
  if(kind==='matcha'){tube(g,pth('M-21,-34 C-24,-66 24,-66 21,-34'),'#8a5a34',4.6);for(const x of[-11,0,11])inkLine(g,polyP([[x-1,-60.5+Math.abs(x)*.25],[x+2,-55+Math.abs(x)*.25]],false),1.6);}
  else if(kind==='kurt'){tube(g,pth('M-19,-34 L-15,-60 L15,-61 L19,-34'),D.a,4.8);}
  else if(kind==='tove')tube(g,polyP([[h*17,-40],[h*31,-39],[h*31,-14],[h*17,-12]],false),D.a,6.5);
  else if(kind==='earl')tube(g,P2(`M${h*20},-41 C${h*38},-52 ${h*42},-32 ${h*31},-27 C${h*42},-22 ${h*32},-8 ${h*18},-13`),D.a,4.8);
  else if(kind==='chai')tube(g,P2(`M${h*22},-35 C${h*44},-46 ${h*46},-14 ${h*31},-13 C${h*24},-13 ${h*27},-22 ${h*33},-20`),D.b,4.8);
  else tube(g,P2(`M${h*20},-38 C${h*44},-45 ${h*43},-6 ${h*20},-11`),D.c,5.4);}
function potLid(g,kind,D,hat){const o={lw:2.2,s:3.6,hi:0,mid:true};
  if(hat){const c=SIDE[hat-1],p=pth('M-23,9 C-27,-12 -13,-17 0,-17 C14,-17 27,-11 23,9Z');ink(g,p,c,{lw:2.4,s:8,hi:0,mid:true});g.save();g.clip(p);for(let y=-13;y<9;y+=6.4)inkLine(g,polyP([-24,-18,-12,-6,0,6,12,18,24].map((x,i)=>[x,y+(i%2?3.4:0)]),false),1.5,INKC);g.restore();ink(g,starP(0,-20,8.6,5.4,10,.2,5),'#fbf0d4',{lw:2,s:3,hi:0});return;}
  if(kind==='kamille'){for(const s of[-1,1]){tube(g,polyP([[s*9,2],[-s*15,-17]],false),'#b9c4d0',1.8,1.6);ink(g,ellP(-s*15,-17,3.4),D.a,{lw:1.8,s:1.6,hi:0});}ink(g,pth('M-16,4 C-16,-6 -8,-8 0,-8 C8,-8 16,-6 16,4Z'),D.c,o);ink(g,ellP(0,-9,5.4,4.6),D.b,o);}
  else if(kind==='earl'){const p=pth('M-10,2 L-12,-15 C-6,-18 7,-18 13,-15 L10,2Z');ink(g,p,HATC,{lw:2.2,s:6,hi:0,mid:true});g.save();g.clip(p);g.fillStyle=D.a;g.fillRect(-14,-6,30,4.6);g.fillStyle='#c98a1c';g.fillRect(3,-6,14,4.6);inkLine(g,pth('M-14,-6 L14,-6'),1.4);g.restore();ink(g,rrP(-18,-1.5,36,5.5,2.7),HATC,{lw:2.2,s:2,hi:0});}
  else if(kind==='kurt'){ink(g,pth('M-15,4 C-14,-5 -6,-7 1,-7 C9,-7 15,-3 16,4Z'),D.c,o);ink(g,pth('M-4,-7 L-3,-12 L-7,-15 L7,-16 L4,-11 L5,-7Z'),D.b,o);}
  else if(kind==='matcha'){ink(g,pth('M-19,4 C-18,-4 -10,-5 0,-5 C10,-5 18,-4 19,4Z'),D.b,o);ink(g,pth('M-7,-8 C-8,-17 8,-17 7,-8 L4,-6 L4,-3 L-4,-3 L-4,-6Z'),'#efdcae',{lw:2,s:2.6,hi:0});g.fillStyle=INKC;ell(g,-2.8,-9.4,1.9,2.2);g.fill();ell(g,3,-9.4,1.5,2);g.fill();}
  else if(kind==='chai'){ink(g,pth('M-13,4 C-20,-6 -7,-8 -2,-19 C-1,-22 2,-22 3,-18 C6,-8 20,-6 13,4Z'),D.a,{...o,s:4.4});inkLine(g,pth('M-12,-1 L-6,1 L-1,-3 L4,1 L11,-3'),1.8,'#a8431f');ink(g,ellP(.5,-19,3.6),D.b,{lw:1.8,s:1.5,hi:0});}
  else{ink(g,pth('M-15,3 L-14,-12 C-13,-14 13,-14 14,-12 L15,3Z'),D.a,{lw:2.2,s:6,hi:0,mid:true});inkLine(g,pth('M-7,-9 L-7,0 M0,-9 L0,0 M7,-9 L7,0'),1.4);}}
function edgeX(g,p,y,s){g.save();g.setTransform(1,0,0,1,0,0);let x=4;while(x<34&&g.isPointInPath(p,s*x,y))x+=.5;g.restore();return x*s;}
// kroppen med alt fast: mønster, lysbånd, revner, skår, hul. lv = 0..9 skade
function potBody(g,kind,D,dir,lv,au,hat){const p=dir>0||kind!=='kamille'&&kind!=='kurt'?pth(D.p):xf(pth(D.p),-1,0,0,1,0,0),fin=shade(D.c,-.5);
  if(kind==='earl')for(const s of[-1,1])ink(g,P2(`M${s*8},-5 C${s*12},-8 ${s*19},-5 ${s*18},1 L${s*13},1 L${s*7},0Z`),D.a,{lw:2,s:2,hi:0});
  ink(g,p,D.c,{lw:2.8,s:0,hi:0});g.save();g.clip(p);
  if(kind==='kamille')for(const[x,y,r]of[[-19,-31,1],[19,-10,1],[-17,-8,1.15],[17,-41,.9]]){g.save();g.translate(x*dir,y);g.scale(r,r);g.fillStyle=INKC;for(let i=0;i<5;i++){ell(g,Math.cos(i*1.257)*4.6,Math.sin(i*1.257)*4.6,3.9,3.9);g.fill();}g.fillStyle=D.a;for(let i=0;i<5;i++){ell(g,Math.cos(i*1.257)*4.6,Math.sin(i*1.257)*4.6,2.9,2.9);g.fill();}g.fillStyle=D.b;ell(g,0,0,3,3);g.fill();g.fillStyle=INKC;ell(g,.6,0,1.2,1.7);g.fill();g.restore();}
  if(kind==='earl'){g.fillStyle=D.a;g.fillRect(-30,-46,60,3.4);g.fillRect(-30,-7,60,3);inkLine(g,pth('M-30,-46.4 L30,-46.4 M-30,-42.4 L30,-42.4 M-30,-7.4 L30,-7.4 M-30,-3.6 L30,-3.6'),1.1);g.fillStyle=D.b;for(let i=-5;i<6;i++){g.beginPath();g.moveTo(i*7-3.5,-42);g.lineTo(i*7,-36);g.lineTo(i*7+3.5,-42);g.fill();}}
  if(kind==='kurt'){g.fillStyle=D.a;g.fillRect(-32,-7,64,8);inkLine(g,pth('M-32,-7.4 L32,-7.4 M-24,-25 Q0,-21 24,-25 M0,-23 L0,-7'),1.2,fin);g.fillStyle='#ffc531';for(let i=-24;i<27;i+=8){ell(g,i,-3.6,1.7,1.7);g.fill();}inkLine(g,P2(`M${dir*-23},-24 Q${dir*-16},-22 ${dir*-18},-15`),1.8,fin);}
  if(kind==='matcha'){for(let j=0;j<5;j++)for(let i=-5;i<6;i++){const x=i*7+(j%2)*3.5,y=-5-j*7;g.fillStyle=D.b;ell(g,x+.7,y+.8,2.2,2.2);g.fill();g.fillStyle=shade(D.c,.25);ell(g,x-.2,y-.2,1.5,1.5);g.fill();}inkLine(g,pth('M-34,-25 L34,-25'),1.4);}
  if(kind==='chai')for(const[y,c,w]of[[-40,D.a,3.4],[-33,'#0f6f66',2],[-5,D.b,4]]){const z=polyP([...Array(13)].map((_,i)=>[(i-6)*5.4,y+(i%2?3:-3)]),false);if(w>3)inkLine(g,z,w+2);inkLine(g,z,w,c);}
  if(kind==='tove'){g.fillStyle=D.b;g.fillRect(-24,-46,48,3);g.fillStyle=D.a;g.fillRect(-24,-8,48,8);g.fillStyle='#fbf0d4';for(let i=-4;i<5;i++){g.beginPath();g.moveTo(i*8,0);g.lineTo(i*8+4,0);g.lineTo(i*8+8,-8);g.lineTo(i*8+4,-8);g.fill();}inkLine(g,pth('M-24,-46.4 L24,-46.4 M-24,-42.6 L24,-42.6 M-24,-8.4 L24,-8.4'),1.2);}
  // tre flade lysbånd: lys til venstre, mellem, og en mørk tredjedel til højre
  const wide=kind==='tove'?.82:1;g.globalCompositeOperation='multiply';g.fillStyle='#d3c4cb';g.fill(cutP(p,-23*wide,-4),'evenodd');g.fillStyle='#a698ba';g.fill(cutP(p,-13*wide,-4.5),'evenodd');g.globalCompositeOperation='source-over';
  g.fillStyle='rgba(255,252,232,.8)';g.fill(pth(kind==='tove'?'M-16.5,-39 L-12.5,-40 L-12,-14 L-15.5,-14Z':'M-21,-26 C-21,-33 -17,-38 -12,-40 C-15,-35 -17,-31 -17.4,-26 C-18,-23.4 -20.8,-23.4 -21,-26Z'));
  if(hat){const b=pth('M-40,-60 L40,-60 L40,-39 Q0,-35 -40,-39Z');ink(g,b,'#fbf0d4',{lw:2.2,s:0,hi:0});g.fillStyle=SIDE[hat-1];for(let x=-30;x<31;x+=8)g.fillRect(x,-60,4,22);g.fillStyle='rgba(50,20,80,.4)';g.fillRect(9,-60,40,22);inkLine(g,pth('M-40,-39 Q0,-35 40,-39'),2.4);}
  // revner: guld først, så friske
  g.translate(0,-24);for(let i=0;i<Math.min(5,lv)+au&&i<CR.length;i++){const c=polyP(CR[i],false),gold=i<au,q=CR[i][2],r=CR[i][3],b=polyP([q,[q[0]+(q[1]-r[1])*.8,q[1]+(r[0]-q[0])*.8]],false);if(gold){inkLine(g,c,4.4);inkLine(g,c,2.6,'#e39b12');g.save();g.translate(-.5,-.5);inkLine(g,c,1,'#ffe48a');g.restore();}else{g.save();g.translate(.9,1);inkLine(g,c,1.6,'rgba(255,252,232,.55)');g.restore();inkLine(g,c,1.8);inkLine(g,b,1.2);}}
  g.translate(0,24);
  if(lv>=6){const h=P2(`M${-dir*24},-20 L${-dir*17},-23 L${-dir*13},-19 L${-dir*7},-18 L${-dir*8},-11 L${-dir*4},-7 L${-dir*11},-4 L${-dir*17},-6 L${-dir*23},-5 L${-dir*21},-12Z`);ink(g,h,'#2a0c2e',{lw:2.4,s:0,hi:0});g.save();g.clip(h);g.translate(-1.5,-1.7);inkLine(g,h,1.7,shade(D.c,.5));g.restore();}
  g.restore();inkLine(g,p,2.6);
  // skår i kanten
  [[2,-dir,-35,7],[4,dir,-9,6],[5,dir,-41,5.5]].forEach(([n,s,y,r])=>{if(lv<n||hat&&y<-34)return;const x=edgeX(g,p,y,s),c=polyP([[x+s*7,y-r-2],[x-s*r*.3,y-r],[x-s*r*.5,y-r*.2],[x-s*r*1.2,y],[x-s*r*.4,y+r*.5],[x+s*7,y+r+2]]);g.save();g.globalCompositeOperation='source-atop';inkLine(g,c,5);g.globalCompositeOperation='destination-out';g.fill(c);g.restore();});}
// ansigtet: levende hver gang. M = vanvid 0..1
function potEye(g,D,x,y,r,o){const{M,lx,ly,s,kind,tw}=o,ry=r*1.12;g.save();const e=ellP(x,y,r,ry,s*.12);g.fillStyle=INKC;g.fill(ellP(x+.4,y+.5,r+1.5,ry+1.5));g.fillStyle=D.e;g.fill(e);g.clip(e);
  g.fillStyle='rgba(100,80,140,.42)';g.beginPath();g.rect(x-20,y-20,40,40);g.ellipse(x-r*.4,y-r*.22,r,ry,0,0,7,true);g.fill('evenodd');
  if(M>.35){g.strokeStyle='#c2282a';g.lineWidth=.9;g.beginPath();for(let i=0;i<Math.round(3+M*4);i++){const a=i*1.27+s*2,c=Math.cos(a),q=Math.sin(a);g.moveTo(x+c*r,y+q*ry);g.lineTo(x+c*r*.76+q,y+q*ry*.76);g.lineTo(x+c*r*.56,y+q*ry*.6+c);}g.stroke();}
  const px=x+lx*(r-3)+tw,py=y+ly*(r-3)-tw*.6,ir=r*(.56-M*.1),pu=r*(.36-M*.17);
  if(kind==='chai'){g.strokeStyle=D.i;g.lineWidth=1.6;g.beginPath();const u=(o.t*(1.2+M*3))%6.283;for(let a=0;a<12;a+=.5)g.lineTo(px+Math.cos(a+u)*a*r*.062,py+Math.sin(a+u)*a*r*.062);g.stroke();g.fillStyle=INKC;ell(g,px,py,1.7,1.7);g.fill();}
  else{g.fillStyle=INKC;ell(g,px,py,ir+.8,ir+.8);g.fill();g.fillStyle=D.i;ell(g,px,py,ir,ir);g.fill();g.fillStyle=INKC;kind==='matcha'?ell(g,px,py,Math.max(.9,pu*.55),ir):ell(g,px,py,pu+.5,pu+.8);g.fill();}
  g.fillStyle='#fff';ell(g,px-ir*.45,py-ir*.55,r*.17,r*.17);g.fill();
  // tungt, skævt øjenlåg: glider op, når vanviddet stiger
  const op=o.lid;if(op<1){const c=ry*2*(1-op),L=y-ry+c;g.beginPath();g.moveTo(x-r-2,y-ry-3);g.lineTo(x+r+2,y-ry-3);g.lineTo(x+r+2,L-s*o.sl);g.lineTo(x-r-2,L+s*o.sl);g.closePath();g.fillStyle=shade(D.c,-.2);g.fill();g.strokeStyle=INKC;g.lineWidth=1.9;g.stroke();}
  g.restore();g.strokeStyle=INKC;g.lineWidth=1.6;g.stroke(e);}
const TEETH={kamille:[1,.7,1.25,.55,1.1,.8],earl:[.7,1.7,.7,.8,1.7,.7],kurt:[1,1,1,.45,1,1],matcha:[1,1,1,1,1,1,1],chai:[1.2,1.2,0,1.2,.9],tove:[1,1,1,1,1,1,1,1]};
function potMouth(g,kind,D,x,y,o){const{M,hp,t,dir}=o,sc=o.m==='o',w=sc?6.5:8.5+M*4.5,h=sc?11:3.4+M*8.4,sad=!sc&&hp<.4&&M<.55,k=sad?-1:1,T=TEETH[kind],p=new Path2D();
  if(sc)p.ellipse(x,y,w,h*.72,0,0,7);else{const lift=1.6+M*2;p.moveTo(x-w,y-k*lift*(dir>0?.4:1.4));p.quadraticCurveTo(x,y+k*2.6,x+w,y-k*lift*(dir>0?1.4:.4));p.bezierCurveTo(x+w*.7,y+h+(sad?-1:1.5),x-w*.7,y+h+(sad?-1:1.5),x-w,y-k*lift*(dir>0?.4:1.4));p.closePath();}
  g.save();g.fillStyle='#34071c';g.strokeStyle=INKC;g.lineWidth=3.6;g.stroke(p);g.fill(p);g.clip(p);
  if(h>7){g.fillStyle='#d9486c';ell(g,x+dir*2,y+h*.95,w*.6,h*.42);g.fill();}
  const sum=T.reduce((a,b)=>a+Math.max(.5,b),0),u=w*2/sum;let q=x-w;g.strokeStyle=INKC;g.lineWidth=1;T.forEach((v,i)=>{const tw=u*Math.max(.5,v);if(v&&!(hp<.3&&i%3===1)){const fx=(q+tw/2-x)/w,top=y-(sc?h*.8:0)+(sc?fx*fx*5:k*(1.4-fx*fx*4.6)),L=(sc?4.4:2.6+M*2.5)*(kind==='earl'?v*.95:1);g.fillStyle=kind==='kamille'&&i===3||kind==='kurt'&&i===2?'#ffc531':i>=T.length*.62?'#cfc3c0':'#fff8dc';g.beginPath();g.moveTo(q,top-6);g.lineTo(q+tw,top-6);if(kind==='matcha'||kind==='tove'||kind==='earl'&&v>1){g.lineTo(q+tw,top+L*.2);g.lineTo(q+tw/2,top+L*1.5);g.lineTo(q,top+L*.2);}else{g.lineTo(q+tw,top+L*(.8+(i%2)*.3));g.lineTo(q,top+L);}g.closePath();g.fill();g.stroke();
      if(h>6&&!sc||kind==='kurt'){const bt=y+h*(1-fx*fx*.8)+(sc?-3:.4);g.beginPath();if(kind==='matcha'||kind==='tove'){g.moveTo(q-tw/2,bt+4);g.lineTo(q,bt-L*.9);g.lineTo(q+tw/2,bt+4);}else g.rect(q+.3,bt-L*.72,tw-.6,8);g.fill();g.stroke();}}q+=tw;});
  g.restore();g.strokeStyle=INKC;g.lineWidth=1.6;g.stroke(p);
  if(!sc&&!sad){g.beginPath();g.moveTo(x+dir*(w-1),y-2-M*3.6);g.quadraticCurveTo(x+dir*(w+2.6),y-3-M*3,x+dir*(w+2),y-6-M*3);g.stroke();}
  if(kind==='chai'&&!sc&&!sad){const l=5+M*5+Math.sin(t*3)*1.2;ink(g,P2(`M${x+dir},${y+h*.5} L${x+dir*7},${y+h*.4} C${x+dir*9},${y+h*.5+l} ${x+dir*2},${y+h*.5+l+2} ${x+dir},${y+h*.5}Z`),'#e0568c',{lw:1.6,s:1.8,hi:0});}
  if(M>.6&&!sc){const l=(t*7)%9;g.fillStyle='#a9d13a';g.strokeStyle=INKC;g.lineWidth=1.1;g.beginPath();g.moveTo(x-dir*w*.6,y+h*.4);g.lineTo(x-dir*w*.6-1.4,y+h*.5+l*.7);g.arc(x-dir*w*.6,y+h*.5+l*.8+1,1.7,3.1,0,true);g.closePath();g.fill();g.stroke();}}
const SPOUT={kamille:'M8,-9 C20,-11 28,-9 34,-7 L43,-9 L44,6 L34,5 C26,8 18,11 8,11Z',earl:'M8,-9 C18,-10 27,-7 34,-6 L43,-9 L45,7 L34,5 C26,7 18,10 8,11Z',kurt:'M8,-10 L31,-6 L32,-9 L44,-8 L44,7 L32,7 L31,5 L8,11Z',matcha:'M8,-11 L36,-7 L45,-8 L43,6 L34,6 L8,12Z',chai:'M8,-9 C17,-15 24,-3 33,-7 L43,-10 L45,7 L34,5 C26,3 20,14 8,11Z',tove:'M8,-9 L30,-8 L30,-10 L44,-10 L44,8 L30,8 L30,7 L8,9Z'};
// lang slagskygge, der følger kagens overflade (kun i spillet, hvor potten står et sted)
function potShadow(g,o){const w=peep('W',null),p=o.p;if(!w||!p||p.air||p.hop||typeof w.topAt!=='function')return;const L=[];for(let k=-2;k<9;k++){const y=w.topAt(p.x+k*8.5);if(k>-1&&L.length&&Math.abs(y-L[L.length-1][2])>13)break;if(Math.abs(y-p.y)>60)continue;L.push([k*7.6,(y-p.y)/1.12-1,y]);}if(L.length<3)return;g.fillStyle='rgba(30,14,44,.42)';g.beginPath();for(const q of L)g.lineTo(q[0],q[1]);for(let i=L.length-1;i>=0;i--)g.lineTo(L[i][0]+3,L[i][1]+8.5-i*.45);g.closePath();g.fill();}
function drawPot(g,kind,o={}){
  if(!POTD[kind])kind='kamille';const D=POTD[kind],ang=o.ang??40,cs=Math.cos(rad(ang)),sn=Math.sin(rad(ang)),dir=cs>=-1e-9?1:-1,hp=clamp(o.hp??1,0,1),t=o.t||0,still=peep('calm',false);
  const mad=clamp((typeof o.frenzy==='number'?o.frenzy:peep('V',30))/100,0,1),M=clamp(.12+mad*.88+(hp<.35?.18:0),0,1),sd=(o.side||0)*3+1,m=o.mood||'n';
  const tick=still||M<.3?0:M,j=n=>tick?boil(t,n+sd,1)*tick:0,lv=Math.round((1-hp)*9),au=Math.min(3,Math.ceil((o.gold||0)/14)),hat=o.cosy>13?(o.side===1?2:1):0;
  g.save();g.lineJoin=g.lineCap='round';if(o.p)potShadow(g,o);if(o.tilt)g.rotate(o.tilt);const sq=o.sq||0;g.scale(1+sq*.16,1-sq*.16);
  // nervøs rykken: kroppen sitrer, men tuden (sigtet) står helt stille
  const spasm=tick>.4&&(t*.37+sd*.21)%1<.13?Math.sin(t*46)*.035*tick:0,shk=f=>{g.save();g.rotate(spasm+j(1)*.012);f();g.restore();};
  shk(()=>artSpr(g,'pb'+kind+dir,...PBOX,d=>potBack(d,kind,D,dir)));
  const lh=(o.lid||0)*15+(tick>.5?Math.max(0,Math.sin(t*17))*tick*1.6:0);
  shk(()=>{g.translate(0,D.l-lh);if(lh)g.rotate(Math.sin(t*20)*.22*(o.lid||0)+(tick>.5?Math.sin(t*23)*.05*tick:0));artSpr(g,'pl'+kind+hat,-32,-36,64,52,d=>potLid(d,kind,D,hat));});
  // tud: drejes som sti, så lyset bliver ved at komme oppefra; ring i spillerens farve og sort munding
  {const R=(p)=>xf(p,cs,-sn,dir*sn,dir*cs,0,-25),c=kind==='tove'?D.b:D.c;ink(g,R(pth(SPOUT[kind])),c,{lw:2.5,s:4.6,hi:0,mid:true});
   ink(g,R(pth('M37,-10.5 L45.5,-11.5 L47,8.5 L38,7.5Z')),o.side===undefined?D.a:SIDE[o.side]||D.a,{lw:2.2,s:3.4,hi:0,mid:true});g.fillStyle=INKC;g.fill(R(pth('M44.4,-8.5 C47.6,-8 48.6,5.4 45.8,6 C43,5 42.4,-7 44.4,-8.5Z')));}
  shk(()=>{artSpr(g,'pk'+kind+dir+'|'+lv+'|'+au+'|'+hat,...PBOX,d=>potBody(d,kind,D,dir,lv,au,hat));
   // noget bor derinde
   if(lv>=6){const bx=-dir*15,by=-12.5,bk=(t%2.9)<.16,lk=Math.sin(t*1.7)*1.3;if(!bk)for(const s of[-1,1]){g.fillStyle='#d9f04a';ell(g,bx+s*3.7,by+s*.6,2.7,s>0?3.3:2.5);g.fill();g.fillStyle=INKC;ell(g,bx+s*3.7+lk,by+s*.6,.8,2);g.fill();}
     if(lv>=7){const a=Math.sin(t*2.3)*4,q=still?1:.55+.45*Math.sin(t*.9);if(q>.15)tube(g,P2(`M${bx+dir*3},-6 C${bx-dir*2},${-3+a*.3} ${bx-dir*10*q},${-1-a*.4} ${bx-dir*17*q},${-8-a*q}`),'#8f4fb0',3.4,1.6);}}
   // øjne
   const ex=dir*(kind==='tove'?4:4.5)+j(2)*.7,ey=kind==='matcha'?-24:-28,bl=(t+sd)%3.7<.12,[r1,r2]=D.r,gr=1+M*.16,ic=INKC;
   const E=(x,y,r,s,i)=>{if(m==='x'||m==='o'&&s!==dir){inkLine(g,m==='x'?polyP([[x-5,y-5],[x+5,y+5]],false):polyP([[x+s*5,y-5],[x-s*4,y],[x+s*5,y+5]],false),3,ic);if(m==='x')inkLine(g,polyP([[x+5,y-5],[x-5,y+5]],false),3,ic);return;}
     if(bl){inkLine(g,polyP([[x-r,y-1],[x,y+1.5],[x+r,y-1]],false),2.6);return;}
     const wander=i&&M>.45&&!still?Math.sin(t*2.6+sd)*M:0;potEye(g,D,x,y,r*gr,{M,lx:cs*(1-Math.abs(wander))+wander,ly:-sn*(1-Math.abs(wander)*.8)+wander*.6,s,kind,t,tw:j(5+i)*1.5,lid:m==='o'?1:clamp((i?.6:.76)+M*.62-(o.mad?.05:0),0,1),sl:3.2*(1-M*.6)});
     if(kind!=='tove'&&(!hat||M>.5)){const b=y-r*gr-1.2-M*1.4-(i?0:1.2);inkLine(g,polyP([[x-s*r*.85,b+2.6+(o.mad?1.6:0)],[x+s*r*.9,b-1.6]],false),2.9);}};
   if(kind==='tove'){ink(g,ellP(ex,ey-2,13.4,13.8),D.a,{lw:2.2,s:4,hi:0,mid:true});E(ex,ey-2,r1*.93,dir,0);}
   else{const gap=r2+1.8;
     if(kind==='kurt'){const x=ex-dir*10,q=xf(pth('M-7,-7 L6,-8 L7,6 L-6,7Z'),1,0,0,1,x,ey+1);ink(g,q,D.b,{lw:2,s:3,hi:0,mid:true});g.fillStyle=INKC;for(const[a,b]of[[-4.4,-4.6],[4,-5],[4.4,3.6],[-3.8,4.2]]){ell(g,x+a,ey+1+b,1.1,1.1);g.fill();}inkLine(g,polyP([[x-3,ey-1],[x+3,ey+3]],false),1.5);}else E(ex-dir*gap*1.12,ey+1,r2,-dir,1);
     E(ex+dir*(kind==='kurt'?6:r1*.92),ey-.6,r1,dir,0);
     if(kind==='matcha'&&!hat&&M>.3){g.save();g.translate(ex-dir*.5,-36.4);const w=4.4+M*2,h=1+M*3.6;g.fillStyle=INKC;ell(g,0,0,w+1.5,h+1.5);g.fill();g.fillStyle='#e0568c';ell(g,0,0,w,h);g.fill();g.fillStyle=INKC;ell(g,cs*2,-sn*h*.3,1.3,h*.86);g.fill();g.restore();}
     if(kind==='earl'&&m!=='x'){const x=ex+dir*r1*.92,r=r1*gr+2.1;g.lineWidth=4.2;g.strokeStyle=INKC;ell(g,x,ey-.6,r,r*1.08);g.stroke();g.lineWidth=2.1;g.strokeStyle=D.a;g.stroke();const c=P2(`M${x+dir*3},${ey+r} Q${x+dir*9},${ey+17} ${x+dir*3},${ey+24}`);inkLine(g,c,3);inkLine(g,c,1.3,D.a);}}
   potMouth(g,kind,D,ex-(kind==='earl'?dir:0),kind==='matcha'?-12.4:-14.4-M*1.4+(kind==='earl'?1.6:0),{M,hp,t,dir,m});
   if(kind==='earl'){const x=ex-dir,y=-17.4-M*1.6,k=Math.sin(t*(3+M*9))*(still?0:1+M);ink(g,P2(`M${x},${y+1} C${x+4},${y-4} ${x+9},${y-1} ${x+12},${y-1} C${x+15},${y-1} ${x+18},${y-4} ${x+17},${y-9-k} C${x+23},${y-2} ${x+15},${y+6} ${x+8},${y+5} C${x+4},${y+5} ${x+2},${y+4} ${x},${y+3} C${x-2},${y+4} ${x-4},${y+5} ${x-8},${y+5} C${x-15},${y+6} ${x-23},${y-2} ${x-17},${y-9+k} C${x-18},${y-4} ${x-15},${y-1} ${x-12},${y-1} C${x-9},${y-1} ${x-4},${y-4} ${x},${y+1}Z`),HATC,{lw:1.6,s:2.4,hi:0});}});
  g.restore();}

// ---------- våben: ikon/projektil, ca. 14 enheder i radius ----------
const AEYE=(g,x,y,r,dx=.8,dy=.4)=>{g.fillStyle=INKC;ell(g,x,y,r+1.1,r+1.3);g.fill();g.fillStyle='#fffdf0';ell(g,x,y,r,r*1.1);g.fill();g.fillStyle=INKC;ell(g,x+dx,y+dy,r*.42,r*.5);g.fill();};
const AO={lw:2,s:4.4,hi:0,mid:true};
const AMMO={
  te(g){ink(g,pth('M2,-15 C4,-5 11,1 10,6 C9,15 -9,15 -10,6 C-11,0 -1,-5 2,-15Z'),'#ffb02e',{...AO,s:5.4,dark:'#d8691a'});g.fillStyle='#fff3cf';g.fill(pth('M-7,5 C-7,1 -4,-2 -2,-4 C-3,-1 -5,2 -5,5Z'));},
  sukker(g){ink(g,pth('M-12,-6 L0,-13 L12,-6 L12,7 L0,14 L-12,7Z'),'#fffdf0',{lw:2.2,s:0,hi:0});g.fillStyle='#a99cc0';g.fill(pth('M0,1 L12,-6 L12,7 L0,14Z'));g.fillStyle='#e6dcd6';g.fill(pth('M0,1 L-12,-6 L-12,7 L0,14Z'));inkLine(g,pth('M-12,-6 L0,1 L12,-6 M0,1 L0,14 M-12,-6 L0,-13 L12,-6 L12,7 L0,14 L-12,7Z'),2);g.fillStyle=INKC;g.fill(pth('M-10,-2 L-7,1 L-10,3Z M-5,1 L-2,4.6 L-5,5Z'));inkLine(g,pth('M-10,6 L-7.6,6 L-6,8.6 L-4,8 L-2.4,10.6'),1.6);inkLine(g,pth('M4,3 L7,1.4 M6,7 L9,5.4 M-3,-7 L1,-9 M2,-5 L5,-6.6'),1.2,'#7d6f96');},
  kage(g){ink(g,pth('M4,-12 C-9,-16 -17,-2 -11,7 C-5,16 11,13 12.6,3 C9,5 7,1 9,-1 C5,-1 3,-5 6,-7 C3,-7 2,-10 4,-12Z'),'#dd9238',{...AO,s:5});g.fillStyle='#4a1c1a';for(const[x,y,r]of[[-3,-10,1.8],[-10,1,1.8],[4,9,2],[-4,10,1.6]]){ell(g,x,y,r,r);g.fill();}AEYE(g,-6,-3,3,.9);AEYE(g,1.6,-2.4,2.2,.6);inkLine(g,pth('M-7,4 L-4,6 L-2,3.6 L1,6 L3,3.6'),1.8);},
  bolle(g){ink(g,pth('M-12,8 C-14,-19 13,-19 12,8Z'),'#6e3428',{...AO,s:6});ink(g,rrP(-14,6.6,28,6.4,3),'#eab254',{lw:2,s:2.6,hi:0});g.fillStyle='#d99a7a';g.fill(pth('M-9,-2 C-9,-8 -6,-11 -2,-12 C-6,-8 -6,-4 -6.6,-1Z'));AEYE(g,-2.4,-1,3,.6,.8);AEYE(g,5,-1.4,2.2,.4,.6);inkLine(g,pth('M-6.6,-6 L-1,-3.6 M8.4,-5.6 L4,-4.4'),2);},
  skold(g){for(const[x,h]of[[-6,-12],[1,-14.6],[7,-11]]){const s=P2(`M${x},-4 C${x-6},-8 ${x+4},-9 ${x-1},${h}`);inkLine(g,s,4.6);inkLine(g,s,2.2,'#d2342a');}ink(g,pth('M10,-1 C17,-3 16,8 8,6'),'#d2342a',{lw:2,s:0,hi:0});ink(g,pth('M-12,-4 L11,-4 C11,6 7,13 0,13 C-8,13 -12,6 -12,-4Z'),'#fbf0d4',{...AO,s:5});g.fillStyle='#e8741e';g.fill(pth('M-11,-3.4 L10.4,-3.4 L9,0 L6,-1 L4,3 L1,-1 L-3,1 L-6,4 L-8,0 L-10,0Z'));inkLine(g,pth('M-7,5 L-3,7 M5,5 L1,7 M-4,10.6 Q-1,8.4 3,10.6'),1.8);},
  citron(g){const t=[];for(let i=0;i<11;i++){const a=i*.5712;t.push([Math.cos(a)*10.6,Math.sin(a)*10.6],[Math.cos(a+.12)*15,Math.sin(a+.12)*15],[Math.cos(a+.42)*11.4,Math.sin(a+.42)*11.4]);}ink(g,polyP(t),'#f5c52a',{...AO,s:3});g.fillStyle='#fff3b8';ell(g,0,0,9,9);g.fill();for(let i=0;i<6;i++){const a=i*1.047;g.fillStyle=i<2||i===5?'#cf9420':'#f0b429';g.beginPath();g.moveTo(Math.cos(a)*2.4,Math.sin(a)*2.4);g.lineTo(Math.cos(a-.4)*7.8,Math.sin(a-.4)*7.8);g.lineTo(Math.cos(a+.4)*7.8,Math.sin(a+.4)*7.8);g.fill();}ell(g,0,0,9,9);g.strokeStyle=INKC;g.lineWidth=1.4;g.stroke();AEYE(g,0,0,2.8,.3,.2);},
  espresso(g){g.rotate(.6);ink(g,ellP(0,0,9.4,13.4),'#8a4a20',{...AO,s:5});inkLine(g,pth('M1,-12 C6,-4 -5,3 0,12'),2.4);AEYE(g,-4,-3,2.3,.5,-.4);AEYE(g,5,-2,2,-.2,-.4);inkLine(g,pth('M-7,-7 L-2,-5 M8,-6 L3.4,-4.6'),1.8);},
  brev(g){inkLine(g,pth('M0,-8 C4,-17 -8,-15 -7,-10'),1.9);ink(g,pth('M-9,1 L-15,-5 L-14,4 L-15,8 L-9,7Z M9,1 L15,-5 L14,4 L15,8 L9,7Z'),'#d2342a',{lw:1.8,s:2,hi:0});ink(g,pth('M-6,-9 L6,-9 L10,-3 L9,13 L-9,13 L-10,-3Z'),'#f3dfae',{...AO,s:4.4});g.fillStyle='#94501e';g.fill(pth('M-8,6 L-3,4 L3,6.6 L8,4 L7.6,12 L-7.6,12Z'));AEYE(g,0,-1,4.4,.8,.6);g.strokeStyle='#d2342a';g.lineWidth=1.2;ell(g,.8,-.4,2.9,2.9);g.stroke();inkLine(g,pth('M-5.6,-6.4 L5.6,-4.6'),2.2);},
  hvirvel(g){ink(g,ellP(0,0,14,14),'#2c5aa8',{lw:2.2,s:0,hi:0});for(let i=0;i<3;i++){g.strokeStyle=['#fbf0d4','#cf6a22','#4fc7b8'][i];g.lineWidth=3.2;g.beginPath();for(let a=.6;a<5;a+=.25)g.lineTo(Math.cos(a+i*2.1)*a*2.6,Math.sin(a+i*2.1)*a*2.6);g.stroke();}g.fillStyle=INKC;ell(g,0,0,2.8,2.8);g.fill();ell(g,0,0,14,14);g.lineWidth=2.2;g.strokeStyle=INKC;g.stroke();},
  skum(g){ink(g,ellP(1,-11.4,3.6),'#d2263a',{lw:1.8,s:2,hi:0});inkLine(g,pth('M2,-14 Q5,-17 8,-15'),1.6);ink(g,pth('M-13,5 C-17,0 -13,-6 -9,-5 C-9,-11 -2,-11 0,-8 C4,-12 11,-9 10,-4 C15,-4 16,3 13,5 C14,9 10,10 9,8 C9,15 4,15 4,9 C2,11 -1,11 -2,9 C-3,13 -8,12 -7,8 C-10,10 -14,8 -13,5Z'),'#fdf3dc',{...AO,s:4.6,dark:'#bd9ab0',midc:'#ecd2bd'});AEYE(g,-4,-.6,3,.8);AEYE(g,4.4,-.4,2.1,.6);inkLine(g,pth('M-4,5.4 Q0,7.6 5,4.6'),1.7);},
  bakke(g){ink(g,ellP(0,8,15,4.4),'#8497a6',{lw:2,s:2.4,hi:0});g.fillStyle=INKC;g.fill(pth('M-10,7 L-9,1 L9,1 L10,7Z'));for(const s of[-1,1]){g.fillStyle='#d9f04a';ell(g,s*3.6,4.4,2.2,1.6);g.fill();g.fillStyle=INKC;ell(g,s*3.6+.5,4.4,.7,1.5);g.fill();}g.save();g.translate(0,-2);g.rotate(-.14);ink(g,pth('M-12,4 C-12,-10 12,-10 12,4Z'),'#cfdae2',{...AO,s:5});ink(g,ellP(0,-8.6,2.8),'#ffc531',{lw:1.8,s:1.4,hi:0});g.restore();},
  laser(g){ink(g,pth('M-9,6 C-9,-1 -4,-2 0,-2 C4,-2 9,-1 9,6 C9,12 3,11 0,11 C-3,11 -9,12 -9,6Z'),'#5c4478',{...AO,s:4});for(const[x,y]of[[-10,-4],[-4,-9.4],[4,-9.4],[10,-4]]){ink(g,P2(`M${x-1.6},${y-3} L${x},${y-7.4} L${x+1.6},${y-3}Z`),'#fff8dc',{lw:1.4,s:0,hi:0});ink(g,ellP(x,y,3,3.8),'#5c4478',{lw:1.8,s:1.8,hi:0});}g.fillStyle='#fff';ell(g,0,5,4.4,4.4);g.fill();g.fillStyle='#ff1030';ell(g,0,5,3.3,3.3);g.fill();},
  kringle(g){const p=pth('M-9,11 C17,-3 13,-17 0,-6 C-13,-17 -17,-3 9,11');for(const[c,w,d]of[[INKC,9,.5],['#8f4715',5.4,0],['#d98a2e',4,-.6],['#f0b455',1.6,-1.2]]){g.save();g.translate(d,d);inkLine(g,p,w,c);g.restore();}g.fillStyle='#b9f03a';for(const[x,y]of[[-10,-6],[9.6,-7],[0,-5.6],[-5,8.4],[5.4,7.8],[-4,1.4]]){g.strokeStyle=INKC;g.lineWidth=1.2;ell(g,x,y,1.7,1.7);g.stroke();g.fill();}for(const x of[-5.4,5.4]){g.fillStyle='#b9f03a';ell(g,x,-3.4,2,2.6);g.fill();g.fillStyle=INKC;ell(g,x+.3,-3,.7,1.7);g.fill();}},
  berry(g){ink(g,pth('M0,14.5 C-18,0 -13,-11 0,-9 C13,-11 18,0 0,14.5Z'),'#d2263a',{...AO,s:5});g.fillStyle='#ffd97a';for(const[x,y]of[[-9,-1],[9,-2],[-5,7.4],[5,7.6],[0,-6]]){ell(g,x,y,1,1.7);g.fill();}AEYE(g,-4,-1.6,2.6,.5,.7);AEYE(g,4,-2,2,.3,.7);g.fillStyle=INKC;g.fill(pth('M-6,3 L6,2.4 L4,7.6 L-3,8Z'));g.fillStyle='#fff8dc';g.fill(pth('M-5,3 L-2,3 L-3.6,6Z M0,2.8 L3,2.6 L1.6,6Z'));ink(g,pth('M-10,-10 L-3,-10 L0,-15 L3,-10 L10,-11 L4,-6 L0,-8 L-4,-5.6Z'),'#5fa82e',{lw:1.8,s:2,hi:0});},
  hp(g){ink(g,pth('M0,13 C-20,-2 -10,-16 0,-7 C10,-16 20,-2 0,13Z'),'#ffc531',{...AO,s:5});inkLine(g,pth('M1,-7 L-3,-2 L3,2 L-1,8'),2.1);inkLine(g,pth('M-5,-3.6 L0,-2.4 M-2,2.4 L4,.4 M-3,5.6 L2,6'),1.4);},
  su(g){ink(g,pth('M-9,-7 C-14,2 -13,13 0,13 C13,13 14,2 9,-7Z'),'#fbf0d4',{...AO,s:5});ink(g,pth('M-8,-7 L-11,-14 L-4,-11 L0,-14 L4,-11 L11,-14 L8,-7Z'),'#2aa897',{lw:2,s:2.4,hi:0});AEYE(g,-3.4,0,2.6,.5);AEYE(g,3.8,0,2,.4);inkLine(g,pth('M-5,6 L-3,8 L-1,6 L1,8 L3,6 L5,8'),1.7);},
  _jaw(g){ink(g,pth('M-13,0 C-14,-8 -6,-11 0,-10 C7,-11 14,-8 13,0Z'),'#e0607c',{...AO,s:3.4});g.strokeStyle=INKC;g.lineWidth=1.3;let x=-11.4;[[4,4],[4.6,5.6],[5,4.4],[4.4,6],[4.6,4]].forEach(([w,h],i)=>{g.fillStyle=i===2?'#ffc531':i>2?'#cfc3c0':'#fff8dc';g.beginPath();g.moveTo(x,-3.4);g.lineTo(x+w,-3.4);g.lineTo(x+w-.5,h-1.6);g.lineTo(x+.6,h-2);g.closePath();g.fill();g.stroke();x+=w;});},
  _(g){ink(g,ellP(0,2,11.4),'#5c4478',{...AO,s:5});ink(g,rrP(-4,-12.6,8,5,1.5),'#ffc531',{lw:1.8,s:1.8,hi:0});AEYE(g,-3.6,1,3,.6);AEYE(g,4.2,.6,2.2,.4);inkLine(g,pth('M-5,7.6 L-2,6.4 L1,8 L5,6'),1.8,'#fff8dc');}
};
function drawAmmo(g,k,t=0){const S=n=>artSpr(g,'am'+n,-19,-19,38,38,AMMO[n]);g.save();g.lineJoin=g.lineCap='round';
  if(k==='gebis'||k==='teeth'){const o=Math.abs(Math.sin(t*16))*6;for(const s of[1,-1]){g.save();g.translate(0,-s*(2+o/2));g.scale(1,s);S('_jaw');g.restore();}}
  else if(k==='hvirvel'){g.rotate(-t*9%6.2832);S(k);}
  else if(k==='drop')S('te');else if(k==='drill')S('citron');
  else S(Object.prototype.hasOwnProperty.call(AMMO,k)?k:'_');
  g.restore();}

// ---------- poten og skeen ----------
// (x,y) = hvor trædepuden rammer; len = hvor langt armen går op
function drawPaw(g,x,y,len,rot=0){g.save();g.translate(x,y);g.rotate(rot);const F='#4a3360',O={lw:4.5,s:24,hi:0,mid:true,midc:'#3a2550',dark:'#22143a'};
  // takket pelsarm med indre pelsstreger
  const a=[[-46,-52]];for(let q=-86,i=0;q>-len;q-=34,i++)a.push([-47-(i%2)*13,q-8],[-44,q]);a.push([-46,-len],[48,-len]);const n=Math.ceil(len/34);for(let i=0,q=-len+30;q<-78;q+=34,i++)a.push([46+(i%2)*13,q+8],[45,q+16]);a.push([46,-52]);ink(g,polyP(a),F,O);
  const f=new Path2D();for(let q=-130,i=0;q>-Math.min(len,700);q-=46,i++){const x=[-26,4,-10,20][i%4];f.moveTo(x-6,q);f.lineTo(x,q+16);f.lineTo(x+7,q+2);}inkLine(g,f,2.4);
  for(const[c,r]of[[-52,-.34],[-19,-.1],[19,.1],[52,.34]]){g.save();g.translate(c,-8);g.rotate(-r);ink(g,pth('M-10,-8 C-11,12 -6,26 3,40 C7,24 12,10 10,-8Z'),'#f7ecd0',{lw:3,s:6,hi:0,mid:true});g.restore();}
  ink(g,pth('M-50,-64 C-84,-52 -86,-18 -70,-8 C-62,0 -44,2 -36,-4 C-28,8 -8,8 0,-2 C8,8 28,8 36,-4 C44,2 62,0 70,-8 C86,-18 84,-52 50,-64 C20,-76 -20,-76 -50,-64Z'),F,{...O,s:17});
  inkLine(g,pth('M-36,-4 L-34,-26 M0,-2 L0,-28 M36,-4 L34,-26 M-62,-40 L-54,-34 M-60,-30 L-51,-27'),4);inkLine(g,pth('M-30,-96 L-4,-84 M-24,-104 L-20,-82 M-10,-98 L-8,-76'),3.4,'#e0607c');
  // et øje på poten. Selvfølgelig.
  g.save();g.translate(14,-52);ink(g,pth('M-22,2 C-10,-17 14,-17 24,0 C12,14 -10,15 -22,2Z'),'#ffc531',{lw:3.4,s:7,hi:0,mid:true});g.fillStyle=INKC;ell(g,2,0,4.2,11);g.fill();g.fillStyle='#fff';ell(g,-3,-5,2.6,2.6);g.fill();g.restore();g.restore();}
// (x,y) = lidt over skeens bund
function drawSpoon(g,x,y){g.save();g.translate(x,y);g.rotate(.12);
  ink(g,pth('M-10,-900 L-8,-250 L-17,-232 L-8,-214 L-8,-86 L8,-86 L8,-214 L17,-232 L8,-250 L10,-900Z'),'#a9b8c4',{lw:4,s:5,hi:0,mid:true});inkLine(g,pth('M-3,-262 L-3,-640 M-8,-250 L8,-250 M-8,-214 L8,-214'),2);
  ink(g,pth('M-9,-92 C-66,-74 -64,18 0,27 C64,18 66,-74 9,-92Z'),'#c3d0da',{lw:4.5,s:20,hi:0,mid:true});
  const b=pth('M-5,-80 C-50,-62 -48,8 0,15 C48,8 50,-62 5,-80Z');g.save();g.fillStyle='#66779a';g.fill(b);g.clip(b);
  // spejlbilledet skriger
  g.fillStyle='#3f3f6b';g.fill(cutP(b,-22,-10),'evenodd');g.fillStyle='#f0e6cc';g.fill(pth('M-26,-30 C-30,-68 26,-70 26,-32 C26,-10 18,14 0,14 C-18,14 -24,-8 -26,-30Z'));g.fillStyle='rgba(70,50,110,.5)';g.fill(pth('M12,-60 C24,-54 26,-44 26,-32 C26,-10 18,14 0,14 C14,4 18,-14 12,-60Z'));g.fillStyle=INKC;ell(g,-11,-34,8,11);g.fill();ell(g,12,-34,6.4,10);g.fill();ell(g,1,-6,8.6,13);g.fill();g.fillStyle='#d2342a';ell(g,-10,-33,2.6,2.6);g.fill();ell(g,12,-33,2.2,2.2);g.fill();g.fillStyle='#fff8dc';g.fill(pth('M-6,-15 L-2,-16 L-4,-9Z M3,-17 L8,-14 L6,-8Z M-4,4 L0,-1 L3,5Z'));g.restore();inkLine(g,b,3);
  g.fillStyle='rgba(255,252,232,.85)';g.fill(pth('M-46,-46 C-42,-62 -32,-72 -20,-77 C-32,-64 -38,-52 -40,-36 C-42,-32 -48,-36 -46,-46Z'));g.restore();}
