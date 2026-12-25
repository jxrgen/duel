// ===== HÆNDELSER: alt det, der ikke var inviteret =====
{
const top3=(w,x)=>Math.min(w.topAt(x-9),w.topAt(x),w.topAt(x+9));
const gnd=(w,x)=>Math.min(w.topAt(x),w.st.coffee);
const alive=(w,i)=>w.st.pl[i].hp>0;
const candUp=(w,c)=>c.g?w.solid(c.x,c.y+5):w.solid(c.x,c.y-c.h+3);
const LYSC=['#eda62b','#2f9e92','#d9607f','#5f74c9'];
const ease=f=>f*f*(3-2*f);
const NAVY='#14203f',PCREAM='#fff3d6',GUL='#ffc531',ROED='#c8281e';
// ---------- fælles tegnehjælp ----------
const FIG='Figtree,sans-serif',SHR='Shrikhand,serif';
// tre flade bånd, moderat kontur (stilreferencen)
const I3=(g,p,c,o={})=>{const s=o.s??5;ink(g,p,c,{lw:(o.lw??3)*.74,s:s*(s>5?1.7:1.35),hi:(o.hi??2)*.7,mid:s>5,ink:o.ink,dark:o.dark,light:o.light});};
// skilt i skærmstørrelse, uanset zoom: mørkeblåt panel med cremekant
function tag(g,I,x,y,t,fc=PCREAM,rot=0,size=17){const z=1/I.cam.z;g.save();g.translate(x,y);g.scale(z,z);g.rotate(rot);g.font='900 '+size+'px '+FIG;const w=g.measureText(t).width+20,h=size*1.6;{const l=(x-I.cam.x)*I.cam.z+I.vw/2,d=clamp(l,w/2+6,I.vw-w/2-6)-l;g.translate(d,0);}g.fillStyle='rgba(12,8,24,.6)';g.fill(rrP(-w/2+3,-h/2+3,w,h,5));const p=rrP(-w/2,-h/2,w,h,5);g.fillStyle=NAVY;g.fill(p);g.strokeStyle=PCREAM;g.lineWidth=2.4;g.stroke(p);g.fillStyle=fc;g.textAlign='center';g.fillText(t,0,size*.36);g.restore();}
function bubble(g,I,x,y,t){const z=1/I.cam.z;g.save();g.translate(x,y);g.scale(z,z);g.font='19px '+SHR;const w=g.measureText(t).width/2+20,p=starP(0,0,1,.84,14,.2,t.length),q=new Path2D();q.addPath(p,new DOMMatrix([w*1.08,0,0,30,0,0]));I3(g,q,'#fff6df',{lw:3.4,s:0,hi:0});g.fillStyle=ROED;g.textAlign='center';g.fillText(t,0,7);g.restore();}
function cross(g,I,x,y,r=30){const k=1+.1*Math.sin(I.T*6);g.save();g.translate(x,y);g.rotate(I.calm?0:I.T*.8);g.scale(k,k);const p=new Path2D();p.arc(0,0,r,0,7);for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);p.moveTo(c*r*.45,s*r*.45);p.lineTo(c*r*1.45,s*r*1.45);}inkLine(g,p,12);inkLine(g,p,6,'#ff3b2e');g.restore();}
const eye=(g,x,y,a,b,px,py,iris=GUL,lw=3,pr=.42)=>{I3(g,ellP(x,y,a,b),'#fff6df',{lw,s:a*.2,hi:0,dark:'#cdbfc4'});const m=Math.min(a,b);g.save();g.clip(ellP(x,y,a,b));g.fillStyle=iris;const ix=x+px*a*.35,iy=y+py*b*.35;g.beginPath();g.arc(ix,iy,m*.62,0,7);g.fill();g.strokeStyle=INKC;g.lineWidth=m*.1;g.stroke();g.fillStyle=INKC;g.beginPath();g.arc(x+px*a*.42,y+py*b*.42,m*pr,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+px*a*.42-a*.14,y+py*b*.42-b*.16,m*.13,0,7);g.fill();g.restore();};

// ===== 1. KAGELYSENE =====
const HEVN=['Vi glemmer intet','I sang falsk','Hævn!','Nu puster VI','Hvert eneste år','Tænd selv!'];
// lyset som væsen: base i (0,0)
function lysMand(g,c,o){const hh=Math.max(c.h,40)+30,T=o.T,b=i=>o.calm?0:boil(T,i+c.x,1.6);g.save();g.rotate(o.lean||0);g.scale(1.35,1.3);
  const p=P2(`M-17 4 C-19 ${-hh*.4} ${-16+b(1)} ${-hh*.7} -16 ${-hh} C-8 ${-hh-7} 8 ${-hh-7} 16 ${-hh} C${16+b(2)} ${-hh*.7} 19 ${-hh*.4} 17 4 Z`);
  I3(g,p,c.g?'#b9b2c4':LYSC[c.col],{lw:5,s:0,hi:0});g.save();g.clip(p);g.strokeStyle='#fff1d2';g.lineWidth=8;for(let q=-20;q<hh+20;q+=24){g.beginPath();g.moveTo(-22,-q+8);g.lineTo(22,-q-12);g.stroke();}g.fillStyle='rgba(40,12,52,.22)';g.fillRect(1,-hh-10,20,hh+20);g.fillStyle='rgba(40,12,52,.36)';g.fillRect(8,-hh-10,14,hh+20);g.restore();inkLine(g,p,3.6);
  I3(g,P2(`M-18 ${-hh+2} q3 -11 18 -11 q15 0 18 11 l-1 13 q-3 5 -6 0 l-1 -7 l-6 0 l-1 16 q-4 6 -7 0 l-1 -14 l-6 0 l-2 8 q-4 4 -6 -1 z`),'#fff1d2',{lw:3.5,s:6});
  const ey=-hh*.56,px=o.px||0,py=o.py||0;for(const s of[-1,1]){eye(g,s*10,ey,10,12*(o.open??1),px,py,'#e0341f',3,.32);inkLine(g,P2(`M${s*2} ${ey-7} L${s*20} ${ey-17}`),5);}
  const m=P2(`M-12 ${ey+22} L-7 ${ey+17} L-3 ${ey+23} L1 ${ey+17} L5 ${ey+23} L9 ${ey+17} L13 ${ey+22} L10 ${ey+32} L-9 ${ey+32} Z`);I3(g,m,'#4a0a20',{lw:3,s:0,hi:0});
  if(!o.noFlame){const f=o.fl||1;g.translate(0,-hh-8);g.scale(f,f);const w=b(5)*2;I3(g,P2(`M0 2 C-20 -4 -17 -24 ${-5+w} -34 C-4 -26 2 -28 ${3+w} -50 C16 -36 20 -6 0 2 Z`),'#ff8f2a',{lw:4,s:8,dark:'#cf3a1c',light:GUL});g.fillStyle='#fff0a8';g.beginPath();g.ellipse(w*.4,-10,5,10,0,0,7);g.fill();}g.restore();}
function hjul(g,x,y,r,a){I3(g,ellP(x,y,r),'#6b3a24',{lw:4,s:7});I3(g,ellP(x,y,r*.62),'#cf9a55',{lw:3,s:5,hi:0});const p=new Path2D();for(let i=0;i<3;i++){const q=a+i*Math.PI/3;p.moveTo(x-Math.cos(q)*r*.6,y-Math.sin(q)*r*.6);p.lineTo(x+Math.cos(q)*r*.6,y+Math.sin(q)*r*.6);}inkLine(g,p,3.4);}
EVENTS.lys={n:'Lysene tager hævn!',d:'Kagelysene er vågnet og sigter der, hvor I står NU. Flyt dig, eller skyd dem ned',tier:1,
  make(w){const m=genMap(w.st.map,w.st.mseed),c=[];for(const q of m.candles)if(c.length<4&&candUp(w,q))c.push({x:q.x,y:q.y,h:q.h,col:q.col});
    if(c.length<2){const d=60+Math.floor(rnd(w.st)*130);for(const x of[700-d,700+d]){const y=w.topAt(x);if(y<w.st.coffee-20)c.push({x,y,h:44,col:0,g:1});}}
    return{c,tg:w.st.pl.map(p=>({x:Math.round(p.x),y:Math.round(p.y)}))};},
  run(w,ev){const c=ev.c.filter(q=>candUp(w,q));w.sfx('lys_vaagn');if(!c.length){w.em('toast',{t:'Lysene er døde. I slap.'});w.pr.push({k:'intet',x:700,y:400,age:0});return;}w.pr.push({k:'lysvagt',x:700,y:420,age:0,c,tg:ev.tg});},
  warn(g,ev,I){const w=I.V;ev.c.forEach((c,i)=>{if(!candUp(w,c))return;const t=ev.tg[(i+Math.floor(I.T/2.4))%2],d=t.x>c.x?1:-1;castShadow(g,c.x,c.y,30,50);g.save();g.translate(c.x,c.y);lysMand(g,c,{T:I.T,calm:I.calm,lean:Math.sin(I.T*1.7+i)*.07,px:d*.9,py:.4,open:clamp(Math.sin(I.T*1.1+i*2)*6+4,.1,1)});g.restore();
      if(Math.floor(I.T/2.2)%ev.c.length===i)bubble(g,I,clamp(c.x,260,1140),c.y-c.h-140,HEVN[(i+Math.floor(I.T/2.2))%HEVN.length]);});
    for(const t of ev.tg)cross(g,I,t.x,t.y-24);}};
const GV=.16,TV=70;
PROJ.lysvagt={step(w,o){const n=o.c.length;for(let j=0;j<n;j++)for(let s=0;s<2;s++)if(o.age===56+j*13+s*(n*13+16)){const c=o.c[j],t=o.tg[(j+s)%2];if(!candUp(w,c))continue;const d=t.x>c.x?1:-1,x=c.x+46*d,y=c.y-55,tx=t.x+rnd(w.st)*30-15;
      w.pr.push({k:'voks',own:-1,x,y,vx:(tx-x)/TV,vy:(t.y-20-y)/TV-.5*GV*TV,age:0,col:c.col});w.em('puff',{x,y,n:9,col:['#fff3a0','#ff7a1a','#fff'],sp:150,o:{r:6}});w.sfx('voks');w.em('shake',{n:4});}
    if(o.age>56+n*26+40)w.kill(o);},
  draw(g,o,I){const n=o.c.length;o.c.forEach((c,j)=>{if(!candUp(I.V,c))return;let k=0;for(let s=0;s<2;s++)if(o.age>=56+j*13+s*(n*13+16)-7)k=s;const t=o.tg[(j+k)%2],d=t.x>c.x?1:-1,f=ease(clamp(o.age/40,0,1)),out=clamp((o.age-(56+n*26+15))/22,0,1),fire=[0,1].map(s=>o.age-(56+j*13+s*(n*13+16))).find(a=>a>=0&&a<10);
      castShadow(g,c.x,c.y+2,50,70);g.save();g.translate(c.x,c.y-16*f);g.scale(1-out*.5,1-out*.5);const kick=fire===undefined?0:(10-fire)*1.6;g.translate(-d*kick,0);lysMand(g,c,{T:I.T,calm:I.calm,lean:d*.87*f,px:d*.8,py:-.3,noFlame:fire!==undefined,fl:1+.5*f*(1-out)});if(f>.3){g.save();g.scale(f,f);hjul(g,-12,8,20,o.age*.05);hjul(g,14,10,17,o.age*.05);g.restore();}
      if(fire!==undefined){const m=starP(d*62,-60,46-fire*2,20,9,.3,j+3);I3(g,m,'#fff0a8',{lw:4,s:9,dark:'#ff8f2a',hi:0});}g.restore();});}};
PROJ.voks={step(w,o){for(let n=0;n<2;n++){o.x+=o.vx/2;o.y+=o.vy/2;o.vy+=GV/2;if(o.age>9&&(w.solid(o.x,o.y)||w.potHit(o,5)>=0)){w.boom(o.x,o.y,25,4.6,-1,.4,'voks');w.kill(o);return;}}if(o.y>w.st.coffee){w.em('splash',{x:o.x,y:w.st.coffee});w.kill(o);}if(o.age>280)w.kill(o);},
  draw(g,o,I){const a=Math.atan2(o.vy,o.vx);g.translate(o.x,o.y);g.rotate(a);I3(g,P2(`M12 0 C10 12 -4 13 -14 8 L-40 ${boil(I.T,1,5)} L-14 -8 C-4 -13 10 -12 12 0 Z`),'#ff8f2a',{lw:4,s:6,light:'#ffe07a'});I3(g,ellP(0,0,10),'#fff1d2',{lw:3,s:6});g.fillStyle=INKC;g.fillRect(1,-5,3,4);g.fillRect(1,2,3,4);}};
PROJ.intet={step(w,o){if(o.age>30)w.kill(o);},draw(){}};

// ===== 2. LINJE 13 =====
EVENTS.bus={n:'Linje 13!',d:'Linje 13 kører gennem stuen og holder ikke for nogen. Stil dig i et læskur',tier:1,
  make(w){const sk=w.st.pl.map((p,i)=>{const d=56+Math.floor(rnd(w.st)*20),a=p.x<700?1:-1;for(const s of[a,-a]){const x=Math.round(p.x+s*d);if(x>205&&x<1195&&w.topAt(x)<w.st.coffee-40&&Math.abs(w.topAt(x)-p.y)<70)return x;}return Math.round(p.x);});return{dir:rnd(w.st)<.5?-1:1,sk};},
  run(w,ev){w.sfx('bus');w.pr.push({k:'bus13',x:700,y:470,age:0,dir:ev.dir,sk:ev.sk,h:[0,0]});},
  warn(g,ev,I){const w=I.V;for(const x of ev.sk)laeskur(g,x,gnd(w,x),I);
    const z=1/I.cam.z,a=I.toWorld(0,0),b=I.toWorld(I.vw,0),x=ev.dir>0?a.x+34*z:b.x-34*z,y=330;g.save();g.translate(x,y);g.scale(z,z);const k=Math.sin(I.T*5)*4*ev.dir;I3(g,P2(ev.dir>0?`M${-26+k} -22 h26 v-14 l32 28 l-32 28 v-14 h-26 z`:`M${26+k} -22 h-26 v-14 l-32 28 l32 28 v-14 h26 z`),GUL,{lw:4,s:7});g.fillStyle=INKC;g.font='900 18px '+FIG;g.textAlign='center';g.fillText('13',k,-2);g.restore();}};
function laeskur(g,x,y,I,ok){castShadow(g,x,y,92,120);g.save();g.translate(x,y);I3(g,P2('M-46 4 V-92 h7 V4 Z M39 4 V-92 h7 V4 Z'),'#4c5a72',{lw:4,s:3});g.fillStyle='rgba(176,214,224,.3)';g.fillRect(-39,-86,78,84);g.fillStyle='rgba(255,246,223,.45)';g.fill(P2('M-30 -4 L10 -84 h16 L-14 -4 Z'));
  I3(g,P2('M-58 -88 Q0 -118 58 -88 L54 -78 H-54 Z'),'#2f8f86',{lw:5,s:8});I3(g,rrP(-23,-146,46,36,4),GUL,{lw:4,s:6});g.fillStyle=INKC;g.font='900 27px '+FIG;g.textAlign='center';g.fillText('13',0,-118);inkLine(g,P2('M0 -110 V-100'),5);g.restore();if(ok)tag(g,I,x,y-178,'Læ!',GUL);}
const BL=470; // bussens længde
const skilt=(q,x,y)=>{q.fillStyle=NAVY;q.fill(rrP(x-125,y-20,250,40,5));q.strokeStyle=INKC;q.lineWidth=4;q.stroke(rrP(x-125,y-20,250,40,5));q.fillStyle=GUL;q.font='900 28px '+FIG;q.textAlign='center';q.fillText('13  INGENSTEDER',x,y+10);};
function busSprite(g){ // kører mod højre, bund i y=0, midte x=0
  const L=BL/2;I3(g,P2(`M${-L} -28 V-196 Q${-L} -222 ${-L+28} -222 H${L-60} Q${L-8} -222 ${L-2} -150 L${L+6} -84 V-28 Z`),'#e9a92c',{lw:7,s:20,hi:7});
  g.save();g.globalAlpha=.8;inkLine(g,P2(`M${-L+8} -210 H${L-40} M${-L+88} -90 V-200 M${-L+228} -90 V-200 M${-L+368} -60 V-200`),2.4);g.restore();
  patch(g,P2(`M${-L+20} -50 q30 -14 60 0 q20 14 -10 16 h-60 z M60 -48 q26 -10 52 2 q8 12 -14 12 h-40 z`),'#b9741f');
  I3(g,P2(`M${-L+4} -92 H${L+4} V-68 H${-L+4} Z`),ROED,{lw:4,s:7,hi:0});
  [-L+24,-L+94,-L+164,-L+234,-L+304].forEach((x,i)=>{const wp=rrP(x,-196,58,72,6);g.save();g.clip(wp);g.fillStyle='#8fc7ba';g.fillRect(x,-196,58,72);g.fillStyle='#4f8f88';g.fillRect(x+32,-196,30,72);g.fillStyle='#d6eedd';g.fill(P2(`M${x} -150 L${x+34} -196 h12 L${x} -132 z`));
    g.translate(x+29,-124);if(i===0){I3(g,P2('M-16 6 C-20 -40 20 -40 16 6 Z'),'#e8dfc2',{lw:4,s:7});g.fillStyle=INKC;g.beginPath();g.ellipse(-6,-16,5,7,0,0,7);g.ellipse(7,-16,5,7,0,0,7);g.fill();inkLine(g,P2('M-8 -3 H8 M-4 -6 V0 M0 -6 V0 M4 -6 V0'),2);}
    if(i===1){I3(g,P2('M-15 6 V-28 Q0 -44 15 -28 V6 Z'),'#3a2140',{lw:4,s:6});for(const s of[-1,1])eye(g,s*7,-18,6,7,0,0,'#fff',2,.4);}
    if(i===2){I3(g,ellP(0,-14,22,22),'#e88fa0',{lw:4,s:9});I3(g,ellP(0,-14,13,15),'#4a0a20',{lw:3,s:0,hi:0});g.fillStyle='#fff6df';g.fillRect(-7,-27,6,7);g.fillRect(2,-27,6,7);}
    if(i===3){for(const[a,b]of[[-14,-8],[0,-20],[14,-9]]){I3(g,ellP(a,b,11,12),'#dba65c',{lw:3,s:5});g.fillStyle=INKC;g.fillRect(a-5,b-3,3,4);g.fillRect(a+3,b-3,3,4);}}
    if(i===4){I3(g,P2('M-13 8 C-26 -6 -20 -44 0 -48 C20 -44 26 -6 13 8 Z'),'#7fae3a',{lw:4,s:9});eye(g,0,-22,11,12,.6,0,'#e0341f',3);}g.restore();inkLine(g,wp,4);});
  const fw=P2(`M${L-88} -196 H${L-56} Q${L-26} -190 ${L-14} -124 H${L-88} Z`);I3(g,fw,'#8fc7ba',{lw:4,s:9,hi:0});
  I3(g,P2(`M${L-70} -134 v-16 h26 v16 z M${L-78} -146 q22 -12 44 0 l-6 -20 q-16 -8 -32 0 z`),'#25345c',{lw:3.5,s:5});
  eye(g,L-20,-104,22,20,.7,.1,'#e0341f',5);inkLine(g,P2(`M${L-46} -132 L${L+4} -120`),7);
  I3(g,P2(`M${L-66} -58 H${L+8} V-20 H${L-60} Z`),'#4a0a20',{lw:5,s:0,hi:0});for(let i=0;i<4;i++){const t=P2(`M${L-62+i*17} -57 h15 l-7 20 z M${L-54+i*17} -21 h14 l-7 -17 z`);g.fillStyle='#fff6df';g.fill(t);inkLine(g,t,1.6);}}
PROJ.bus13={step(w,o){const f=-560+o.age*13.5;o.f=f;for(let i=0;i<2;i++){const p=w.st.pl[i];if(p.hp<=0||o.h[i])continue;const q=o.dir>0?p.x:W-p.x;if(f+BL/2>=q-16){o.h[i]=1;if(o.sk.some(x=>Math.abs(p.x-x)<46)){w.say(p.x,p.y-90,'Læ!','#9df5e6');continue;}w.hurt(i,13,-1);w.knock(i,p.x+o.dir*150>215&&p.x+o.dir*150<1185?o.dir*95:0,-190);w.em('shake',{n:12});w.say(p.x,p.y-100,'DYT!','#ffd21f');w.sfx('bus_ram');}}
    if(f>W+520)w.kill(o);},
  draw(g,o,I){const w=I.V,x=o.dir>0?o.f:W-o.f;for(const s of o.sk){const ok=w.st.pl.some(p=>p.hp>0&&Math.abs(p.x-s)<46);laeskur(g,s,gnd(w,s),I,ok);}
    let y=0;for(const d of[-190,-60,60,190])y+=Math.min(gnd(w,clamp(x+d,200,1200)),640);y=y/4+10;o.sy=o.sy===undefined?y:o.sy+(y-o.sy)*.2;const bo=I.calm?0:Math.sin(o.age*.6)*4;
    castShadow(g,x,o.sy+6,BL,260);g.translate(x,o.sy+bo);if(!I.calm){const l=new Path2D();for(let i=0;i<7;i++){const yy=-30-i*28;l.moveTo(-o.dir*(BL/2+30+(i*13)%40),yy);l.lineTo(-o.dir*(BL/2+130+(i*71)%120),yy);}inkLine(g,l,6,'rgba(255,246,223,.8)');}
    g.save();g.scale(o.dir,1);spr(g,'bus13',0,-116,BL+60,300,q=>{q.translate(0,116);busSprite(q);});
    for(const q of[-140,130]){I3(g,ellP(q,-26,36),'#33283c',{lw:6,s:11});I3(g,ellP(q,-26,17),'#b9c2c6',{lw:4,s:6});const a=o.age*.35;inkLine(g,P2(`M${q-Math.cos(a)*15} ${-26-Math.sin(a)*15} L${q+Math.cos(a)*15} ${-26+Math.sin(a)*15}`),4);}g.restore();skilt(g,-o.dir*50,-236);}};

// ===== 3. SKEERNES BEGRAVELSE =====
EVENTS.optog={n:'Skeernes begravelse',d:'Skeerne graver grave, og navnene er jeres. Gå væk fra din egen gravsten',tier:1,
  make(w){return{x:w.st.pl.map(p=>Math.round(clamp(p.x+rnd(w.st)*24-12,190,1210))),dir:rnd(w.st)<.5?-1:1};},
  run(w,ev){w.sfx('begravelse');w.pr.push({k:'optog',x:700,y:400,age:0,gx:ev.x,dir:ev.dir});},
  warn(g,ev,I){ev.x.forEach((x,i)=>{const y=gnd(I.V,x),p=new Path2D();p.ellipse(x,y+6,48,11,0,0,7);inkLine(g,p,8);inkLine(g,p,4,'#ff3b2e');graven(g,I,x,y,i);});}};
// stenen står bag potten, forskudt udad så begge kan ses
function graven(g,I,x,y,i){const s=x<700?1:-1;castShadow(g,x+s*62,y+4,80,110);g.save();g.translate(x+s*62,y+8);g.rotate(s*.06+Math.sin(I.T*2+i)*.015);gravsten(g,I.st.pl[i].name);g.restore();}
function gravsten(g,name){const p=P2('M-46 0 V-82 Q-46 -126 0 -126 Q46 -126 46 -82 V0 Z');I3(g,p,'#9a978f',{lw:5,s:12,hi:4});g.save();g.clip(p);patch(g,P2('M-46 -30 q20 -8 26 6 q4 16 -26 18 z M10 -122 q26 2 20 16 q-20 6 -30 -4 z'),'#84817c');patch(g,P2('M-46 4 V-14 q14 -10 24 2 q12 -10 26 0 q14 -12 42 -2 V4 Z'),'#5f7d33');g.restore();inkLine(g,P2('M-38 -52 l9 -9 l-3 -11 M36 -92 l-8 8 l5 10'),2.4);g.fillStyle=INKC;g.textAlign='center';g.font='900 14px '+FIG;g.fillText('HER HVILER',0,-88);let s=25;g.font=s+'px '+SHR;while(g.measureText(name||'?').width>78&&s>12)g.font=--s+'px '+SHR;g.fillText(name||'?',0,-60);g.font='900 16px '+FIG;g.fillText('i morgen',0,-36);}
function ske(g,k,T,I,v){ // sørgende ske, fødder i 0,0
  const s=Math.sin(T*7+k*1.7);inkLine(g,P2(`M-5 -18 L${-8+s*7} 0 M5 -18 L${8-s*7} 0`),6);g.save();g.rotate(s*.05);I3(g,P2('M-6 -16 L-5 -80 H5 L6 -16 Q0 -10 -6 -16 Z'),'#a9b4bb',{lw:4,s:4});I3(g,P2('M0 -74 C-32 -80 -30 -136 0 -138 C30 -136 32 -80 0 -74 Z'),'#d5dcd8',{lw:4.4,s:10,hi:4});
  const l=v?-3:0;inkLine(g,P2(`M-15 -110 q5 5 10 0 M5 -110 q5 5 10 0`),3.4);inkLine(g,P2(`M-8 -88 q8 ${-7+l} 16 0`),3.4);I3(g,P2(`M-14 -103 q-6 11 0 12 q6 -1 0 -12`),'#7cc4d8',{lw:2.5,s:0,hi:0});
  if(k%3===1){I3(g,P2('M-32 -120 Q0 -150 32 -120 L38 -64 Q0 -84 -38 -64 Z'),'rgba(30,14,44,.55)',{lw:3,s:0,hi:0});I3(g,P2('M-30 -124 Q0 -160 30 -124 Z'),'#33213f',{lw:4,s:7});}
  else{I3(g,P2('M-34 -124 Q0 -114 34 -124 L30 -132 H20 L18 -176 H-18 L-20 -132 H-30 Z'),'#33213f',{lw:4.5,s:8,light:'#7a6288'});I3(g,P2('M-19 -142 H19 L19 -132 H-19 Z'),ROED,{lw:2.5,s:0,hi:0});}
  inkLine(g,P2('M-5 -56 Q-22 -46 -20 -70 M5 -56 Q22 -46 20 -70'),4.4);g.restore();}
PROJ.optog={step(w,o){const s=w.st;if(o.age===104){w.sfx('spade');w.em('shake',{n:8});o.gx.forEach((x,i)=>{const y=w.topAt(x);if(y>=s.coffee-24)return;s.pl.forEach((p,j)=>{if(p.hp>0&&Math.abs(p.x-x)<42&&Math.abs(p.y-y)<80){w.hurt(j,9,-1);w.say(p.x,p.y-100,'Hvil i skår','#d9c8ff');}});for(const d of[8,48])if(y+d<s.coffee-62)w.op(0,x,y+d,37);w.em('puff',{x,y,n:22,col:['#6b3a24','#3a1d14','#c98d55'],sp:230,o:{up:130,r:6}});});}
    if(o.age===150&&s.pl[0].hp>0&&s.pl[1].hp>0&&s.pl[0].hp!==s.pl[1].hp){const i=s.pl[0].hp<s.pl[1].hp?0:1;w.heal(i,8);w.say(s.pl[i].x,s.pl[i].y-120,'Arv!','#ffe07a');}
    if(o.age>236)w.kill(o);},
  draw(g,o,I){const w=I.V,d=o.dir,H0=o.age<96?o.age/96:o.age<128?1:1+(o.age-128)/108;const cx=700+d*(-1150+1150*H0);const stop=o.age>=96&&o.age<128;if(o.age<150)o.gx.forEach((x,i)=>graven(g,I,x,gnd(w,x+(x<700?62:-62)),i));
    const Y=x=>Math.min(gnd(w,clamp(x,200,1200)),650);o.ys=o.ys||{};const sy=(k,x)=>o.ys[k]=o.ys[k]===undefined?Y(x):o.ys[k]+(Y(x)-o.ys[k])*.25;
    const T=stop?0:I.T;for(let k=0;k<7;k++){if(k===3||k===2)continue;const x=cx+d*(270-k*92),y=sy(k,x);if(stop&&(k===0||k===6))continue;castShadow(g,x,y+4,24,60);g.save();g.translate(x,y+4);g.scale(d,1);ske(g,k,T+(k&1)*.4,I);g.restore();}
    if(stop)o.gx.forEach((x,i)=>{const y=gnd(w,x),f=Math.sin((o.age-96)*.4);g.save();g.translate(x+36,y-30);g.rotate(2.5+f*.3);ske(g,0,0,I);g.restore();});
    // kisten bæres af to
    {const x=cx+d*38,y=(sy(2,x-50)+sy(3,x+50))/2+4,b=stop?0:Math.sin(I.T*7)*4;castShadow(g,x,y,180,120);for(const q of[-62,62]){g.save();g.translate(x+q,y);ske(g,q>0?3:2,T,I,1);g.restore();}g.save();g.translate(x,y-172+b);g.rotate(Math.sin(I.T*3)*.03);I3(g,P2('M-112 0 L-126 -30 L-96 -62 H98 L126 -30 L112 0 Z'),'#7a4526',{lw:6,s:14,hi:4});inkLine(g,P2('M-116 -22 H118 M-110 -42 H112 M-60 -22 V0 M20 -42 V-22 M70 -22 V0 M-30 -62 V-42'),2.2);
      const lid=Math.max(0,Math.sin(I.T*2.3))*16;I3(g,P2(`M-100 ${-62-lid} L-70 ${-80-lid} H74 L100 -62 Z`),'#94582f',{lw:5,s:8});if(lid>7){eye(g,-60,-63,8,6,.4,0,'#e0341f',2.5);eye(g,-38,-64,8,6,.4,0,'#e0341f',2.5);}
      I3(g,P2('M-24 -12 Q-30 -44 0 -44 Q30 -44 24 -12 Z M22 -38 l16 -8 l-4 20 l-10 4 z'),GUL,{lw:4,s:6});g.restore();}}};

// ===== 4. FØDSELAREN =====
EVENTS.mund={n:'Fødselaren vil smage',d:'Fødselaren suger ind og tager en bid af midten. Søg udad, eller stå bag en kant',tier:2,
  make(){return{x:700};},
  run(w,ev){w.sfx('sug');w.pr.push({k:'mund',x:700,y:330,age:0});},
  warn(g,ev,I){const y=Math.min(I.V.topAt(700),720),a=.5+.5*Math.sin(I.T*4);g.save();g.setLineDash([26,18]);g.lineDashOffset=I.calm?0:-I.T*30;const p=P2(`M${560} ${y+8} q14 62 46 58 q8 44 48 34 q22 34 46 34 q26 0 46 -34 q42 8 48 -34 q32 4 46 -58`);inkLine(g,p,12);inkLine(g,p,6,a>.5?'#ff3b2e':'#fff6df');g.restore();
    const t=I.toWorld(0,I.area.t).y;for(const[x,l,q]of[[640,90,1],[704,150,2],[772,70,3]]){const h=l+Math.sin(I.T*1.5+q)*22;I3(g,P2(`M${x-13} ${t-20} Q${x-5} ${t+h*.5} ${x-9} ${t+h} Q${x} ${t+h+20} ${x+9} ${t+h} Q${x+5} ${t+h*.5} ${x+13} ${t-20} Z`),'#bfe3e0',{lw:4,s:7});}tag(g,I,700,Math.min(y+128,715),'BID HER','#ff8a78',-.04);}};
PROJ.mund={step(w,o){const s=w.st;if(o.age>42&&o.age<=126)for(let i=0;i<2;i++){const p=s.pl[i];if(p.hp<=0||p.air||Math.abs(p.x-700)<6)continue;const slow=p.pot==='kurt'||p.pot==='matcha';if(slow&&o.age%2)continue;const d=p.x<700?1:-1;w.walk(i,d);if(!slow&&o.age%3===0)w.walk(i,d);}
    if(o.age===134){const y=Math.min(w.topAt(700),s.coffee);o.by=y;w.sfx('bid');w.em('shake',{n:16});if(y<s.coffee-10){const yy=Math.min(y+18,s.coffee-60);w.op(0,700,yy,84);w.op(0,618,yy-14,44);w.op(0,782,yy-14,44);w.op(0,700,yy-84,60);}
      w.em('puff',{x:700,y,n:40,col:['#fff3dc','#f0c77c','#c98235'],sp:330,o:{up:150,r:8}});
      s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-700)<138){w.hurt(i,14,-1);w.knock(i,p.x<700?-170:170,-200);}});w.say(700,y-150,'GNASK!','#ffd21f');}
    if(o.age===176)w.say(700,300,'Bøvs','#b7d65a');if(o.age>205)w.kill(o);},
  draw(g,o,I){const y0=o.by??Math.min(I.V.topAt(700),I.st.coffee);const inn=ease(clamp(o.age/38,0,1)),ud=ease(clamp((o.age-168)/36,0,1)),suck=o.age>42&&o.age<=126,shut=o.age>=134;
    const op=shut?.06:suck?1:.25+.75*clamp((o.age-20)/22,0,1),dive=o.age>126&&o.age<150?60*Math.sin((o.age-126)/24*3.14):0;const T=I.T,b=(i,a=3)=>I.calm?0:boil(T,i,a);
    if(suck&&!I.calm){const l=new Path2D();for(let i=0;i<14;i++){const f=1-((o.age*.03+i*.37)%1),a=i*.9+.4,sx=700+Math.cos(a)*(150+f*430),sy=y0-90+Math.sin(a)*(70+f*170);l.moveTo(sx,sy);l.lineTo(700+Math.cos(a)*(150+f*430+70),y0-90+Math.sin(a)*(70+f*170+26));}inkLine(g,l,6,'rgba(255,246,223,.85)');}
    g.translate(700,y0-150-900*(1-inn)-900*ud+dive);
    // hoved
    const hd=P2(`M-250 20 C-290 -210 -150 -330 0 -330 C150 -330 290 -210 250 20 C250 ${150+op*90} 130 ${190+op*110} 0 ${190+op*110} C-130 ${190+op*110} -250 ${150+op*90} -250 20 Z`);
    for(const s of[-1,1])I3(g,P2(`M${s*238} -70 q${s*68} -36 ${s*62} 26 q${s*-6} 46 ${s*-64} 34 z`),'#e79a76',{lw:7,s:12});
    I3(g,hd,'#eda582',{lw:8,s:48,hi:9,dark:'#a8545a',});
    g.save();g.clip(hd);patch(g,P2('M-230 -60 q40 -30 80 0 q20 40 -30 52 q-60 4 -50 -52 z'),'#dd7f68');patch(g,P2('M150 -60 q50 -24 84 6 q0 50 -50 50 q-54 -10 -34 -56 z'),'#c9666a');inkLine(g,P2('M-90 -262 q90 -26 180 0 M-70 -240 q70 -20 140 0 M-232 60 q18 34 8 66 M226 70 q-14 30 -6 60'),4);g.restore();
    I3(g,P2('M-116 -292 L14 -560 L124 -286 Q0 -340 -116 -292 Z'),'#2f8f86',{lw:7,s:24,hi:6});for(const[x,y]of[[-40,-340],[30,-380],[10,-470],[66,-330]])I3(g,ellP(x,y,15),GUL,{lw:4,s:7,hi:0});I3(g,starP(14,-560,46,20,9,b(3)*.03,2),'#d9405f',{lw:5,s:9});
    inkLine(g,P2('M-150 -282 q-30 -46 -70 -30 M-128 -296 q-8 -40 -46 -56 M150 -280 q38 -34 66 -8'),6);
    for(const s of[-1,1]){const e=suck?1.25:shut?.35:1;eye(g,s*66,-150,40,44*e,-s*.5,.8,'#7cc4d8',6,suck?.16:.3);inkLine(g,P2(`M${s*18} ${-206-e*8} Q${s*70} ${-250-e*14} ${s*124} ${-206+b(s)}`),12);inkLine(g,P2(`M${s*30} -92 q${s*36} 18 ${s*74} -6 M${s*44} -78 q${s*24} 10 ${s*46} -4`),3.6);}
    I3(g,P2('M-34 -72 C-50 -20 50 -20 34 -72 C30 -110 -30 -110 -34 -72 Z'),'#dd7f68',{lw:6,s:13,hi:5});g.fillStyle=INKC;g.beginPath();g.ellipse(-14,-50,8,6,0,0,7);g.ellipse(14,-50,8,6,0,0,7);g.fill();
    for(const s of[-1,1])I3(g,P2(`M${s*196} -190 q-14 28 0 32 q14 -4 0 -32`),'#bfe3e0',{lw:4,s:5});
    // mund
    const mh=16+op*220,mw=shut?120:170-30*(suck?1:0),mp=P2(`M${-mw} 0 C${-mw} ${-34*op-8} ${mw} ${-34*op-8} ${mw} 0 C${mw+14} ${mh*.8} ${mw*.6} ${mh} 0 ${mh} C${-mw*.6} ${mh} ${-mw-14} ${mh*.8} ${-mw} 0 Z`);g.translate(0,8);inkLine(g,mp,36);inkLine(g,mp,28,'#a83845');g.save();g.translate(-3,-4);inkLine(g,mp,20,'#d9606a');g.restore();I3(g,mp,'#3d0a1e',{lw:5,s:0,hi:0});
    if(op>.1){g.save();g.clip(mp);I3(g,P2(`M-100 ${mh+30} C-110 ${mh*.5} -20 ${mh*.5} 0 ${mh*.66} C20 ${mh*.5} 110 ${mh*.5} 100 ${mh+30} Z`),'#d9606a',{lw:6,s:18,hi:6});I3(g,P2(`M-16 ${mh*.18} q16 -20 32 0 l-5 ${34*op} q-11 16 -22 0 z`),'#b8404e',{lw:5,s:7});for(const[x,w1,h1]of[[-128,38,50],[-76,46,64],[-10,40,38],[52,50,66],[108,34,44]])I3(g,rrP(x,-40,w1,40+h1*Math.min(1,op*1.4),8),x===-10?GUL:'#fff1d2',{lw:4.4,s:10});for(const[x,w1]of[[-90,40],[34,46]])I3(g,rrP(x,mh-34,w1,60,8),'#fff1d2',{lw:4.4,s:10});g.restore();}
    if(shut&&o.age<150)ink(g,starP(0,60,300,170,15,.1,5),GUL,{lw:7,s:20,dots:1}),g.fillStyle=INKC,g.font='96px '+SHR,g.textAlign='center',g.fillText('GNASK',0,92);}};

// ===== 5. ØJET I KAGEN =====
const EY=668;
EVENTS.oje={n:'Kagen ser jer',d:'Der er et øje i kagen. Det rammer den, der står HØJEST. Kom lavere end modstanderen',tier:2,
  make(){return{x:700};},
  run(w,ev){w.sfx('oje');w.pr.push({k:'oje',x:700,y:560,age:0,tg:-1});},
  warn(g,ev,I){const s=I.st,d=s.pl[1].y-s.pl[0].y,i=Math.abs(d)<8?-1:d>0?0:1;const t=i<0?{x:700+Math.sin(I.T)*300,y:400}:s.pl[i];ojeTegn(g,I,.42+.12*Math.sin(I.T*1.3)-(I.T%4.7<.16?.4:0),t);
    s.pl.forEach((p,j)=>{if(p.hp<=0||(i>=0&&i!==j))return;tag(g,I,p.x,p.y-76-66/I.cam.z,i<0?'LIGE HØJT':'HØJEST','#ff8a78',Math.sin(I.T*3)*.04);});}};
function ojeTegn(g,I,op,t,mad){const x=700,y=EY,T=I.T,a=190,h=Math.max(6,104*op),b=(i,k=3)=>I.calm?0:boil(T,i,k);
  const n=18,pt=[];for(let i=0;i<n;i++){const q=i/n*6.283,r=1+(i%2?.12:-.02)+Math.sin(i*5.1)*.04;pt.push([x+Math.cos(q)*(a+34)*r,y+Math.sin(q)*(h+30)*r]);}I3(g,polyP(pt),'#4a0a20',{lw:6,s:0,hi:0});
  const lid=P2(`M${x-a} ${y} Q${x} ${y-h*2} ${x+a} ${y} Q${x} ${y+h*1.7} ${x-a} ${y} Z`);I3(g,lid,'#fff1d2',{lw:7,s:24,hi:0,dark:'#cf9088'});g.save();g.clip(lid);
  const v=new Path2D();for(let i=0;i<12;i++){const s=i%2?1:-1,yy=y+(i-6)*11;v.moveTo(x+s*a,yy*.6+y*.4);v.quadraticCurveTo(x+s*140,yy+8,x+s*(118-(i%3)*12),yy-6+b(i));v.moveTo(x+s*142,yy+3);v.lineTo(x+s*124,yy+15);}inkLine(g,v,3,ROED);
  const l=Math.hypot(t.x-x,t.y-y)||1,ix=x+(t.x-x)/l*66,iy=y+(t.y-y)/l*Math.min(34,h*.5);I3(g,ellP(ix,iy,72),mad?'#e0341f':'#7fae3a',{lw:6,s:24,hi:6});const ra=new Path2D();for(let i=0;i<20;i++){const q=i*.314;ra.moveTo(ix+Math.cos(q)*40,iy+Math.sin(q)*40);ra.lineTo(ix+Math.cos(q)*64,iy+Math.sin(q)*64);}inkLine(g,ra,3,'rgba(20,8,16,.6)');
  g.fillStyle=INKC;g.beginPath();g.ellipse(ix,iy,mad?13:26,46,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(ix-24,iy-26,13,17,.4,0,7);g.fill();g.restore();
  I3(g,P2(`M${x-a-14} ${y+4} Q${x} ${y-h*2-6} ${x+a+14} ${y+4} Q${x} ${y-h*2-60} ${x-a-14} ${y+4} Z`),'#d9838c',{lw:6,s:12,hi:4});const vp=new Path2D();for(let i=-4;i<=4;i++){const q=i/4.6,yy=y-(h+26)*(1-q*q);vp.moveTo(x+q*a,yy);vp.quadraticCurveTo(x+q*a*1.1,yy-22,x+q*a*1.24,yy-34+Math.abs(i)*3);}inkLine(g,vp,7);return{ix,iy};}
PROJ.oje={step(w,o){const s=w.st;if(o.age===62){const d=s.pl[1].y-s.pl[0].y;o.tg=Math.abs(d)<8?2:d>0?0:1;o.px=s.pl.map(p=>[p.x,p.y]);w.sfx('straale');w.em('shake',{n:9});for(let i=0;i<2;i++)if(o.tg===2||o.tg===i){w.hurt(i,o.tg===2?7:13,-1);w.knock(i,0,-120);w.em('puff',{x:s.pl[i].x,y:s.pl[i].y-20,n:18,col:['#9be03a','#fff'],sp:200,o:{r:6}});}}if(o.age===66&&o.tg===2)w.em('toast',{t:'Lige høje: den tog jer begge'});if(o.age>126)w.kill(o);},
  draw(g,o,I){const s=I.st,d=s.pl[1].y-s.pl[0].y,i=o.tg>=0?o.tg:Math.abs(d)<8?2:d>0?0:1,t=i===2?{x:700,y:300}:s.pl[i],sh=o.age>=62&&o.age<92,op=o.age<40?.4+.6*ease(o.age/40):o.age>98?1-(o.age-98)/28:sh?1.15:1;
    const e=ojeTegn(g,I,Math.max(.03,op),t,o.age>44&&o.age<98);if(sh&&o.px)o.px.forEach((q,j)=>{if(i!==2&&j!==i)return;const f=1-(o.age-62)/30,dx=q[0]-e.ix,dy=q[1]-24-e.iy,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,wd=46*f+6,A=[],B=[];for(let k=0;k<=7;k++){const u=k/7,ww=wd*(.45+u*.75)*(k%2?1.35:.8),jx=I.calm?0:boil(I.T*2,k,9);A.push([e.ix+dx*u+nx*(ww+jx),e.iy+dy*u+ny*(ww+jx)]);B.unshift([e.ix+dx*u-nx*(ww-jx),e.iy+dy*u-ny*(ww-jx)]);}I3(g,polyP(A.concat(B)),'#c4e05a',{lw:6,s:14,hi:0,dark:'#5f9a2a'});inkLine(g,P2(`M${e.ix} ${e.iy} L${q[0]} ${q[1]-24}`),14*f+2,'#fff6df');I3(g,starP(q[0],q[1]-24,78*f+20,36*f+10,11,o.age*.05,4),'#fff6df',{lw:5,s:10,dark:'#9bcf4a',hi:0});});}};

// ===== 6. PROTESEREGN =====
function gebisTegn(g,o,s=1){g.save();g.scale(s,s);for(const k of[-1,1]){g.save();g.translate(0,-22+k*(3+o*11));g.rotate(k*o*.16);I3(g,P2(k<0?'M-34 4 Q-36 -26 0 -27 Q36 -26 34 4 Q0 -7 -34 4 Z':'M-32 -4 Q-32 22 0 23 Q32 22 32 -4 Q0 7 -32 -4 Z'),'#d9606a',{lw:4.5,s:8,hi:3});for(let i=-3;i<4;i++){const y=k<0?-2-Math.cos(i*.4)*6:-9+Math.cos(i*.4)*5;I3(g,rrP(i*9-4.5,y,9,12,3),i===2&&k<0?GUL:'#fff1d2',{lw:2.4,s:3,hi:0});}g.restore();}g.restore();}
EVENTS.protese={n:'Proteseregn!',d:'Det trækker op til proteser. De lander ved mærkerne og går efter nærmeste ben',tier:2,
  make(w){const xs=[];for(const[a,b]of[[70,90],[190,110],[330,110]]){const q=Math.round(a+rnd(w.st)*b);xs.push(700-q,700+q);}return{xs};},
  run(w,ev){const c=[0,0];w.sfx('klapper');ev.xs.forEach((x,i)=>w.pr.push({k:'protes',own:-1,x,y:-40-i*36,vy:120,age:0,c}));},
  warn(g,ev,I){const t=I.toWorld(0,I.area.t).y;ev.xs.forEach((x,i)=>{const y=gnd(I.V,x),sw=Math.sin(I.T*1.8+i)*.12,l=62+i%3*34;const e=P2(`M${x-24} ${y} h48 M${x-13} ${y-13} l13 13 l13 -13`);inkLine(g,e,11);inkLine(g,e,5.5,'#ff3b2e');g.save();g.translate(x,t-10);g.rotate(sw);inkLine(g,P2(`M0 0 V${l}`),5);inkLine(g,P2(`M0 0 V${l}`),2,'#fff6df');g.translate(0,l+42);gebisTegn(g,Math.abs(Math.sin(I.T*6+i*2)),1.15);g.restore();});}};
PROJ.protes={step(w,o){const s=w.st;if(!o.on){o.vy+=GRAV*.7*DT;let n=Math.max(1,Math.floor(o.vy*DT));while(n--){if(o.y>0&&w.solid(o.x,o.y+1)){o.on=1;o.t=o.t||0;w.sfx('klap');w.em('puff',{x:o.x,y:o.y,n:5,col:'#fff',sp:80,o:{r:4}});break;}o.y++;}}
    else{o.t++;let b=-1,bd=1e9;s.pl.forEach((p,i)=>{const d=Math.abs(p.x-o.x);if(p.hp>0&&d<bd){bd=d;b=i;}});if(b<0){w.kill(o);return;}const p=s.pl[b],d=p.x>o.x?1:-1;o.dir=d;
      if(!w.solid(o.x,o.y+1)&&!w.solid(o.x-4,o.y+1)&&!w.solid(o.x+4,o.y+1)){o.on=0;o.vy=60;}else for(let n=0;n<2;n++){let k=0,y=o.y;while(w.solid(o.x+d,y)&&k<6){y--;k++;}if(k<6){o.x+=d;o.y=y;if(k===0&&!w.solid(o.x,o.y+1)&&w.solid(o.x,o.y+3))o.y+=2;}}
      if(o.t%14===0)w.em('chatter',{x:o.x,y:o.y});
      if(dist(o.x,o.y-12,p.x,p.y-18)<34){if(o.c[b]<3){o.c[b]++;w.hurt(b,5,-1);w.knock(b,d*40,-70);w.say(p.x,p.y-90-o.c[b]*18,'NAP!','#ff7f9e');}w.kill(o);return;}
      if(o.t>95){w.em('puff',{x:o.x,y:o.y-10,n:8,col:['#fff','#ff6f8e'],sp:130,o:{sh:1,r:5}});w.kill(o);return;}}
    if(o.y>s.coffee){w.em('splash',{x:o.x,y:s.coffee});w.kill(o);}},
  draw(g,o,I){if(o.on)castShadow(g,o.x,o.y+2,44,50);g.translate(o.x,o.y);if(o.on)inkLine(g,P2(`M-10 -4 L${-12+Math.sin(o.age*.9)*8} 2 M10 -4 L${12-Math.sin(o.age*.9)*8} 2`),6);else g.rotate(Math.sin(o.age*.2+o.x)*.5);gebisTegn(g,Math.abs(Math.sin(o.age*.35)),1.15);}};

// ===== 7. TAXA TIL DEN FORKERTE =====
STATUS.taxa={n:'I taxa',hide:true,body(){return true;},turn(w,i){delete w.st.pl[i].fx.taxa;}};
EVENTS.taxa={n:'Taxa til den forkerte!',d:'Der er bestilt taxa til den forkerte: I bytter plads. Lav dit hjørne om til en fælde',tier:1,
  make(){return{x:0};},
  run(w){w.sfx('taxa');w.pr.push({k:'taxa',x:700,y:300,age:0});},
  warn(g,ev,I){const[a,b]=I.st.pl,T=I.T;g.save();const l=(p,q,u)=>{const m=(p.x+q.x)/2,y=Math.min(p.y,q.y)-150-u;const c=P2(`M${p.x} ${p.y-130} Q${m} ${y-60} ${q.x} ${q.y-130}`);g.setLineDash([22,20]);g.lineDashOffset=I.calm?0:-T*40;inkLine(g,c,10);inkLine(g,c,5,GUL);};l(a,b,0);l(b,a,90);g.restore();
    tag(g,I,700,Math.min(I.V.topAt(700)+110,715),'I BYTTER PLADS',GUL,-.03);}};
const tskilt=(q,x,y)=>{I3(q,rrP(x-32,y-12,64,24,4),'#fff1d2',{lw:4,s:0,hi:0});q.fillStyle=ROED;q.font='900 17px '+FIG;q.textAlign='center';q.fillText('TAXA?',x,y+6);};
function taxaTegn(g){ // mod højre, hjul i y=0
  I3(g,P2('M-118 -14 V-52 Q-116 -66 -92 -66 L-62 -70 L-40 -114 Q-36 -122 -26 -122 H34 Q46 -122 52 -112 L72 -70 L104 -62 Q122 -58 122 -38 V-14 Z'),'#edb12e',{lw:6,s:14,hi:5});
  inkLine(g,P2('M-56 -66 V-18 M8 -70 V-18 M66 -66 Q70 -40 62 -18 M-4 -56 h10'),2.4);
  I3(g,P2('M-50 -72 L-32 -110 H2 V-72 Z'),'#26304f',{lw:4,s:0,hi:0});I3(g,P2('M10 -72 V-110 H34 Q42 -110 46 -102 L60 -72 Z'),'#8fc7ba',{lw:4,s:8,hi:0});
  g.save();g.translate(32,-84);eye(g,0,0,15,15,.6,.1,'#d96f1f',3.5);I3(g,P2('M-17 -9 Q-14 -28 4 -26 Q18 -24 17 -11 L28 -8 L26 -4 Z'),'#25345c',{lw:3,s:6});g.restore();
  g.fillStyle=INKC;for(let i=0;i<22;i++)g.fillRect(-112+i*10,-46+(i%2)*8,10,8);I3(g,ellP(114,-46,9,10),'#fff1d2',{lw:4,s:5});I3(g,P2('M92 -30 h30 v12 h-26 z'),'#b9c2c6',{lw:3.5,s:0,hi:0});}
PROJ.taxa={step(w,o){const s=w.st;if(o.age===48){o.a=s.pl.map(p=>[p.x,p.y]);for(const i of[0,1])if(alive(w,i))w.setFx(i,'taxa',{n:1});w.sfx('doer');}
    if(o.age===150){if(alive(w,0)&&alive(w,1))s.pl.forEach((p,i)=>{p.x=o.a[1-i][0];p.y=o.a[1-i][1];p.vx=0;p.vy=0;p.air=false;p.ang=180-p.ang;});for(const i of[0,1])w.setFx(i,'taxa',null);w.sfx('doer');w.em('toast',{t:'Det var ikke her. God tur!'});}
    if(o.age>198)w.kill(o);},
  draw(g,o,I){const s=I.st,a=o.a||s.pl.map(p=>[p.x,p.y]);for(let i=0;i<2;i++){const A=a[i],B=a[1-i],d=B[0]>A[0]?1:-1;let x,y,r=0,own=false;if(o.age<48){const f=ease(Math.min(1,o.age/44));x=A[0]-d*760*(1-f);y=A[1]-260*(1-f)*(1-f);r=d*.12*(1-f);}else if(o.age<150){const f=ease(clamp((o.age-56)/86,0,1));own=true;x=A[0]+(B[0]-A[0])*f;y=A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*(i?260:130);r=-Math.cos(f*Math.PI)*.35*d*Math.sin(f*Math.PI);}else{const f=(o.age-150)/48;x=B[0]+d*1000*f*f;y=B[1]-240*f*f;r=-d*.2*f;}
      castShadow(g,x,Math.min(gnd(I.V,clamp(x,0,1399)),y+260)+3,210,90);g.save();g.translate(x,y+2);g.rotate(r);g.save();g.scale(d,1);if(!I.calm&&(o.age<44||o.age>60&&o.age<142||o.age>154)){const q=new Path2D();for(let k=0;k<4;k++){q.moveTo(-136-k%2*16,-28-k*24);q.lineTo(-200-(k*37)%60,-28-k*24);}inkLine(g,q,6,'rgba(255,246,223,.85)');}
      spr(g,'taxa13',0,-76,270,170,q=>{q.translate(0,76);taxaTegn(q);});
      for(const q of[-72,78]){I3(g,ellP(q,-12,20),'#33283c',{lw:5,s:8});I3(g,ellP(q,-12,9),'#b9c2c6',{lw:3,s:4});}
      if(own){g.save();g.translate(-24,-66);g.scale(.72,.72);g.clip(P2('M-40 -70 H50 V-6 H-40 Z'));g.scale(d,1);const p=s.pl[i];drawPot(g,p.pot,{ang:90,hp:p.hp/p.max,side:i,t:I.T,mood:'o',cosy:0});g.restore();}g.restore();tskilt(g,2*d,-134);g.restore();}}};

// ===== 8. ELEVATOREN =====
EVENTS.elevator={n:'Elevatoren er her',d:'Den øverste skal ned, og den nederste skal op. Hvis I står lige højt, bliver den fornærmet',tier:1,
  make(){return{x:0};},
  run(w){w.sfx('elevator');w.pr.push({k:'elevator',x:700,y:420,age:0});},
  warn(g,ev,I){const s=I.st,d=s.pl[1].y-s.pl[0].y;s.pl.forEach((p,i)=>{if(p.hp<=0)return;const v=Math.abs(d)<12?0:(d>0)===(i===0)?1:-1;const y=p.y+3,q=P2(`M${p.x-50} ${y} H${p.x+50}`);inkLine(g,q,11);g.save();g.setLineDash([14,12]);inkLine(g,q,7,GUL);g.restore();pil(g,I,p.x+(p.x<700?1:-1)*(46+24/I.cam.z),p.y-40,v);});}};
function pil(g,I,x,y,v){const z=1/I.cam.z,k=Math.sin(I.T*5)*3;g.save();g.translate(x,y);g.scale(z,z);g.fillStyle='rgba(12,8,24,.6)';g.fill(rrP(-16,-21,38,48,5));const p=rrP(-19,-24,38,48,5);g.fillStyle=NAVY;g.fill(p);g.strokeStyle=PCREAM;g.lineWidth=2.4;g.stroke(p);g.fillStyle=v?GUL:'#ff8a78';if(v)g.fill(P2(v>0?`M-10 ${-5+k} H10 L0 ${11+k} Z`:`M-10 ${5+k} H10 L0 ${-11+k} Z`));else{g.fillRect(-11,-8,22,5);g.fillRect(-11,4,22,5);}g.restore();}
PROJ.elevator={step(w,o){const s=w.st,co=s.coffee;if(o.age===44){const d=s.pl[1].y-s.pl[0].y;o.eq=Math.abs(d)<12;o.up=d>0?1:0;o.mv=clamp(Math.abs(d),54,105);o.b=s.pl.map(p=>[p.x,p.y]);w.sfx('doer');if(o.eq)for(const i of[0,1]){w.hurt(i,6,-1);w.knock(i,0,-150);w.say(s.pl[i].x,s.pl[i].y-110,'FORNÆRMET','#ff7f9e');}}
    if(!o.eq&&(o.age===56||o.age===72||o.age===88)){const k=(o.age-56)/16+1,u=s.pl[o.up],n=s.pl[1-o.up];if(u.hp>0){const y=o.b[o.up][1]-o.mv*k/3;w.op(1,o.b[o.up][0],y+34,33);if(Math.abs(u.x-o.b[o.up][0])<34){let q=0;while(w.hit3(u.x,u.y)&&q++<90)u.y--;u.vx=0;u.vy=0;}}
      if(n.hp>0){const y=Math.min(o.b[1-o.up][1]+o.mv*k/3,co-46);w.op(0,o.b[1-o.up][0],y-40,42);}w.em('shake',{n:4});w.sfx('klap');}
    if(o.age===100)w.sfx('ding');if(o.age>150)w.kill(o);},
  draw(g,o,I){const s=I.st,ud=ease(clamp((o.age-118)/30,0,1)),lk=ease(clamp(o.age/36,0,1))*(1-ease(clamp((o.age-100)/16,0,1)));s.pl.forEach((p,i)=>{if(p.hp<=0)return;const up=o.up===i,v=o.eq?0:o.b?(up?-1:1):0;const inn=ease(clamp(o.age/22,0,1));castShadow(g,p.x,p.y+4,124,110*inn*(1-ud));g.save();g.translate(p.x,p.y+6);g.scale(1,inn*(1-ud));
      I3(g,P2('M-62 0 V-122 H62 V0 H48 V-108 H-48 V0 Z'),'#6f7a88',{lw:5,s:6,hi:3});for(const k of[-1,1]){const w0=48*lk;if(w0>2){const q=rrP(k>0?48-w0:-48,-108,w0,108,1);I3(g,q,k>0?'#a7b0b4':'#c6cdca',{lw:4,s:k>0?12:0,hi:0});if(w0>26)inkLine(g,P2(`M${k*(48-w0/2)-12} -94 h24 v34 h-24 z M${k*(48-w0/2)-12} -50 h24 v38 h-24 z`),2);}}
      g.fillStyle=NAVY;g.fill(rrP(-36,-156,72,34,4));g.strokeStyle=PCREAM;g.lineWidth=3;g.stroke(rrP(-36,-156,72,34,4));g.fillStyle='#ff8a3c';g.font='900 25px '+FIG;g.textAlign='center';const et=o.eq?'NEJ':v<0?'▲ '+Math.min(13,Math.floor(o.age/9)):v>0?'▼ −'+Math.min(13,Math.floor(o.age/9)):'...';g.fillText(et,0,-130);g.restore();});}};

// ===== 9. TAPETET FÅR ARME =====
STATUS.kram={n:'Holdt i hånden af et tapet',body(){return true;},turn(w,i){delete w.st.pl[i].fx.kram;}};
EVENTS.tapet={n:'Tapetet vil holde i hånd',d:'Tapetet har fået arme. Det sætter jer tæt sammen midt på kagen: planlæg nærkamp',tier:3,
  make(){return{x:0};},
  run(w){w.sfx('tapet');w.pr.push({k:'tapet',x:700,y:300,age:0});},
  warn(g,ev,I){const a=I.toWorld(0,0).x,b=I.toWorld(I.vw,0).x;for(const s of[-1,1]){const x=s<0?a:b,y=330+Math.sin(I.T*1.4+s)*26;arm(g,I,[x+s*90,y+60],[x-s*90,y-60],[x-s*(140+Math.sin(I.T*2+s)*16),y+10],s,Math.sin(I.T*4)*.4);}for(const s of[-1,1]){const x=700+s*125,y=gnd(I.V,x),q=P2(`M${x-34} ${y} H${x+34}`);inkLine(g,q,11);inkLine(g,q,6,GUL);}tag(g,I,700,Math.min(I.V.topAt(700)+110,715),'KOM NU HER',GUL,-.03);}};
function arm(g,I,A,C,B,s,cur){const p=palOf(I.st),q=P2(`M${A[0]} ${A[1]} Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`),wl=hexrgb(p.wall)?p.wall:'#0e6b66',mt=hexrgb(p.mot)?p.mot:'#0b5d59',c=shade(wl,.24);g.save();g.lineCap='butt';g.lineJoin='round';g.strokeStyle=INKC;g.lineWidth=62;g.stroke(q);g.strokeStyle=c;g.lineWidth=53;g.stroke(q);g.setLineDash([24,24]);g.strokeStyle=shade(mt,-.1);g.stroke(q);g.setLineDash([]);g.save();g.translate(0,10);g.strokeStyle='rgba(30,12,48,.24)';g.lineWidth=33;g.stroke(q);g.translate(0,7);g.strokeStyle='rgba(30,12,48,.34)';g.lineWidth=18;g.stroke(q);g.restore();g.restore();
  const an=Math.atan2(B[1]-C[1],B[0]-C[0]);g.save();g.translate(B[0],B[1]);g.rotate(an);
  for(let i=0;i<6;i++){const y=-32+i*13,l=48+Math.sin(i*1.3+.6)*16,cc=(cur||0)*(12+i*2);I3(g,P2(`M4 ${y-7} Q${l*.7} ${y-10+cc*.4} ${l} ${y-3+cc} Q${l+7} ${y+6+cc} ${l-4} ${y+8+cc} Q${l*.6} ${y+7+cc*.4} 4 ${y+8} Z`),c,{lw:3.6,s:6,hi:2});I3(g,ellP(l-4,y+1+cc,5,4),'#e8b9a0',{lw:2,s:0,hi:0});}
  I3(g,P2('M-18 -34 Q8 -46 22 -30 L24 34 Q6 48 -18 34 Z'),c,{lw:4.6,s:11,hi:3});eye(g,2,0,13,14,Math.sin(I.T*2),.2,GUL,4);g.restore();}
PROJ.tapet={step(w,o){const s=w.st;if(o.age===50){const L=s.pl[0].x<=s.pl[1].x?0:1;o.a=s.pl.map(p=>[p.x,p.y]);o.b=s.pl.map((p,i)=>{const k=i===L?-1:1;if(Math.abs(p.x-700)<160)return null;for(let q=125;q<Math.abs(p.x-700)-20;q+=10){const x=700+k*q,y=top3(w,x);if(y<s.coffee-34)return[x,y-1];}return null;});for(const i of[0,1])if(o.b[i]&&alive(w,i))w.setFx(i,'kram',{n:1});w.sfx('tag');}
    if(o.age>50&&o.age<140)for(const i of[0,1])if(o.b[i]&&alive(w,i)){const p=s.pl[i],f=(o.age-50)/90,e=f*f*(3-2*f);p.x=o.a[i][0]+(o.b[i][0]-o.a[i][0])*e;p.y=o.a[i][1]+(o.b[i][1]-o.a[i][1])*e-dsin(f*PI)*130;}
    if(o.age===140)for(const i of[0,1])if(o.b[i]&&alive(w,i)){const p=s.pl[i];p.x=o.b[i][0];p.y=o.b[i][1];p.vx=p.vy=0;w.setFx(i,'kram',null);w.say(p.x,p.y-90,'Klap, klap','#fff');}
    if(o.age>185)w.kill(o);},
  draw(g,o,I){const s=I.st,A=I.toWorld(0,0).x,B=I.toWorld(I.vw,0).x;s.pl.forEach((p,i)=>{const k=o.a?(o.a[i][0]<=o.a[1-i][0]?-1:1):(p.x<=s.pl[1-i].x?-1:1),x0=(k<0?A-60:B+60),inn=ease(clamp(o.age/48,0,1)),ud=ease(clamp((o.age-146)/38,0,1)),f=inn*(1-ud),tx=p.x+k*22,ty=p.y-58,bx=x0+(tx-x0)*f,by=250+(ty-250)*f+Math.sin(I.T*5+i)*3;arm(g,I,[x0,300],[(x0+bx)/2,by-190],[bx,by],k,o.age>50&&o.age<140?1:-.2);});}};
}
