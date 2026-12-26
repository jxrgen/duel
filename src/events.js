// ===== HÆNDELSER (v3, forfald): én ting ad gangen, langsomt og tydeligt =====
// lv = tidligste runde, m = så mange kampe skal være spillet, før hændelsen overhovedet findes
{
const top3=(w,x)=>Math.min(w.topAt(x-9),w.topAt(x),w.topAt(x+9));
const gnd=(w,x)=>Math.min(w.topAt(x),w.st.coffee);
const alive=(w,i)=>w.st.pl[i].hp>0;
const candUp=(w,c)=>c.g?w.solid(c.x,c.y+5):w.solid(c.x,c.y-c.h+3);
const ease=f=>f*f*(3-2*f),cl=f=>f<0?0:f>1?1:f;
const BEN='#d8cdb0',RUST='#8a3b1e',VIN='#4a1420',SORT='#141a24',MUG='#4d5b45',ROSA='#a8746a',JERN='#5a5c5e',SIG='#e2572b',INKD='#0c0a0e';
const FIG='Figtree,sans-serif';
// ---------- fælles tegnehjælp ----------
// mørkere uden at blive lilla
const _dk={};function dk(c,f){const k=c+f;if(_dk[k])return _dk[k];const q=hexrgb(c);return _dk[k]='#'+q.map((v,i)=>Math.round(v+([13,14,18][i]-v)*f).toString(16).padStart(2,'0')).join('');}
const lt=(c,f)=>shade(c,f);
// slidt genstand: kontur, tre bånd, skravering på skyggesiden og snavs. a = [x,y,b,h]. Kun i spr-cache
function old(g,p,c,a,o={}){const s=o.s??Math.min(a[2],a[3])*.2;ink(g,p,c,{lw:o.lw??2.4,s,hi:o.hi??1,mid:s>4,midc:dk(c,.24),dark:dk(c,.46),light:lt(c,.28),ink:INKD});
  if(s>4){g.save();const q=new Path2D();q.rect(-4e3,-4e3,8e3,8e3);q.addPath(p,new DOMMatrix([1,0,0,1,-s*2.1,-s*1.6]));g.clip(q,'evenodd');hatch(g,p,INKD,o.gap||4.4,o.ang??.9,a,.9,o.seed||3);g.restore();}
  if(o.k!==0)grime(g,p,o.seed||5,o.k||1,a);}
// enkel form i bevægelse (uden cache): kontur + to toner
const fl=(g,p,c,s=4,lw=2.2)=>ink(g,p,c,{lw,s,hi:0,dark:dk(c,.5),ink:INKD});
// papirlap med tekst i skærmstørrelse, uanset zoom
function tag(g,I,x,y,t,rot=0,size=16){const z=1/I.cam.z;g.save();g.translate(x,y);g.scale(z,z);g.font='800 '+size+'px '+FIG;const w=g.measureText(t).width+18,h=size*1.55;{const l=(x-I.cam.x)*I.cam.z+I.vw/2,d=clamp(l,w/2+6,I.vw-w/2-6)-l;g.translate(d,0);}g.rotate(rot);const R=lrand(t.length*7+3),p=polyP([[-w/2,-h/2+R()*3],[-w/6,-h/2-R()*2],[w/2,-h/2+R()*3],[w/2-R()*4,0],[w/2,h/2-R()*3],[w/5,h/2+R()*2],[-w/2,h/2-R()*3],[-w/2+R()*4,2]]);g.fillStyle='rgba(8,8,12,.5)';g.save();g.translate(2,3);g.fill(p);g.restore();g.fillStyle=BEN;g.fill(p);g.strokeStyle=INKD;g.lineWidth=1.8;g.stroke(p);g.fillStyle=INKD;g.textAlign='center';g.fillText(t,0,size*.35);g.restore();}
// mærke i signalfarve: her sker det. Står stille og ånder kun
function mark(g,I,x,y,r=44){g.save();g.translate(x,y);g.globalAlpha=I.calm?.95:.82+.18*Math.sin(I.T*2.2);const R=lrand(Math.round(x)),p=new Path2D();for(let i=0;i<=26;i++){const a=i/24*6.283+.4,q=r*(1+(R()-.5)*.09);i?p.lineTo(Math.cos(a)*q,Math.sin(a)*q):p.moveTo(Math.cos(a)*q,Math.sin(a)*q);}for(let i=0;i<4;i++){const a=i*Math.PI/2+.06;p.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);p.lineTo(Math.cos(a+.05)*r*1.42,Math.sin(a+.05)*r*1.42);}const w=Math.max(4,2.6/I.cam.z);inkLine(g,p,w*2,INKD);inkLine(g,p,w,SIG);g.restore();}
const streg=(g,p,I)=>{const w=Math.max(4,2.6/I.cam.z);inkLine(g,p,w*2,INKD);inkLine(g,p,w,SIG);};
// dødt øje: hul med et mælket kig
function hul(g,x,y,a,b,px=0,py=0,k=.22){g.fillStyle=INKD;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();if(k){g.fillStyle='#cfd0bd';g.beginPath();g.arc(x+px*a*.4,y+py*b*.4,Math.min(a,b)*k,0,7);g.fill();}}

// ===== 1. LYSENE =====
const VOKS=['#b9ad86','#9fa890','#ae8c7e','#949a9e'];
// smeltet lys med et ansigt, som voksen har lavet af sig selv. Fod i (0,0), højde hh
function lysTegn(g,c,hh){const col=c.g?'#8d8a86':VOKS[c.col],a=[-26,-hh-14,54,hh+24];
  const p=P2(`M-21 5 C-24 ${-hh*.3} -15 ${-hh*.5} -17 ${-hh*.8} Q-18 ${-hh-3} -8 ${-hh+2} Q0 ${-hh-9} 9 ${-hh-1} Q19 ${-hh+3} 16 ${-hh*.72} C13 ${-hh*.44} 23 ${-hh*.26} 22 5 Q12 9 6 4 Q-2 11 -9 4 Q-16 10 -21 5 Z`);old(g,p,col,a,{s:5,k:.35,gap:7,seed:c.x|0});
  g.save();g.clip(p);const L=new Path2D();for(const[x,y0,y1]of[[-12,.95,.5],[-4,.98,.22],[3,.3,0],[10,.9,.36]]){L.moveTo(x,-hh*y0);L.quadraticCurveTo(x+3,-hh*(y0+y1)/2,x-1,-hh*y1);}inkLine(g,L,1.3,dk(col,.7));
  g.fillStyle=INKD;g.fill(P2(`M-12 ${-hh*.72} Q-7 ${-hh*.8} -3 ${-hh*.7} Q-3 ${-hh*.58} -7 ${-hh*.44} Q-11 ${-hh*.58} -12 ${-hh*.72} Z M4 ${-hh*.69} Q8 ${-hh*.78} 12 ${-hh*.71} Q13 ${-hh*.6} 9 ${-hh*.5} Q5 ${-hh*.6} 4 ${-hh*.69} Z M-6 ${-hh*.36} Q1 ${-hh*.43} 8 ${-hh*.35} Q9 ${-hh*.18} 2 ${-hh*.06} Q-6 ${-hh*.16} -6 ${-hh*.36} Z`));g.restore();
  inkLine(g,P2(`M0 ${-hh} q2 -5 0 -10`),2.6,INKD);}
const lysH=c=>Math.max(c.h,40)+34;
function lys(g,I,c,o={}){const hh=lysH(c),k='ly'+c.x+'_'+hh+c.col;g.save();g.rotate(o.lean||0);spr(g,k,0,-hh/2,90,hh+60,q=>{q.translate(0,hh/2);lysTegn(q,c,hh);});
  if(!o.sluk){const f=o.fl||1,w=I.calm?0:Math.sin(I.T*2.1+c.x)*1.6;g.translate(0,-hh-8);g.scale(f,f);const p=P2(`M0 3 C-8 -1 -8 -11 ${-1+w} -26 C6 -13 9 -2 0 3 Z`);inkLine(g,p,3,INKD);g.fillStyle='#d98b3a';g.fill(p);g.fillStyle='#efe2b0';g.beginPath();g.ellipse(0,-5,2.6,5.5,0,0,7);g.fill();}g.restore();}
function lavet(g,a){ // rusten lavet med hjul
  spr(g,'lavet',0,0,120,70,q=>{old(q,P2('M-44 14 L-34 -10 L30 -14 L46 12 L30 12 L24 2 L-26 4 L-32 14 Z'),RUST,[-46,-16,94,32],{s:6,k:2});});
  for(const x of[-20,20]){g.save();g.translate(x,12);g.rotate(a);spr(g,'lavhjul',0,0,60,60,q=>{old(q,ellP(0,0,20),'#4b3b32',[-22,-22,44,44],{s:7,k:2});q.fillStyle=INKD;for(let i=0;i<5;i++){const t=i*1.257;q.fill(P2(`M${Math.cos(t)*5} ${Math.sin(t)*5} L${Math.cos(t+.35)*14} ${Math.sin(t+.35)*14} L${Math.cos(t+.95)*14} ${Math.sin(t+.95)*14} Z`));}});g.restore();}}
EVENTS.lys={n:'Lysene er vågne',d:'De skyder derhen, hvor I står nu. Flyt dig, eller skyd dem ned',tier:1,lv:2,
  make(w){const m=genMap(w.st.map,w.st.mseed),c=[];for(const q of m.candles)if(c.length<4&&candUp(w,q))c.push({x:q.x,y:q.y,h:q.h,col:q.col});
    if(c.length<2){const d=60+Math.floor(rnd(w.st)*130);for(const x of[700-d,700+d]){const y=w.topAt(x);if(y<w.st.coffee-20)c.push({x,y,h:44,col:0,g:1});}}
    return{c,tg:w.st.pl.map(p=>({x:Math.round(p.x),y:Math.round(p.y)}))};},
  run(w,ev){const c=ev.c.filter(q=>candUp(w,q));w.sfx('lys_vaagn');if(!c.length){w.em('toast',{t:'Lysene er gået ud.'});w.pr.push({k:'intet',x:700,y:400,age:0});return;}w.pr.push({k:'lysvagt',x:700,y:420,age:0,c,tg:ev.tg});},
  warn(g,ev,I){const w=I.V;ev.c.forEach((c,i)=>{if(!candUp(w,c))return;const t=ev.tg[i%2],d=t.x>c.x?1:-1;castShadow(g,c.x,c.y,30,50);g.save();g.translate(c.x,c.y+3);lys(g,I,c,{lean:d*(.13+.03*Math.sin(I.A*.8+i))});g.restore();});for(const t of ev.tg)mark(g,I,t.x,t.y-24);}};
const GV=.16,TV=70,LT=k=>58+k*28; // fire skud i alt, ét ad gangen
PROJ.lysvagt={step(w,o){const n=o.c.length;for(let k=0;k<4;k++)if(o.age===LT(k)){const c=o.c[k%n],t=o.tg[(k+Math.floor(k/n))%2];if(!candUp(w,c))continue;const d=t.x>c.x?1:-1,x=c.x+46*d,y=c.y-55,tx=t.x+rnd(w.st)*30-15;
      w.pr.push({k:'voks',own:-1,x,y,vx:(tx-x)/TV,vy:(t.y-20-y)/TV-.5*GV*TV,age:0,col:c.col});w.em('puff',{x,y,n:5,col:['#3a3836','#8d8a86'],sp:60,o:{r:7,g:-30,l:1.3}});w.sfx('voks');}
    if(o.age>LT(3)+48)w.kill(o);},
  draw(g,o,I){const n=o.c.length;o.c.forEach((c,j)=>{if(!candUp(I.V,c))return;let k=j;while(k+n<4&&o.age>LT(k)+12)k+=n;const t=o.tg[(k+Math.floor(k/n))%2],d=t.x>c.x?1:-1,f=ease(cl(o.age/48)),ud=ease(cl((o.age-LT(3)-18)/28)),since=o.age-LT(k),kick=since>=0&&since<14?(14-since):0;
      castShadow(g,c.x,c.y+2,50,70);g.save();g.translate(c.x-d*kick*.8,c.y-14*f*(1-ud));if(f>.2){g.save();g.globalAlpha=cl(f*1.4)*(1-ud);lavet(g,f*2.2);g.restore();}lys(g,I,c,{lean:d*.92*f*(1-ud),sluk:since>=0&&since<16,fl:1+.9*cl((since+26)/26)*(since<0?1:0)});g.restore();});}};
PROJ.voks={step(w,o){for(let n=0;n<2;n++){o.x+=o.vx/2;o.y+=o.vy/2;o.vy+=GV/2;if(o.age>9&&(w.solid(o.x,o.y)||w.potHit(o,5)>=0)){w.boom(o.x,o.y,27,8,-1,.4,'voks');w.kill(o);return;}}if(o.y>w.st.coffee){w.em('splash',{x:o.x,y:w.st.coffee});w.kill(o);}if(o.age>280)w.kill(o);},
  draw(g,o){const a=Math.atan2(o.vy,o.vx);g.translate(o.x,o.y);g.rotate(a);const t=P2('M8 -7 Q-18 -9 -46 0 Q-18 9 8 7 Z');inkLine(g,t,4,INKD);g.fillStyle='#c9622a';g.fill(t);fl(g,polyP([[13,-3],[8,9],[-5,10],[-13,3],[-10,-8],[4,-11]]),VOKS[o.col]||'#c2b48c',5);}};
PROJ.intet={step(w,o){if(o.age>30)w.kill(o);},draw(){}};

// ===== 2. LINJE 13 =====
EVENTS.bus={n:'Linje 13',d:'Den standser ikke for nogen. Stil dig i et læskur, før den kører igennem',tier:1,lv:2,
  make(w){const sk=w.st.pl.map((p,i)=>{const d=56+Math.floor(rnd(w.st)*20),a=p.x<700?1:-1;for(const s of[a,-a]){const x=Math.round(p.x+s*d);if(x>205&&x<1195&&w.topAt(x)<w.st.coffee-40&&Math.abs(w.topAt(x)-p.y)<70)return x;}return Math.round(p.x);});return{dir:rnd(w.st)<.5?-1:1,sk};},
  run(w,ev){w.sfx('bus');w.pr.push({k:'bus13',x:700,y:470,age:0,dir:ev.dir,sk:ev.sk,h:[0,0]});},
  warn(g,ev,I){const w=I.V;for(const x of ev.sk)laeskur(g,I,x,gnd(w,x),w.st.pl.some(p=>p.hp>0&&Math.abs(p.x-x)<46));
    const z=1/I.cam.z,a=I.toWorld(0,0),b=I.toWorld(I.vw,0),x=ev.dir>0?a.x+34*z:b.x-34*z;tag(g,I,x,330,ev.dir>0?'13  →':'←  13',0,19);}};
function laeskur(g,I,x,y,ok){castShadow(g,x,y,92,120);g.save();g.translate(x,y);spr(g,'skur13',0,-74,150,170,q=>{q.translate(0,74);
    old(q,P2('M-46 5 L-45 -92 h7 L-39 5 Z M39 4 L40 -92 h7 L46 5 Z'),JERN,[-48,-94,96,100],{s:2,k:3});q.fillStyle='rgba(120,140,138,.26)';q.fillRect(-38,-88,77,86);inkLine(q,crackP(18,-70,58,7,2),1.1,'rgba(220,226,214,.75)');inkLine(q,crackP(-22,-30,30,12,4),1,'rgba(220,226,214,.6)');
    old(q,P2('M-60 -86 L-54 -104 L50 -98 L60 -84 L52 -76 L-56 -78 Z'),RUST,[-60,-106,122,32],{s:7,k:3});old(q,P2('M-20 -142 L21 -139 L19 -106 L-21 -108 Z'),'#a59a7c',[-22,-144,46,42],{s:4,k:2});q.fillStyle=INKD;q.font='900 25px '+FIG;q.textAlign='center';q.fillText('13',0,-115);});g.restore();if(ok)tag(g,I,x,y-168,'Læ');}
const BL=470; // bussens længde
function busSprite(g){ // kører mod højre, bund i y=0, midte x=0
  const L=BL/2,a=[-L-4,-226,BL+14,204],b=P2(`M${-L} -26 L${-L-3} -198 Q${-L} -220 ${-L+30} -221 L${L-62} -217 Q${L-12} -214 ${L-4} -150 L${L+5} -84 L${L+2} -27 Z`);old(g,b,'#6a5a33',a,{s:24,lw:4,k:1.6,gap:6});
  g.save();g.clip(b);for(const[x,y,w,h]of[[-L+10,-70,90,34],[-60,-88,70,26],[90,-60,96,28],[-150,-216,80,18]]){const R=lrand(x|0),p=[];for(let i=0;i<11;i++){const t=i*.571,r=.6+R()*.6;p.push([x+w/2+Math.cos(t)*w*.5*r,y+h/2+Math.sin(t)*h*.5*r]);}patch(g,polyP(p),RUST,INKD,1.4);}g.fillStyle='rgba(74,20,32,.8)';g.fillRect(-L-4,-93,BL+14,20);inkLine(g,P2(`M${-L} -93 H${L+6} M${-L} -73 H${L+6} M${-L+88} -210 V-30 M${-L+228} -214 V-30 M${-L+340} -212 V-30`),1.8,INKD);inkLine(g,crackP(-L+110,-60,80,5,.2),1.4,INKD);g.restore();
  // ruder: brædder, tomhed og to, der bare står og ser ud
  [-L+20,-L+92,-L+164,-L+236,-L+308].forEach((x,i)=>{const wp=P2(`M${x} -192 h60 v68 h-60 z`);g.save();g.clip(wp);g.fillStyle=i===1||i===3?'#8f8c62':'#15181c';g.fillRect(x,-192,60,68);
    if(i===1||i===3){g.fillStyle='#1a1614';const c=x+30,q=i===3?1:0;g.fill(P2(`M${c-20} -120 Q${c-20} -148 ${c-6} -150 V-158 H${c+6} V-150 Q${c+20} -148 ${c+20} -120 Z`));g.save();g.translate(c,-168);g.rotate(q?.3:-.04);g.beginPath();g.ellipse(0,0,10.5,14,0,0,7);g.fill();g.fillStyle='#cfd0bd';g.beginPath();g.arc(-4,-1,1.5,0,7);g.arc(4,-1,1.5,0,7);g.fill();g.restore();}
    g.restore();inkLine(g,wp,3,INKD);if(i===0||i===2){for(const[r,y]of[[-.1,-172],[.07,-146]]){g.save();g.translate(x+30,y);g.rotate(r+(i?.12:0));old(g,rrP(-36,-8,72,15,1),'#6b5a44',[-38,-9,76,18],{s:4,lw:1.8,k:3});g.fillStyle=INKD;g.fillRect(-31,-2,3,3);g.fillRect(27,-2,3,3);g.restore();}}if(i===4)inkLine(g,crackP(x+22,-170,70,9,1),1.2,'#9aa09a');});
  const fw=P2(`M${L-88} -194 H${L-54} Q${L-26} -188 ${L-14} -122 H${L-88} Z`);old(g,fw,'#1d2326',[L-90,-196,80,76],{s:8,k:.6});inkLine(g,crackP(L-60,-160,60,21,.4),1.1,'#8f968f');
  // lygte og kølergitter med tænder i
  old(g,ellP(L-14,-104,13,12),'#cfc58f',[L-28,-118,28,28],{s:5,k:2});g.fillStyle=INKD;g.fill(P2(`M${L-62} -60 L${L+6} -58 L${L+3} -28 L${L-58} -30 Z`));for(let i=0;i<8;i++){const x=L-59+i*8;if(i===3)continue;fl(g,P2(`M${x} -59 h7 l-1 ${11+(i%3)*2} q-3 3 -5 0 z M${x+1} -30 h7 l-1 ${-9-(i%2)*3} q-3 -3 -5 0 z`),'#c9b98a',1.6,1.2);}
  g.fillStyle=INKD;g.fillRect(-120,-212,176,17);}
PROJ.bus13={step(w,o){const f=-560+o.age*13.5;o.f=f;for(let i=0;i<2;i++){const p=w.st.pl[i];if(p.hp<=0||o.h[i])continue;const q=o.dir>0?p.x:W-p.x;if(f+BL/2>=q-16){o.h[i]=1;if(o.sk.some(x=>Math.abs(p.x-x)<46)){w.say(p.x,p.y-90,'I læ',BEN);continue;}w.hurt(i,13,-1);w.knock(i,p.x+o.dir*150>215&&p.x+o.dir*150<1185?o.dir*95:0,-190);w.em('shake',{n:8});w.sfx('bus_ram');}}
    if(f>W+520)w.kill(o);},
  draw(g,o,I){const w=I.V,x=o.dir>0?o.f:W-o.f;for(const s of o.sk)laeskur(g,I,s,gnd(w,s),w.st.pl.some(p=>p.hp>0&&Math.abs(p.x-s)<46));
    let y=0;for(const d of[-190,-60,60,190])y+=Math.min(gnd(w,clamp(x+d,200,1200)),640);y=y/4+10;o.sy=o.sy===undefined?y:o.sy+(y-o.sy)*.12;const bo=I.calm?0:Math.sin(o.age*.16)*2.5;
    castShadow(g,x,o.sy+6,BL,260);g.translate(x,o.sy+bo);g.save();g.scale(o.dir,1);spr(g,'bus13',0,-116,BL+60,300,q=>{q.translate(0,116);busSprite(q);});
    for(const q of[-140,130]){g.save();g.translate(q,-24);g.rotate(o.age*.1);spr(g,'bushjul',0,0,90,90,h=>{old(h,ellP(0,0,34),'#26272a',[-36,-36,72,72],{s:10,lw:3.4});old(h,ellP(0,0,15),RUST,[-16,-16,32,32],{s:5,k:3});for(let i=0;i<5;i++){h.fillStyle=INKD;h.beginPath();h.arc(Math.cos(i*1.257)*9,Math.sin(i*1.257)*9,2,0,7);h.fill();}});g.restore();}g.restore();
    g.fillStyle='#c9b98a';g.font='800 14px '+FIG;g.textAlign='center';g.fillText('13  INGENSTEDER',-o.dir*32,-199);}};

// ===== 3. LIGTOGET =====
EVENTS.optog={n:'Ligtoget',d:'De har gravet to grave, og jeres navne står på stenene. Gå væk fra din egen',tier:1,lv:3,
  make(w){return{x:w.st.pl.map(p=>Math.round(clamp(p.x+rnd(w.st)*24-12,190,1210))),dir:rnd(w.st)<.5?-1:1};},
  run(w,ev){w.sfx('begravelse');w.pr.push({k:'optog',x:700,y:400,age:0,gx:ev.x,dir:ev.dir});},
  warn(g,ev,I){ev.x.forEach((x,i)=>{const y=gnd(I.V,x),p=new Path2D();p.ellipse(x,y+6,46,11,0,0,7);streg(g,p,I);graven(g,I,x,y,i);});}};
// stenen står bag potten, forskudt udad så begge kan ses
function graven(g,I,x,y,i){const s=x<700?1:-1;castShadow(g,x+s*62,y+4,80,110);g.save();g.translate(x+s*62,y+8);g.rotate(s*.07);gravsten(g,I.st.pl[i].name,i);g.restore();}
function gravsten(g,name,i){spr(g,'sten'+i,0,-62,110,150,q=>{q.translate(0,62);const p=P2(i?'M-44 0 L-46 -78 Q-44 -124 -4 -126 L30 -112 L42 -84 L46 0 Z':'M-46 0 L-43 -86 L-26 -120 Q2 -130 24 -120 Q46 -108 45 -78 L44 0 Z');old(q,p,'#7d7c72',[-48,-130,98,134],{s:14,k:2,seed:7+i});q.save();q.clip(p);patch(q,P2('M-48 4 V-16 q14 -12 24 2 q12 -12 26 0 q14 -14 46 -2 V4 Z'),MUG,INKD);q.restore();inkLine(q,crackP(i?20:-20,-118,66,5+i,1.7),1.6,INKD);});
  g.fillStyle=INKD;g.textAlign='center';g.font='700 12px '+FIG;g.fillText('HER HVILER',0,-86);let s=22;g.font='900 '+s+'px '+FIG;while(g.measureText(name||'?').width>76&&s>11)g.font='900 '+(--s)+'px '+FIG;g.fillText(name||'?',0,-60);g.font='700 14px '+FIG;g.fillText('i morgen',0,-38);}
// sørgende ske: anløbet metal, intet ansigt i hulningen
function ske(g,k,st,v){const s=st*5;inkLine(g,P2(`M-4 -20 L${-7+s} 0 M4 -20 L${7-s} 0`),4.5,INKD);g.save();g.rotate(.09+st*.02);
  spr(g,'ske'+(k%3)+(v?1:0),0,-92,110,200,q=>{q.translate(0,92);old(q,P2('M-5 -16 L-4 -82 H4 L6 -16 Q0 -11 -5 -16 Z'),'#7f8480',[-8,-84,18,72],{s:3,k:3});old(q,P2('M0 -76 C-30 -82 -28 -136 -2 -138 C30 -138 30 -84 0 -76 Z'),'#8e938c',[-30,-140,62,66],{s:9,k:2,seed:k});q.fillStyle='#24272a';q.fill(P2('M0 -84 C-20 -90 -19 -128 -2 -130 C20 -130 20 -92 0 -84 Z'));inkLine(q,P2('M-13 -112 Q-9 -126 2 -127'),1.6,'#a9ada2');
    if(k%3===1)old(q,P2('M-31 -118 Q-24 -150 2 -148 Q30 -146 33 -116 L42 -40 L30 -52 L24 -34 L12 -50 L2 -32 L-10 -50 L-22 -34 L-28 -52 L-41 -42 Z'),'#1b1a20',[-42,-152,86,122],{s:10,gap:3});
    else{old(q,P2('M-28 -88 Q-20 -98 0 -80 Q20 -98 28 -88 L34 -26 L22 -34 L14 -22 L2 -34 L-10 -22 L-20 -34 L-33 -28 Z'),'#211e22',[-36,-100,72,80],{s:9,gap:3});}});g.restore();}
PROJ.optog={step(w,o){const s=w.st;if(o.age===104){w.sfx('spade');w.em('shake',{n:5});o.gx.forEach((x,i)=>{const y=w.topAt(x);if(y>=s.coffee-24)return;s.pl.forEach((p,j)=>{if(p.hp>0&&Math.abs(p.x-x)<42&&Math.abs(p.y-y)<80)w.hurt(j,9,-1);});for(const d of[8,48])if(y+d<s.coffee-62)w.op(0,x,y+d,37);w.em('puff',{x,y,n:12,col:['#4a3024','#2a1a14','#7d6a4a'],sp:150,o:{up:90,r:6}});});}
    if(o.age===150&&s.pl[0].hp>0&&s.pl[1].hp>0&&s.pl[0].hp!==s.pl[1].hp){const i=s.pl[0].hp<s.pl[1].hp?0:1;w.heal(i,8);w.say(s.pl[i].x,s.pl[i].y-120,'Arv',BEN);}
    if(o.age>236)w.kill(o);},
  draw(g,o,I){const w=I.V,d=o.dir,H0=o.age<96?o.age/96:o.age<128?1:1+(o.age-128)/108;const cx=700+d*(-1150+1150*H0);const stop=o.age>=96&&o.age<128;if(o.age<150)o.gx.forEach((x,i)=>graven(g,I,x,gnd(w,x+(x<700?62:-62)),i));
    const Y=x=>Math.min(gnd(w,clamp(x,200,1200)),650);o.ys=o.ys||{};const sy=(k,x)=>o.ys[k]=o.ys[k]===undefined?Y(x):o.ys[k]+(Y(x)-o.ys[k])*.15;
    const G=k=>stop?0:Math.sin(o.age*.12+k*1.7);for(const k of[0,1,5]){const x=cx+d*(250-k*100),y=sy(k,x);castShadow(g,x,y+4,24,60);g.save();g.translate(x,y+4);g.scale(d,1);ske(g,k,G(k));g.restore();}
    {const x=cx+d*10,y=(sy(2,x-50)+sy(3,x+50))/2+4;castShadow(g,x,y,180,120);for(const q of[-62,62]){g.save();g.translate(x+q,y);g.scale(d,1);ske(g,q>0?3:2,G(q>0?3:2),1);g.restore();}
      g.save();g.translate(x,y-168+G(1)*1.5);spr(g,'kiste',0,-40,290,110,q=>{q.translate(0,40);old(q,P2('M-114 0 L-128 -31 L-98 -64 L99 -61 L127 -30 L110 1 Z'),'#4b382b',[-130,-66,260,70],{s:14,lw:3.4,k:1.5});inkLine(q,P2('M-116 -22 L118 -20 M-108 -44 L112 -42 M-60 -22 V0 M20 -42 V-22 M70 -22 V0 M-30 -62 V-42'),1.7,INKD);for(const x of[-88,-40,10,56,96]){q.fillStyle='#8f8a78';q.beginPath();q.arc(x,-55,2.4,0,7);q.fill();}});
      // midt på vejen løfter låget sig en smule, og nogen kigger ud
      const lid=ease(cl((o.age-98)/14))*(1-ease(cl((o.age-118)/9)))*15;g.fillStyle=INKD;if(lid>1){g.fill(P2(`M-100 -61 L-72 ${-64-lid} H74 L100 -60 Z`));if(lid>9){for(const q of[-6,8]){g.fillStyle='#cfd0bd';g.beginPath();g.arc(q,-66,2.5,0,7);g.fill();}for(let i=0;i<4;i++)fl(g,rrP(34+i*8,-68,6,12,3),'#a9a184',1.5,1.4);}}
      g.save();g.translate(0,-lid);spr(g,'laag',0,-72,230,40,q=>{q.translate(0,72);old(q,P2('M-101 -61 L-72 -82 L75 -80 L101 -60 Z'),'#5b4433',[-102,-84,204,26],{s:6,lw:3});});g.restore();g.restore();}}};

// ===== 4. DEN, DER BLIVER FEJRET =====
EVENTS.mund={n:'Den, der bliver fejret',d:'Den tager en bid midt i kagen og trækker jer til sig. Gå udad, eller stå bag en kant',tier:2,lv:3,
  make(){return{x:700};},
  run(w,ev){w.sfx('sug');w.pr.push({k:'mund',x:700,y:330,age:0});},
  warn(g,ev,I){const y=Math.min(I.V.topAt(700),720);const p=P2(`M556 ${y+6} q8 30 22 34 l6 22 q20 12 34 4 l8 30 q24 12 44 2 l8 20 q28 6 44 -4 l6 -18 q26 6 42 -6 l4 -26 q22 2 34 -10 l6 -22 q18 -6 26 -26`);streg(g,p,I);tag(g,I,700,Math.min(y+122,700),'Biddet');}};
let GH0,GK0;const GH1=()=>{if(GH0)return;GH0=P2('M-236 34 C-262 -60 -250 -190 -190 -258 C-120 -330 120 -338 186 -262 C250 -190 262 -70 238 30 L226 104 L150 78 Q0 96 -150 80 L-222 108 Z');GK0=P2('M-222 -12 L-150 -34 Q0 -18 150 -36 L226 -14 C222 60 176 122 96 138 Q0 152 -92 138 C-176 122 -218 60 -222 -12 Z');};
function fejret(g,op,ser){ // stort porcelænshoved med løs underkæbe, som på en bugtalerdukke
  GH1();  g.fillStyle='#0b090c';g.fill(P2(`M-200 40 H204 L190 ${100+op*110} Q0 ${150+op*130} -186 ${100+op*110} Z`));
  // nedre tænder og kæbe
  g.save();g.translate(0,96+op*128);for(let i=0;i<9;i++){if(i===6)continue;const x=-122+i*28;g.save();g.translate(x,-28+Math.abs(i-4)*-1.4);spr(g,'tn'+i,0,0,44,80,q=>old(q,P2(`M-12 26 L-13 ${-16-(i*5)%9} Q-6 ${-27-(i*5)%9} 5 ${-24-(i*7)%8} L13 ${-15-(i*3)%7} L12 26 Z`),'#b3a678',[-14,-36,28,64],{s:7,lw:2.6,k:3,seed:i}));g.restore();}
  spr(g,'fejk',0,52,500,240,q=>{q.translate(0,-52);old(q,GK0,'#b8ab90',[-230,-40,462,190],{s:34,lw:4.6,k:1.2,gap:7});inkLine(q,crackP(-120,40,110,8,.5),2.2,INKD);inkLine(q,P2('M-60 92 q58 14 116 -2'),2,INKD);});g.restore();
  for(let i=0;i<10;i++){if(i===3)continue;const x=-140+i*30;g.save();g.translate(x,86+Math.abs(i-4.5)*-1.8);spr(g,'to'+i,0,16,46,84,q=>{q.translate(0,-16);old(q,P2(`M-14 -20 L-13 ${26+(i*7)%12} Q-4 ${36+(i*7)%12} 6 ${34+(i*5)%9} L14 ${22+(i*3)%9} L14 -20 Z`),i%4===1?'#8d7c4e':'#bdb083',[-15,-22,30,70],{s:7,lw:2.6,k:3,seed:i+4});});g.restore();}
  spr(g,'fejh',0,-112,540,470,q=>{q.translate(0,112);old(q,GH0,'#c4b79b',[-262,-338,524,450],{s:52,lw:5,k:1.1,gap:7,seed:9});q.save();q.clip(GH0);
    q.fillStyle='rgba(70,48,52,.42)';for(const s of[-1,1])q.fill(P2(`M${s*22} -140 Q${s*60} -214 ${s*140} -170 Q${s*156} -84 ${s*104} -44 Q${s*36} -52 ${s*22} -140 Z`));
    inkLine(q,crackP(-70,-318,230,31,1.35),3,INKD);inkLine(q,crackP(150,-250,150,12,1.9),2.4,INKD);q.fillStyle=INKD;q.fill(P2('M30 -330 L66 -290 L52 -262 L86 -240 L104 -272 L130 -320 Z'));
    inkLine(q,P2('M-120 -232 q50 -22 96 -8 M34 -226 q40 -14 78 0 M-20 -74 Q-34 -20 -16 10 M22 -78 Q38 -24 20 8 M-168 -10 q-10 40 6 74 M172 -12 q8 34 -4 70'),2.2,'#3a2e2a');
    // tape over panden
    old(q,P2('M-196 -214 L-96 -252 L-90 -226 L-190 -188 Z'),'#a08a5a',[-198,-254,112,68],{s:5,lw:2,k:3});q.restore();
    q.fillStyle=INKD;q.fill(P2('M-22 -12 Q-14 -24 -5 -10 Q-9 0 -20 -2 Z M20 -14 Q12 -24 6 -10 Q9 0 19 -4 Z'));for(const s of[-1,1])q.fill(P2(`M${s*36} -128 Q${s*66} -172 ${s*124} -136 Q${s*132} -92 ${s*92} -76 Q${s*48} -82 ${s*36} -128 Z`));});
  for(const s of[-1,1]){const x=s*82,y=-116+ser*10;g.fillStyle='#d3d2bd';g.beginPath();g.arc(x-s*6,y,8,0,7);g.fill();g.fillStyle=INKD;g.beginPath();g.arc(x-s*6,y+1.5,3,0,7);g.fill();}}
PROJ.mund={step(w,o){const s=w.st;if(o.age>42&&o.age<=126)for(let i=0;i<2;i++){const p=s.pl[i];if(p.hp<=0||p.air||Math.abs(p.x-700)<6)continue;const slow=p.pot==='kurt'||p.pot==='matcha';if(slow&&o.age%2)continue;const d=p.x<700?1:-1;w.walk(i,d);if(!slow&&o.age%3===0)w.walk(i,d);}
    if(o.age===134){const y=Math.min(w.topAt(700),s.coffee);o.by=y;w.sfx('bid');w.em('shake',{n:9});if(y<s.coffee-10){const yy=Math.min(y+18,s.coffee-60);w.op(0,700,yy,84);w.op(0,618,yy-14,44);w.op(0,782,yy-14,44);w.op(0,700,yy-84,60);}
      w.em('puff',{x:700,y,n:18,col:['#b3a678','#5b4433','#2a1a14'],sp:210,o:{up:110,r:7}});
      s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-700)<138){w.hurt(i,14,-1);w.knock(i,p.x<700?-170:170,-200);}});}
    if(o.age>205)w.kill(o);},
  draw(g,o,I){const y0=o.by??Math.min(I.V.topAt(700),I.st.coffee),inn=ease(cl(o.age/46)),ud=ease(cl((o.age-160)/44)),suck=o.age>42&&o.age<=126;
    const op=o.age<128?ease(cl((o.age-22)/60)):o.age<137?1-(o.age-128)/9:.02,dive=o.age>126&&o.age<158?64*Math.sin((o.age-126)/32*3.14):0;
    if(suck&&!I.calm){const l=new Path2D();for(let i=0;i<7;i++){const f=1-((o.age*.012+i*.37)%1),a=i*.9+.4,sx=700+Math.cos(a)*(190+f*330),sy=y0-90+Math.sin(a)*(60+f*110);l.moveTo(sx,sy);l.lineTo(sx+Math.cos(a)*46,sy+Math.sin(a)*18);}inkLine(g,l,2.4,'rgba(216,205,176,.5)');}
    g.translate(700,y0-190-900*(1-inn)-900*ud+dive);fejret(g,op,op);}};

// ===== 5. ØJET I KAGEN =====
const EY=668;
EVENTS.oje={n:'Kagen ser jer',d:'Den ser den, der står HØJEST. Kom lavere end den anden, før den er vågen',tier:2,lv:3,
  make(){return{x:700};},
  run(w,ev){w.sfx('oje');w.pr.push({k:'oje',x:700,y:560,age:0,tg:-1});},
  warn(g,ev,I){const s=I.st,d=s.pl[1].y-s.pl[0].y,i=Math.abs(d)<8?-1:d>0?0:1;const t=i<0?{x:700,y:400}:s.pl[i];ojeTegn(g,I,.34+.05*Math.sin(I.T*.9),t);
    s.pl.forEach((p,j)=>{if(p.hp<=0||(i>=0&&i!==j))return;tag(g,I,p.x,p.y-76-66/I.cam.z,i<0?'Lige højt':'Højest');});}};
function ojeTegn(g,I,op,t,k=0){const x=700,y=EY,a=186,h=Math.max(3,96*op);
  // såret i kagen, skorpet kant
  const n=30,pt=[],R=lrand(5);for(let i=0;i<n;i++){const q=i/n*6.283,r=1+(R()-.5)*.13;pt.push([x+Math.cos(q)*(a+30)*r,y+Math.sin(q)*(h*1.05+26)*r]);}const saar=polyP(pt);ink(g,saar,'#33161a',{lw:4,s:0,hi:0,ink:INKD});
  const lid=P2(`M${x-a} ${y+6} Q${x-20} ${y-h*2.05} ${x+a} ${y-4} Q${x+30} ${y+h*1.75} ${x-a} ${y+6} Z`);ink(g,lid,'#b9b295',{lw:3.6,s:22,hi:0,mid:true,midc:'#9a8f78',dark:'#6d5a54',ink:INKD});g.save();g.clip(lid);
  spr(g,'aarer',x,y,400,240,q=>{const v=new Path2D(),Q=lrand(8);for(let i=0;i<9;i++){const s=i%2?1:-1;v.addPath(crackP(s*186,(Q()-.5)*80,95+Q()*40,i+3,s>0?3.14:0));}inkLine(q,v,1.7,'#7a2f2c');});
  const l=Math.hypot(t.x-x,t.y-y)||1,ix=x+(t.x-x)/l*66,iy=y+(t.y-y)/l*Math.min(30,h*.45);
  spr(g,'iris',ix,iy,160,160,q=>{old(q,ellP(0,0,66),'#8f9484',[-68,-68,136,136],{s:16,k:.6,gap:6});const ra=new Path2D(),Q=lrand(4);for(let i=0;i<46;i++){const b=i*.1366,c=26+Q()*8,e=44+Q()*18;ra.moveTo(Math.cos(b)*c,Math.sin(b)*c);ra.lineTo(Math.cos(b)*e,Math.sin(b)*e);}inkLine(q,ra,1.3,'rgba(12,10,14,.6)');});
  g.fillStyle=INKD;g.beginPath();g.ellipse(ix,iy,28-20*k,34-10*k,0,0,7);g.fill();g.fillStyle='rgba(190,196,180,.3)';g.beginPath();g.ellipse(ix-12,iy-14,24,16,.4,0,7);g.fill();g.restore();
  // tunge låg af skorpe
  const L=P2(`M${x-a-16} ${y+10} Q${x-20} ${y-h*2.05-4} ${x+a+16} ${y} L${x+a+4} ${y-22} Q${x+110} ${y-h*1.5-34} ${x+40} ${y-h*1.62-36} L${x+22} ${y-h*1.7-28} L${x-12} ${y-h*1.7-42} Q${x-130} ${y-h*1.4-36} ${x-a-6} ${y-16} Z`);ink(g,L,'#6f4a3a',{lw:3.4,s:9,hi:1,mid:true,dark:'#38231e',ink:INKD});return{ix,iy};}
PROJ.oje={step(w,o){const s=w.st;if(o.age===78){const d=s.pl[1].y-s.pl[0].y;o.tg=Math.abs(d)<8?2:d>0?0:1;o.px=s.pl.map(p=>[p.x,p.y]);w.sfx('straale');w.em('shake',{n:5});for(let i=0;i<2;i++)if(o.tg===2||o.tg===i){w.hurt(i,o.tg===2?7:13,-1);w.knock(i,0,-120);w.em('puff',{x:s.pl[i].x,y:s.pl[i].y-20,n:9,col:['#d3d2bd','#3a3836'],sp:120,o:{r:5}});}}if(o.age===84&&o.tg===2)w.em('toast',{t:'Lige høje. Den så jer begge.'});if(o.age>150)w.kill(o);},
  draw(g,o,I){const s=I.st,d=s.pl[1].y-s.pl[0].y,i=o.tg>=0?o.tg:Math.abs(d)<8?2:d>0?0:1,t=i===2?{x:700,y:300}:s.pl[i],sh=o.age>=78&&o.age<112,op=o.age<50?.34+.62*ease(o.age/50):o.age>114?.96*(1-ease((o.age-114)/36)):.96;
    const e=ojeTegn(g,I,Math.max(.02,op),t,ease(cl((o.age-48)/28))*(1-cl((o.age-112)/12)));if(sh&&o.px)o.px.forEach((q,j)=>{if(i!==2&&j!==i)return;const f=1-(o.age-78)/34,p=P2(`M${e.ix-5} ${e.iy} L${q[0]-26*f} ${q[1]-24} L${q[0]+26*f} ${q[1]-24} L${e.ix+5} ${e.iy} Z`);g.save();g.globalAlpha=.75*f;inkLine(g,p,6,INKD);g.fillStyle='#e5e2c4';g.fill(p);g.restore();inkLine(g,ellP(q[0],q[1]-24,30+(1-f)*26,30+(1-f)*26),5*f+1,'#e5e2c4');});}};

// ===== 6. TÆNDERNE =====
function gebisTegn(g,o,s=1){g.save();g.scale(s,s);for(const k of[-1,1]){g.save();g.translate(0,-20+k*(4+o*10));g.rotate(k*o*.13);spr(g,'gebis'+k,0,0,90,60,q=>{old(q,P2(k<0?'M-33 5 Q-38 -20 -14 -25 Q18 -30 32 -12 L34 4 Q0 -8 -33 5 Z':'M-32 -4 Q-34 18 -8 22 Q24 24 31 6 L32 -4 Q0 7 -32 -4 Z'),'#7d4f49',[-38,-30,76,56],{s:7,k:2,lw:2});
    for(let i=-3;i<4;i++){if(i===(k<0?-1:2))continue;const y=k<0?-3-Math.cos(i*.4)*6:-9+Math.cos(i*.4)*5,h=k<0?13+(i&1)*3:12;old(q,P2(`M${i*9-4.5} ${y} h8.4 l-.8 ${h} q-3 2 -6.6 0 z`),i===3?'#6e6450':'#b9ab7f',[i*9-6,y-2,12,20],{s:2.6,lw:1.3,k:0});}if(k<0)inkLine(q,P2('M8 -4 Q18 -12 30 -2'),1.4,'#9aa09a');});g.restore();}g.restore();}
EVENTS.protese={n:'Tænderne',d:'De falder ved mærkerne og kravler hen til den nærmeste. Stil dig langt fra dem',tier:2,lv:3,m:5,
  make(w){const xs=[];for(const[a,b]of[[70,90],[190,110],[330,110]]){const q=Math.round(a+rnd(w.st)*b);xs.push(700-q,700+q);}return{xs};},
  run(w,ev){const c=[0,0];w.sfx('klapper');ev.xs.forEach((x,i)=>w.pr.push({k:'protes',own:-1,x,y:-40-i*36,vy:120,age:0,c}));},
  warn(g,ev,I){const t=I.toWorld(0,I.area.t).y;ev.xs.forEach((x,i)=>{const y=gnd(I.V,x),l=70+(i*47)%90;streg(g,P2(`M${x-22} ${y} h44 M${x-12} ${y-13} l12 13 l12 -13`),I);g.save();g.translate(x,t-10);g.rotate(I.calm?0:Math.sin(I.A*.7+i)*.05);inkLine(g,P2(`M0 0 V${l}`),1.8,INKD);g.translate(0,l+40);gebisTegn(g,i%3===0?.7:.15,1.05);g.restore();});}};
PROJ.protes={step(w,o){const s=w.st;if(!o.on){o.vy+=GRAV*.7*DT;let n=Math.max(1,Math.floor(o.vy*DT));while(n--){if(o.y>0&&w.solid(o.x,o.y+1)){o.on=1;o.t=o.t||0;w.sfx('klap');w.em('puff',{x:o.x,y:o.y,n:3,col:'#8d8a86',sp:50,o:{r:4}});break;}o.y++;}}
    else{o.t++;let b=-1,bd=1e9;s.pl.forEach((p,i)=>{const d=Math.abs(p.x-o.x);if(p.hp>0&&d<bd){bd=d;b=i;}});if(b<0){w.kill(o);return;}const p=s.pl[b],d=p.x>o.x?1:-1;o.dir=d;
      if(!w.solid(o.x,o.y+1)&&!w.solid(o.x-4,o.y+1)&&!w.solid(o.x+4,o.y+1)){o.on=0;o.vy=60;}else for(let n=0;n<2;n++){let k=0,y=o.y;while(w.solid(o.x+d,y)&&k<6){y--;k++;}if(k<6){o.x+=d;o.y=y;if(k===0&&!w.solid(o.x,o.y+1)&&w.solid(o.x,o.y+3))o.y+=2;}}
      if(dist(o.x,o.y-12,p.x,p.y-18)<34){if(o.c[b]<3){o.c[b]++;w.hurt(b,5,-1);w.knock(b,d*40,-70);w.sfx('klap');}w.kill(o);return;}
      if(o.t>95){w.em('puff',{x:o.x,y:o.y-10,n:4,col:['#b9ab7f','#7d4f49'],sp:70,o:{sh:1,r:5}});w.kill(o);return;}}
    if(o.y>s.coffee){w.em('splash',{x:o.x,y:s.coffee});w.kill(o);}},
  draw(g,o,I){if(o.on)castShadow(g,o.x,o.y+2,44,50);g.translate(o.x,o.y);if(!o.on)g.rotate(Math.sin(o.x)*.4);gebisTegn(g,o.on?.5+.5*Math.sin(o.age*.18+o.x):.6,1.05);}};

// ===== 7. LIGVOGNEN =====
STATUS.taxa={n:'I ligvognen',hide:true,body(){return true;},turn(w,i){delete w.st.pl[i].fx.taxa;}};
EVENTS.taxa={n:'Ligvognen kører forkert',d:'Den henter jer begge og sætter jer af hos hinanden. Gør dit hjørne til en fælde',tier:1,lv:3,
  make(){return{x:0};},
  run(w){w.sfx('taxa');w.pr.push({k:'taxa',x:700,y:300,age:0});},
  warn(g,ev,I){const[a,b]=I.st.pl;const l=(p,q,u)=>{const m=(p.x+q.x)/2,y=Math.min(p.y,q.y)-150-u,d=q.x>p.x?1:-1,w=Math.max(4,2.6/I.cam.z),c=P2(`M${p.x} ${p.y-130} Q${m} ${y-60} ${q.x} ${q.y-130}`),h=P2(`M${q.x-d*22} ${q.y-156} L${q.x} ${q.y-130} L${q.x-d*30} ${q.y-126}`);g.save();g.setLineDash([26,20]);inkLine(g,c,w*2,INKD);inkLine(g,c,w,SIG);g.restore();inkLine(g,h,w*2,INKD);inkLine(g,h,w,SIG);};l(a,b,0);l(b,a,90);tag(g,I,700,Math.min(I.V.topAt(700)+48,700),'I bytter plads');}};
function vognTegn(g){ // mod højre, hjul i y=0
  old(g,P2('M-126 -14 L-128 -58 Q-126 -112 -112 -116 L14 -118 L40 -76 L100 -66 Q124 -60 123 -38 L121 -13 Z'),'#34363c',[-130,-120,256,108],{s:16,lw:3.6,k:1.6,gap:4});
  inkLine(g,P2('M-8 -112 V-18 M36 -72 L34 -18 M-120 -58 H34'),1.8,INKD);inkLine(g,P2('M-116 -112 L10 -114 M44 -73 L98 -64'),1.4,'#6b6d70');
  const v=P2('M-114 -106 H-16 V-62 H-116 Z');g.fillStyle='#0d0d10';g.fill(v);old(g,P2('M-114 -106 Q-90 -86 -112 -62 L-116 -62 Z M-16 -106 Q-40 -86 -18 -62 L-16 -62 Z'),'#4a2a30',[-116,-108,104,48],{s:4,lw:1.6,k:1});inkLine(g,v,2.4,'#777468');
  g.fillStyle='#15181c';g.fill(P2('M-2 -108 H10 L30 -74 H-2 Z'));inkLine(g,P2('M-2 -108 H10 L30 -74 H-2 Z'),2.4,'#777468');inkLine(g,crackP(4,-100,26,4,1),1,'#9aa09a');
  g.fillStyle='#1a1614';g.beginPath();g.ellipse(10,-84,6,8,0,0,7);g.fill();g.fillStyle='#cfd0bd';g.fillRect(8,-86,1.8,1.8);g.fillRect(12,-86,1.8,1.8);
  old(g,ellP(116,-48,8,9),'#b9ae7c',[106,-58,20,20],{s:3,k:2});old(g,P2('M96 -28 L126 -30 L126 -18 L98 -16 Z'),'#6b6d70',[95,-31,32,16],{s:3,k:3,lw:2});for(let i=0;i<4;i++)old(g,P2(`M${-104+i*28} -118 q4 -12 8 0 z`),'#6b6d70',[-106+i*28,-130,14,14],{s:0,lw:1.6,k:0});}
PROJ.taxa={step(w,o){const s=w.st;if(o.age===56){o.a=s.pl.map(p=>[p.x,p.y]);for(const i of[0,1])if(alive(w,i))w.setFx(i,'taxa',{n:1});w.sfx('doer');}
    if(o.age===150){if(alive(w,0)&&alive(w,1))s.pl.forEach((p,i)=>{p.x=o.a[1-i][0];p.y=o.a[1-i][1];p.vx=0;p.vy=0;p.air=false;p.ang=180-p.ang;});for(const i of[0,1])w.setFx(i,'taxa',null);w.sfx('doer');}
    if(o.age>206)w.kill(o);},
  draw(g,o,I){const s=I.st,a=o.a||s.pl.map(p=>[p.x,p.y]);for(let i=0;i<2;i++){const A=a[i],B=a[1-i],d=B[0]>A[0]?1:-1;let x,y,r=0,own=false;if(o.age<56){const f=1-Math.pow(1-Math.min(1,o.age/50),2.2);x=A[0]-d*700*(1-f);y=A[1]-230*(1-f)*(1-f);r=d*.1*(1-f);}else if(o.age<150){const f=ease(cl((o.age-62)/82));own=true;x=A[0]+(B[0]-A[0])*f;y=A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*(i?260:130);r=-Math.cos(f*Math.PI)*.3*d*Math.sin(f*Math.PI);}else{const f=(o.age-150)/56;x=B[0]+d*900*f*f;y=B[1]-200*f*f;r=-d*.16*f;}
      castShadow(g,x,Math.min(gnd(I.V,clamp(x,0,1399)),y+260)+3,210,90);g.save();g.translate(x,y+2);g.rotate(r);g.save();g.scale(d,1);spr(g,'ligvogn',0,-66,290,170,q=>{q.translate(0,66);vognTegn(q);});
      for(const q of[-78,80]){g.save();g.translate(q,-12);g.rotate(o.age*.12);spr(g,'vognhjul',0,0,60,60,h=>{old(h,ellP(0,0,20),'#1e1f22',[-22,-22,44,44],{s:6,k:2});old(h,ellP(0,0,9),RUST,[-10,-10,20,20],{s:3,k:3,lw:1.8});for(let i=0;i<4;i++)h.fillRect(-1+Math.cos(i*1.57)*5,-1+Math.sin(i*1.57)*5,2,2);});g.restore();}
      if(own){g.save();g.beginPath();g.rect(-104,-104,80,41);g.clip();g.translate(-64,-60);g.scale(.62,.62);g.scale(d,1);const p=s.pl[i];drawPot(g,p.pot,{p,i,ang:90,hp:p.hp/p.max,side:i,t:0,mood:'o',cosy:0});g.restore();}g.restore();g.restore();}}};

// ===== 8. ELEVATOREN =====
EVENTS.elevator={n:'Elevatoren er kommet',d:'Den øverste skal ned, og den nederste skal op. Står I lige højt, klemmer den jer begge',tier:1,lv:2,
  make(){return{x:0};},
  run(w){w.sfx('elevator');w.pr.push({k:'elevator',x:700,y:420,age:0});},
  warn(g,ev,I){const s=I.st,d=s.pl[1].y-s.pl[0].y;s.pl.forEach((p,i)=>{if(p.hp<=0)return;const v=Math.abs(d)<12?0:(d>0)===(i===0)?1:-1,y=p.y+3;g.save();g.setLineDash([16,10]);streg(g,P2(`M${p.x-50} ${y} H${p.x+50}`),I);g.restore();tag(g,I,p.x+(p.x<700?1:-1)*(46+24/I.cam.z),p.y-40,v>0?'↓':v<0?'↑':'=',0,22);});}};
PROJ.elevator={step(w,o){const s=w.st,co=s.coffee;if(o.age===50){const d=s.pl[1].y-s.pl[0].y;o.eq=Math.abs(d)<12;o.up=d>0?1:0;o.mv=clamp(Math.abs(d),54,105);o.b=s.pl.map(p=>[p.x,p.y]);w.sfx('doer');if(o.eq)for(const i of[0,1]){w.hurt(i,6,-1);w.knock(i,0,-150);}}
    if(!o.eq&&(o.age===66||o.age===84||o.age===102)){const k=(o.age-66)/18+1,u=s.pl[o.up],n=s.pl[1-o.up];if(u.hp>0){const y=o.b[o.up][1]-o.mv*k/3;w.op(1,o.b[o.up][0],y+34,33);if(Math.abs(u.x-o.b[o.up][0])<34){let q=0;while(w.hit3(u.x,u.y)&&q++<90)u.y--;u.vx=0;u.vy=0;}}
      if(n.hp>0){const y=Math.min(o.b[1-o.up][1]+o.mv*k/3,co-46);w.op(0,o.b[1-o.up][0],y-40,42);}w.sfx('ryk');}
    if(o.age===116)w.sfx('ding');if(o.age>166)w.kill(o);},
  draw(g,o,I){const s=I.st,ud=ease(cl((o.age-132)/32)),lk=ease(cl(o.age/44))*(1-ease(cl((o.age-114)/20)));s.pl.forEach((p,i)=>{if(p.hp<=0)return;const up=o.up===i,v=o.eq?0:o.b?(up?-1:1):0,inn=ease(cl(o.age/28));castShadow(g,p.x,p.y+4,124,110*inn*(1-ud));g.save();g.beginPath();g.rect(p.x-90,p.y-220,180,227);g.clip();g.translate(p.x,p.y+6+190*(1-inn)+190*ud);
      spr(g,'skakt',0,-70,150,200,q=>{q.translate(0,70);old(q,P2('M-64 2 L-62 -128 L63 -124 L64 2 L49 2 L48 -110 L-48 -111 L-50 2 Z'),JERN,[-66,-130,132,134],{s:4,k:3,lw:3});old(q,P2('M-38 -156 L37 -153 L36 -124 L-37 -126 Z'),'#1c1e20',[-40,-158,80,36],{s:4,k:2});for(const[x,y]of[[-55,-116],[55,-112],[-56,-60],[56,-58],[-56,-8],[57,-8]]){q.fillStyle=INKD;q.beginPath();q.arc(x,y,2.4,0,7);q.fill();}});
      // saksegitter
      const w0=48*lk;if(w0>3)for(const k of[-1,1]){const pth=new Path2D(),n=3;for(let c=0;c<n;c++)for(let r=0;r<6;r++){const x0=k*(48-w0*c/n),x1=k*(48-w0*(c+1)/n),y=-106+r*18;pth.moveTo(x0,y);pth.lineTo(x1,y+18);pth.moveTo(x1,y);pth.lineTo(x0,y+18);}inkLine(g,pth,4.4,INKD);inkLine(g,pth,2,'#7d6b58');inkLine(g,P2(`M${k*(48-w0)} -108 V2`),6,INKD);inkLine(g,P2(`M${k*(48-w0)} -108 V2`),3,'#8d8a80');}
      g.fillStyle='#c9a05a';g.font='800 19px '+FIG;g.textAlign='center';const et=Math.min(13,Math.floor(o.age/10));g.fillText(o.eq?'-':v<0?'↑ '+et:v>0?'↓ −'+et:'·',0,-133);g.restore();});}};

// ===== 9. TAPETET =====
STATUS.kram={n:'Holdt af tapetet',body(){return true;},turn(w,i){delete w.st.pl[i].fx.kram;}};
EVENTS.tapet={n:'Tapetet rækker ud',d:'Det henter jer begge ind midt på kagen. Gør klar til at skyde på nært hold',tier:2,lv:3,m:2,
  make(){return{x:0};},
  run(w){w.sfx('tapet');w.pr.push({k:'tapet',x:700,y:300,age:0});},
  warn(g,ev,I){const a=I.toWorld(0,0).x,b=I.toWorld(I.vw,0).x;for(const s of[-1,1]){const x=s<0?a:b,y=330;arm(g,I,[x+s*90,y+60],[x-s*70,y-60],[x-s*(104+Math.sin(I.A*.6+s)*8),y+6],s,.1);}for(const s of[-1,1]){const x=700+s*125,y=gnd(I.V,x);streg(g,P2(`M${x-34} ${y} H${x+34}`),I);}tag(g,I,700,Math.min(I.V.topAt(700)+48,700),'Her sættes I ned');}};
// arm af tapet: stribet papir med flænger, lange fingre. Farven tages fra væggen, så den hører til
function arm(g,I,A,C,B,s,cur){const p=palOf(I.st),q=P2(`M${A[0]} ${A[1]} Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`),wl=hexrgb(p.wall)?p.wall:'#6a6048',mt=hexrgb(p.mot)?p.mot:'#5a5240',c=dk(shade(wl,.14),.12),m=dk(mt,.2);g.save();g.lineCap='butt';g.lineJoin='round';const L=(col,w,y)=>{g.save();g.translate(0,y);g.strokeStyle=col;g.lineWidth=w;g.stroke(q);g.restore();};L(INKD,50,0);L(c,44,0);g.setLineDash([17,17]);L(m,44,0);g.setLineDash([]);L('rgba(13,14,18,.3)',26,10);L('rgba(13,14,18,.4)',13,16);g.setLineDash([3,21,2,34]);L('rgba(13,14,18,.65)',44,0);g.restore();
  const an=Math.atan2(B[1]-C[1],B[0]-C[0]);g.save();g.translate(B[0],B[1]);g.rotate(an);
  for(let i=0;i<5;i++){const y=-24+i*12,l=[52,74,82,72,46][i],cc=(cur||0)*(14+i*3);const f=P2(`M2 ${y-6} L${l*.45} ${y-7+cc*.3} L${l*.52} ${y-5+cc*.35} L${l} ${y-1+cc} L${l+3} ${y+3+cc} L${l*.5} ${y+7+cc*.4} L2 ${y+7} Z`);fl(g,f,c,4,2.4);inkLine(g,P2(`M${l*.47} ${y-6+cc*.3} q3 5 0 11 M${l*.76} ${y-3+cc*.65} q2 4 0 7`),1.3,INKD);}
  fl(g,P2('M-14 -28 Q8 -36 20 -26 L24 30 Q4 40 -14 28 Z'),c,9,2.8);inkLine(g,P2('M-6 -18 L10 -10 M-8 4 L12 2 M-4 20 L10 16'),1.3,INKD);g.restore();}
PROJ.tapet={step(w,o){const s=w.st;if(o.age===56){const L=s.pl[0].x<=s.pl[1].x?0:1;o.a=s.pl.map(p=>[p.x,p.y]);o.b=s.pl.map((p,i)=>{const k=i===L?-1:1;if(Math.abs(p.x-700)<160)return null;for(let q=125;q<Math.abs(p.x-700)-20;q+=10){const x=700+k*q,y=top3(w,x);if(y<s.coffee-34)return[x,y-1];}return null;});for(const i of[0,1])if(o.b[i]&&alive(w,i))w.setFx(i,'kram',{n:1});w.sfx('tag');}
    if(o.age>56&&o.age<152)for(const i of[0,1])if(o.b[i]&&alive(w,i)){const p=s.pl[i],f=(o.age-56)/96,e=f*f*(3-2*f);p.x=o.a[i][0]+(o.b[i][0]-o.a[i][0])*e;p.y=o.a[i][1]+(o.b[i][1]-o.a[i][1])*e-dsin(f*PI)*110;}
    if(o.age===152)for(const i of[0,1])if(o.b[i]&&alive(w,i)){const p=s.pl[i];p.x=o.b[i][0];p.y=o.b[i][1];p.vx=p.vy=0;w.setFx(i,'kram',null);}
    if(o.age>205)w.kill(o);},
  draw(g,o,I){const s=I.st,A=I.toWorld(0,0).x,B=I.toWorld(I.vw,0).x;s.pl.forEach((p,i)=>{const k=o.a?(o.a[i][0]<=o.a[1-i][0]?-1:1):(p.x<=s.pl[1-i].x?-1:1),x0=(k<0?A-60:B+60),inn=ease(cl(o.age/54)),ud=ease(cl((o.age-158)/46)),f=inn*(1-ud),tx=p.x+k*22,ty=p.y-58,bx=x0+(tx-x0)*f,by=250+(ty-250)*f;arm(g,I,[x0,300],[(x0+bx)/2,by-190],[bx,by],k,o.age>50&&o.age<152?1:.1);});}};

// ===== 10. DEN BLINDE (findes først efter 9 kampe) =====
EVENTS.blind={n:'Noget blindt lytter',d:'Den hører jeres skud. Den, der skyder med MEST kraft, bliver fundet. Skyd stille',tier:2,lv:3,m:9,
  make(){return{x:700};},
  run(w){const s=w.st,d=s.pl[0].pow-s.pl[1].pow;w.sfx('blind');w.pr.push({k:'blind',x:700,y:260,age:0,tg:Math.abs(d)<3?2:d>0?0:1});},
  warn(g,ev,I){const t=I.toWorld(0,I.area.t).y,s=I.st,d=s.pl[0].pow-s.pl[1].pow;g.save();g.translate(700+Math.sin(I.A*.5)*24,t+20);blindTegn(g,Math.sin(I.A*.7)*.12,0,.0,t);g.restore();s.pl.forEach((p,i)=>{if(p.hp>0)tag(g,I,p.x,p.y-76-66/I.cam.z,(Math.abs(d)<3?'Lige højlydt ':(d>0)===(i===0)?'Højest ':'Stille ')+Math.round(p.pow));});}};
function blindTegn(g,rot,gab){ // hoved, der hænger nedad fra origo; ingen øjne, kun ører
  g.save();g.rotate(rot);for(const s of[-1,1]){g.save();g.scale(s,1);spr(g,'bore',76,24,120,150,q=>{q.translate(-76,-24);old(q,P2('M34 0 C46 -46 112 -44 114 6 C116 52 82 92 58 84 C40 78 56 56 44 40 Z'),'#8d6f66',[30,-40,90,130],{s:16,k:1.4,seed:6});inkLine(q,P2('M54 4 C64 -18 96 -14 94 10 C92 36 78 50 70 62 M62 16 Q78 10 78 26 Q76 36 66 38'),2.2,INKD);q.fillStyle=INKD;q.beginPath();q.ellipse(64,26,5,8,.3,0,7);q.fill();});g.restore();}
  g.fillStyle=INKD;g.fill(P2(`M-34 60 H34 L24 ${104+gab*46} Q0 ${116+gab*50} -24 ${104+gab*46} Z`));for(let i=0;i<6;i++){const x=-26+i*9;fl(g,P2(`M${x} 74 h8 l-1 ${14+(i*5)%7} q-3 4 -6 0 z`),'#b9ab7f',2,1.4);}
  g.save();g.translate(0,gab*44);spr(g,'bkaebe',0,104,100,60,q=>{q.translate(0,-104);old(q,P2('M-32 82 L-20 94 L20 94 L33 82 Q28 118 0 124 Q-28 118 -32 82 Z'),'#9b8374',[-36,78,72,50],{s:9,k:1.6});for(let i=0;i<4;i++)old(q,P2(`M${-17+i*9} 95 h7 l-1 -${10+i%2*3} h-5 z`),'#a89a70',[-20,80,40,18],{s:1.6,k:0,lw:1.2});});g.restore();
  spr(g,'bhoved',0,14,130,190,q=>{q.translate(0,-14);const p=P2('M-40 6 C-52 -40 -34 -76 0 -76 C34 -76 52 -38 40 8 L34 78 Q0 90 -34 78 Z');old(q,p,'#a58b7c',[-54,-78,108,166],{s:20,k:1.2,seed:12});inkLine(q,P2('M-30 6 Q-18 -4 -8 8 M10 8 Q20 -4 31 6 M-28 14 Q-18 20 -9 14 M10 14 Q20 20 28 14 M-20 -50 Q0 -60 22 -48 M-24 -34 Q0 -44 26 -32'),1.8,'#3a2a26');q.fillStyle=INKD;q.fill(P2('M-9 40 Q-5 32 -2 42 Z M9 40 Q5 32 2 42 Z'));inkLine(q,P2('M-18 7 V19 M-24 5 V17 M20 6 V18 M26 5 V16'),1.4,'#2a2022');});g.restore();}
PROJ.blind={step(w,o){const s=w.st;if(o.age===96){o.px=s.pl.map(p=>[p.x,p.y]);w.sfx('bid');w.em('shake',{n:5});for(let i=0;i<2;i++)if(o.tg===2||o.tg===i){w.hurt(i,o.tg===2?6:12,-1);w.knock(i,0,-110);}}if(o.age===100&&o.tg===2)w.em('toast',{t:'Lige højlydte. Den fandt jer begge.'});if(o.age>160)w.kill(o);},
  draw(g,o,I){const s=I.st,top=I.toWorld(0,I.area.t).y-120;for(let i=0;i<2;i++){if(o.tg!==2&&o.tg!==i)continue;const p=s.pl[i],soeg=ease(cl(o.age/60)),ned=ease(cl((o.age-60)/34)),ud=ease(cl((o.age-108)/50)),x=700+(p.x-700)*soeg*(1-ud*.6),y0=top+150,y=(y0+(p.y-190-y0)*ned)*(1-ud)+(top-160)*ud+(o.age<60?0:0),sx=700,h=P2(`M${sx} ${top-60} C${sx} ${(top+y)/2} ${x+(sx-x)*.2} ${y-240} ${x} ${y-60}`);
    g.save();g.lineCap='round';g.strokeStyle=INKD;g.lineWidth=46;g.stroke(h);g.strokeStyle='#8a7265';g.lineWidth=40;g.stroke(h);g.save();g.translate(9,4);g.strokeStyle='rgba(13,14,18,.38)';g.lineWidth=20;g.stroke(h);g.restore();g.setLineDash([3,15]);g.lineCap='butt';g.strokeStyle='rgba(13,14,18,.5)';g.lineWidth=38;g.stroke(h);g.restore();
    g.save();g.translate(x,y);blindTegn(g,o.age<60?Math.sin(o.age*.08)*.22:0,ease(cl((o.age-70)/22))*(1-cl((o.age-96)/8)));g.restore();}}};

// ===== 11. DEN TREDJE (findes først efter 14 kampe) =====
EVENTS.ekko={n:'Der står en tredje på kagen',d:'Den gør jeres sidste skud efter, med samme vinkel og kraft. Skyd jorden væk under den',tier:2,lv:3,m:14,
  make(w){const s=w.st;let x=700;for(const d of[0,-50,50,-100,100,-150,150]){const q=700+d;if(w.topAt(q)<s.coffee-50&&s.pl.every(p=>Math.abs(p.x-q)>110)){x=q;break;}}return{x,y:w.topAt(x)};},
  run(w,ev){if(!w.solid(ev.x,ev.y+6)){w.em('toast',{t:'Den tredje er væk. Tror du.'});w.pr.push({k:'intet',x:ev.x,y:ev.y,age:0});return;}w.sfx('ekko');w.pr.push({k:'ekko',x:ev.x,y:ev.y,age:0,s:w.st.pl.map(p=>[p.ang,p.pow])});},
  warn(g,ev,I){if(!I.V.solid(ev.x,ev.y+6))return;castShadow(g,ev.x,ev.y,46,70);g.save();g.translate(ev.x,ev.y+1);tredje(g,I.st.pl[I.st.who].ang,0);g.restore();tag(g,I,ev.x,ev.y-92-10/I.cam.z,'Den gør jer efter');}};
function tredje(g,ang,f){g.save();g.scale(1.15,1.15);const a=ang*Math.PI/180;g.save();g.translate(0,-26);g.rotate(-a);spr(g,'3tud',22,0,70,40,q=>{q.translate(-22,0);old(q,P2('M8 -8 L38 -5 L42 -8 L42 7 L38 5 L8 9 Z'),'#a19a86',[6,-10,38,20],{s:4,k:2,lw:2});});g.restore();
  spr(g,'3krop',0,-26,110,90,q=>{q.translate(0,26);old(q,P2('M-21 0 C-35 -10 -34 -42 -16 -47 L17 -47 C34 -41 35 -10 21 0 Z'),'#b3ab97',[-36,-50,72,52],{s:12,k:2,gap:3});old(q,P2('M-15 -47 L-9 -56 L10 -55 L16 -47 Z'),'#8d8674',[-17,-58,36,14],{s:4,k:1});inkLine(q,crackP(8,-46,38,5,1.8),1.7,INKD);inkLine(q,P2('M-31 -36 Q-46 -34 -40 -20 Q-36 -10 -28 -12'),7,INKD);inkLine(q,P2('M-31 -36 Q-46 -34 -40 -20 Q-36 -10 -28 -12'),3.6,'#8d8674');hul(q,-10,-28,5.5,7,0,0,.24);hul(q,9,-29,6.5,6,0,0,.2);inkLine(q,P2('M-9 -13 Q0 -10 10 -14'),1.8,INKD);for(let i=0;i<5;i++)inkLine(q,P2(`M${-7+i*3.6} -15 v5`),1.2,INKD);});g.restore();}
PROJ.ekko={step(w,o){for(const i of[0,1])if(o.age===60+i*56){const a=rad(o.s[i][0]),v=o.s[i][1]/100*VMAX;w.sfx('voks');w.em('puff',{x:o.x+dcos(a)*46,y:o.y-30-dsin(a)*46,n:5,col:['#3a3836','#8d8a86'],sp:60,o:{r:7,g:-30,l:1.3}});w.pr.push({k:'ekkoskud',own:-1,x:o.x+dcos(a)*46,y:o.y-30-dsin(a)*46,vx:dcos(a)*v,vy:-dsin(a)*v,age:0});}
    if(o.age>150)w.kill(o);},
  draw(g,o,I){const i=o.age<60+28?0:1,ud=ease(cl((o.age-122)/28)),p=o.s[0][0],q=o.s[1][0],an=o.age<60?90+(p-90)*ease(cl(o.age/40)):p+(q-p)*ease(cl((o.age-72)/32));g.save();g.globalAlpha=1-ud;castShadow(g,o.x,o.y,46,70);g.translate(o.x,o.y+1+ud*30);tredje(g,an);g.restore();}};
PROJ.ekkoskud={step(w,o){w.fall(o);const n=4;for(let i=0;i<n;i++){o.x+=o.vx*DT/n;o.y+=o.vy*DT/n;if(w.solid(o.x,o.y)||w.potHit(o,5)>=0){w.boom(o.x,o.y,32,12,-1,.6,'voks');w.kill(o);return;}}if(o.y>w.st.coffee){w.em('splash',{x:o.x,y:w.st.coffee});w.kill(o);}if(o.age>260||o.x<-300||o.x>W+300)w.kill(o);},
  draw(g,o){g.translate(o.x,o.y);g.rotate(Math.atan2(o.vy,o.vx));const p=P2('M11 0 C10 11 -6 10 -30 0 C-6 -10 10 -11 11 0 Z');fl(g,p,'#2c2b2e',5);g.fillStyle='#cfd0bd';g.fillRect(2,-4,2.4,2.4);g.fillRect(2,2,2.4,2.4);}};

// ---------- roll-over: hvad er det, jeg peger på? ----------
HOOK.tip=HOOK.tip||[];
HOOK.tip.push((x,y,I)=>{const e=I.st.ev;if(!e||!EVENTS[e.k])return null;const E=EVENTS[e.k],w=I.V,hit=[];const n=(X,Y,R,t,s)=>{const d=dist(x,y,X,Y);if(d<R)hit.push({t,x:s,r:d});};
  if(e.k==='lys'){for(const c of e.c)if(candUp(w,c))n(c.x,c.y-40,48,'Et vågent lys','Det skyder om lidt på et af de to mærker. Skyd det ned, eller flyt dig.');for(const t of e.tg)n(t.x,t.y-24,46,'Mærket','Her rammer lysene. De sigter efter, hvor nogen stod, ikke hvor de står.');}
  if(e.k==='bus')for(const s of e.sk)n(s,gnd(w,s)-60,80,'Læskur, linje 13','Står du herinde, når den kommer, rører den dig ikke.');
  if(e.k==='optog')e.x.forEach((g,i)=>n(g+(g<700?62:-62),gnd(w,g)-50,66,'Gravsten: '+I.st.pl[i].name,'Graven åbner sig her om lidt. Stå et andet sted.'));
  if(e.k==='mund')n(700,Math.min(w.topAt(700),720)+30,130,'Biddet','Alt inden for stregen forsvinder. Du bliver trukket herhen.');
  if(e.k==='oje')n(700,EY,190,'Øjet','Det leder efter den, der står højest. Det rammer altid.');
  if(e.k==='protese')for(const g of e.xs)n(g,gnd(w,g)-10,50,'Her falder et sæt tænder','De kravler hen til den nærmeste. Tre bid er det meste, du kan få.');
  if(e.k==='tapet')for(const s of[-1,1])n(700+s*125,gnd(w,700+s*125),60,'Her sætter tapetet dig ned','I kommer til at stå helt tæt.');
  if(e.k==='blind')n(700,I.toWorld(0,I.area.t).y+40,120,'Den blinde','Den husker kun jeres sidste skud. Den med mest kraft bliver fundet.');
  if(e.k==='ekko')n(e.x,e.y-26,54,'Den tredje','Ingen har inviteret den. Den skyder præcis, som I gjorde sidst.');
  if(!hit.length){const p=I.st.pl.find(p=>dist(x,y,p.x,p.y-24)<34);if(p)return null;return null;}
  return hit.sort((a,b)=>a.r-b.r)[0];});
}
