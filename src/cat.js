// ===== KATTEN (v3: FORFALD) =====
// Noget stort og magert sidder bag kagen. Det meste af tiden sidder den helt stille; kun øjnene følger med, langsomt.
// Påfund vælges deterministisk ud fra st (kampens frø, runde, tur, antal kampe), så begge telefoner ser det samme, og de spørger SCENE om lov.
// Test: CAT.force='mund' (evt. CAT.at=3.2 fryser i det sekund). CAT.force='stille' slår påfund fra.
// Lokale koordinater: hovedets midte i (0,0) = verden (700+parallakse, 272+løft).
var CAT;
{
const FUR='#1f1c22',FL='#3b3740',FD='#0c0b0e',HAIR='#5c5660',SK='#6f5752',SKL='#947a6d',SKD='#3a2b2d',BONE='#d8cdb0',BM='#a4967a',BD='#5a4e40',GUM='#54262c',HUL='#090709',TRAAD='#c9bb94',HALM='#8f7f48',RUST='#c4552c',GLOED='#e9e2b4';
const C=Math.cos,S=Math.sin,PI2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=f=>{f=cl(f);return f*f*(3-2*f);};
const env=(t,a,u,b,n)=>t<b?ez((t-a)/u):1-ez((t-b)/n); // op fra a på u sek., ned fra b på n sek.
const play=n=>{try{snd.sfx(n);}catch(e){}};

// ---------- pels, hud og knogle (dyrt, bages altid med spr) ----------
// lukket kontur gennem punkter [x,y,pels 0-1], med totter der hænger nedad
function pelsP(pts,seed,len=9,gap=7){const q=lrand(seed),n=pts.length,a=[];for(let i=0;i<n;i++){const p0=pts[(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n],m=Math.max(2,Math.round(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/gap)),u=[.25,1.2,.6,1.5,.4,.9][Math.floor(q()*6)],f1=(p1[2]??1)*u,f2=(p2[2]??1)*u;
    for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t3),x=f(0),y=f(1),d=j=>.5*((p2[j]-p0[j])+2*(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t+3*(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t2);
      let tx=d(0),ty=d(1);const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;a.push([x+(q()-.5),y+(q()-.5)]);const h=(f1+(f2-f1)*t)*len*(.25+q()*q()*1.5);if(h>1.2)a.push([x+ty*h+tx*h*.5,y-tx*h+Math.abs(ty)*h*.7+ty*h*.4]);}}
  return polyP(a);}
// hårstrøg: tynde, ujævne, lysest oppe til venstre
function haar(d,p,[x,y,w,h],flow,n,seed,lys=1){const q=lrand(seed);d.save();d.clip(p);d.lineCap='round';for(let i=0;i<n;i++){const X=x+q()*w,Y=y+q()*h,a=flow(X,Y)+(q()-.5)*.7,l=5+q()*14,u=1-((X-x)/w*.62+(Y-y)/h*.38),r=q();d.strokeStyle=r<u*.42*lys?HAIR:r<u*.9*lys?FL:FD;d.lineWidth=.5+q()*1.2;d.beginPath();d.moveTo(X,Y);d.quadraticCurveTo(X+C(a)*l*.6+q()*3,Y+S(a)*l*.5,X+C(a)*l,Y+S(a)*l);d.stroke();}d.restore();}
function masse(d,p,bb,flow,n,seed,o={}){ink(d,p,o.c||FUR,{lw:o.lw||4,s:o.s??16,hi:o.hi??3,dark:o.dark||FD,light:o.light||HAIR,ink:'#050406'});haar(d,p,bb,flow,n,seed,o.lys);inkLine(d,p,o.lw||3.4,'#050406');}
// skaldet plet: gammel hud, rynker, takket kant
function hud(d,pts,seed,o={}){const p=rough(pts,seed,2.4),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x=Math.min(...xs)-4,y=Math.min(...ys)-4,w=Math.max(...xs)-x+4,h=Math.max(...ys)-y+4,bb=[x,y,w,h];
  d.save();d.fillStyle=o.c||SKD;d.fill(p);d.clip(p);d.translate(-w*.13,-h*.12);d.fillStyle=o.l||SK;d.fill(p);d.restore();hatch(d,p,'rgba(16,8,10,.7)',o.gap||5,o.ang??1.1,bb,1.2,seed);if(o.grime!==0)grime(d,p,seed+3,.5,bb);inkLine(d,p,2.2,'#0a0709');return p;}
// sting med gammel tråd langs en linje af punkter
function sting(d,pts,seed,w=7){const q=lrand(seed);inkLine(d,polyP(pts,false),2.4,HUL);for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/9)),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;for(let k=0;k<n;k++){const f=(k+.5)/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,u=w*(.6+q()*.7),v=(q()-.5)*5;const p=polyP([[x-nx*u+v,y-ny*u],[x+nx*u,y+ny*u+v]],false);inkLine(d,p,3.4,HUL);inkLine(d,p,1.7,TRAAD);}}}
const halm=(d,x,y,a,n,seed)=>{const q=lrand(seed);for(let i=0;i<n;i++){const b=a+(q()-.5)*1.3,l=9+q()*17,p=polyP([[x+q()*5,y+q()*5],[x+C(b)*l*.6,y+S(b)*l*.6],[x+C(b+.3)*l,y+S(b+.3)*l]],false);inkLine(d,p,3,HUL);inkLine(d,p,1.4,i%3?HALM:TRAAD);}};
const ben=(d,p,s=6,lw=2.6)=>ink(d,p,BONE,{lw,s,hi:0,mid:true,midc:BM,dark:BD});

// ---------- hoved ----------
const HOVED=[[-30,-92],[0,-97],[34,-93],[62,-74],[80,-40],[92,-10],[82,14,.5],[56,36,.3],[50,64],[36,88],[0,104],[-36,90],[-52,62],[-54,36,.3],[-84,16,.5],[-90,-8],[-76,-44],[-58,-78]];
const flowH=(x,y)=>Math.atan2(y+30,x*1.1)*.75+.5;
function oere(d,s){d.save();d.scale(s,1);const p=s>0?pelsP([[-24,50],[-16,4],[14,-58,.4],[30,-94,.2],[37,-88,.2],[42,-40,.5],[46,8],[42,44]],7,7):pelsP([[-24,50],[-18,6],[4,-40,.4],[16,-72,.2],[22,-58,.1],[17,-36,.1],[31,-30,.1],[34,-52,.1],[42,-26,.4],[47,12],[42,44]],8,7);
  masse(d,p,[-34,-100,90,160],()=>1.9,150,21);hud(d,s>0?[[-8,34],[4,0],[27,-66],[33,-30],[33,30]]:[[-8,34],[0,2],[14,-34],[26,-14],[34,8],[32,32]],s>0?5:9,{gap:4,ang:1.3,l:'#54403e'});inkLine(d,P2('M6,28L18,-22M16,30L24,-10M-6,38q6,-16 10,-22'),2,FD);if(s<0)sting(d,[[-14,26],[4,18],[24,24]],4,6);d.restore();}
function hovedArt(d,m){const p=pelsP(HOVED,3,8,5);masse(d,p,[-110,-110,220,230],flowH,900,11,{s:22});d.save();d.clip(p);
  // indfaldne tindinger og kinder
  d.fillStyle='rgba(4,3,5,.75)';d.fill(rough([[-84,10],[-58,18],[-46,48],[-62,60],[-80,34]],4,3));d.fill(rough([[92,6],[62,18],[48,46],[60,64],[88,34]],5,3));d.fill(rough([[78,-60],[56,-46],[60,-28],[86,-20]],6,3));
  inkLine(d,P2('M-14,-52Q0,-46 13,-53M-17,-42Q-2,-34 16,-43M-9,-64Q1,-59 10,-65M-70,8Q-56,24 -50,46M74,6Q58,24 52,44'),2.2,'#050406');d.restore();
  hud(d,[[12,-94],[40,-88],[58,-66],[50,-48],[26,-56],[8,-74]],12,{ang:.5});inkLine(d,crackP(22,-82,34,5,.8),1.8,HUL);
  sting(d,[[-6,-94],[-10,-74],[-22,-58],[-60,-46]],6);halm(d,-20,-60,2,4,3);
  if(m>=2){sting(d,[[60,-28],[74,-6],[70,18]],9,6);}
  if(m>=3){hud(d,[[-86,-14],[-66,-18],[-58,4],[-66,22],[-84,18]],15,{ang:.2,l:SKL});}
  inkLine(d,p,2.6,'#050406');}
// øjenhule: ligger alene, så hovedet kan dreje sig
function huleArt(d,s){d.save();d.scale(s,1);const p=rough([[-27,-6],[-14,-19],[8,-18],[25,-4],[20,13],[2,19],[-19,12]],s>0?2:5,2.2);d.fillStyle='#120e11';d.fill(rough([[-36,-10],[-16,-27],[10,-25],[33,-9],[27,20],[3,31],[-25,20]],s+7,3));d.fillStyle=HUL;d.fill(p);hatch(d,rough([[-33,2],[-20,14],[2,20],[25,10],[30,4],[24,22],[3,30],[-23,21]],3,2),SK,4.4,1.45,[-36,0,72,34],1,s+5);
  inkLine(d,P2('M-24,17Q0,31 24,15M-18,24Q0,35 17,25'),2.6,'#050406');d.restore();}
// overmund: skaldet snude med for lange kinder; kæben ligger bagved og kan synke
const SNUDE=[[-20,6,0],[0,1,0],[21,7,0],[32,26,.3],[52,40,.6],[70,52,.4],[66,61,0],[36,68,0],[4,73,0],[-34,68,0],[-64,59,0],[-69,51,.4],[-51,39,.6],[-31,25,.3]];
function snudeArt(d){const p=pelsP(SNUDE,17,6,6);d.save();d.shadowColor='#000';ink(d,p,SK,{lw:3,s:13,hi:0,mid:true,midc:'#55403e',dark:SKD,ink:'#050406'});d.restore();hatch(d,p,'rgba(14,7,9,.72)',5.5,.35,[-74,0,148,78],1.2,6);d.save();d.clip(p);haar(d,p,[-76,20,40,50],()=>2.5,70,3);haar(d,p,[36,20,40,50],()=>.7,70,4);d.restore();
  inkLine(d,P2('M-24,14Q-40,34 -60,46M25,15Q40,34 60,46M-15,30Q-22,46 -40,58M16,31Q24,46 42,58M-60,40q-8,4 -13,11M61,41q8,4 12,11'),2,'#120b0d');
  // næsen: tør og revnet
  ink(d,rough([[-16,10],[0,6],[17,11],[11,24],[2,30],[-10,24]],8,1.4),'#2a1d20',{lw:2.4,s:5,hi:1.5,light:'#5f4a48',dark:'#120b0e',ink:'#050406'});inkLine(d,P2('M-9,20q4,-6 7,-1M10,20q-4,-6 -6,-1M3,8l-3,8l4,7M1,30L3,70'),2.2,'#050406');
  d.fillStyle='#120b0d';for(const[x,y]of[[-34,44],[-44,52],[-28,54],[36,45],[46,52],[30,55]]){d.beginPath();d.arc(x,y,1.9,0,7);d.fill();}
  for(const q of['M-36,46Q-84,34 -118,52','M-42,53Q-92,56 -126,82L-120,92','M38,46Q82,30 104,34L113,24','M44,53Q90,62 112,94'])inkLine(d,P2(q),1.5,'#a59c8c');}
function kaebeArt(d){const p=pelsP([[-60,54,0],[0,64,0],[62,55,0],[54,78],[32,100],[2,108],[-30,100],[-52,78]],23,9,6);masse(d,p,[-70,50,140,70],(x)=>1.57+x*.004,220,9,{s:12});inkLine(d,P2('M-18,88Q0,96 20,87'),2,'#050406');}
// menneskelige tænder i række. f: 1 = overmund (hænger ned)
function taenderArt(d,f,ks){const q=lrand(f>0?3:8);if(!ks){d.fillStyle=GUM;d.fill(rough(f>0?[[-64,-16],[64,-16],[62,2],[0,7],[-62,2]]:[[-54,0],[0,-5],[54,0],[50,20],[-50,20]],3,1.5));}else for(const s of[-1,1])ink(d,f>0?rough([[s*38,-6],[s*50,-5],[s*47,22],[s*43,40],[s*38,18]],4,.8):rough([[s*44,4],[s*54,3],[s*50,-30]],4,.8),'#b3a77f',{lw:2,s:3,hi:0,dark:'#74663f'});for(let i=ks?-4:-5;i<(ks?4:5);i++){const c=Math.abs(i+.5),w=c<1?13:c<3?10.5:11.5,x=(i+.5)*(f>0?12:10.4),h=(c<1?21:c<2?17:c<3?20:14)*(f>0?1:.85)*(.88+q()*.24),y=f>0?2-c*.6:-2+c*.4,o=q()*.16-.08;d.save();d.translate(x,y);d.rotate(o);const t=rough(f>0?[[-w/2,-4],[w/2,-4],[w/2-1,h-2],[w/4,h],[-w/2+1,h-1]]:[[-w/2+1,-h],[w/2-1,-h+1],[w/2,4],[-w/2,4]],i+20,.7);ink(d,t,i===3&&f>0?'#6b5b34':'#b3a77f',{lw:1.7,s:3,hi:0,dark:'#74663f',ink:'#120a0a'});if(i%3===0)inkLine(d,crackP(0,f>0?0:-h+2,9,i+9,1.4),.9,'#4a3a22');d.restore();}}
// mundhule med tænder. o = 0..1.3. Tegnes mellem kæbe og snude
function mund(g,o,inde){const h=o*66,q=new Path2D();q.moveTo(-63,56);q.quadraticCurveTo(0,66,63,56);q.bezierCurveTo(60,64+h*.8,34,70+h*1.12,0,70+h*1.12);q.bezierCurveTo(-36,70+h*1.12,-60,64+h*.8,-63,56);g.fillStyle=HUL;g.fill(q);g.save();g.clip(q);g.fillStyle='#2a0f13';g.beginPath();g.ellipse(0,74+h*1.15,46,h*.42,0,0,7);g.fill();if(inde){g.save();inde(h);g.restore();}
  spr(g,'k3_tu',0,82+h*1.02,140,60,d=>taenderArt(d,-1));spr(g,'k3_to',0,66,150,60,d=>taenderArt(d,1));g.restore();inkLine(g,q,3,'#050406');}
// ---------- øjne: små, matte, giver lyset tilbage ----------
function oeje(g,x,y,sx,s,c,o){const L=o.look||c.look,rx=s>0?10.5:9,lid=cl(Math.max(o.lid||0,c.blink?c.blink(s):0)),rf=o.refl??c.refl;g.save();g.translate(x,y);g.scale(sx,1);if(!o.noHule)spr(g,'k3_hule'+s,0,2,80,74,d=>{d.translate(0,-2);huleArt(d,s);});
  const ex=L.x*7+s*1.5,ey=L.y*4;if(lid<.98&&!o.blind){g.save();g.beginPath();g.ellipse(ex,ey+lid*3,rx,(rx-1)*(1-lid)+.01,0,0,7);g.clip();const k=o.roed?RUST:s<0?'#8f917c':'#a9ab78';g.fillStyle=k;g.fillRect(ex-14,ey-14,28,28);g.fillStyle=o.roed?'#ffb36a':s<0?'#b4b49c':GLOED;g.globalAlpha=.25+rf*.75;g.beginPath();g.ellipse(ex-1,ey-1,rx*(.35+rf*.45),rx*(.3+rf*.45),0,0,7);g.fill();g.globalAlpha=1;if(!o.roed&&rf<.8){g.fillStyle='rgba(20,14,16,'+(s<0?.35:.8)*(1-rf)+')';g.beginPath();g.ellipse(ex,ey,2.4,rx*.8,0,0,7);g.fill();}
      g.fillStyle='rgba(9,7,9,.55)';g.fillRect(ex-14,ey-14,28,9);g.restore();}
  g.restore();}
const LYS=(g,x,y,r,k,c=GLOED)=>{if(k<=0)return;g.save();g.fillStyle=c;for(const[f,a]of[[2.6,.1],[1.7,.16]]){g.globalAlpha=a*k;g.beginPath();g.arc(x,y,r*f,0,7);g.fill();}g.restore();};
// hele hovedet. o:{a drejning (rad), open 0..1.3, lid, refl, roed, look, inde(h), blind, ben, uden:1 = kun baghoved}
function hoved(g,c,o={}){const a=o.a??c.a,ca=C(a),sa=S(a),b=o.ben??c.ben,op=o.open??c.open;if(b>=1)return kranie(g,c,o);
  for(const s of[-1,1]){const x=s*52*(.35+.65*Math.abs(ca))-sa*8;g.save();g.translate(x,-62+(s<0?4:0));g.rotate(s*.3);g.scale((.62+.38*Math.abs(ca))*1.35,1.14);spr(g,'k3_oere'+s,s*6,-22,130,180,d=>{d.translate(-s*6,22);oere(d,s);});g.restore();}
  const syn=!o.uden&&ca>-.25,mx=sa*88,ms=.34+.66*Math.max(0,ca),snude=()=>{g.save();g.translate(mx,Math.abs(sa)*-3);g.scale(ms,1);g.save();g.translate(0,op*66);spr(g,'k3_kaebe',0,80,170,80,d=>{d.translate(0,-80);kaebeArt(d);});g.restore();if(op>.015)mund(g,op,o.inde);spr(g,'k3_snude',0,44,270,120,d=>{d.translate(0,-44);snudeArt(d);});if(op<.12)hvile(g,c.m,op);g.restore();};
  if(syn&&ca<.12)snude();
  spr(g,'k3_hoved'+c.lv,0,0,240,250,d=>hovedArt(d,c.lv));
  if(!syn||ca<.3){if(ca<.3){g.save();g.beginPath();g.ellipse(0,0,86,88,0,0,7);g.clip();g.translate(-sa*-86*(ca<0?1:1),0);g.scale(cl(.3-ca,0,1),1);spr(g,'k3_bag'+(c.m>=7?1:0),0,0,180,190,d=>bagArt(d,c.m>=7));g.restore();}}
  if(syn){for(const s of[-1,1]){const t=a+s*.55,ct=C(t);if(ct>.12)oeje(g,75*S(t),-8,ct/.853,s,c,o);}if(ca>=.12)snude();}
  if(!o.uden&&!o.blind&&ca>.2){const r=o.refl??c.refl;if(r>.3)for(const s of[-1,1]){const L=o.look||c.look;LYS(g,75*S(a+s*.55)+L.x*6,-8+L.y*4,s>0?10:8,(r-.3)*1.2,o.roed?RUST:GLOED);}}}
// tænderne, der aldrig helt er dækket: én mere for hver tredje kamp
function hvile(g,m,op){const n=Math.min(6,1+Math.floor(m/3));spr(g,'k3_hv'+n,0,70,140,40,d=>{d.translate(0,-70);[[13,18],[-24,14],[25,9],[-10,20],[-41,7],[39,12]].slice(0,n).forEach(([x,h],i)=>ink(d,rough([[x-5,64-Math.abs(x)*.08],[x+5,64-Math.abs(x)*.08],[x+4,64+h-2],[x-3,64+h]],i+31,.8),['#9d9168','#7f7450','#a89c74'][i%3],{lw:1.7,s:3,hi:0,dark:'#5e5336',ink:'#120a0a'}));d.fillStyle=SKD;d.fill(P2('M-48,58Q4,64 50,58L50,64Q4,71 -48,65Z'));inkLine(d,P2('M-50,65Q4,72 52,65'),2.4,'#050406');});}
function bagArt(d,mund){d.fillStyle='rgba(4,3,5,.6)';d.fill(ellP(6,10,60,76));const p=ellP(0,0,86,90);haar(d,p,[-86,-90,172,180],()=>1.6,420,31);sting(d,[[2,-88],[-3,-50],[5,-10],[-2,34],[3,86]],14,10);hud(d,[[20,8],[44,2],[54,24],[40,46],[18,36]],18);if(mund){d.save();d.translate(-4,30);d.scale(.62,.62);d.rotate(-.08);d.fillStyle=HUL;d.fill(rough([[-70,-8],[0,-16],[70,-6],[56,18],[0,28],[-60,18]],7,3));taenderArt(d,1);d.translate(0,16);taenderArt(d,-1);d.restore();}else halm(d,2,-10,1,5,6);}
// ---------- skelettet ----------
function kranieArt(d){const p=rough([[-26,-80],[0,-84],[28,-81],[54,-64],[70,-40],[92,-8],[86,16],[62,16],[46,30],[44,48],[54,58],[30,64],[0,67],[-30,64],[-55,57],[-44,46],[-47,28],[-62,14],[-84,18],[-90,-4],[-68,-42],[-52,-66]],3,1.6);ink(d,p,BONE,{lw:3.4,s:20,hi:0,mid:true,midc:BM,dark:BD,ink:'#0a0709'});hatch(d,rough([[84,-20],[52,-70],[40,-30],[60,10],[40,30],[50,60],[90,20]],3,2),'#2a2018',4.5,.8,[30,-80,70,150],1.1,4);grime(d,p,9,1,[-90,-95,180,165]);
  for(const s of[-1,1]){const q=rough([[s*13,-6],[s*24,-30],[s*52,-34],[s*70,-12],[s*58,8],[s*26,14]],s+4,2);d.fillStyle=HUL;d.fill(q);inkLine(d,q,2.6,'#0a0709');}d.fillStyle=HUL;d.fill(rough([[-2,14],[-14,30],[-6,38],[1,33],[9,38],[14,29],[3,13]],6,1));
  inkLine(d,crackP(-20,-84,62,6,1.2),2,HUL);inkLine(d,crackP(44,-70,30,9,2),1.6,HUL);inkLine(d,P2('M-44,50q20,6 40,6M46,50q-20,6 -40,6M-66,14q8,10 16,14M68,14q-8,10 -16,14'),2,'#2a2018');}
function kraniekaebe(d){const p=rough([[-62,40],[-50,46],[-44,66],[0,76],[45,66],[52,46],[63,40],[58,76],[34,98],[0,104],[-34,98],[-56,76]],5,1.4);ben(d,p,10,3);grime(d,p,4,.8,[-64,38,130,70]);}
function kranie(g,c,o={}){const op=Math.max(.05,o.open??c.open),a=o.a??c.a;g.save();g.translate(S(a)*20,0);g.save();g.translate(0,op*50-2);spr(g,'k3_kk',0,72,150,90,d=>{d.translate(0,-72);kraniekaebe(d);});spr(g,'k3_tub',0,56,140,90,d=>taenderArt(d,-1,1));g.restore();spr(g,'k3_kranie',0,-12,200,180,d=>{d.translate(0,12);kranieArt(d);});spr(g,'k3_tob',0,60,150,100,d=>taenderArt(d,1,1));
  if(!o.blind)for(const s of[-1,1])oeje(g,s*39,-8,1,s,c,Object.assign({},o,{noHule:1,refl:o.refl??Math.max(.4,c.refl)}));g.restore();}
// ---------- kroppen: høje skulderblade, smal brystkasse, for lange arme ----------
function kropArt(d,lv,st){const bag=pelsP(st?[[-30,-30,.5],[30,-30,.5],[34,40],[60,90],[112,72],[132,120],[104,220],[74,330],[62,400],[70,450],[40,486],[-40,486],[-70,450],[-64,400],[-78,330],[-104,220],[-130,126],[-106,78],[-60,94],[-34,44]]:[[-30,-30,.5],[30,-30,.5],[34,40],[60,90],[112,72],[150,120],[160,250],[176,420],[180,540],[-180,540],[-172,420],[-158,250],[-146,126],[-106,78],[-60,94],[-34,44]],41,13,8);masse(d,bag,[-190,-34,380,594],(x,y)=>1.57-x*.003,1500,5,{s:34,lw:4.5,hi:4});
  // brystkasse: huden ligger direkte på ribbenene
  hud(d,[[-40,190],[-8,176],[30,186],[48,240],[44,330],[18,372],[-22,366],[-46,310],[-52,236]],22,{gap:6,ang:1.5});for(let i=0;i<5;i++)for(const s of[-1,1]){const y=208+i*30,p=P2(`M${s*4},${y+3}Q${s*30},${y-12} ${s*(48-i*1.5)},${y+18}`);inkLine(d,p,5,'#0d0709');d.save();d.translate(-1,-4);inkLine(d,p,2.2,SKL);d.restore();}
  sting(d,[[0,96],[-4,140],[3,196],[0,280],[-3,372]],8,10);halm(d,2,150,1.2,5,5);
  // forben: overarm ind, albue ud, lange underarme
  for(const s of[-1,1]){const p=pelsP([[s*88,120],[s*128,150],[s*140,240],[s*120,320],[s*104,st?400:430],[s*(st?100:108),st?452:540],[s*(st?72:60),st?452:540],[s*66,st?400:430],[s*78,320],[s*84,230]][s>0?'slice':'reverse'](),50+s,11,8);masse(d,p,[s>0?50:-150,110,100,440],()=>1.6,520,60+s,{s:16,lw:3.6,hi:3});}
  hud(d,[[-128,168],[-106,160],[-98,200],[-112,232],[-132,214]],30,{ang:.3});if(lv>=1)hud(d,[[96,250],[118,244],[122,290],[104,306]],33);if(lv>=2)sting(d,[[122,140],[112,180],[126,214]],3,8);}
function ribArt(d){for(let i=0;i<17;i++){const y=20+i*32;ben(d,rough([[-12,y],[12,y+1],[9,y+12],[22,y+17],[10,y+22],[12,y+27],[-12,y+26],[-10,y+20],[-22,y+16],[-9,y+11]],i+2,1),5,2.4);}
  for(let i=0;i<6;i++)for(const s of[-1,1]){const w=48+i*7-(i>4?14:0),y=176+i*34,p=P2(`M${s*10},${y}C${s*w*1.5},${y-24} ${s*w*1.6},${y+30} ${s*w*.6},${y+38}`);inkLine(d,p,13,'#0a0709');inkLine(d,p,8,s>0?BM:BONE);d.save();d.translate(1,2.6);inkLine(d,p,2.4,BD);d.restore();}
  for(const s of[-1,1]){ben(d,rough([[s*16,146],[s*70,120],[s*116,84],[s*138,130],[s*112,190],[s*84,160],[s*30,158]],s+6,2),9,3);const q=P2(`M${s*122},150L${s*134},300L${s*88},440L${s*90},540`);inkLine(d,q,22,'#0a0709');inkLine(d,q,15,s>0?BM:BONE);inkLine(d,ellP(s*133,300,9,9),4,'#0a0709');}}
const krop=(g,c)=>{g.save();g.translate(0,46);g.scale(.8,1);kropI(g,c);g.restore();},kropI=(g,c)=>c.staa?spr(g,'k3_staa',0,260,440,600,d=>{d.translate(0,-260);kropArt(d,2,1);}):c.ben>=1?spr(g,'k3_rib',0,310,400,520,d=>{d.translate(0,-310);ribArt(d);}):spr(g,'k3_krop'+Math.min(2,c.lv),0,260,440,600,d=>{d.translate(0,-260);kropArt(d,Math.min(2,c.lv));});
// halen: næsten hårløs, knækket to steder
function haleArt(d){const p=P2('M150,470C250,440 214,330 226,250C232,200 262,196 258,140C256,110 236,104 240,70');inkLine(d,p,23,'#050406');inkLine(d,p,17,SKD);d.save();d.translate(-2.5,-1.5);inkLine(d,p,8,SK);d.restore();for(const[x,y,a]of[[222,280,.1],[224,262,0],[228,240,.2],[238,214,.5],[253,190,.5],[259,164,.1],[258,142,0],[250,116,-.6],[241,94,0],[220,320,-.2],[222,346,-.2]]){d.save();d.translate(x,y);d.rotate(a);inkLine(d,P2('M-8,0Q0,4 8,-1'),1.8,'#120b0d');d.restore();}haar(d,ellP(238,60,30,34),[222,48,34,44],()=>-1.4,60,2);halm(d,240,72,-1.5,3,8);}
const hale=(g,c)=>{if(c.ben<1)spr(g,'k3_hale',216,270,160,470,d=>{d.translate(-216,-270);haleArt(d);});};
// ---------- hænder ----------
// for lange fingre; håndled i (0,0), fingrene opad
function haandArt(d,b){const F=[[-30,-12,-.5,.72],[-13,-26,-.17,1],[5,-28,.08,1.08],[22,-20,.3,.9]];for(const[x,y,r,k]of F){d.save();d.translate(x,y);d.rotate(r);d.scale(k,k);if(b){const p=P2('M0,6L-3,-34L4,-64L-2,-92');inkLine(d,p,12,'#0a0709');inkLine(d,p,7,BONE);for(const q of[-34,-64])inkLine(d,ellP(q===-34?-3:4,q,3,3),4,BM);}
      else{const p=rough([[-8,10],[-10,-24],[-13,-34],[-7,-44],[-6,-62],[-8,-70],[-3,-92],[3,-104],[6,-90],[7,-68],[6,-46],[10,-34],[7,-20],[8,10]],x+60,1.2);ink(d,p,SKD,{lw:2.8,s:5,hi:1.6,light:SKL,dark:'#1c1315',ink:'#050406'});inkLine(d,P2('M-10,-32Q-1,-28 8,-33M-9,-37Q0,-33 8,-38M-6,-66Q0,-63 6,-67'),1.6,'#0d0709');ink(d,polyP([[-3,-90],[2,-122],[5,-90]]),'#8b8268',{lw:2,s:2,hi:0,ink:'#050406'});}d.restore();}
  if(b)ben(d,rough([[-30,-16],[24,-22],[14,20],[-14,22]],4,2),7);else masse(d,pelsP([[-34,-14,.2],[-12,-28,.1],[26,-24,.2],[30,2],[18,40],[17,150],[-19,150],[-20,40]],71,8,7),[-40,-34,80,190],()=>1.6,190,8,{s:10,lw:3});}
const haand=(g,x,y,r=0,k=1,sp=1,b=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(sp*k,k);spr(g,'k3_haand'+b,0,10,150,300,d=>{d.translate(0,-10);haandArt(d,b);});g.restore();};
// hals/arm som levende rør
function roer(g,p,w,c=1){g.save();g.lineCap=g.lineJoin='round';const l=(q,k)=>{g.strokeStyle=k;g.lineWidth=q;g.stroke(p);};l(w+7,'#050406');if(c){g.lineCap='butt';for(const[u,z]of[[26,[1.5,23,2,37]],[19,[2,9,1.5,16]],[13,[3,4,2,7]]]){g.setLineDash(z);l(w+u,'#0c0b0e');}g.setLineDash([]);g.lineCap='round';}l(w,FUR);g.save();g.translate(w*.2,0);l(w*.55,FD);g.restore();g.translate(-w*.3,0);l(w*.12,FL);if(c){g.translate(w*.24,0);g.setLineDash([3,11]);l(w*.8,'rgba(92,86,96,.28)');g.lineCap='butt';g.setLineDash([5,29]);l(w*.9,'rgba(4,3,5,.75)');}g.restore();}
// tekst i skærmstørrelse
function skrift(g,c,s,x,y,px,col=BONE){const z=c.inv/c.I.cam.z;g.save();g.translate(x,y);g.scale(z,z);g.font='900 '+px+'px Figtree,sans-serif';g.textAlign='center';g.lineJoin='round';const w=g.measureText(s).width,mx=c.I.vw-28;if(w>mx)g.scale(mx/w,mx/w);g.strokeStyle='#050406';g.lineWidth=6;g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore();}
const ved=(c,t,n)=>{if(c.lp<t&&c.p>=t)play(n);}; // lyd én gang
// drej hovedet om nakken
const nakke=(g,r,x=0,y=0,k=1)=>{g.translate(x,y);g.translate(0,80);g.rotate(r);g.scale(k,k);g.translate(0,-80);smal(g);},smal=g=>g.scale(.82,1.1);
function grund(g,c,o={}){if(!o.ingenKrop){hale(g,c);krop(g,c);}g.save();nakke(g,c.r+(o.r||0),o.x||0,o.y||0,o.k||1);hoved(g,c,o);g.restore();}
const MORK=(g,k)=>{g.fillStyle='rgba(6,5,8,'+k+')';g.fillRect(-1600,-1400,3200,2600);};

// ---------- påfund: {m: kampe før det findes, v: mindste vanvid, d: varighed i sek, tip, f(g,c)} ----------
// fri(p): må løbe videre under et skud, hvis den ellers ville fryse et sted, hvor den skygger.
// Alle starter og slutter i grundstillingen. Rolig optakt, én bevægelse, pause, tilbage.
const ST={
  // --- fra starten ---
  paaskraa:{m:0,v:0,d:8,tip:'Halsen kan ikke bøje så langt. Den gør det alligevel.',f(g,c){const k=env(c.p,.3,3,5.6,2.2);ved(c,1.4,'kat_knaek');ved(c,2.6,'kat_knaek');grund(g,c,{r:k*1.42*(c.r0%2?1:-1),y:k*6,look:k>.5?{x:0,y:.1}:null,refl:c.refl+k*.4});}},
  tandsaet:{m:0,v:0,d:7.5,tip:'Den har alt for mange tænder. De ligner dine.',f(g,c){const k=env(c.p,.4,2.8,5.2,2);ved(c,1,'kat_gab');grund(g,c,{open:Math.max(c.open,k*.62),look:k>.4?{x:0,y:0}:null});}},
  nakken:{m:0,v:0,d:9.5,tip:'Kroppen sidder, som den plejer. Hovedet gør ikke.',f(g,c){const p=c.p,a=p<5.6?ez((p-.4)/3.6)*Math.PI:Math.PI+ez((p-5.6)/3.4)*Math.PI;for(const t of[1.2,2.2,3.2,6.4,7.4])ved(c,t,'kat_knaek');grund(g,c,{a:c.a*(1-ez(p))+a,noLook:1});}},
  indeni:{m:0,v:0,d:8.5,tip:'Pelsen er tynd. Det nedenunder er ældre.',f(g,c){const k=env(c.p,.3,2.4,5.8,2.2);ved(c,1.2,'kat_knogle');const b=Object.assign({},c,{ben:1});hale(g,c);if(k>.02){krop(g,b);g.save();nakke(g,c.r);kranie(g,b);g.restore();}g.save();g.globalAlpha=1-k*.94;krop(g,c);g.save();nakke(g,c.r);hoved(g,c);g.restore();g.restore();}},
  hvisker:{m:0,v:20,d:9,tip:'Du hørte det godt. Det var dit navn.',f(g,c){const k=env(c.p,.3,2.2,7,1.8),n=c.name,L=[[n+'.','Du sover med åben mund.'],[n+'.','Jeg sad her før kagen.'],['Kom tættere på, '+n+'.','Den anden er tom indeni.'],[n+'.','Der er en til af dig.'],['Bliv siddende, '+n+'.','Den har ikke set dig endnu.'],[n+'.','Jeg har din gamle stemme.']][c.r0%6];ved(c,1.6,'kat_hvisk');ved(c,4,'kat_hvisk');
    const tal=c.p>1.8&&c.p<6.4?.1+.07*S(c.p*5):0;grund(g,c,{r:-k*.16,y:k*16,k:1+k*.12,look:k>.3?{x:0,y:.05}:null,open:Math.max(c.open,tal*k)});const z=c.inv/c.I.cam.z,y0=Math.max(-190,c.topY+118*z);L.forEach((s,i)=>{const f=ez((c.p-1.8-i*2)/.9)*(1-ez((c.p-7.4)/1))*c.ro;if(f<=0)return;g.save();g.globalAlpha=f;skrift(g,c,s,0,y0+(i*27-27)*z,i?19:22,i?BONE:'#c9a58f');g.restore();});}},
  vaek:{m:0,v:34,d:14,tip:'Der sad noget her før.',f(g,c){const p=c.p,v=env(p,.2,1.8,11.6,2);ved(c,3.4,'kat_drone');if(v>.02){g.save();g.globalAlpha=v*.34;spr(g,'k3_plet',0,180,340,720,d=>{d.translate(0,-180);const q=rough([[-70,30],[-80,-60],[-92,-140],[-70,-120],[-40,-100],[0,-106],[38,-100],[74,-170],[86,-150],[78,-50],[68,30],[42,96],[40,128],[96,130],[128,190],[146,520],[-146,520],[-126,190],[-92,130],[-38,130],[-40,96]],6,5);d.fillStyle='#2a2320';d.fill(q);hatch(d,q,'#000',7,1.4,[-150,-180,300,700],2,4);});g.restore();}if(v<.99){g.save();g.globalAlpha=1-v;grund(g,c);g.restore();}}},
  // --- efter 2 kampe ---
  pap:{m:2,v:0,d:11,tip:'Den var aldrig rigtig her. Men noget åd jo af kagen.',f(g,c){const p=c.p,u=p<5?ez((p-.6)/2.8)*Math.PI*.96:Math.PI*(.96-.96*ez((p-7.6)/2.8)),k=C(u);ved(c,.7,'kat_papir');ved(c,7.7,'kat_papir');const sx=Math.abs(k)<.05?.05*(k<0?-1:1):k;g.save();g.scale(Math.abs(sx),1);if(k>0){g.save();grund(g,c);g.restore();}else spr(g,'k3_papbag',0,200,420,800,d=>{d.translate(0,-200);papArt(d);});g.restore();if(Math.abs(k)<.09){g.fillStyle='#7a6240';g.strokeStyle='#050406';g.lineWidth=3;g.beginPath();g.rect(-5,-150,10,670);g.stroke();g.fill();}}},
  langhals:{m:2,v:22,d:15,tip:'Halsen fortsætter længere, end stuen er høj.',f(g,c){const p=c.p,up=env(p,.4,3.4,11.4,3.2),dn=env(p,4,2.8,8.2,2.6),top=c.topY,y=-up*(-top+230);ved(c,.6,'kat_traek');ved(c,4.2,'kat_drone');hale(g,c);
    if(up>.02)roer(g,P2(`M4,150C${10+up*8},${80+y*.3} ${-8*up},${y*.7+60} 0,${y+70}`),54);krop(g,c);g.save();nakke(g,c.r*(1-up),0,y);hoved(g,c);g.restore();
    if(dn>0){const hx=-118,hy=top-190+dn*330;roer(g,P2(`M${hx+14},${top-260}L${hx+6},${hy-60}`),50);g.save();g.translate(hx,hy);g.rotate(Math.PI+.06);smal(g);hoved(g,c,{look:{x:-.2,y:-.2},open:dn*.16,refl:.4+dn*.5});g.restore();}}},
  naermere:{m:2,v:14,d:12,fri:p=>[1.2,4.2,7.2,10].some(t=>Math.abs(p-t-.7)<.72),tip:'Den flytter sig kun, når det er mørkt.',f(g,c){const p=c.p,T=[1.2,4.2,7.2,10],dk=t=>cl(1-Math.abs(p-t-.7)/.7),k=Math.max(...T.map(dk)),n=T.filter(t=>p>t+.7).length,z=[1,1.22,1.55,1.95,1][n],y=[0,14,38,78,0][n];T.forEach(t=>ved(c,t,'kat_klik'));g.save();g.translate(0,y+60);g.scale(z,z);g.translate(0,-60);grund(g,c,{look:n&&n<4?{x:0,y:.1}:null});if(k>0){g.restore();g.save();MORK(g,ez(k)*.9);g.translate(0,y+60);g.scale(z,z);g.translate(0,-60);nakke(g,c.r);for(const s of[-1,1]){g.globalAlpha=ez(k);oeje(g,75*S(c.a+s*.55),-8,1,s,c,{noHule:1,look:{x:0,y:.1},refl:.9});}}g.restore();}},
  // --- efter 4 kampe ---
  jakken:{m:4,v:18,d:12.5,tip:'Den tager skindet af, når der er varmt. Den lægger det aldrig langt væk.',f(g,c){const p=c.p,k=env(p,.6,3.4,8.6,3),b=Object.assign({},c,{ben:1}),u=ez(k*1.6),w=ez((k-.45)/.55);ved(c,1,'kat_stof');ved(c,2.4,'kat_knogle');ved(c,9,'kat_stof');if(k<.02){grund(g,c);return;}hale(g,b);krop(g,b);g.save();nakke(g,c.r*(1-k));kranie(g,b,{look:w>.6?{x:0,y:0}:null});g.restore();
    const hx=-60-w*92,hy=170-w*96;if(w>0){roer(g,P2(`M-122,300L${hx-16},${hy+120}L${hx},${hy+20}`),12,0);inkLine(g,P2(`M-122,300L${hx-16},${hy+120}L${hx},${hy+20}`),8,BONE);}
    // skindet: først glider det ned over kraniet som en hætte, så hænger det i hånden
    g.save();if(w<1){g.save();g.globalAlpha=1-w;g.beginPath();g.rect(-400,-400+u*0,800,1200);g.clip();g.translate(-u*26,u*150);g.rotate(-u*.16);g.scale(1+u*.1,1-u*.42);smal(g);hoved(g,c,{blind:1});g.restore();g.save();g.globalAlpha=1-w;g.translate(0,u*60);krop(g,c);g.restore();}
    if(w>0){g.globalAlpha=w;g.translate(hx,hy);spr(g,'k3_skind',0,170,230,380,d=>{d.translate(0,-170);skindArt(d);});g.globalAlpha=w;haand(g,0,64,-.05,.62,1,1);}g.restore();}},
  indenfor:{m:4,v:26,d:11,tip:'Den lille er den, der tænker.',f(g,c){const p=c.p,k=env(p,.4,2.6,8,2.4),k2=env(p,2.8,1.8,7,1.4),k3=env(p,4.6,1.2,6.4,1);ved(c,.8,'kat_gab');ved(c,3.6,'kat_mini');grund(g,c,{open:Math.max(c.open,k*1.25),y:-k*14,look:{x:0,y:-.1},lid:k*.35,inde(h){g.translate(0,62+h*.62+(1-k2)*52);g.scale(.42,.42);hoved(g,c,{a:0,look:{x:0,y:0},open:k3*1,refl:.3+k2*.4,inde(h2){g.translate(0,70+h2*.55);for(const s of[-1,1])LYS(g,s*13,0,5,1),g.fillStyle=GLOED,g.beginPath(),g.arc(s*13,0,4.5,0,7),g.fill();}});}});}},
  rejser:{m:4,v:30,d:13,tip:'Den har siddet ned hele tiden.',f(g,c){const p=c.p,k=env(p,.5,4,8.2,4),y=-k*Math.min(470,120-c.topY+150);ved(c,.8,'kat_traek');ved(c,3.8,'kat_brum');g.save();g.translate(0,y);c.staa=k>.02;grund(g,c,{look:{x:0,y:.8}});if(c.staa){spr(g,'k3_ben',0,760,300,660,d=>{d.translate(0,-760);benArt(d);});for(const s of[-1,1])haand(g,s*70,478,Math.PI+s*.05,.95,s);}g.restore();}},
  // --- efter 7 kampe ---
  fingre:{m:7,v:16,d:11,tip:'De hænder er ikke kattens.',f(g,c){const p=c.p;grund(g,c,{look:{x:0,y:.6}});ved(c,.8,'kat_krads');ved(c,4.6,'kat_krads');[[-132,.3,-.12,-1],[128,1,.1,1],[-206,3.4,-.2,-1],[204,4.2,.2,1]].forEach(([x,t,r,s],i)=>{const k=env(p,t,2.2,8-i*.2,2.4),y=c.kant(x);if(k>.01)haand(g,x,y+128-k*96+(i===1&&p>5.4&&p<7?-Math.max(0,S((p-5.4)*5.9))*7:0),r,.8,s);});}},
  oejne:{m:7,v:34,d:12,tip:'Pelsen kigger også.',f(g,c){const N=[[-44,-50,.6],[30,-62,.5],[-72,120,.7],[84,130,.8],[-20,150,.55],[40,196,.9],[-104,240,.7],[118,270,.6],[-30,262,.8],[8,-34,.45],[-66,36,.5],[70,34,.45],[60,320,.8],[-70,350,.7]];ved(c,.8,'kat_drone');grund(g,c);N.forEach(([x,y,r],i)=>{const k=env(c.p,.6+i*.38,.7,9.6+(i%5)*.3,.7);if(k<=0)return;g.save();g.translate(x,y);g.rotate((i%3-1)*.3);g.scale(r,r*(.15+.85*k));spr(g,'k3_lille',0,0,64,48,d=>{const p=rough([[-22,0],[-8,-13],[10,-12],[23,1],[8,12],[-9,12]],5,1.5);d.fillStyle=SKD;d.fill(rough([[-28,0],[-10,-19],[12,-18],[29,1],[10,18],[-12,18]],8,2));d.fillStyle=HUL;d.fill(p);inkLine(d,p,2,'#050406');});g.beginPath();g.ellipse(c.look.x*5,c.look.y*3,8,8*k,0,0,7);g.fillStyle=i%4?'#a9ab78':'#b4b49c';g.fill();g.beginPath();g.ellipse(c.look.x*5,c.look.y*3,2,7*k,0,0,7);g.fillStyle='#120d0e';g.fill();g.restore();});}},
  // --- efter 12 kampe ---
  soemmen:{m:12,v:30,d:12,tip:'Syningen holder ikke til mere. Der er nogen hjemme.',f(g,c){const p=c.p,k=env(p,1,3.4,8.2,3);for(const t of[1.2,2,2.8])ved(c,t,'kat_snap');hale(g,c);krop(g,c);g.save();nakke(g,c.r);const w=k*30;if(k<=.01){hoved(g,c,{a:c.a});g.restore();return;}
    g.fillStyle=HUL;g.fill(rough([[-14,-92],[14,-92],[w+16,-20],[w+12,60],[0,98],[-w-12,60],[-w-16,-20]],5,2));const e=ez((k-.6)/.4);if(e>0){g.save();g.beginPath();g.rect(-w,-80,w*2,170);g.clip();g.fillStyle='#2f2225';g.fill(rough([[-40,-60],[36,-64],[50,10],[30,70],[-26,76],[-48,10]],9,2));hatch(g,ellP(0,20,50,56),'rgba(148,122,109,.4)',9,.3,[-50,-20,100,100],1.2,4);g.fillStyle='#d9d3c0';g.beginPath();g.ellipse(0,-8,24,13*e,0,0,7);g.fill();g.fillStyle='#4a4436';g.beginPath();g.ellipse(c.look.x*6,-8,9,Math.min(9,12*e),0,0,7);g.fill();g.fillStyle='#090709';g.beginPath();g.arc(c.look.x*6,-8,4,0,7);g.fill();inkLine(g,ellP(0,-8,24,13*e),2.4,'#0a0709');g.restore();}
    for(const s of[-1,1]){g.save();g.translate(s*w,30);g.rotate(s*k*.13);g.translate(0,-30);g.beginPath();g.rect(s>0?0:-200,-200,200,400);g.clip();hoved(g,c,{a:0,lid:k*.6});inkLine(g,P2('M0,-96L0,96'),4,'#050406');for(let i=0;i<9;i++)inkLine(g,P2(`M0,${-84+i*20}l${s*(9+i%3*3)},${(i%2?-1:1)*4+k*6}`),2,TRAAD);g.restore();if(e>0)for(let i=0;i<4;i++){const y=-34+i*17;ink(g,rough([[s*(w+17),y-5],[s*(w-1),y-6],[s*(w-6),y],[s*(w-1),y+6],[s*(w+17),y+6]],i+s+4,.8),'#8f7a6c',{lw:2.4,s:4,hi:0,dark:'#4f3f38'});}}g.restore();}},
  masken:{m:12,v:24,d:11.5,tip:'Ansigtet sidder løst. Den har glemt at sætte det ordentligt fast.',f(g,c){const p=c.p,k=p<7?ez((p-.5)/3.4):1-ez((p-7.6)/2),ar=env(p,5.4,1.8,9.4,1.8);ved(c,1,'kat_stof');ved(c,7.8,'kat_stof');hale(g,c);krop(g,c);g.save();nakke(g,c.r);if(k<.01){hoved(g,c);g.restore();return;}hoved(g,c,{uden:1,a:c.a});spr(g,'k3_tom',0,0,190,200,d=>{const q=rough([[-62,-62],[0,-76],[62,-60],[72,0],[50,56],[0,82],[-52,58],[-72,2]],12,3);d.fillStyle='#050406';d.fill(q);d.save();d.clip(q);d.globalAlpha=.9;haar(d,q,[-70,-76,140,160],()=>1.6,60,4);d.restore();d.save();d.translate(4,-14);d.scale(.8,.8);taenderArt(d,1,1);d.translate(0,24);taenderArt(d,-1,1);d.restore();sting(d,[[-62,-62],[0,-76],[62,-60]],5,6);});
    g.save();g.translate(k*12,k*78);g.rotate(k*.2);const q=pelsP([[-66,-62,.5],[0,-72,.5],[64,-60,.5],[78,0],[58,56,.4],[0,80,0],[-60,56,.4],[-78,0]],14,8,7);g.save();spr(g,'k3_mask',0,6,210,220,d=>{d.translate(0,-6);const q=pelsP([[-66,-62,.5],[0,-72,.5],[64,-60,.5],[78,0],[62,46,.4],[0,60,0],[-64,46,.4],[-78,0]],14,8,7);masse(d,q,[-90,-90,180,190],flowH,420,15,{s:14});});for(const s of[-1,1])oeje(g,s*39,-8,1,s,c,{blind:k>.3,look:{x:0,y:1}});spr(g,'k3_snude',0,44,270,120,d=>{d.translate(0,-44);snudeArt(d);});hvile(g,c.m,0);g.restore();g.restore();g.restore();
    if(ar>.01)haand(g,40+(1-ar)*60,250-ar*(p>7.4?110+70*(1-k):110),-.15,.85);}},
  // --- efter 20 kampe ---
  dukken:{m:20,v:20,d:14,fri:()=>true,tip:'Katten er kun den ene hånd.',f(g,c){const p=c.p,k=env(p,.6,2.6,10.6,3),e=env(p,4,1.6,9,1.4);ved(c,3.6,'kat_drone');g.save();g.globalAlpha=k*.96;spr(g,'k3_stor',-20,-40,900,900,d=>{const q=pelsP([[-90,-330,.5],[0,-350,.5],[96,-326,.5],[150,-250],[170,-120],[130,-10],[240,60],[262,210],[290,420],[-290,420],[-262,200],[-200,60],[-120,-10],[-166,-120],[-146,-254]],91,20,12);d.fillStyle='#08070a';d.fill(q);d.save();d.clip(q);haar(d,q,[-380,-350,760,770],()=>1.6,900,12,.35);d.restore();},1);g.restore();
    if(e>0)for(const s of[-1,1]){const x=-20+s*70+c.look.x*8,y=Math.max(-226,c.topY+96);LYS(g,x,y,15,e);g.fillStyle=GLOED;g.beginPath();g.ellipse(x,y,14,14*e,0,0,7);g.fill();g.fillStyle='#120d0e';g.beginPath();g.ellipse(x+c.look.x*4,y,3,12*e,0,0,7);g.fill();}
    grund(g,c,{r:-k*.5,x:-k*14,y:k*30,lid:k*.75,refl:c.refl*(1-k),open:Math.max(c.open,k*.12)});}},
  // --- hændelserne (vælges aldrig tilfældigt) ---
  e_laser:{m:0,v:999,d:99,tip:'Der er noget tændt inde bag øjnene.',f(g,c){const k=ez(c.t/2);grund(g,c,{roed:1,refl:.4+k*.6,y:k*10,r:-c.r*k,a:0,open:.04});}},
  e_kugle:{m:0,v:999,d:99,tip:'Noget er på vej op. Det er ikke mad.',f(g,c){const on=c.I.V.pr.some(q=>q.k==='kat_kugle'),q=(c.t%4.2),h=on?0:env(q,1,.7,1.8,1.6);if(!on&&q>=1&&c.lt%4.2<1)play('kat_host');grund(g,c,{y:h*26,r:h*.1,lid:on?.2:.25+h*.4,open:on?1.1:h*.3,refl:.15});}},
  e_skub:{m:0,v:999,d:99,tip:'Den måler afstanden med én finger.',f(g,c){const on=c.I.V.pr.some(q=>q.k==='kat_skub');grund(g,c,{r:.14,look:{x:c.look.x,y:.8}});if(!on)haand(g,-142,c.kant(-142)+34-Math.max(0,S(c.t*1.5))*5,-.12,.8,-1);}}
};
function papArt(d){const p=polyP([[-76,-4],[-88,-60],[-92,-140],[-76,-138],[-38,-104],[0,-108],[36,-104],[78,-186],[92,-180],[84,-40],[72,26],[44,96],[42,130],[92,124],[122,170],[136,300],[144,520],[-140,520],[-130,290],[-118,170],[-88,124],[-34,134],[-40,92]]);ink(d,p,'#8a6f4a',{lw:3.6,s:22,hi:0,mid:true,midc:'#735a3a',dark:'#4c3a26',ink:'#0a0709'});d.save();d.clip(p);d.strokeStyle='rgba(40,26,14,.4)';d.lineWidth=1.6;for(let x=-190;x<190;x+=11){d.beginPath();d.moveTo(x,-170);d.lineTo(x+3,530);d.stroke();}d.restore();grime(d,p,7,1.4,[-180,-160,360,680]);
  ink(d,rough([[-15,-70],[15,-72],[46,520],[14,520],[0,60],[-16,520],[-46,520]],4,2),'#6b5334',{lw:3,s:8,hi:0,dark:'#3d2e1c',ink:'#0a0709'});for(const y of[-58,-30,10])ink(d,ellP(2,y,4,4),'#7a4a2e',{lw:2,s:2,hi:0});halm(d,-70,-120,-1.6,4,3);halm(d,84,-110,-1.4,5,4);
  d.save();d.translate(0,92);d.rotate(-.05);d.scale(.86,.86);ink(d,rough([[-104,-46],[102,-52],[106,44],[-100,50]],8,2.4),BONE,{lw:2.6,s:7,hi:0,dark:BM});grime(d,rough([[-104,-46],[102,-52],[106,44],[-100,50]],8,2.4),4,1.4,[-104,-50,210,100]);d.fillStyle='#2a1518';d.textAlign='center';d.font='900 25px Figtree,sans-serif';d.fillText('DEN RIGTIGE',0,-8);d.fillText('ER GÅET IND TIL DIG',0,24,190);d.restore();}
// tomt skind, der hænger i nakken
function skindArt(d){const p=pelsP([[-10,-6],[14,-8],[34,24],[62,40],[50,90],[66,170],[78,300],[58,330],[44,300],[30,220],[10,350],[-10,300],[-24,220],[-46,320],[-70,310],[-60,170],[-48,90],[-66,44],[-34,24]],77,9,7);masse(d,p,[-90,-10,180,370],()=>1.7,480,8,{s:14});hud(d,[[-14,120],[16,116],[26,190],[4,260],[-20,200]],5,{l:'#7d4a46',c:'#3c1a1e',ang:1.4});for(const s of[-1,1]){d.fillStyle='#050406';d.fill(rough([[s*8,40],[s*20,30],[s*30,42],[s*18,56]],s+5,1.5));}inkLine(d,P2('M-26,78Q0,66 24,80M-14,20Q0,26 12,18'),3,'#050406');sting(d,[[0,-2],[2,40],[-3,110]],4,5);}
// de ben, den ellers sidder på
function benArt(d){for(const s of[-1,1]){const p=pelsP(s>0?[[10,440],[110,430],[92,600],[78,700],[92,860],[70,1060],[36,1060],[44,860],[34,700],[18,600]]:[[-110,430],[-6,440],[-14,600],[-36,700],[-42,860],[-34,1060],[-68,1060],[-92,860],[-76,700],[-96,600]],80+s,11,8);masse(d,p,[-120,430,240,640],()=>1.6,700,70+s,{s:14});hud(d,[[s*56-18,676],[s*56+16,672],[s*60+16,724],[s*60-16,730]],20+s);}}

// ---------- valg: hvad sker der i denne tur? ----------
// Rækkefølgen er blandet pr. kamp; noget, der lige er låst op, kommer først. Mellem påfund er der 2-3 ture, hvor intet sker.
const ALLE=Object.keys(ST).filter(k=>ST[k].v<999),EV={kat_laser:'e_laser',kat_haar:'e_kugle',kat_skub:'e_skub'},PRK={kat_straale:'e_laser',kat_kugle:'e_kugle',kat_skub:'e_skub'};
const memo={};let mn=0;
function pick(st){const m=st.meta||0,key=[st.mseed,st.round,st.turn,m].join();if(memo[key])return memo[key];if(mn++>300){mn=0;for(const k in memo)delete memo[k];}
  if(st.demo)return memo[key]={n:null,r:0};
  const B=lrand((st.seed||0)+m*31+5),orden=ALLE.filter(k=>ST[k].m<=m).map(k=>[k,B()+(ST[k].m>0&&m-ST[k].m<2?-1:0)]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
  // naeste = turen for næste påfund, plads = hvor i den blandede rækkefølge vi er; nye runder begynder et andet sted
  const R=lrand(st.mseed+77);let naeste=1+Math.floor(R()*2),n=null,r=0,plads=(st.round-1)*4,sidst=null;
  for(let t=0;t<=st.turn;t++){n=null;const mad=Math.min(100,(st.round-1)*22+t*4),u=R();r=Math.floor(R()*1e6);if(t<naeste)continue;for(let j=0;j<orden.length;j++){const k=orden[(plads+j)%orden.length];if(ST[k].v<=mad&&k!==sidst){n=sidst=k;plads+=j+1;break;}}naeste=t+(mad<40?3:2)+(u<(mad<40?.5:mad<70?.6:.25)?1:0);}
  return memo[key]={n,r};}

// ---------- visning ----------
const R={boom:-99,hurt:-99,dead:-99,ur:0};let cur=null,tur='',taget='',sidst=null,op=0,refl=.12,dreje=0,vip=0,demoT=0,ro=1,blA=0,mm=0;const look={x:0,y:.3};
const liftOf=V=>{let m=999;for(let i=320;i<380;i+=6)m=Math.min(m,V.map.top[i]);return cl(m-440,-150,30);};
// plads og størrelse. Den er rykket lidt nærmere for hver kamp, der er spillet
const geo=I=>{const ch=404+liftOf(I.V),naer=.88+Math.min(.22,(I.st.meta||0)*.011),b=cl((ch-I.toWorld(0,I.area.t).y)/372,.5,1.12)*naer;return{x:700+(I.cam.x-700)*.18,y:ch-172*b,b};};
const naturlig=(st,s)=>{const q=lrand(st.mseed+st.turn*97+s);return q()-.5;};
CAT={force:null,at:null,states:ST,pick,
  eye(I,s){const q=geo(I);return{x:q.x+s*32*q.b,y:q.y+6*q.b};}, // øjets plads i verden, til strålerne
  draw(g,I){const st=I.st,V=I.V,wd=WORLDS[st.world]||{},demo=!!st.demo||!!(I.G&&I.G.mode==='demo'),dt=I.dt||0,m=st.meta||0,o=V.pr.find(q=>PRK[q.k]),busy=!!I.busy,q=geo(I);mm=m;R.ur+=dt;blA+=busy?0:dt;
    const ev=o?PRK[o.k]:st.ev&&st.ev.in<=0&&EV[st.ev.k]||null,pk=pick(st),tk=[st.mseed,st.turn,st.round].join();
    if(tk!==tur){tur=tk;R.start=R.ur;}
    // hvem er på?
    const vil=CAT.force||ev;if(vil){if(vil==='stille')cur=null;else if(ST[vil]&&(!cur||cur.n!==vil))cur={n:vil,t:0,lt:-1,r:pk.r,ev:1};}
    else if(cur&&cur.ev){sidst=cur;sidst.ud=0;cur=null;}
    if(!cur&&!CAT.force&&!demo&&!busy&&pk.n&&taget!==tk&&pk.n!==(sidst&&sidst.n)&&R.ur-R.start>3&&!wd.noCat&&(I.ui==='aim'||I.ui==='wait')&&!(wd.cat==='skelet'&&['indeni','jakken','soemmen','masken'].includes(pk.n))&&SCENE.take('kat',ST[pk.n].d)){taget=tk;cur={n:pk.n,t:0,lt:-1,r:pk.r};}
    // under et skud fryser den midt i bevægelsen
    if(cur){cur.lt=cur.t;if(CAT.at!==null){cur.t=CAT.at;cur.lt=CAT.at;}else if(!busy||cur.ev||ST[cur.n].fri&&ST[cur.n].fri(cur.t))cur.t+=dt*(I.calm?.8:1);if(!cur.ev&&cur.t>=ST[cur.n].d){sidst={n:cur.n};cur=null;if(SCENE.who==='kat')SCENE.done('kat');}}
    // øjnene følger skuddet - langsomt
    const maal=V.pr.find(z=>z.y!==undefined&&!PRK[z.k])||(I.aim&&I.ui==='aim'?st.pl[st.who]:null),dod=R.ur-R.dead<6,tx=maal?cl((maal.x-700)/380,-1,1):demo?0:cl((st.pl[st.who].x-700)/380,-1,1),ty=maal?cl((maal.y-280)/330,-.7,1):demo?0:.35,kk=1-Math.exp(-dt*(busy?1.5:.7));look.x+=(tx-look.x)*kk;look.y+=(ty-look.y)*kk;
    ro+=((busy?0:1)-ro)*Math.min(1,dt*3);let ma=look.x*.2+naturlig(st,1)*.24,mr=naturlig(st,2)*.1+(m>=7?-.09:0);
    if(demo){demoT+=dt;ma=-1.32*(1-ez(demoT/140));mr=.05;}else demoT=0;
    if(!busy||demo){const k=1-Math.exp(-dt*.5);if(demo&&demoT<=dt*2){dreje=ma;vip=mr;}dreje+=(ma-dreje)*k;vip+=(mr-vip)*k;}
    op+=((dod?.42:R.ur-R.hurt<5?.09:0)-op)*(1-Math.exp(-dt*.9));refl+=((demo?.1+.75*ez((demoT-120)/40):dod?.8:.14+Math.min(.3,I.mad*.003))-refl)*(1-Math.exp(-dt*.8));
    const n=cur?cur.n:null,D=cur&&ST[cur.n],b=q.b,bl=blA%23,c={p:cur?cur.t:0,t:cur?cur.t:0,lt:cur?cur.lt:0,lp:cur?cur.lt:0,r0:cur?cur.r:0,I,look,a:dreje,r:vip,open:op,refl,ben:wd.cat==='skelet'?1:0,m,lv:m>=14?3:m>=5?2:m>=2?1:0,calm:I.calm,ro,name:st.pl[st.who].name,inv:1/b,topY:(I.toWorld(0,I.area.t).y-q.y)/b,
      kant:x=>(Math.min(V.topAt(q.x+x*b),st.coffee)-q.y)/b,blink:s=>demo||cur?0:env(bl,20+(s>0?.4:0),.35,20.5+(s>0?.4:0),.5)};
    g.save();g.translate(q.x,q.y);g.scale(b,b);
    // det bag den: først et par øjne i mørket, senere en til
    if(!demo&&m>=12&&!c.ben&&n!=='vaek'&&n!=='dukken'){const nr=m>=20;g.save();g.translate(172,66);g.scale(-.56,.6);if(nr)spr(g,'k3_to_kat',0,190,380,600,d=>{d.translate(0,-190);const z=pelsP([...HOVED.slice(0,9),[104,84],[150,130],[172,460],[-172,460],[-146,130],[-100,86],...HOVED.slice(12)],5,10,8);d.fillStyle='#0b0a0d';for(const s of[-1,1])d.fill(P2(`M${s*28},-70L${s*98},-168L${s*92},-36Z`));d.fill(z);d.save();d.clip(z);haar(d,z,[-170,-100,340,560],()=>1.6,500,6,.5);d.restore();});const f=env((blA+8)%31,0,2,24,2);for(const s of[-1,1]){g.globalAlpha=f*(nr?.9:.6);g.fillStyle='#a9ab78';g.beginPath();g.ellipse(s*37-look.x*4,-8,7,7,0,0,7);g.fill();}g.restore();}
    if(cur){D.f(g,c);if(CAT.at===null)cur.lt=cur.t;}else grund(g,c);
    if(m>=9&&!demo&&!c.ben&&!['fingre','vaek','pap','e_skub','naermere'].includes(n))haand(g,-150,c.kant(-150)+44,-.1,.78,-1);
    g.restore();
    // potterne skal altid kunne ses: lyst støv bag en potte, der står foran den mørke pels
    for(const p of st.pl)if(p.hp>0&&p.y>q.y-170*b&&(n==='dukken'||Math.abs(p.x-q.x)<175*b||m>=20&&p.x>q.x&&p.x<q.x+300*b))spr(g,'k3_stoev',p.x,p.y-26,170,160,d=>{const z=d.createRadialGradient(0,0,18,0,0,76);z.addColorStop(0,'rgba(196,184,156,.6)');z.addColorStop(.5,'rgba(196,184,156,.42)');z.addColorStop(1,'rgba(196,184,156,0)');d.fillStyle=z;d.fillRect(-85,-80,170,160);});
    vaek=n==='vaek'?cur.t:null;}
};
let vaek=null;
// "den er væk": noget rejser sig langsomt foran skærmen - men aldrig højere end lige under potterne
HOOK.draw.screen.push((g,I)=>{if(vaek===null||(WORLDS[I.st.world]||{}).noCat)return;const k=env(vaek,4,3.4,9.2,2.6)*ro;if(k<=.005)return;const vb=I.vh-I.area.b,m=I.toWorld(0,0),z=I.cam.z,w=Math.min(I.vw*.55,300),x0=I.vw*.52,ivej=I.st.pl.filter(p=>Math.abs((p.x-m.x)*z-x0)<w*.6+34*z),lav=Math.max(vb-(vb-I.area.t)*.46,...ivej.map(p=>(p.y-m.y)*z+8)),s=Math.min(w/200,(vb-lav)/236),h=236*s;if(h<30)return;
  g.beginPath();g.rect(0,0,I.vw,vb);g.clip();g.translate(x0,vb-k*h+184*s);g.scale(s,s);smal(g);const c={I,look:{x:0,y:-.3},a:0,open:0,refl:.25+.65*ez((vaek-7)/2),ben:0,m:mm,lv:2,r:0,blink:()=>0};hoved(g,c);});
HOOK.ev.push(e=>{if(e.k==='hurt')R.hurt=R.ur;if(e.k==='dead'){R.dead=R.ur;play('kat_grin');}
  if(typeof puff!=='function')return;if(e.k==='kat_brand')puff(e.x,e.y,2,['#d98a4a','#5a4e40'],70,{up:40,r:3,l:.8});if(e.k==='kat_haar')puff(e.x,e.y,9,[FD,FL,'#7a7440'],110,{up:60,r:5,l:1});});
// roll-over
HOOK.tip=HOOK.tip||[];HOOK.tip.push((wx,wy,I)=>{const st=I.st,wd=WORLDS[st.world]||{};if(wd.noCat||!I.V)return null;const q=geo(I),x=(wx-q.x)/q.b,y=(wy-q.y)/q.b;if(I.V.solid(wx,wy)||!(Math.hypot(x/100,(y+20)/135)<1||(Math.abs(x)<165&&y>70&&y<520)))return null;const m=st.meta||0,n=cur&&cur.n;
  const x0=n?ST[n].tip:wd.cat==='skelet'?'Uden pels er den tyndere, end du troede. Øjnene er de samme.':st.demo?'Den så den anden vej, da du kom.':R.ur-R.dead<8?'Den ser tilfreds ud.':m>=20?'Der sidder to nu. Kun den ene er udstoppet.':m>=12?'Den er kommet tættere på siden sidst. Se bag den.':m>=6?'Den har fået flere tænder, siden du var her sidst.':m>=2?'Udstoppet, engang. Den sidder ikke, hvor den sad sidst.':['Den sidder bare. Det har den altid gjort.','Dårligt udstoppet. Øjnene er dog ikke af glas.','Den gør ikke noget. Endnu.'][(st.turn+st.round)%3];
  return{t:'Katten',x:x0,r:Math.hypot(wx-q.x,wy-q.y)};});

// ===== HÆNDELSER med katten som aktør (deterministiske) =====
const topY=(w,x)=>Math.min(w.topAt(x),w.st.coffee),opx=(w,m,o)=>{w.op(...o);w.st.ops[w.st.ops.length-1][4]=m;}; // 5. felt = udseende
const zones=w=>w.st.pl.map(p=>clamp(Math.round(p.x+rnd(w.st)*50-25),215,1185));
const FARE='#d2502c',puls=I=>I.calm?.5:.5+.5*S(I.T*2.4);
EVENTS.kat_laser={n:'Den kigger på dig.',d:'Kattens blik brænder. Gå ud af de rustrøde felter, inden den ser derhen.',tier:2,lv:3,m:5,make(w){return{xs:zones(w),dir:rnd(w.st)<.5?-1:1};},
  run(w,ev){w.sfx('kat_laser');ev.xs.forEach((x,i)=>{const a=x-65*ev.dir;w.pr.push({k:'kat_straale',i,a,b:x+65*ev.dir,x:a,y:topY(w,a),age:0,h:0});});},
  warn(g,ev,I){const f=puls(I),h=I.toWorld(0,0).y;for(const x of ev.xs){const a=[];for(let q=-65;q<=65;q+=13)a.push([x+q,topY(I.V,x+q)]);const p=polyP(a,false);g.lineCap='butt';g.lineJoin='round';g.strokeStyle=INKC;g.lineWidth=13;g.stroke(p);g.strokeStyle=FARE;g.lineWidth=8;g.stroke(p);g.globalAlpha=.16+f*.1;g.fillStyle=FARE;g.fill(polyP([[x-65,h],[x+65,h],...a.reverse()]));g.globalAlpha=1;for(const s of[-1,1])inkLine(g,P2(`M${x+s*65},${h}L${x+s*65},${topY(I.V,x+s*65)}`),2,FARE);}}};
PROJ.kat_straale={step(w,o){const f=o.age<36?0:Math.min(1,(o.age-36)/104);o.x=o.a+(o.b-o.a)*f;const p=w.st.pl.find(q=>q.hp>0&&Math.abs(q.x-o.x)<20);o.y=p?p.y-26:topY(w,o.x);if(o.age<36)return;
    w.st.pl.forEach((q,i)=>{if(q.hp>0&&!(o.h&(1<<i))&&Math.abs(q.x-o.x)<20){o.h|=1<<i;w.hurt(i,13,-1);w.knock(i,(o.b>o.a?1:-1)*40,-90);}});
    if((o.age-36)%15===0){const y=w.topAt(o.x);if(y<w.st.coffee)opx(w,'b',[0,o.x,y+3,14]);}if(o.age%8===0)w.em('kat_brand',{x:o.x,y:o.y});if(o.age>158)w.kill(o);},
  draw(g,o,I){const e=CAT.eye(I,o.i?1:-1);if(!o.i)frem(g,I,o.age/30,(158-o.age)/20,{roed:1,refl:1});const p=P2(`M${e.x},${e.y}L${o.x},${o.y}`),k=o.age<=30?0:ez((o.age-30)/8)*(o.age>144?1-ez((o.age-144)/14):1);g.save();g.globalAlpha=.55;inkLine(g,p,2.5,FARE);g.globalAlpha=1;if(k>0){inkLine(g,p,13*k,INKC);inkLine(g,p,8*k,FARE);inkLine(g,p,3*k,GLOED);inkLine(g,ellP(o.x,o.y,15*k,8*k),4,FARE);}g.restore();}};
// i verdener uden kat kommer hovedet alligevel frem af mørket
function frem(g,I,a,b,o){if(!(WORLDS[I.st.world]||{}).noCat)return;const q=geo(I),f=Math.min(ez(a),ez(b));if(f<=0)return;g.save();g.globalAlpha=f;g.translate(q.x,q.y+(1-f)*30);g.scale(q.b,q.b);smal(g);hoved(g,{I,look:{x:0,y:.5},a:0,open:0,refl:.4,ben:0,m:I.st.meta||0,lv:1,r:0,blink:()=>0},o);g.restore();}

EVENTS.kat_haar={n:'Noget kommer op.',d:'Katten kaster op. Gå væk fra cirklerne: klumperne bliver liggende som mure af hår.',tier:1,lv:2,m:3,make(w){return{xs:w.st.pl.map(p=>Math.round(p.x+(p.x<700?1:-1)*(66+rnd(w.st)*26)))};},
  run(w,ev){w.sfx('kat_opkast');ev.xs.forEach((x,i)=>w.pr.push({k:'kat_kugle',i,sy:340,tx:x,ty:topY(w,x)-10,x:700,y:340,age:-20-i*26}));},
  warn(g,ev,I){const f=puls(I);for(const x of ev.xs){const y=topY(I.V,x)-20,p=ellP(x,y,43+f*3,43+f*3);g.setLineDash([13,9]);inkLine(g,p,8);inkLine(g,p,4,FARE);g.setLineDash([]);g.globalAlpha=.6;spr(g,'k3_bold',x,y,120,120,boldArt,.55);g.globalAlpha=1;}}};
// klump af hår, tråd og noget, der engang var nogens
function boldArt(d){const p=pelsP([[-6,-42],[22,-38],[40,-14],[42,12],[24,36],[-4,42],[-30,34],[-43,8],[-36,-24]],5,11,6);masse(d,p,[-46,-46,92,92],(x,y)=>Math.atan2(y,x)+1.7,360,4,{s:13,lw:3.4});for(const[x,y,r]of[[-14,-8,.3],[-2,-12,-.1],[9,-9,.2]])ink(d,rough([[x-5,y-7],[x+5,y-7],[x+4,y+7],[x-3+r*4,y+9]],x+30,.8),'#cbbf98',{lw:1.7,s:3,hi:0,dark:'#8b7b50'});inkLine(d,P2('M-28,14C-10,2 4,30 28,10M-20,26Q0,14 16,28'),3.6,HUL);inkLine(d,P2('M-28,14C-10,2 4,30 28,10M-20,26Q0,14 16,28'),1.6,TRAAD);halm(d,22,-26,-.9,4,3);}
PROJ.kat_kugle={step(w,o){if(o.age<0)return;const f=Math.min(1,o.age/84);o.x=700+(o.tx-700)*f;o.y=o.sy+(o.ty-o.sy)*f-560*f*(1-f);if(f<1)return;const x=o.tx,y=topY(w,x);w.kill(o);if(y>=w.st.coffee){w.em('splash',{x,y});return;}
    w.st.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-x)<44&&Math.abs(p.y-y)<70){w.hurt(i,9,-1);w.knock(i,(p.x<x?-1:1)*90,-120);}});
    opx(w,'h',[1,x,y-14,34]);opx(w,'h',[1,x-(o.i?-16:16),y+2,26]);opx(w,'h',[1,x+3,y-44,20]);w.em('kat_haar',{x,y:y-20});w.em('shake',{n:5});w.sfx('kat_plask');for(const p of w.st.pl){let k=0;while(p.hp>0&&w.hit3(p.x,p.y)&&k++<110)p.y--;}},
  draw(g,o,I){if(!o.i)frem(g,I,(o.age+20)/20,(84-o.age)/12,{open:1.1});if(o.age<0)return;const f=o.age/84;g.translate(o.x,o.y);g.rotate(f*3*(o.i?1:-1));spr(g,'k3_bold',0,0,120,120,boldArt,.45+f*.5);}};

EVENTS.kat_skub={n:'Den rækker ud efter dig.',d:'Katten vil skubbe noget ned. Gå væk fra de mærkede felter, ellers bliver du skubbet udad.',tier:1,lv:2,m:1,make(w){return{xs:zones(w)};},
  run(w,ev){w.sfx('kat_traek');ev.xs.forEach(x=>{const d=x<700?-1:1;w.pr.push({k:'kat_skub',d,tx:x,x:x-d*46,y:topY(w,x)-30,age:0,on:-1,go:0});});},
  warn(g,ev,I){const f=puls(I);for(const x of ev.xs){const y=topY(I.V,x),d=x<700?-1:1,r=[[x-46,y-92],[x+46,y-92],[x+46,y+6],[x-46,y+6]];g.globalAlpha=.13+f*.1;g.fillStyle=FARE;g.fill(polyP(r));g.globalAlpha=1;for(const k of[0,1,2,3]){const a=x-d*30+d*k*13,p=P2(`M${a},${y-82+k*5}q${d*7},34 ${d*2},${66-k*9}`);inkLine(g,p,7);inkLine(g,p,3.4,FARE);}const p=P2(`M${x+d*30},${y-46}l${d*40},0m${-d*13},-11l${d*13},11l${-d*13},11`);inkLine(g,p,8.5);inkLine(g,p,4,FARE);}}};
PROJ.kat_skub={step(w,o){if(o.age===50){let b=46;w.st.pl.forEach((p,i)=>{const d=Math.abs(p.x-o.tx);if(p.hp>0&&d<b){b=d;o.on=i;}});if(o.on>=0){w.hurt(o.on,6,-1);w.em('thud',{i:o.on,x:o.x,y:o.y});}else w.em('tap',{x:o.x,y:o.y+20});}
    if(o.age>50&&o.age<150){if(o.on>=0){const p=w.st.pl[o.on];if(p.hp>0){for(let k=0;k<2;k++){if(k&&o.age%3===0)break;const nx=p.x+o.d;if(o.go<115&&nx>205&&nx<1195&&w.topAt(nx+o.d*24)<w.st.coffee-34&&w.walk(o.on,o.d))o.go++;}o.x=p.x-o.d*40;o.y=p.y-26;}}else o.x+=o.d*.3;}if(o.age>184)w.kill(o);},
  draw(g,o,I){if(o.d<0)frem(g,I,o.age/26,(184-o.age)/24,{});const f=o.age<50?ez(o.age/50):o.age>150?1-ez((o.age-150)/34):1,bx=700+(I.cam.x-700)*.18+o.d*74,by=430+liftOf(I.V),x=bx+(o.x-bx)*f,y=by+(o.y-by)*f;if(f<.02)return;const op=Math.min(by,y)-70*f;
    // overarm, albue, underarm: for mange led
    roer(g,P2(`M${bx},${by+40}L${bx+o.d*24*f},${op-20}Q${bx+(x-bx)*.45},${op-54*f} ${x-o.d*66*f},${y-46*f}L${x-o.d*20},${y}`),25);g.translate(x-o.d*18,y);g.rotate(o.d*1.45);g.scale(o.d,1);spr(g,'k3_haand0',0,6,150,300,d=>{d.translate(0,-10);haandArt(d,0);},.5);}};

// hårklumper og brændemærker males på kagen, også når den gentegnes
if(typeof document!=='undefined'&&typeof Cake!=='undefined'){const org=Cake.prototype.op;Cake.prototype.op=function(o){org.call(this,o);const k=o[4];if(k!=='h'&&k!=='b')return;const g=this.g,[,x,y,r]=o,q=lrand(x*31+y);g.save();g.globalCompositeOperation='source-atop';
  if(k==='h'){const c=ellP(x,y,r+2,r+2);g.clip(c);g.fillStyle='#2b272e';g.fill(c);const h=new Path2D();h.rect(x-r-3,y-r-3,r*2+6,r*2+6);h.addPath(ellP(x-r*.3,y-r*.26,r*1.02,r*1.02));g.fillStyle=FD;g.fill(h,'evenodd');g.lineCap='round';for(let i=0;i<r*2.4;i++){const a=q()*6.28,d=Math.sqrt(q())*r,X=x+C(a)*d,Y=y+S(a)*d,u=(X-x+Y-y)/r;g.strokeStyle=i%13===0?TRAAD:q()>.45+u*.4?HAIR:FD;g.lineWidth=.7+q()*1.2;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+q()*12-6,Y+4+q()*6,X+q()*18-9,Y+6+q()*10);g.stroke();}inkLine(g,c,3.4);}
  else{inkLine(g,P2(`M${x-r-3},${y}A${r+3},${r+3} 0 0 0 ${x+r+3},${y}`),8,'#120b0d');for(let i=0;i<5;i++)inkLine(g,P2(`M${x-r+i*r*.5},${y+r*.7+q()*4}l${q()*8-4},${8+q()*9}`),1.6,'#120b0d');inkLine(g,P2(`M${x-r-4},${y+5}A${r+6},${r+6} 0 0 0 ${x+r+4},${y+5}`),1.6,RUST);}g.restore();};}

// ===== LYDE: dybe, tørre, langsomme =====
Object.assign(SFX,{
  kat_papir:({noise})=>{noise(.5,.12,2200,700,0,'bandpass');noise(.4,.08,3200,1200,.35,'bandpass');},
  kat_knogle:({tone,noise})=>{for(let i=0;i<5;i++){tone(260+((i*397)%190),130,.05,.13,'triangle',i*.32+(i%2)*.09);noise(.03,.1,1400,500,i*.32+(i%2)*.09);}},
  kat_knaek:({noise,tone})=>{noise(.05,.26,1900,400);tone(150,64,.07,.14,'square');noise(.03,.12,1300,300,.11);},
  kat_klik:({noise,tone})=>{noise(.02,.22,2600,900);tone(70,52,.5,.12,'sine',.02);},
  kat_stof:({noise})=>{noise(1.3,.09,900,350,0,'bandpass');noise(.9,.07,1500,500,.5,'bandpass');},
  kat_snap:({noise,tone})=>{noise(.03,.2,3000,1100);tone(520,210,.08,.06,'triangle');},
  kat_krads:({noise})=>{for(let i=0;i<4;i++)noise(.28,.07,2300+i*180,1500,i*.42,'bandpass');},
  kat_traek:({tone,noise})=>{tone(48,84,2.4,.16,'sawtooth');noise(2.2,.06,260,620,0,'bandpass');},
  kat_brum:({tone})=>{tone(58,44,2.6,.2,'sawtooth');tone(61,47,2.6,.16,'sawtooth');},
  kat_drone:({tone,noise})=>{tone(73,69,3.4,.15,'sawtooth');tone(77.5,73,3.4,.12,'sawtooth');noise(2.8,.04,500,200);},
  kat_gab:({tone,noise})=>{tone(96,42,2.4,.18,'sawtooth');noise(2.2,.1,240,900);},
  kat_mini:({tone})=>{tone(310,350,.5,.06,'triangle');tone(350,240,.9,.06,'triangle',.45);},
  kat_hvisk:({noise})=>{for(let i=0;i<7;i++)noise(.13+(i%3)*.06,.1,2200+((i*911)%2200),1400,i*.24,'bandpass');},
  kat_grin:({tone})=>{for(let i=0;i<4;i++)tone(96-i*5,70-i*4,.26,.15,'sawtooth',i*.42);},
  kat_host:({noise,tone})=>{noise(.24,.22,600,220);tone(120,66,.26,.16,'sawtooth');},
  kat_opkast:({noise,tone})=>{for(let i=0;i<3;i++){noise(.2,.22,700,220,i*.3);tone(110,70,.2,.16,'sawtooth',i*.3);}noise(.7,.25,360,1100,.9);tone(70,150,.7,.18,'sawtooth',.9);},
  kat_plask:({noise,tone})=>{noise(.5,.36,900,110);tone(130,44,.4,.22);},
  kat_laser:({tone,noise})=>{tone(58,220,1.1,.12,'sawtooth');tone(220,190,2.2,.08,'sawtooth',1.1);tone(223,192,2.2,.07,'sawtooth',1.1);noise(2.2,.07,3200,1600,1.1,'highpass');}
});
}
