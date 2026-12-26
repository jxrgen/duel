// ===== VÅBENLABORATORIET: byg dit eget våben =====
// Øverst REGLER (deterministiske, også i node). Nederst VISNING (kun browser, rører aldrig st uden for LAB.apply).
// Design = {n:navn, r:radius, h:hop, s:splitter, m:søger, b:bor, a:syre, l:kædelyn, u:suger, k:skub, v:vind, g:tyngde, f:lunte} - alt heltal.
// Skaden vælges ALDRIG direkte: den er det, der er tilbage af energien, når delene har taget deres. Derfor kan intet design være for stærkt.
const LAB=(()=>{
const SHOTS=2,FROM=2,FLOOR=18; // skud pr. runde, første runde, mindste samlede skade
const P={ // rækkefølgen er også prioriteten, når fremmede data skal ryddes op
  m:{n:'Søger selv',lo:0,hi:1,d0:0},b:{n:'Bor',lo:0,hi:2,d0:0},h:{n:'Hop',lo:0,hi:4,d0:0},f:{n:'Lunte',lo:0,hi:1,d0:0,meta:3},s:{n:'Splitter',lo:1,hi:5,d0:1},
  a:{n:'Syrepøl',lo:0,hi:2,d0:0},l:{n:'Kædelyn',lo:0,hi:1,d0:0},u:{n:'Suger porcelæn',lo:0,hi:2,d0:0,meta:1},
  r:{n:'Radius',lo:24,hi:84,d0:44,st:2},k:{n:'Skub',lo:0,hi:2,d0:1},g:{n:'Tyngde',lo:0,hi:2,d0:1},v:{n:'Vind',lo:0,hi:2,d0:2}};
const KEYS=Object.keys(P),MR=44; // MR: største radius for søgende
const X=[ // hvad der ikke kan være i samme kolbe, og hvorfor
  ['m','s','Den kan kun lede med ét hoved ad gangen.'],['m','h','Den, der hopper, mister sporet.'],['m','b','Nede i kagen kan den ikke lugte nogen.'],['m','f','Den venter ikke. Den har set dig.'],
  ['b','h','Den kan ikke både hoppe og bore.'],['b','f','Lunten går ud nede i mørket.'],['b','s','Splitter er for lette til at bore.'],['h','f','Vælg: hoppe eller trille.'],['a','l','Syre og strøm i samme kolbe. Det prøvede vi i 1962.']];
const on=(c,k)=>c[k]!==(k==='s'?1:0);
// hvorfor kan k ikke bruges i design c? null = det kan den godt
function blocked(c,k){for(const[a,b,t]of X){const o=a===k?b:b===k?a:null;if(o&&on(c,o))return{k:o,t};}
  if((k==='h'||k==='f')&&c.s>3)return{k:'s',t:'Så mange splinter kan den ikke holde styr på. Højst 3.'};if(k==='s'&&(c.h||c.f))return{k:c.h?'h':'f',t:'Højst 3 splitter, når den hopper eller triller.',max:3};
  if(k==='k'&&!c.g)return{k:'g',t:'Så let en ting kan ikke skubbe voldsomt.',max:1};
  if(k==='k'&&c.b)return{k:'b',t:'Boret æder rekylen. Skub højst mellem.',max:1};if(k==='b'&&c.k>1)return{k:'k',t:'Et voldsomt skub flår boret af.'};
  if(k==='r'&&c.m)return{k:'m',t:'Søger den selv, er radius højst '+MR+'.',max:MR};return null;}
const cleanN=v=>String(v==null?'':v).replace(/[^0-9A-Za-zÆØÅæøåÄÖÜäöüéÉ .\-!?']/g,'').replace(/\s+/g,' ').trim().slice(0,16);

// ---------- ENERGI -> SKADE ----------
/*MODEL*/
// Tilpasset 1.300 målte designs i lab_bal.js (mål -> /tmp -> tal herunder). blast = forventet udbytte pr. skadespoint for en middelskytte.
// Kun + - * / , så alle browsere regner ens.
const Q={Mn:-0.511,Mh1:-0.509,Mh2:-0.448,Mh3:-0.45,Mh4:-0.425,Mb1:-0.637,Mb2:-0.632,Mf:-0.429,Mm:-0.282,x:0.27,xh:-0.124,xb:-0.012,xf:-0.069,xm:-0.113,xx:0.004,xxm:-0.137,s2:-0.038,sx2:-0.003,s3:-0.096,sx3:-0.006,s4:-0.176,sx4:-0.022,s5:-0.268,sx5:-0.003,sh:0.055,sf:0.023,shx:0.007,g0:-0.087,gs0:-0.012,gx0:0.019,gh0:0.008,gb0:-0.023,gf0:0.01,gm0:0.131,g2:0.1,gs2:0.003,gx2:-0.034,gh2:-0.014,gb2:0.023,gf2:-0.033,gm2:-0.129,k0:0.001,k2:-0.001,k2s:-0.005,k0s:0.015,k2x:0.002,xxs:0.004,xs45:-0.045,u:0.232,a1:0.119,a2:0.143,as:0.028,ah:0.029,ab:-0.004,af:0.014,am:0.052,ag:0.014,ak0:0.07,ak2:-0.065,ax:-0.015,a2k0:0.036,a2k2:-0.029,a2s:0.006,a2m:0.005,au:0.02,a2u:-0.012,l:0.091,lx:-0.046,ls:0.012,lh:-0.061,lb:0.038,lf:-0.022,lm:-0.053};
const K={k2:3.63,k2x:1.17,k2g:0.59,k2s:-2.34,k2m:0.68,k2b:-0.46,k1:0.03,k1g:0.08,k1x:0.2,k1s:0.19};
const exp=y=>{let z=y/64;z=1+z*(1+z/2*(1+z/3*(1+z/4)));for(let i=0;i<6;i++)z*=z;return z;},ln=v=>{const t=(v-1)/(v+1),q=t*t;return 2*t*(1+q*(1/3+q*(1/5+q*(1/7+q*(1/9+q/11)))));};
function blast(c){const x=ln(c.r/44),{s,u,a,l,g,k,m}=c,gl=c.h>0,gb=c.b>0,gf=c.f>0,sg=s>1,T=(b,v)=>b?v:0;
  let y=Q[c.h?'Mh'+c.h:c.b?'Mb'+c.b:c.f?'Mf':m?'Mm':'Mn']+x*(Q.x+T(gl,Q.xh)+T(gb,Q.xb)+T(gf,Q.xf)+T(m,Q.xm))+x*x*(Q.xx+T(m,Q.xxm)+T(sg,Q.xxs)+T(s>3,Q.xs45));
  if(sg)y+=Q['s'+s]+x*Q['sx'+s]+T(gl,Q.sh+x*Q.shx)+T(gf,Q.sf);
  if(g!==1)y+=Q['g'+g]+Q['gs'+g]*(s-1)+x*Q['gx'+g]+T(gl,Q['gh'+g])+T(gb,Q['gb'+g])+T(gf,Q['gf'+g])+T(m,Q['gm'+g]);
  if(k!==1)y+=Q['k'+k]+Q['k'+k+'s']*(s-1)+T(k===2,x*Q.k2x);
  let b=exp(y)*(1+Q.u*u);
  if(a)b+=Q['a'+a]+T(sg,Q.as)+T(gl,Q.ah)+T(gb,Q.ab)+T(gf,Q.af)+T(m,Q.am)+Q.ag*(g-1)+Q.ax*x+Q.au*u+T(k===0,Q.ak0+T(a===2,Q.a2k0))+T(k===2,Q.ak2+T(a===2,Q.a2k2))+T(a===2,T(sg,Q.a2s)+T(m,Q.a2m)+Q.a2u*u);
  if(l)b+=Q.l+Q.lx*x+Q.ls*(s-1)+T(gl,Q.lh)+T(gb,Q.lb)+T(gf,Q.lf)+T(m,Q.lm);
  // små rettelser efter kontrolmålingen (lab_bal.js test), mest for dygtige skytter
  if(k===2&&!sg)b*=gb?.915:.9;if(g===2)b*=.98;if(k===2&&!g&&!sg)b*=1.05;if(s>3&&c.r>66)b*=1.07;if(a===2&&u===2)b*=1.06;if(sg&&k===2)b*=.97;
  return c.v?b:b*1.02;}
const fixed=c=>{const x=ln(c.r/44),{g,k,s,m,b}=c;return k===2?K.k2+K.k2x*x+K.k2g*(g-1)+(s>1?K.k2s:0)+(m?K.k2m:0)+(b?K.k2b:0):k===1?K.k1+K.k1x*x+K.k1g*(g-1)+(s>1?K.k1s:0):0;};
const TARGET=23.7;
/*SLUT*/
const CAP=50,total=c=>{const t=(TARGET-fixed(c))/blast(c);return c.s===1&&t>CAP?CAP:t;}; // ét enkelt slag må aldrig være højere end CAP
// rens et hvilket som helst input til et lovligt design. meta = antal spillede kampe (nogle dele er plomberet først)
function clean(q,meta=99){let o={};try{if(typeof q==='string'){if(q.length>500)q='{}';q=JSON.parse(q);}if(q&&typeof q==='object')o=q;}catch(e){}
  const c={n:cleanN(o.n)};for(const k of KEYS){const p=P[k],v=typeof o[k]==='number'&&isFinite(o[k])?o[k]:p.d0;c[k]=clamp(Math.round(v),p.lo,p.hi);if((p.meta||0)>meta)c[k]=p.d0;}
  c.r=clamp(Math.round(c.r/2)*2,P.r.lo,P.r.hi);
  for(const[a,b]of X)if(on(c,a)&&on(c,b))c[b]=P[b].d0;if(c.h||c.f)c.s=Math.min(3,c.s);if(c.m)c.r=Math.min(MR,c.r);if(c.b||!c.g)c.k=Math.min(1,c.k);
  while(total(c)<FLOOR&&c.r>P.r.lo)c.r-=2;for(const k of['u','l','a','k','s'])while(total(c)<FLOOR&&c[k]>P[k].lo)c[k]--;
  return c;}
const fits=c=>total(c)>=FLOOR;
// det, skuddet bærer med sig
function derive(c){const t=total(c);return{r:c.r,h:c.h,s:c.s,m:c.m,b:c.b,a:c.a,l:c.l,u:c.u,k:[.35,1,1.55][c.k],f:c.f,d:Math.round(t/c.s*10)/10};}
const stats=c=>{const q=derive(c);return{per:Math.round(q.d),n:c.s,tot:Math.round(q.d*c.s),r:c.r,shots:SHOTS,acid:c.a?Math.round(q.d*c.s*ACID):0,acidT:c.a,bolt:c.l?Math.round(q.d*BOLT*c.s):0,leech:c.u*LEECH*100,wind:[0,50,100][c.v]};};
const ACID=.2,BOLT=.4,LEECH=.25,REACH=110,POOL=52;
// færdige opskrifter: til dem, der ikke har bygget noget (og til computeren)
const PRE=[{n:'Nr. 4',r:44,h:2},{n:'Søsteren',r:36,m:1},{n:'Kloakrotte',r:48,b:2},{n:'Syrebad',r:52,a:2},{n:'Drypstenen',r:40,s:3,g:2},{n:'Naboen',r:46,l:1,v:0},{n:'Fætter Gebis',r:34,s:2,h:2},{n:'Tung sorg',r:64,k:2,g:2}].map(c=>clean(c));
const of=(st,i)=>st.pl[i].lab||PRE[0];
const API={
  SHOTS,FROM,FLOOR,P,X,KEYS,PRE,clean,cleanN,blocked,on,fits,total,derive,stats,of,
  start(st,i,q){st.pl[i].lab=clean(q,st.meta||0);},
  apply(st,i,q){st.pl[i].lab=clean(q,st.meta||0);},
  // hver ny runde: fast antal skud, gemmes ikke op. Har man ikke bygget noget, har laboratoriet selv gjort det
  // computeren bygger om en gang imellem
  random(st,side,R){return R()<.45?PRE[Math.floor(R()*PRE.length)]:null;},
  round(st,i){const p=st.pl[i];if(st.demo){delete p.inv.lab;return;}if(!p.lab)p.lab=clone(PRE[((st.seed>>>3)+i*3)%PRE.length]);else p.lab=clean(p.lab,st.meta||0);if(st.round>=FROM)p.inv.lab=SHOTS;else delete p.inv.lab;}
};
return API;})();

// ---------- skuddet ----------
{
const PO=(w,i)=>w.st.pl[i],ground=(w,x,y)=>{y=Math.floor(y);let n=0;while(n++<400&&w.solid(x,y))y--;while(n++<800&&y<H&&!w.solid(x,y+1))y++;return y;};
const ACID=.2,BOLT=.4,LEECH=.25,REACH=110,POOL=52;
// springer: hovedbrag + tilvalg. main = kun ét af flere stykker laver pøl
function burst(w,o){const q=o.q,e=PO(w,1-o.own),hp=e.hp;w.boom(o.x,o.y,q.r,q.d,o.own,q.k*(q.s>1?.35:1),'lab');
  if(q.l){let v=-1,bd=REACH+q.r;for(let i=0;i<2;i++){const p=PO(w,i),d=dist(o.x,o.y,p.x,p.y-24)-22;if(p.hp>0&&d>=q.r&&d<bd){bd=d;v=i;}}
    if(v>=0){const p=PO(w,v);w.em('lablyn',{x:o.x,y:o.y,x1:p.x,y1:p.y-24});w.sfx('lablyn');w.hurt(v,q.d*BOLT,o.own);}}
  if(q.u&&hp>e.hp)w.heal(o.own,Math.round((hp-e.hp)*LEECH*q.u));
  if(q.a&&(o.mid||!o.kid))w.setFx(o.own,'labsyre',{x:Math.round(o.x),y:Math.round(ground(w,o.x,o.y)),t:q.a,n:1,d:Math.max(1,Math.round(q.d*q.s*ACID))});
  w.sfx('labbrag');}
WEAP.lab={n:'Eget våben',btn:'Slip det løs!',d:'Bygget af dig i Våbenlaboratoriet.',help:'Dit eget våben. Du kan ændre det i Våbenlaboratoriet mellem runderne. Alle våben deler samme mængde energi: mere af ét giver mindre af noget andet.',dmg:36,r:44,wind:1,lv:2,own:1,
  init(w,o,i){const c=LAB.of(w.st,i);o.q=LAB.derive(c);o.wind=[0,.5,1][c.v];o.slow=[.65,1,1.45][c.g];},
  fly(w,o){const q=o.q;if(!q)return;
    if(q.s>1&&!o.kid){if(o.probe||!((o.vy>0&&o.age>16)||o.age>150))return;w.kill(o);w.em('split',{x:o.x,y:o.y});w.sfx('labsplit');for(let i=0;i<q.s;i++){const k=i-(q.s-1)/2;w.pr.push({k:'lab',kid:1,mid:i===Math.floor((q.s-1)/2)?1:0,own:o.own,q,wind:o.wind,slow:o.slow,x:o.x,y:o.y,vx:o.vx+k*24,vy:o.vy-Math.abs(k)*3,age:o.age,b:0,j:i});}return;}
    if(!q.m||(o.vy<=0&&o.age<=80))return;const e=PO(w,1-o.own),dx=e.x-o.x,dy=e.y-24-o.y,l=Math.sqrt(dx*dx+dy*dy)||1;o.vx+=dx/l*430*DT;o.vy+=dy/l*150*DT;o.vx*=.988;o.vy=Math.min(o.vy*.99,340);},
  pre(w,o,h,px,py){const q=o.q;if(!q||h>=0||!q.h||o.b>=q.h||o.age>=420)return false;w.bounce(o,px,py);return true;},
  land(w,o,h,px,py){const q=o.q=o.q||LAB.derive(LAB.of(w.st,o.own));
    if(q.b&&h<0){const v=Math.sqrt(o.vx*o.vx+o.vy*o.vy)||1;w.sfx('labbor');w.pr.push({k:'labbor',own:o.own,q,x:o.x,y:o.y,vx:o.vx/v*270,vy:o.vy/v*270,run:0,age:21});return;}
    if(q.f&&h<0){w.sfx('labtik');w.pr.push({k:'labrul',own:o.own,q,kid:o.kid,mid:o.mid,j:o.j,x:px,y:py,vx:o.vx*.35,vy:0,age:0});return;}
    burst(w,o);}
};
PROJ.labbor={step(w,o){for(let n=0;n<2;n++){o.x+=o.vx*DT/2;o.y+=o.vy*DT/2;o.run+=2.25;}
  if(o.age%3===0){w.op(0,o.x,o.y,14);w.em('crumb',{x:o.x,y:o.y});}
  if(w.potHit(o,10)>=0||o.run>(o.q.b>1?210:110)||o.y>w.st.coffee||(!w.solid(o.x+o.vx*.05,o.y+o.vy*.05)&&o.run>50)){w.kill(o);burst(w,o);}}};
// lunte: triller ned ad bakke i 1,6 sek. og springer - eller når den rører en potte
PROJ.labrul={step(w,o){const free=!w.solid(o.x,o.y+2);if(free){o.vy=Math.min(o.vy+GRAV*DT,300);let n=Math.max(1,Math.floor(o.vy*DT));while(n--&&!w.solid(o.x,o.y+1))o.y++;}
  else{o.vy=0;const L=w.solid(o.x-7,o.y)?1:0,R=w.solid(o.x+7,o.y)?1:0,l2=w.solid(o.x-7,o.y+7)?1:0,r2=w.solid(o.x+7,o.y+7)?1:0;o.vx=clamp((o.vx+(L-R+l2-r2)*11)*.985,-120,120);}
  const d=o.vx<0?-1:1;o.fx=(o.fx||0)+Math.abs(o.vx)*DT;while(o.fx>=1){o.fx--;let k=0;while(w.solid(o.x+d,o.y-k)&&k<4)k++;if(k<4){o.x+=d;o.y-=k;}else{o.vx*=-.3;break;}}
  if(o.age%16===0)w.sfx('labtik');if(o.y>w.st.coffee){w.em('splash',{x:o.x,y:w.st.coffee});w.kill(o);return;}
  if(o.age>95||(o.age>3&&w.potHit(o,6)>=0)){w.kill(o);o.y-=5;burst(w,o);}}};
STATUS.labsyre={n:'Syrepøl',d:'Pølen ætser enhver, der står i den, når en tur slutter. Gå din vej.',
  after(w,i){const f=PO(w,i).fx.labsyre;f.y=ground(w,f.x,f.y-6);w.st.pl.forEach((p,j)=>{if(p.hp>0&&Math.abs(p.x-f.x)<POOL+12&&p.y-f.y<48&&f.y-p.y<48){w.hurt(j,f.d,j===i?-1:i);w.sfx('labsyre');w.em('labsyre',{x:p.x,y:p.y});}});if(--f.t<0||f.y>w.st.coffee)w.setFx(i,'labsyre',null);},
  flee:f=>({x:f.x,r:POOL+14})};
}

// ===== LYD =====
Object.assign(SFX,{
 labbrag:({tone,noise})=>{noise(.5,.3,2600,120);tone(210,38,.55,.22,'sawtooth');tone(1900,240,.18,.04,'square',.03);},
 lablyn:({tone,noise})=>{noise(.09,.34,7000,2400,0,'highpass');noise(.3,.16,5200,900,.07,'bandpass');tone(118,112,.5,.1,'sawtooth',.03);},
 labsyre:({tone,noise})=>{noise(.9,.13,6400,2600,0,'highpass');tone(340,150,.5,.05,'sine',.1);},
 labsplit:({tone,noise})=>{noise(.12,.3,3400,900);for(let i=0;i<3;i++)tone(1700+i*430,900,.12,.05,'triangle',i*.05);},
 labbor:({tone,noise})=>{tone(92,140,.7,.13,'sawtooth');noise(.7,.2,900,2200,0,'bandpass');},
 labtik:({tone})=>{tone(1250,820,.035,.07,'square');},
 labdoer:({tone,noise})=>{noise(1.1,.2,420,120);tone(74,58,1.3,.18,'sine');tone(410,330,.9,.025,'sawtooth',.2);},
 labskru:({tone,noise})=>{noise(.05,.16,2400,900);tone(240,150,.07,.06,'triangle');}
});

// ===== VISNING =====
const LABV=(()=>{
const N2=Math.PI*2,BONE='#d3c7a6',GAL='#a3a43c',RUST='#8a3b1e',WINE='#5a1a26',COLD='#98b7bb';
const key=c=>'mbhfsalurkgv'.split('').map(k=>c[k]).join('.');
// Genstanden: et stykke gammelt porcelæn med ting, der ikke burde vokse på det. Midte (0,0), fylder ca. +-62
function spec(g,c){const q=.0+(c.r-24)/60,R=c.s>1?17+q*8:23+q*13,O={lw:2.6,s:R*.36,hi:1.6,mid:true};g.save();g.lineJoin=g.lineCap='round';
  // skår af en dukkehovedagtig skal: hul, hvor der mangler et stykke, og noget vådt indeni
  const lump=(x,y,r,sd)=>{const L=lrand(sd),pts=[];for(let i=0;i<10;i++){const a=i/10*N2,f=r*(1.02+L()*.2)*(i===2?1.1:1);pts.push([x+Math.cos(a)*f,y+Math.sin(a)*f*.98]);}const p=blobP(pts),ar=[x-r*1.3,y-r*1.3,r*2.6,r*2.6];ink(g,p,shade('#c2b48d',-.07*(sd%3)),O);
    g.save();g.clip(p);for(const[dx,dy,w,c]of[[-.45,.5,.5,'rgba(77,91,69,.5)'],[.5,-.45,.42,'rgba(122,88,40,.4)'],[-.6,-.3,.3,'rgba(138,59,30,.28)']]){g.fillStyle=c;g.beginPath();for(let i=0;i<9;i++){const a=i/9*N2,f=r*w*(.7+L()*.6);g.lineTo(x+dx*r+Math.cos(a)*f,y+dy*r+Math.sin(a)*f);}g.fill();}g.restore();
    hatch(g,p,'rgba(20,12,8,.6)',3,.8,[x+r*.1,y-r*.2,r,r*1.3],.9,sd);grime(g,p,sd+4,1.7,ar);
    // hullet
    const hx=x+r*.42,hy=y-r*.18+(c.u?-r*.12:r*.08),h0=[];for(let i=0;i<9;i++){const a=i/9*N2,f=r*(i%2?.36:.52)*(.85+L()*.35);h0.push([hx+Math.cos(a)*f*.95,hy+Math.sin(a)*f]);}const h=polyP(h0);g.save();g.clip(p);g.fillStyle='#ded3ae';g.fill(polyP(h0.map(([a,b])=>[a-1.8,b-1.8])));g.fillStyle='#12080a';g.fill(h);g.save();g.clip(h);g.fillStyle='#5a1a26';g.beginPath();g.ellipse(hx+r*.1,hy+r*.2,r*.36,r*.28,.4,0,7);g.fill();g.fillStyle='#8a3a40';g.beginPath();g.ellipse(hx+r*.02,hy+r*.13,r*.2,r*.12,.4,0,7);g.fill();g.fillStyle='rgba(240,220,200,.75)';ell(g,hx-r*.05,hy+r*.09,1.7,1);g.fill();g.restore();inkLine(g,h,1.7);g.restore();
    for(const[a,l]of[[2.5,1.1],[3.6,1.0],[1.7,.8]])inkLine(g,crackP(hx+Math.cos(a)*r*.36,hy+Math.sin(a)*r*.36,r*l*.8,sd+Math.round(a*9),a),1.3);inkLine(g,p,O.lw);return p;};
  // bagved: svømmeblære (let), kæde og lod (tung), blyfinner (vind)
  if(c.g===0){inkLine(g,P2(`M-3 ${-R*.7}Q-9 ${-R-8} -2 ${-R-14}M4 ${-R*.7}Q9 ${-R-6} 3 ${-R-14}`),2);ink(g,blobP([[-12,-R-13],[-18,-R-28],[-7,-R-41],[9,-R-40],[18,-R-26],[11,-R-13]]),'#94655c',{lw:2.2,s:6,hi:2,mid:true});inkLine(g,P2(`M-6 ${-R-18}Q-9 ${-R-26} -3 ${-R-34}M5 ${-R-17}Q9 ${-R-25} 5 ${-R-32}`),1.1,'#4a1420');}
  if(c.v<2){const w=c.v?.68:1;for(const s of[-1,1])ink(g,polyP([[s*R*.55,-R*.55],[s*(R+20*w),-R-12*w],[s*(R+24*w),-R*.1],[s*R*.8,R*.1]]),'#5b6670',{lw:2.2,s:4,hi:1.4});}
  if(c.g===2){for(let i=0;i<3;i++)inkLine(g,ellP(0,R*.86+4+i*5.4,i%2?1.4:3,3.6),1.8,'#2a2422');ink(g,polyP([[-12,R+18],[12,R+18],[17,R+34],[-17,R+34]]),'#4c4a48',{lw:2.4,s:6,hi:1.6,mid:true});inkLine(g,P2(`M-8 ${R+25}H-2M3 ${R+25}H8`),1.6);}
  // hop: benede fingre
  for(let i=0;i<c.h;i++){const a=(i-(c.h-1)/2),x=a*R*.52,s=a<0||(!a&&1)?-1:1,k=P2(`M${x} ${R*.72}L${x+s*9} ${R+9}L${x+s*4} ${R+20}L${x+s*10} ${R+25}`);inkLine(g,k,7.4);inkLine(g,k,4,'#c4b48c');for(const[X,Y]of[[x+s*9,R+9],[x+s*4,R+20]]){g.fillStyle='#e2d8b8';ell(g,X,Y,3,2.7);g.fill();g.lineWidth=1.2;g.strokeStyle=INKC;g.stroke();}}
  // bor: rusten skrue
  if(c.b){const n=c.b*2+1,y0=R*.62;for(let i=0;i<n;i++){const w=13-(i/n)*10,y=y0+i*7.5;ink(g,polyP([[-w,y],[w,y-3],[w-2.4,y+6],[-w+2.4,y+8.5]]),i%2?'#6b5140':RUST,{lw:1.9,s:3.4,hi:1.2});}ink(g,polyP([[-3.4,y0+n*7.5],[3.4,y0+n*7.5-1],[0,y0+n*7.5+9]]),'#9a8a78',{lw:1.6,s:1.6,hi:.8});}
  // kroppen
  if(c.s>1){const n=c.s;for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*N2+.35,d=n===2?R*.72:R*.95;lump(Math.cos(a)*d,Math.sin(a)*d*.86,R*(.86-.05*(i%2)),11+i*7);}
    for(let i=0;i<n;i++){const a=-Math.PI/2+(i+.5)/n*N2+.35;for(const e of[-3.5,3.5]){const X=Math.cos(a)*R*.62+e*Math.sin(a),Y=Math.sin(a)*R*.55-e*Math.cos(a);inkLine(g,P2(`M${X-4} ${Y-2}L${X+4} ${Y+2}`),1.5,'#2a1a14');}}}
  else lump(0,0,R,3);
  // skub: jernbånd med nitter - eller gaze
  if(c.k===2){const b=P2(`M${-R*1.06} ${-R*.2}Q0 ${R*.16} ${R*1.06} ${-R*.26}L${R*1.04} ${-R*.02}Q0 ${R*.42} ${-R*1.04} ${R*.06}Z`);ink(g,b,'#5d5148',{lw:2.2,s:3,hi:1.4});for(let i=-2;i<3;i++){g.fillStyle='#b98a5a';ell(g,i*R*.42,R*(.12-.05*i*i*.5),2.2,2);g.fill();g.lineWidth=1;g.strokeStyle=INKC;g.stroke();}}
  if(c.k===0)for(const[a,b]of[[-.5,-.2],[.32,.62]])ink(g,P2(`M${-R} ${R*a}Q0 ${R*(a+.5)} ${R} ${R*b}l1 7Q0 ${R*(a+.5)+9} ${-R} ${R*a+7}Z`),'#b9ab88',{lw:1.4,s:2,hi:1});
  // sugemund: tænder, der er for menneskelige
  if(c.u){const w=R*(.3+.13*c.u),y=R*.4,m=P2(`M${-w} ${y}Q0 ${y-5-c.u*3} ${w} ${y-1}Q${w*.7} ${y+8+c.u*4} 0 ${y+8+c.u*4}Q${-w*.8} ${y+7+c.u*3} ${-w} ${y}Z`);ink(g,m,'#2a0a10',{lw:2.2,s:0,hi:0});g.save();g.clip(m);g.strokeStyle=INKC;g.lineWidth=.9;const n=4+c.u*2;for(let i=0;i<n;i++){const x=-w+2+i*(2*w-3)/n,z=(2*w-3)/n;g.fillStyle=['#e0d3a4','#cbb981','#b79f64'][i%3];g.beginPath();g.roundRect(x,y-6-c.u*2+(i%2),z-.6,8+c.u*1.5,1.6);g.fill();g.stroke();g.beginPath();g.roundRect(x+1,y+5+c.u*2+(i%3)*.7,z-.6,9,1.6);g.fill();g.stroke();}g.restore();inkLine(g,m,2);}
  // øjet: syet til - eller åbent, hvis den selv leder
  const ex=-R*.12,ey=-R*.28;
  if(c.m){const r=R*.44;ink(g,rough([[ex-r*1.3,ey],[ex-r*.6,ey-r*.95],[ex+r*.6,ey-r],[ex+r*1.3,ey],[ex+r*.6,ey+r*.85],[ex-r*.6,ey+r*.9]],6,.8),'#7d3a3c',{lw:2.2,s:3,hi:1});g.fillStyle='#cfd2bd';ell(g,ex,ey,r*.92,r*.74);g.fill();g.lineWidth=1.5;g.strokeStyle=INKC;g.stroke();for(let i=0;i<7;i++){const a=i/7*N2+.3;inkLine(g,P2(`M${ex+Math.cos(a)*r*.86} ${ey+Math.sin(a)*r*.68}Q${ex+Math.cos(a+.3)*r*.6} ${ey+Math.sin(a+.3)*r*.5} ${ex+Math.cos(a)*r*.44} ${ey+Math.sin(a)*r*.36}`),.9,'#9a2a24');}g.fillStyle='#8fa2a0';ell(g,ex+r*.1,ey,r*.4,r*.4);g.fill();g.fillStyle=INKC;ell(g,ex+r*.12,ey,r*.13,r*.24);g.fill();
    for(const s of[-1,1])inkLine(g,P2(`M${s*R*.5} ${-R*.8}q${s*3} -12 ${s*14} -15`),1.8,'#3a1a1c');}
  else{const r=R*.34;inkLine(g,P2(`M${ex-r*1.2} ${ey}Q${ex} ${ey+r*.55} ${ex+r*1.2} ${ey-1}`),2.6);for(let i=-2;i<3;i++)inkLine(g,P2(`M${ex+i*r*.45-1} ${ey-4+Math.abs(i)}l2 ${8-Math.abs(i)}`),1.3,'#2a1a14');}
  // syrekirtler
  for(let i=0;i<c.a;i++)for(const[X,Y,z]of i?[[.98,.62,.62],[.72,.86,.5]]:[[-1.0,.3,.62],[-.62,.92,.72],[-.92,.66,1]]){const x=X*R,y=Y*R,r=(8+q*3)*z;ink(g,blobP([[x-r,y-r*.8],[x+r*.6,y-r*1.2],[x+r*1.25,y+r*.3],[x+r*.2,y+r*1.4],[x-r*1.1,y+r*.8]]),GAL,{lw:2,s:r*.45,hi:1.6,mid:true,light:'#e2e47c'});inkLine(g,P2(`M${x-r*.3} ${y-r*.3}q2 3 0 ${r*.9}`),1,'#4d5420');}
  // spole og elektroder
  if(c.l){const y=-R*.72;for(let i=0;i<4;i++)inkLine(g,P2(`M${-R*.52+i*2} ${y-i*4.4}Q0 ${y+6-i*4.4} ${R*.52-i*2} ${y-i*4.4}`),4.4),inkLine(g,P2(`M${-R*.52+i*2} ${y-i*4.4}Q0 ${y+6-i*4.4} ${R*.52-i*2} ${y-i*4.4}`),2.3,'#b9713a');for(const s of[-1,1]){const p=P2(`M${s*R*.42} ${y-8}L${s*R*.62} ${y-28}`);inkLine(g,p,4.6);inkLine(g,p,2.2,'#8b99a0');ink(g,ellP(s*R*.63,y-30,3.8,3.8),COLD,{lw:1.7,s:2,hi:1});}}
  // lunte
  if(c.f){const p=P2(`M${R*.3} ${-R*.75}C${R*.5} ${-R-16} ${R*1.1} ${-R-4} ${R*1.15} ${-R-20}`);inkLine(g,p,4.6);inkLine(g,p,2,'#a89468');g.fillStyle='#ff7a2e';ell(g,R*1.15,-R-21,3.6,4);g.fill();g.fillStyle='#ffe0a0';ell(g,R*1.13,-R-21.6,1.5,1.8);g.fill();}
  g.restore();}
const RD=c=>c.s>1?17+(c.r-24)/60*8:23+(c.r-24)/60*13;
const icon=(g,c,k=.3)=>{const s=c.s>1?.92:1;spr(g,'lab'+key(c),0,0,150,170,q=>spec(q,c),k*s);};
// hvis design skal tegnes lige nu?
const cur=()=>{try{const home=!G||G.mode==='demo'||!V;if(!home){const i=G.mode==='bot'?0:G.mode==='net'&&link?link.s.side:V.st.who;if(V.st.pl[i].lab)return V.st.pl[i].lab;}return me.lab?LAB.clean(me.lab):LAB.PRE[0];}catch(e){return LAB.PRE[0];}};
return{spec,icon,cur,key,RD};
})();
{
const W0=WEAP.lab;W0.icon=(g,t)=>{let c=null;try{if(V&&g.canvas===cv){const o=V.pr.find(q=>q.k==='lab');const m=g.getTransform(),s=Math.sqrt(m.a*m.a+m.b*m.b);if(o&&s/(dpr*cam.z)>.8){c=V.st.pl[o.own].lab||LAB.PRE[0];g.setTransform(s,0,0,s,m.e,m.f);g.rotate(Math.sin(o.age*.05)*.35);LABV.icon(g,c,.5);return;}}}catch(e){}LABV.icon(g,c||LABV.cur());};
Object.defineProperty(W0,'tot',{get(){return LAB.stats(LABV.cur()).tot;},enumerable:false});Object.defineProperty(W0,'r',{get(){return LABV.cur().r;},enumerable:true});
Object.defineProperty(W0,'d',{get(){const c=LABV.cur(),s=LAB.stats(c);return `${c.n||'Dit eget'}. Skade ${s.n>1?s.n+' × ':''}${s.per}, radius ${s.r}. ${LAB.SHOTS} skud i hver runde.`;},enumerable:true});
// ---------- på banen ----------
let arcs=[];
const zig=(x,y,x1,y1,sd,u=13)=>{const R=lrand(sd),n=Math.max(4,Math.round(dist(x,y,x1,y1)/17)),p=new Path2D();p.moveTo(x,y);for(let i=1;i<n;i++){const f=i/n;p.lineTo(x+(x1-x)*f+(R()-.5)*u*2,y+(y1-y)*f+(R()-.5)*u*2);}p.lineTo(x1,y1);return p;};
const bolt=(g,a,f,w=1)=>{g.save();g.globalAlpha=Math.min(1,(1-f)*1.7);const p=zig(a.x,a.y,a.x1,a.y1,Math.floor(f*3)+a.sd);inkLine(g,p,9*w,'#141a24');inkLine(g,p,5*w,'#7fb9c9');inkLine(g,p,2*w,'#f2fbf4');g.restore();};
const pool=(g,x,y,T,left,w=52)=>{g.save();g.translate(x,y);spr(g,'labpool',0,4,150,60,q=>{const p=rough([[-56,2],[-40,-5],[-12,-7],[20,-6],[48,-4],[58,3],[38,11],[6,14],[-30,12]],5,1.6);ink(q,p,'#7f8a2c',{lw:2.4,s:5,hi:2,mid:true,light:'#cfd86a'});inkLine(q,P2('M-34 2q8 -4 17 0M8 5q9 -4 20 0'),1.4,'#3d4417');});
  for(let i=0;i<3;i++){const f=(T*.22+i*.33)%1,X=-32+i*31+Math.sin(i*7)*6;g.globalAlpha=.75*Math.sin(f*Math.PI);g.fillStyle='#b9c25a';ell(g,X,-2-f*20,2+f*5,2+f*4);g.fill();}g.restore();};
LABV.bolt=bolt;LABV.pool=pool;LABV.zig=zig;
HOOK.ev.push(e=>{if(e.k==='lablyn')arcs.push(Object.assign({t:0,sd:Math.floor(e.x+e.y)},e));});
HOOK.frame.push(dt=>{if(arcs.length){for(const a of arcs)a.t+=dt/1.1;arcs=arcs.filter(a=>a.t<1);}});
HOOK.draw.front.push((g,I)=>{I.st.pl.forEach(p=>{const f=p.fx&&p.fx.labsyre;if(f)pool(g,f.x,f.y,I.A||I.T,f.t);});for(const a of arcs)bolt(g,a,a.t);});
(HOOK.tip=HOOK.tip||[]).push((x,y,I)=>{for(const p of I.st.pl){const f=p.fx&&p.fx.labsyre;if(f&&Math.abs(x-f.x)<60&&Math.abs(y-f.y)<24)return{t:'Syrepøl',x:`Ætser ${f.d} skade af enhver, der står her, når en tur slutter. Tørrer ud om ${f.t+1} tur${f.t?'e':''}.`,r:60};}return null;});
PROJ.labbor.draw=(g,o)=>{g.translate(o.x,o.y);g.rotate(Math.atan2(o.vy,o.vx)-Math.PI/2+Math.sin(o.age*.6)*.12);LABV.icon(g,LAB.of(V.st,o.own),.5);};
PROJ.labrul.draw=(g,o)=>{g.translate(o.x,o.y-9);g.rotate((o.x-o.y)*.05);LABV.icon(g,LAB.of(V.st,o.own),o.kid?.34:.46);if(o.age%32<12){g.fillStyle='#ff7a2e';ell(g,0,0,3.4,3.4);g.fill();}};
STATUS.labsyre.icon=g=>{g.scale(.27,.27);pool(g,0,0,1,1);};
}

// ===== RUMMET: LAB.open({where,st,side,cfg,done}) =====
{
let X=null; // åbent laboratorium
const VN={h:['0','1','2','3','4'],s:['1','2','3','4','5'],b:['Nej','Kort','Dybt'],f:['Nej','Ja'],m:['Nej','Ja'],a:['Nej','Lille','Stor'],l:['Nej','Ja'],u:['Nej','25 %','50 %'],k:['Svagt','Normalt','Voldsomt'],g:['Let','Normal','Tung'],v:['Mærkes ikke','Halvt','Fuldt']};
const TX={m:'Åbner øjet på vej ned og finder selv modstanderen.',s:'Brækker i flere stykker på toppen af buen.',h:'Hopper så mange gange, før den springer.',b:'Skærer sig gennem kagen. Ingen kan gemme sig.',f:'Triller videre ned ad bakke i halvandet sekund. Så springer den.',a:'Efterlader en pøl, der ætser enhver, der bliver stående.',l:'Rammer den ved siden af, springer strømmen til den nærmeste potte. Også din.',u:'Så meget af skaden får du selv tilbage som porcelæn.',k:'Hvor langt væk potten bliver kastet.',g:'Let svæver højt og længe. Tung falder hurtigt og stejlt.',v:'Hvor meget vinden må bestemme.'};
const HUE={r:'#c98a3c',m:'#c25a4a',s:'#cfc39a',h:'#a8746a',b:'#8f6a50',f:'#e07a34',a:'#a3a43c',l:'#7fb9c9',u:'#8c3a56',k:'#8a8f96',g:'#6d7f6a',v:'#5f86a0'};
const GRP=[['Undervejs',['m','s','g','v']],['Når den lander',['h','b','f']],['Når den springer',['a','l','u','k']]];
const tone=(f,f2,d,v,type='sine',del=0)=>{if(!ac||mute)return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime+del;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.01);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d+.02);};
const noise=(d,v,f,f2,del=0,type='lowpass')=>{if(!ac||mute)return;const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime+del;s.buffer=b;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(Math.max(40,f2),t+d);q.gain.value=v;s.connect(fl).connect(q).connect(ac.destination);s.start(t);};
const sfx=n=>{try{if(SFX[n])SFX[n]({tone,noise,ac,t:ac?ac.currentTime:0});}catch(e){}}; // egen udgang: på forsiden er spillets lyd slået fra

const same=(a,b)=>LABV.key(a)===LABV.key(b);
// hvad koster delen lige nu, målt i skade?
const cost=(c,k)=>LAB.total(Object.assign({},c,{[k]:k==='r'?24:LAB.P[k].d0}))-LAB.total(c);

function open(ctx={}){if(X)close(null);const st=ctx.st||null,meta=st?st.meta||0:typeof metaNow==='function'?metaNow().n:99,side=ctx.side||0,first=LAB.clean(ctx.cfg||(st&&st.pl[side].lab)||(typeof me!=='undefined'&&me.lab)||LAB.PRE[0],meta);
  const sec=el('section',{id:'lab',role:'dialog','aria-label':'Våbenlaboratoriet'}),cvs=el('canvas',{'aria-hidden':'true',tip:'Glasset. Alt, hvad du sætter på den, kan ses. Den kan også se dig.'}),V0=x=>x;
  X={ctx,meta,c:first,sec,cvs,t:0,last:0,rows:{},sim:null,shots:0,fl:{},back:document.activeElement,flash:0};
  const btn=(t,tip,on,cls='')=>el('button',{text:t,tip,on,cls});
  X.name=el('input',{maxlength:16,placeholder:'Navnløs',autocomplete:'off','aria-label':'Våbnets navn',tip:'Giv den et navn. Så kommer den, når du kalder.'});X.name.value=first.n;X.name.oninput=()=>{X.c.n=LAB.cleanN(X.name.value);};X.name.onblur=()=>{X.name.value=X.c.n;};
  const num=(k,t,tip)=>{const b=el('b'),i=el('i');X['n_'+k]=b;X['d_'+k]=i;return el('div',{cls:'nu',tip},el('span',{text:t}),b,i);};
  X.bar=el('div',{cls:'en',role:'img',tip:'Energien. Der er altid lige meget. Det lyse stykke er skade, resten er det, delene æder.'});X.msg=el('p',{cls:'ms',role:'status'});
  const range=(k,lo,hi,step,t,tip,on)=>{const i=el('input',{type:'range',min:lo,max:hi,step,'aria-label':t}),o=el('b'),lim=el('small');i.oninput=()=>on(+i.value);i.onchange=()=>{sync();sfx('labskru');};X['r_'+k]=i;X['o_'+k]=o;X['l_'+k]=lim;const nud=d=>btn(d<0?'−':'+',d<0?'Lidt mindre.':'Lidt mere.',()=>{on(k==='d'?LAB.total(X.c)+d*1.2:X.c.r+d*2,d);sync();sfx('labskru');});return el('div',{cls:'sl',tip,style:`--c:${k==='d'?'#e8dcb4':HUE.r}`},el('span',{},t,o),el('div',{},nud(-1),i,nud(1)),lim);};
  const row=k=>{const seg=el('div',{cls:'sg',role:'group','aria-label':LAB.P[k].n}),b=VN[k].map((t,i)=>{const v=i+LAB.P[k].lo,q=el('button',{text:t,on:()=>pick(k,v)});seg.append(q);return q;}),co=el('em'),why=el('p',{cls:'wh'}),r=el('div',{cls:'rw',tip:TX[k],style:`--c:${HUE[k]}`},el('div',{cls:'hd'},el('b',{text:LAB.P[k].n}),co),el('small',{text:TX[k]}),seg,why);X.rows[k]={r,b,co,why,seg};return r;};
  X.jars=el('div',{cls:'js'});
  const sc=el('div',{cls:'sc'},range('d',15,66,1,'Skade','Samlet skade ved en ren træffer. Vil du have mere, må radius ned.',dmgTo),range('r',24,84,2,'Radius','Hvor langt braget når. Stor radius æder af skaden.',(v,d)=>put('r',Math.round(v/2)*2)),
    ...GRP.map(([t,ks])=>el('div',{cls:'gr'},el('h3',{text:t}),...ks.map(row))),
    el('div',{cls:'gr'},el('h3',{text:'Hylden'}),X.jars,btn('Begynd forfra','Skyl det hele ud i afløbet og begynd med et tomt glas.',()=>{const n=X.c.n;X.c=LAB.clean({n,r:44});X.name.value=n;say('Skyllet ud. Afløbet siger tak.');sfx('labsyre');upd();})));
  const go=ctx.where==='hjem'?'Gem våbnet':'Brug fra næste runde';
  sec.append(el('div',{cls:'lt'},el('h2',{text:'Våbenlaboratoriet'}),el('button',{cls:'lx',text:'✕','aria-label':'Gå uden at gemme',tip:'Gå op igen uden at gemme.',on:()=>close(null)})),
    el('div',{cls:'gl'},cvs,X.name),el('div',{cls:'st0'},el('div',{cls:'nr'},num('d','Skade','Skade ved en ren træffer. Er der flere stykker, står der antal × skade.'),num('r','Radius','Hvor langt fra braget man stadig bliver ramt. Te har 38.'),num('q','Skud','Så mange skud får du i hver runde. De kan ikke spares op.')),X.bar,X.msg),
    sc,el('div',{cls:'fo'},X.tb=btn('Prøveskud','Se det i luften. Dukken i den anden ende mærker ikke noget. Tror vi. Tast P.',test),btn(go,ctx.where==='hjem'?'Gemmer våbnet. Du får det i hver ny kamp fra runde 2.':'Læg det nye våben klar. Det gælder fra næste runde.',()=>close(LAB.clean(X.c,meta)),'gem')));
  document.body.append(sec);say(ctx.where==='hjem'?'Alt bruger af den samme energi. Mere af ét er mindre af noget andet.':'Byg om. Det gælder fra næste runde.');upd(1);sfx('labdoer');
  addEventListener('keydown',keyd,true);X.raf=requestAnimationFrame(tick);sec.tabIndex=-1;sec.focus({preventScroll:true});}
function close(r){if(!X)return;const c=X;X=null;cancelAnimationFrame(c.raf);removeEventListener('keydown',keyd,true);c.sec.remove();try{if(c.back&&c.back.isConnected)c.back.focus({preventScroll:true});}catch(e){}if(c.ctx.done)c.ctx.done(r);}
function keyd(e){if(!X)return;const cx=document.getElementById('codex');if(cx&&!cx.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(X.sim)X.sim=null;else close(null);return;}
  if((e.key==='p'||e.key==='P')&&!(e.target.tagName==='INPUT'&&e.target.type!=='range')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();test();return;}
  if(e.key==='Tab'){const l=[...X.sec.querySelectorAll('button:not(:disabled),input')],i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1){e.preventDefault();l[e.shiftKey?l.length-1:0].focus();}}}
const say=(t,bad)=>{X.msg.textContent=t;X.msg.className=bad?'ms bad':'ms';};

// ---------- koblingen mellem delene ----------
function put(k,v){const c=X.c,p=LAB.P[k];if((p.meta||0)>X.meta)return false;v=clamp(v,p.lo,p.hi);const n=Object.assign({},c,{[k]:v}),b=LAB.blocked(c,k);
  if(b&&k==='r'){if(v>b.max){n.r=b.max;say(b.t,1);}}else if(b&&!(b.max&&v<=b.max)&&v!==p.d0){say(b.t,1);return false;}
  let ks=0;if(k==='g'&&!v&&n.k>1){n.k=1;ks=1;}
  if(n.m&&n.r>44)n.r=44;let low=0;while(!LAB.fits(n)&&n.r>24){n.r-=2;low=1;}
  if(!LAB.fits(n)){say('Der er ikke mere energi. Sluk for noget andet først.',1);return false;}
  if(LABV.key(n)===LABV.key(c))return false;const a=LAB.stats(c),z=LAB.stats(n);X.c=n;X.sim=null;
  if(low&&k==='r')say('Længere rækker energien ikke.',1);else if(k!=='r'){const dr=n.r-c.r,dd=Math.round(LAB.total(n)-LAB.total(c));say(n.r<c.r?`${p.n}: radius faldt ${-dr}${dd<0?' og skaden '+-dd:''}.`:dd<0?`${p.n} åd ${-dd} skade.`:dd>0?`${dd} skade tilbage i glasset.`:`${p.n} ændret. Det kostede næsten ingenting.`);}
  else say(z.tot<a.tot?'Radius op, skade ned.':z.tot>a.tot?'Radius ned, skade op.':X.msg.textContent);
  if(ks)say('Så let en ting kan ikke skubbe voldsomt. Skub sat til mellem.');
  mark('d',z.tot-a.tot);mark('r',z.r-a.r);X.flash=1;upd();return true;}
const mark=(k,d)=>{if(d)X.fl[k]={d,t:performance.now()};};
function pick(k,v){const p=LAB.P[k];if((p.meta||0)>X.meta){say(lockT(k),1);return;}if(X.c[k]===v)return;sfx(put(k,v)?(k==='l'&&v?'lablyn':k==='a'&&v?'labsyre':'labskru'):'labtik');}
// skade trækkes: så må radius give sig
function dmgTo(v,d){let b=null;const c=X.c,hi=c.m?44:84;for(let r=24;r<=hi;r+=2){const t=LAB.total(Object.assign({},c,{r}));if(t<LAB.FLOOR)continue;if(d&&(d>0?r>=c.r:r<=c.r))continue;const e=Math.abs(t-v);if(!b||e<=b.e)b={r,e,t};}
  if(b&&b.r!==c.r){const up=b.r<c.r;put('r',b.r);say(up?'Skade op, radius ned.':'Skade ned, radius op.');}if(b&&v>b.t+.6&&b.r<=26||!b&&d>0)say('Radius er i bund. Fjern en del, hvis den skal slå hårdere.',1);else if(b&&v<b.t-.6&&b.r>=hi-2||!b&&d<0)say(c.m?LAB.blocked(c,'r').t:'Radius er i top. Brug energien på en del i stedet.',1);}
function swap(k){const b=LAB.blocked(X.c,k);if(!b)return;const c=Object.assign({},X.c);for(let i=0;i<4;i++){const q=LAB.blocked(c,k);if(!q)break;c[q.k]=q.max?Math.min(q.max,c[q.k]):LAB.P[q.k].d0;}X.c=c;const v=k==='s'?2:1;if(put(k,v))say(`${LAB.P[b.k].n} ud. ${LAB.P[k].n} ind.`);sfx('labskru');upd();}
const lockT=k=>`Glasset er plomberet. Det åbner efter ${LAB.P[k].meta} ${LAB.P[k].meta===1?'færdig kamp':'færdige kampe'}.`;
function sync(){if(!X)return;X.r_d.value=Math.round(LAB.total(X.c));X.r_r.value=X.c.r;}
function upd(){const c=X.c,s=LAB.stats(c),tot=LAB.total(c);X.n_d.textContent=s.n>1?`${s.n}×${s.per}`:s.per;X.n_r.textContent=s.r;X.n_q.textContent=s.shots;
  if(document.activeElement!==X.r_d||!X.r_d.matches(':active'))X.r_d.value=Math.round(tot);if(document.activeElement!==X.r_r||!X.r_r.matches(':active'))X.r_r.value=c.r;X.o_d.textContent=s.tot;X.o_r.textContent=c.r;X.l_d.textContent=s.n>1?`${s.n} stykker à ${s.per}, hvis alle rammer.`:'';const rc=cost(c,'r');X.l_r.textContent=rc>.5?`Æder ${Math.round(rc)} skade.`:'';X.r_d.style.setProperty('--v',(tot-15)/51*100+'%');X.r_r.style.setProperty('--v',(c.r-24)/60*100+'%');
  const seg=[['Skade',tot,'#e8dcb4']],ks=Object.keys(HUE);for(const k of ks){const v=k==='s'?0:cost(c,k);if(v>.4)seg.push([LAB.P[k].n,v,HUE[k]]);}const sum=seg.reduce((a,b)=>a+b[1],0);X.bar.replaceChildren(...seg.map(([n,v,h])=>el('i',{style:`flex:${v.toFixed(2)};background-color:${h}`,tip:`${n}: ${Math.round(v/sum*100)} % af energien.`})));X.bar.setAttribute('aria-label','Energi: '+seg.map(q=>q[0]+' '+Math.round(q[1]/sum*100)+' %').join(', '));
  for(const k in X.rows){const w=X.rows[k],on=LAB.on(c,k),lk=(LAB.P[k].meta||0)>X.meta,b=lk?null:LAB.blocked(c,k),full=b&&!b.max;w.r.className='rw'+(on?' on':'')+(full||lk?' off':'');w.b.forEach((q,i)=>{const v=i+LAB.P[k].lo;q.setAttribute('aria-pressed',String(c[k]===v));q.disabled=!!(lk||(b&&v!==LAB.P[k].d0&&!(b.max&&v<=b.max)));});
    const d=Math.round(cost(c,k));w.co.textContent=!on||lk?'':k==='s'?`${s.n} × ${s.per}`:d>0?`æder ${d} skade`:d<0?`giver ${-d} skade`:'næsten gratis';
    if(lk)w.why.replaceChildren(lockT(k));else if(b)w.why.replaceChildren(b.t+' ',...(full?[el('button',{text:`Byt med ${LAB.P[b.k].n}`,tip:`Tager ${LAB.P[b.k].n} ud og sætter ${LAB.P[k].n} i.`,on:()=>swap(k)})]:[]));else w.why.replaceChildren(...(k==='a'&&on?[`${s.acid} skade ad gangen, op til ${c.a+1} ture.`]:k==='l'&&on?[`${s.bolt} skade på op til ${c.r+110} skridts afstand.`]:[]));}
  jars();}
function jars(){const L=store.get('lab3')||[];X.jars.replaceChildren(...[0,1,2].map(i=>{const q=L[i]?LAB.clean(L[i],X.meta):null,c=el('canvas',{width:150,height:150}),g=c.getContext('2d');g.translate(75,75);g.lineWidth=5;g.strokeStyle='#6d7f6a';g.fillStyle='#10140f';g.beginPath();g.roundRect(-52,-54,104,118,14);g.fill();if(q){g.save();LABV.icon(g,q,.72);g.restore();}g.stroke();g.fillStyle='#4c4a48';g.fillRect(-46,-68,92,16);g.strokeStyle=INKC;g.lineWidth=3;g.strokeRect(-46,-68,92,16);
    const h=el('button',{text:'Hent',tip:q?'Hent våbnet ned fra hylden.':'Glasset er tomt.',on(){X.c=LAB.clean(q,X.meta);X.name.value=X.c.n;X.sim=null;say(`${X.c.n||'Den navnløse'} er vågnet.`);sfx('labskru');upd();}});h.disabled=!q;
    return el('div',{cls:'jr'},c,el('b',{text:q?q.n||'Navnløs':'Tomt glas'}),h,el('button',{text:'Gem',tip:'Sæt en kopi af våbnet på hylden. Det, der stod der, bliver smidt ud.',on(){const l=store.get('lab3')||[];l[i]=Object.assign({},X.c);store.set('lab3',[0,1,2].map(j=>l[j]||null));say('Kopien står på hylden.');sfx('labskru');jars();}}));}));}

// ---------- billedet ----------
let bg=null;
function room(g,w,h){const R=lrand(19),cx=w/2,fl=h-56;g.fillStyle='#171b18';g.fillRect(0,0,w,h); // puds
  for(let i=0;i<9;i++){const x=R()*w,y=R()*h*.8,s=26+R()*60;patch(g,rough([[x-s,y],[x-s*.3,y-s*.5],[x+s*.8,y-s*.3],[x+s,y+s*.3],[x-s*.2,y+s*.5]],i+2,5),['#1e241d','#141714','#22261c'][i%3],'#0d100e',1.2);}
  for(const[bx,by]of[[cx-w*.36,h*.3],[cx+w*.3,h*.62]])for(let r=0;r<4;r++)for(let k=0;k<3;k++){const x=bx+k*24+(r%2?11:0)-30,y=by+r*12;if(R()<.24)continue;ink(g,rough([[x,y],[x+21,y+1],[x+21,y+9],[x,y+10]],r*7+k,.7),shade('#5a2c20',-.2*R()),{lw:1.2,s:2,hi:0});}
  g.fillStyle='rgba(196,190,140,.07)';g.beginPath();g.moveTo(cx-18,0);g.lineTo(cx+18,0);g.lineTo(cx+118,fl);g.lineTo(cx-118,fl);g.fill();g.fillStyle='rgba(196,190,140,.06)';g.beginPath();g.moveTo(cx-10,0);g.lineTo(cx+10,0);g.lineTo(cx+74,fl);g.lineTo(cx-74,fl);g.fill();
  inkLine(g,crackP(cx-w*.2,8,90,5,1.2),1.6,'#0a0c0a');inkLine(g,crackP(cx+w*.36,20,80,8,1.8),1.6,'#0a0c0a');
  ink(g,rrP(-20,14,w+40,9,3),'#3d4038',{lw:2,s:3,hi:1});for(let x=30;x<w;x+=92)ink(g,rrP(x,10,9,17,2),'#54513f',{lw:1.6,s:2,hi:1}); // rør
  const shelf=(x,y,n,sd)=>{ink(g,rrP(x,y,n*36+8,7,1),'#3a2a20',{lw:2,s:2.4,hi:1});const L=lrand(sd);for(let i=0;i<n;i++){const X=x+22+i*36,H0=30+L()*12;g.fillStyle=['#2a3326','#33291f','#26302f'][i%3];g.strokeStyle=INKC;g.lineWidth=2;g.beginPath();g.roundRect(X-13,y-H0,26,H0,5);g.fill();g.stroke();g.save();g.globalAlpha=.55;g.beginPath();g.rect(X-12,y-H0+7,24,H0-8);g.clip();const k=(sd+i)%4;g.fillStyle='#8f8462';g.strokeStyle='#171008';g.lineWidth=1.2;if(k===0){ell(g,X,y-13,8,9);g.fill();g.stroke();g.fillStyle='#171008';ell(g,X-3,y-14,2,2.6);g.fill();ell(g,X+3.4,y-14,2,2.6);g.fill();}else if(k===1){for(let j=0;j<4;j++){g.beginPath();g.roundRect(X-10+j*5,y-18+(j%2)*2,4.4,8,1.4);g.fill();g.stroke();}}else if(k===2){g.beginPath();g.moveTo(X-7,y-2);g.quadraticCurveTo(X-9,y-24,X,y-20);g.quadraticCurveTo(X+10,y-14,X+4,y-2);g.fill();g.stroke();}else{for(let j=0;j<3;j++){ell(g,X-5+j*5,y-9-(j%2)*7,4,4);g.fill();g.stroke();g.fillStyle='#171008';ell(g,X-5+j*5,y-9-(j%2)*7,1.4,1.4);g.fill();g.fillStyle='#8f8462';}}g.restore();ink(g,rrP(X-14,y-H0-4,28,6,1),'#4c463c',{lw:1.6,s:2,hi:0});}};
  shelf(cx-w/2+8,h*.4,w>600?5:3,2);shelf(cx+w/2-(w>600?196:124),h*.33,w>600?5:3,5);
  ink(g,rough([[-10,fl],[w+10,fl-1],[w+10,h+10],[-10,h+10]],3,1),'#3a2b20',{lw:2.6,s:0,hi:2});for(let i=0;i<7;i++)inkLine(g,P2(`M0 ${fl+9+i*8}Q${w*.4} ${fl+6+i*8+R()*5} ${w} ${fl+10+i*8}`),1,'#1e140e');grime(g,rrP(0,fl,w,60,0),4,1.2,[0,fl,w,60]);
  // kolbe med syre til venstre
  const ax=cx-132,p=P2(`M${ax-9} ${fl-86}V${fl-52}L${ax-32} ${fl-8}Q${ax-34} ${fl-1} ${ax-24} ${fl-1}H${ax+24}Q${ax+34} ${fl-1} ${ax+32} ${fl-8}L${ax+9} ${fl-52}V${fl-86}Z`);g.fillStyle='rgba(120,150,120,.18)';g.fill(p);g.save();g.clip(p);g.fillStyle='#6f7a26';g.fillRect(ax-40,fl-36,80,40);g.fillStyle='#8f9a34';g.fillRect(ax-40,fl-36,34,40);g.fillStyle='#b9c25a';g.fillRect(ax-40,fl-37,80,3);g.restore();inkLine(g,p,3);inkLine(g,P2(`M${ax-22} ${fl-14}L${ax-7} ${fl-46}`),2.4,'rgba(226,236,200,.5)');ink(g,rrP(ax-13,fl-93,26,8,2),'#4b3a2a',{lw:2,s:3,hi:1});
  const tube=P2(`M${ax} ${fl-92}C${ax} ${fl-140} ${cx-86} ${fl-150} ${cx-78} ${fl-52}`);inkLine(g,tube,7);inkLine(g,tube,4,'#3f4a3a');
  // spole til højre
  const sx=cx+132;ink(g,rrP(sx-24,fl-20,48,20,2),'#4a4038',{lw:2.4,s:5,hi:1.6});ink(g,rrP(sx-10,fl-92,20,73,3),'#2c2a28',{lw:2,s:4,hi:0});for(let i=0;i<13;i++){const y=fl-26-i*5;inkLine(g,P2(`M${sx-13} ${y}Q${sx} ${y+5} ${sx+13} ${y-1}`),4.6);inkLine(g,P2(`M${sx-13} ${y}Q${sx} ${y+5} ${sx+13} ${y-1}`),2.6,i%4?'#a0622f':'#7d4522');}ink(g,ellP(sx,fl-103,15,12),'#8b9499',{lw:2.4,s:7,hi:2,mid:true});grime(g,ellP(sx,fl-103,15,12),4,1,[sx-15,fl-115,30,24]);
  const kab=P2(`M${sx-24} ${fl-8}Q${cx+100} ${fl+14} ${cx+80} ${fl-4}`);inkLine(g,kab,5);inkLine(g,kab,2.4,'#6b1d18');
  g.save();const v=g.createRadialGradient(cx,h*.5,h*.3,cx,h*.5,w*.62);v.addColorStop(0,'rgba(6,8,7,0)');v.addColorStop(1,'rgba(6,8,7,.72)');g.fillStyle=v;g.fillRect(0,0,w,h);g.restore();}
const liqOf=c=>c.a?['#5d6a22','#3f4a1a']:c.l?['#2d5560','#1d3a46']:c.u?['#562032','#381420']:c.f?['#6a3a1c','#472412']:['#5e5128','#40381d'];
function tick(now){if(!X)return;X.raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-X.last)/1000||0);X.last=now;X.t+=dt;const c=X.cvs,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const D=Math.min(2.5,devicePixelRatio||1);if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=Math.round(w*D);c.height=Math.round(h*D);bg=null;}
  for(const k of['d','r']){const f=X.fl[k],e=X['d_'+k];if(f&&now-f.t<2200){const t=(f.d<0?'▼ ':'▲ ')+Math.abs(f.d);if(e.textContent!==t){e.textContent=t;e.className=f.d<0?'dn':'up';}}else if(e.textContent)e.textContent='';}
  const g=c.getContext('2d');g.setTransform(D,0,0,D,0,0);if(X.sim)return range(g,w,h,dt);if(X.name.hidden)X.name.hidden=false;glass(g,w,h,D);}
function glass(g,w,h,D){const k=Math.min(w/390,h/262),vw=w/k,vh=h/k,cx=vw/2,fl=vh-56,T=X.t,K=calm?0:1;
  if(!bg||bg.w!==w||bg.h!==h){const q=document.createElement('canvas');q.width=w*D;q.height=h*D;const d=q.getContext('2d');d.scale(D*k,D*k);room(d,vw,vh);bg={c:q,w,h};}g.drawImage(bg.c,0,0,w,h);g.save();g.scale(k,k);
  const J=78,top=fl-Math.min(190,vh-52),liq=liqOf(X.c),jar=P2(`M${cx-J+14} ${top}H${cx+J-14}Q${cx+J} ${top+4} ${cx+J} ${top+22}V${fl-14}Q${cx+J} ${fl} ${cx+J-14} ${fl}H${cx-J+14}Q${cx-J} ${fl} ${cx-J} ${fl-14}V${top+22}Q${cx-J} ${top+4} ${cx-J+14} ${top}Z`);
  const lk=(X.lk=X.lk||{a:liq[0],b:liq[1]});lk.a=liq[0];lk.b=liq[1];g.fillStyle='#0d110e';g.fill(jar);g.save();g.clip(jar);const ly=top+20+Math.sin(T*.5)*1.5*K;g.fillStyle=lk.b;g.fillRect(cx-J,ly,J*2,fl);g.fillStyle=lk.a;g.beginPath();g.moveTo(cx-J,ly);g.lineTo(cx+J*.3,ly);g.quadraticCurveTo(cx+J*.55,(ly+fl)/2,cx+J*.2,fl);g.lineTo(cx-J,fl);g.fill();g.fillStyle='rgba(230,226,180,.28)';g.fillRect(cx-J,ly-1,J*2,2.4);
  for(let i=0;i<4;i++){const f=(T*.085+i*.27)%1,x=cx-46+i*31+Math.sin(T*.7+i*2)*4;g.globalAlpha=.4*Math.sin(f*Math.PI);g.strokeStyle='#d9dcb0';g.lineWidth=1.3;ell(g,x,fl-6-f*(fl-ly-10),2.2+i%3,2.2+i%3);g.stroke();}g.globalAlpha=1;
  const br=1+.018*Math.sin(T*1.1)*K,avail=fl-top-36,sc=Math.min(1.42,avail/118);X.flash=Math.max(0,X.flash-.03);const R0=LABV.RD(X.c),up=X.c.g===0?41:X.c.l?R0*.72+22:X.c.f?22:8,dn=X.c.g===2?36:X.c.b?R0*.0+(X.c.b*2+1)*7.5+2:X.c.h?26:6,s2=Math.min(sc,(avail+8)/(R0*2+up+dn)),oy=(up-dn)/2*s2;g.save();g.translate(cx,(top+16+fl)/2+oy+Math.sin(T*.6)*1.6*K);g.rotate(Math.sin(T*.37)*.025*K+X.flash*.05);g.scale(br*s2/1,1/br*s2);g.scale(1/1,1);spr(g,'labL'+LABV.key(X.c),0,0,190,200,q=>LABV.spec(q,X.c));
  if(X.c.a){const f=(T*.3)%1;g.fillStyle='#b9c25a';g.globalAlpha=1-f;ell(g,R0*.9,R0*.3+f*34,2.3,3.4);g.fill();g.globalAlpha=1;}g.restore();
  g.restore();inkLine(g,jar,4.6);inkLine(g,P2(`M${cx-J+9} ${top+30}V${fl-26}`),4,'rgba(222,232,205,.34)');inkLine(g,P2(`M${cx-J+17} ${top+34}V${top+74}`),2,'rgba(222,232,205,.28)');inkLine(g,P2(`M${cx+J-3} ${top+56}l-9 5l-3 9l-11 4M${cx+J-15} ${top+70}l2 10l-7 6`),1.4,'rgba(222,232,205,.55)');
  ink(g,rrP(cx-J+6,top-11,J*2-12,15,3),'#4c4a45',{lw:2.6,s:4,hi:1.6,mid:true});for(const s of[-1,0,1]){g.fillStyle='#8a7a5a';ell(g,cx+s*46,top-4,2.4,2.4);g.fill();}
  // boble i kolben og en sjælden gnist fra spolen
  {const f=(T*.16)%1,ax=cx-132;g.globalAlpha=.8*Math.sin(f*Math.PI);g.fillStyle='#c9d26a';ell(g,ax+5,fl-6-f*28,2.8,2.8);g.fill();g.globalAlpha=1;}
  {const P0=X.c.l?6:11,f=(T%P0)/1.25;if(f<1&&T>1.5){if(!X.zap&&f<.3){X.zap=1;if(T>3)sfx('labtik');}const y=fl-103;LABV.bolt(g,{x:cx+118,y,x1:cx+J-10,y1:top-6,sd:Math.floor(T/P0)*5+1},calm?.5:f,.62);if(!calm){g.fillStyle=`rgba(150,200,205,${.08*(1-f)})`;g.fillRect(0,0,vw,vh);}}else X.zap=0;}
  g.restore();}

// ---------- prøvebanen ----------
function test(){if(!X)return;const n=X.shots++,s=newMatch(77,{name:'Dig',pot:(typeof me!=='undefined'&&POTS[me.pot]?me.pot:'kamille')},{name:'Dukken',pot:'tove'},3,{demo:1});s.order=['lag'];s.round=0;startRound(s);s.who=0;s.wind=3;s.pl[1].pot='earl';const w0=new World(s);s.pl.forEach((p,i)=>{p.x=i?885:515;p.y=w0.topAt(p.x)-1;p.iso=0;p.cosy=0;p.hp=100;p.max=130;});s.pl[0].pot=s.pl[0].pot==='earl'||s.pl[0].pot==='chai'?'kamille':s.pl[0].pot;s.pl[0].lab=Object.assign({},X.c);s.pl[0].inv={lab:1};
  // hver anden gang lige ved siden af, så man ser, hvad delene gør
  const w=new World(s,true),e=w.st.pl[1],miss=X.c.h||X.c.b||X.c.f?true:n%2===1,o0=e.x;if(miss)e.x-=X.c.h||X.c.f?70:62;const yy=e.y;if(miss)e.y=w.topAt(e.x);let b=null;const f=(a,p)=>{const z=flight(w,0,'lab',a,p,400);if(!b||z.d<b.d)b={a,p,d:z.d};};for(let i=0;i<240;i++)f(38+Math.random()*36,35+Math.random()*45);for(let i=0;i<80;i++)f(b.a+(Math.random()-.5)*4,b.p+(Math.random()-.5)*4);e.x=o0;e.y=yy;
  w.st.pl[0].ang=b.a;const cc=document.createElement('canvas');cc.width=GW;cc.height=GH;X.sim={w,b,t:0,acc:0,end:0,cc,dirty:1,tx:[],br:[],arc:[],tr:{},miss,sum:0};say(miss?'Lige ved siden af. Se, hvad delene gør.':'En ren træffer.');}
function soil(S){const m=S.w.mask,g=S.cc.getContext('2d'),im=g.createImageData(GW,GH),d=im.data;for(let i=0;i<GW;i++){let run=0;for(let j=0;j<GH;j++){const q=j*GW+i;if(!m[q]){run=0;continue;}run++;const z=(i*7+j*13+((i*j)%11))%17<2?-10:0,c=run<4?[150,138,104]:run<7?[34,24,20]:j%46<23?[74,52,40]:[60,41,33],o=q*4;d[o]=c[0]+z;d[o+1]=c[1]+z;d[o+2]=c[2]+z;d[o+3]=255;}}g.putImageData(im,0,0);S.dirty=0;}
function range(g,w,h,dt){const S=X.sim,W2=S.w;S.t+=dt;if(S.t>.9&&!S.go){S.go=1;W2.start({k:'lab',ang:S.b.a,pow:S.b.p});}
  if(S.go&&!W2.done){S.acc+=dt*.7;while(S.acc>=DT&&!W2.done){S.acc-=DT;W2.step();for(const o of W2.pr){if(o.x===undefined)continue;const k=o.kid?'k'+o.j:'m';(S.tr[k]=S.tr[k]||[]).push([o.x,o.y]);}
    for(const e of W2.evs){if(e.k==='op')S.dirty=1;else if(e.k==='sfx')sfx(e.n);else if(e.k==='fire')noise(.25,.3,1400,300);else if(e.k==='boing')tone(150,330,.14,.14,'triangle');else if(e.k==='boom')S.br.push({x:e.x,y:e.y,r:e.r,t:0});else if(e.k==='lablyn')S.arc.push(Object.assign({t:0,sd:3},e));else if(e.k==='hurt'){if(e.i)S.sum+=e.d;S.tx.push({x:e.x+S.tx.length%3*26-20,y:e.y-70,t:0,s:'−'+e.d,c:e.i?'#f3e6bb':'#e58a74'});}else if(e.k==='heal')S.tx.push({x:W2.st.pl[e.i].x,y:W2.st.pl[e.i].y-80,t:0,s:'+'+e.d,c:'#a9bf5a'});}W2.evs=[];}}
  if(W2.done){S.end+=dt;if(!S.said){S.said=1;say(S.sum?`Dukken tog ${S.sum} skade. Den sagde ingenting.`:'Dukken tog ingen skade. Den smiler.');}if(S.end>2){X.sim=null;return;}}
  if(S.dirty)soil(S);X.name.hidden=true;const x0=428,x1=992,z=Math.min(w/(x1-x0),h/330),cy=800-h/z*.5-150;let ty=cy;for(const o of W2.pr)if(o.y!==undefined&&o.y<cy-h/z*.42)ty=Math.min(ty,o.y+h/z*.42);S.cy=(S.cy??cy)+(ty-(S.cy??cy))*Math.min(1,dt*5);
  g.fillStyle='#141815';g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.scale(z,z);g.translate(-700,-S.cy);
  g.strokeStyle='rgba(190,196,150,.13)';g.lineWidth=1.5;for(let x=100;x<1400;x+=50){g.beginPath();g.moveTo(x,-900);g.lineTo(x,800);g.stroke();}for(let y=-900;y<800;y+=50){g.beginPath();g.moveTo(0,y);g.lineTo(1400,y);g.stroke();}
  g.drawImage(S.cc,0,0,W,H);
  for(const p of W2.st.pl){const f=p.fx&&p.fx.labsyre;if(f)LABV.pool(g,f.x,f.y,X.t,f.t);}
  for(const k in S.tr){const l=S.tr[k];g.strokeStyle='rgba(222,214,170,.5)';g.lineWidth=2.2;g.setLineDash([5,7]);g.beginPath();l.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.setLineDash([]);}
  W2.st.pl.forEach((p,i)=>{if(p.hp<=0&&p.sunk)return;g.save();g.translate(p.x,p.y+1);g.scale(1.12,1.12);drawPot(g,p.pot,{ang:i?120:S.b.a,hp:Math.max(.05,p.hp/p.max),side:i,t:1,mood:'n',gold:0,cosy:0});g.restore();});
  for(const o of W2.pr){if(o.x===undefined)continue;g.save();g.translate(o.x,o.y);g.rotate(o.k==='labbor'?Math.atan2(o.vy,o.vx)-Math.PI/2:o.k==='labrul'?o.x*.05:Math.sin(o.age*.05)*.4);LABV.icon(g,X.c,o.kid?.34:.5);g.restore();}
  for(const q of S.br){q.t+=dt/1.1;if(q.t>=1)continue;const f=Math.min(1,q.t*2.4);g.save();g.globalAlpha=1-q.t;g.fillStyle='#e9dcb0';if(q.t<.3){g.beginPath();const L=lrand(5);for(let i=0;i<22;i++){const a=i/22*6.283,r=q.r*f*(i%2?.72:1.05)*(.85+L()*.3);g.lineTo(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r);}g.fill();}g.strokeStyle='#e9a05a';g.lineWidth=3;ell(g,q.x,q.y,q.r,q.r);g.stroke();g.restore();}
  for(const a of S.arc){a.t+=dt/1.1;if(a.t<1)LABV.bolt(g,a,a.t);}
  for(const q of S.tx){q.t+=dt;if(q.t>1.9)continue;g.save();g.translate(q.x,q.y-q.t*14);g.scale(1/z,1/z);g.globalAlpha=Math.min(1,(1.9-q.t)*2);g.font='900 25px Figtree,sans-serif';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';g.strokeStyle=INKC;g.strokeText(q.s,0,0);g.fillStyle=q.c;g.fillText(q.s,0,0);g.restore();}
  g.restore();g.font='800 17px Figtree,sans-serif';g.textAlign='left';g.fillStyle='#cfc39a';g.fillText('Prøvebanen',12,24);}

Object.assign(LAB,{open,close:()=>close(null),isOpen:()=>!!X,_x:()=>X});
}
