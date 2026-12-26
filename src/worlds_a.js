// ===== VERDENER A: film, pirat, kontor, arkade (v3, FORFALD) =====
// Ro: baggrunden er bagt og står stille. Højst to langsomme bevægelser (I.A). Verdenens træk er én ting ad gangen.
// Reglernes ur: 42 skridt = 1 sekund for spilleren.
{
// ---------- fælles regelhjælp (deterministisk) ----------
// verdenens egen skade: kan aldrig slå ihjel
const sk=(w,i,d)=>{const p=w.st.pl[i];d=Math.min(d,p.hp-1);if(d>0)w.hurt(i,d,-1);};
const bland=(w,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(w.st)*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
const maerker=w=>w.st.pl.map(p=>Math.round(clamp(p.x+(rnd(w.st)*2-1)*45,200,1200)));
const bes=st=>(st&&st.vis&&st.vis[st.world])||1; // besøg nr.
// efter spillerens eget skud må verdenen ikke drukne nogen: fisk dem op
const red=w=>{if(w.phase!=='world')return;w.st.pl.forEach(p=>{if(p.hp<=0||p.y<w.st.coffee-2)return;for(let d=0;d<900;d+=10)for(const s of [1,-1]){const x=p.x+(p.x<700?s:-s)*d;if(x<185||x>1215)continue;const y=w.topAt(x);if(y<w.st.coffee-40){w.em('poof',{x:p.x,y:p.y});p.x=x;p.y=y-2;p.vx=0;p.vy=0;p.air=true;w.say(x,y-70,'Trukket op','#d8cdb0');return;}}});};

// ---------- fælles tegnehjælp ----------
let F={};const FT=()=>typeof T==='undefined'?0:T,AT=()=>F.A||0;
const nu=(id,f,a)=>typeof V!=='undefined'&&V&&V.st.world===id&&bes(V.st)>=f?a[1]:a[0]; // tekst, der følger besøget
const tx=(g,t,x,y,s,c,o={})=>{g.save();const fo=()=>g.font=o.f==='S'?s+'px Shrikhand,serif':(o.w||900)+' '+s+'px '+(o.f||'Figtree,sans-serif');fo();g.textAlign=o.a||'center';g.textBaseline='middle';if(o.max)while(g.measureText(t).width>o.max&&s>8){s--;fo();}if(o.st){g.lineJoin='round';g.strokeStyle=o.st;g.lineWidth=o.sw||6;g.strokeText(t,x,y);}g.fillStyle=c;g.fillText(t,x,y);g.restore();};
// baggrund: males én gang i 1000x700 og lægges over skærmen, let parallakse
const bgs={},bS=I=>{const k=I.vw+'x'+I.vh,s=Math.max((I.vw+90)/1000,(I.vh-I.area.b+30)/640);F.bs=F.bs||{};return F.bs[k]=Math.max(F.bs[k]||0,s);},land=I=>I.vw>I.vh*1.2,bY=I=>land(I)?-112*bS(I):0,bX=I=>I.vw/2-500*bS(I)+clamp((700-I.cam.x)*.05,-40,40);
const bag=(g,I,key,draw)=>{F.A=I.A;const s=bS(I),q=Math.min(2.6,Math.ceil(Math.min(2,I.dpr)*s*4)/4),k=key+q+land(I);if(bgs.k!==k){const c=document.createElement('canvas');c.width=1000*q;c.height=700*q;const d=c.getContext('2d');d.scale(q,q);draw(d);bgs.k=k;bgs.c=c;}
  const y0=bY(I);g.drawImage(bgs.c,bX(I),y0,1000*s,700*s);const e=700*s+y0;if(e<I.vh){g.fillStyle='#0d0f14';g.fillRect(0,e-1,I.vw,I.vh-e+1);}};
const iBag=(g,I,fn)=>{const s=bS(I);g.save();g.translate(bX(I),bY(I));g.scale(s,s);fn(g);g.restore();}; // levende ting i baggrundens koordinater
const bagW=(I,x,y)=>I.toWorld(bX(I)+x*bS(I),bY(I)+y*bS(I));
// form med skygge, skravering og snavs. a = [x,y,b,h]
const form=(g,p,c,a,o={})=>{ink(g,p,c,{lw:3,s:Math.min(a[2],a[3])*.22,hi:1.5,mid:true,...o});if(o.h!==0)hatch(g,p,o.hc||'rgba(12,8,12,.62)',o.gap||5,o.an??.95,[a[0]+a[2]*.5,a[1],a[2]*.5,a[3]],o.hw||1.1,o.seed||3);if(o.gr!==0)grime(g,p,o.seed||5,o.gr||1,a);};
const streg=(g,d,w=2,c)=>inkLine(g,typeof d==='string'?P2(d):d,w,c);
// plet på væg eller gulv: vand, sod, skimmel
const plet=(g,x,y,a,b,c,s)=>{const R=lrand(s),q=[];for(let i=0;i<13;i++){const t=i/13*6.283,r=.6+R()*.55;q.push([x+Math.cos(t)*a*r,y+Math.sin(t)*b*r]);}g.fillStyle=c;g.fill(blobP(q));};
const lys=(g,I,fn)=>{for(const c of I.V.map.candles)if(I.V.solid(c.x,c.y-c.h+3)&&I.V.solid(c.x,c.y-12)){g.save();g.translate(c.x,c.y);fn(g,c,c.h);g.restore();}};
const retning=o=>Math.cos(rad(o.ang))>=0?1:-1;
const revner=(g,path,hp,c)=>{const n=Math.round((1-hp)*7);if(!n)return;g.save();g.clip(path);g.strokeStyle=c||INKC;g.lineCap='round';for(let i=0;i<n;i++){const a=i*2.4+.6;g.lineWidth=1.3+(i%3)*.5;g.stroke(crackP(Math.cos(a)*26,-26+Math.sin(a)*26,24+i%3*8,i*7+3,a+3.14));}g.restore();};
const strik=(g,o,y=-13,w=23)=>{if(!(o.cosy>13))return;const c=SIDE[o.side===1?1:0];ink(g,rrP(-w,y,w*2,7,2),shade(c,-.2),{lw:2,s:3,hi:0});hatch(g,rrP(-w,y,w*2,7,2),INKC,3,1.2,[-w,y,w*2,8],1);};
const HUD=['kamille','earl','kurt','matcha','chai','tove'],HC=['#d2c7a8','#5e1f2a','#8f4a2a','#56624a','#4f7470','#8d918c'];
const kf=k=>HC[Math.max(0,HUD.indexOf(k))];
const baand=(g,top,d0,d1,col,line,am=5,fr=.03,ph=0,lw=2)=>{const p=new Path2D();let on=false;for(let i=0;i<GW;i+=3){if(top[i]>9000)continue;const x=i*2+1,y=top[i]+d0+Math.sin(x*fr+ph)*am;on?p.lineTo(x,y):p.moveTo(x,y);on=true;}for(let i=GW-1;i>=0;i-=3){if(top[i]>9000)continue;const x=i*2+1;p.lineTo(x,top[i]+d1+Math.sin(x*fr*.8+ph+1.7)*am);}p.closePath();g.fillStyle=col;g.fill(p);if(line){g.strokeStyle=line;g.lineWidth=lw;g.stroke(p);}return p;};
const skaerm=(I,x,y)=>{const o=I.toWorld(0,0);return[(x-o.x)*I.cam.z,(y-o.y)*I.cam.z];};
const ej=e=>e.x===undefined?null:e;
// varsel på jorden: stille ring og et skilt. n = true: det sker efter dette skud
const varsel=(g,I,x,n,t)=>{if(I.V.pr.some(o=>o.own===-1))return;const y=Math.min(I.V.topAt(x),I.st.coffee),z=1/I.cam.z,c=n?'#d1432e':'#b9a75a';g.save();g.translate(x,y);g.fillStyle='rgba(8,6,10,.6)';ell(g,0,2,56,9);g.fill();g.strokeStyle=INKC;g.lineWidth=6;ell(g,0,2,56,9);g.stroke();g.strokeStyle=c;g.lineWidth=3;g.setLineDash(n?[]:[10,8]);ell(g,0,2,56,9);g.stroke();g.setLineDash([]);{g.translate(0,18+26*z);g.scale(z,z);const w=n?46:58;g.fillStyle=INKC;g.beginPath();g.moveTo(-9,-13);g.lineTo(0,-26);g.lineTo(9,-13);g.fill();g.fillRect(-w/2,-14,w,22);tx(g,n?t||'NU':'næste',0,-3,15,n?'#ff8f78':'#e3d5a0');}g.restore();};
// skift til verdenens eget træk: andre gys venter imens
const tag=(o,s=4)=>{if(!o.tg){o.tg=1;if(typeof SCENE!=='undefined')SCENE.take('verden',s);}};
// ---- den lange mand: 300 høj, fødder i (0,0). m: 0 = tomt ansigt, 1 = åben mund, 2 = med ryggen til
const mand=(g,m=0,P={})=>{const fr=P.f||'#1d1c1f',hu=P.h||'#cfc8b6',L=P.lw||3;
  const ben=rough([[-30,0],[-33,-90],[30,-90],[27,0],[6,0],[1,-70],[-7,0]],4,1.2);ink(g,ben,shade(fr,-.3),{lw:L,s:5,hi:0});
  const ho=(s,x)=>{const p=P2(`M${x-6*s} -104Q${x-9*s} -84 ${x-6*s} -70L${x-8*s} -34L${x-4*s} -60L${x-2*s} -26L${x+1*s} -60L${x+4*s} -30L${x+5*s} -66L${x+10*s} -46L${x+8*s} -84L${x+6*s} -104Z`);ink(g,p,hu,{lw:L*.7,s:3,hi:0});};ho(1,-45);ho(-1,47);
  for(const s of[-1,1]){const p=rough([[s*24,-226],[s*42,-206],[s*53,-150],[s*54,-98],[s*37,-98],[s*33,-150],[s*22,-190]],6+s,1);ink(g,p,fr,{lw:L,s:6,hi:1.4});hatch(g,p,'rgba(0,0,0,.7)',4,1.2,[s>0?20:-60,-230,44,140],1);}
  const fk=rough([[-12,-236],[-31,-224],[-37,-170],[-33,-110],[-43,-52],[-20,-56],[2,-48],[24,-56],[41,-50],[34,-112],[38,-170],[31,-224],[12,-236]],9,1.4);form(g,fk,fr,[-46,-240,92,196],{lw:L,h:1,gap:4,gr:.5,s:18});
  if(m!==2){ink(g,polyP([[-9,-236],[9,-236],[3,-196],[-2,-196]]),shade(hu,-.12),{lw:L*.6,s:2,hi:0});streg(g,'M0 -196L-1 -60M-5 -170h1M-5 -140h1M-5 -110h1',1.6,shade(fr,-.5));}
  g.save();g.translate(1,-262);g.rotate(P.r??.12);const hd=P2('M-15 -20Q-14 -36 2 -36Q18 -34 17 -16Q16 6 10 18Q4 30 -2 29Q-10 26 -14 8Q-18 -4 -15 -20Z');ink(g,rrP(-7,18,14,16,3),shade(hu,-.25),{lw:L*.8,s:4,hi:0});ink(g,hd,m===2?shade(fr,.06):hu,{lw:L,s:9,hi:1.2,mid:true});
  if(m===2)for(let i=-3;i<4;i++)streg(g,`M${i*4} -34Q${i*5.4} -10 ${i*3.2} 22`,1.4,'#000');
  else{hatch(g,hd,'rgba(20,14,18,.6)',3.4,1.1,[1,-36,18,70],.9);g.fillStyle='rgba(18,14,18,.9)';g.fill(P2('M-11 -10Q-7 -16 -2 -9Q-3 0 -8 0Q-12 -3 -11 -10Z'));g.fill(P2('M4 -9Q9 -15 14 -8Q13 1 8 1Q4 -2 4 -9Z'));streg(g,'M-8 0L-9 12M9 1L8 14',1,'rgba(20,14,18,.7)');
    if(m===1){g.fill(P2('M-6 10Q0 6 6 10Q7 24 0 27Q-7 24 -6 10Z'));g.fillStyle='#cfc8b6';for(let i=-1;i<2;i++)g.fillRect(i*3.4-1.3,9.4,2.6,4);}else streg(g,'M-5 14Q0 13 6 15',1.3);
    ink(g,P2('M-16 -16Q-18 -38 2 -39Q21 -37 18 -14Q15 -27 4 -28Q-10 -28 -16 -16Z'),'#141215',{lw:L*.6,s:0,hi:0});}
  g.restore();};
const mandS=(g,k,m,x,y,sc,P)=>spr(g,'wa_mand'+k+m,x,y-150*sc,150,320,d=>{d.translate(0,150);mand(d,m,P);},sc);

// ================================================================ FILM: en beskadiget rulle fra 1912
const KLIP={byt:['Her mangler et stykke. De to har byttet plads.','Scene 4 før scene 3. I står forkert.','Ingen kan huske, hvem der stod hvor.'],brand:['Filmen har siddet fast foran lampen.','Nitratfilm. Må ikke opvarmes.','Hullet har altid været der.'],han:['Han står ikke på rollelisten.','Manden bag jer. Vend jer ikke om.','Han har rørt ved jer.'],bag:['Rullen kører baglæns. Noget er ikke sket.','Vi tager den om. De levede jo.','Klip det ud, der gjorde ondt.']};
PROJ.filmcut={step(w,o){const s=w.st;
    if(o.age===12)w.em('filmkort',{t:o.t,v:o.v});
    if(o.t==='byt'&&o.age===60){const a=s.pl[0],b=s.pl[1];for(const k of ['x','y']){const q=a[k];a[k]=b[k];b[k]=q;}for(const p of s.pl){p.ang=180-p.ang;p.vx=0;p.vy=0;}w.sfx('filmklip');}
    if(o.t==='han'){if(o.age===92)w.sfx('filmhan');if(o.age===118)s.pl.forEach((p,i)=>{if(p.hp>0)sk(w,i,5);});}
    if(o.t==='brand'){if(o.age===84)w.sfx('filmbrand');if(o.age===138){const y=Math.min(w.topAt(o.x),s.coffee);w.op(0,o.x,y+6,46);w.em('shake',{n:4});s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<85&&Math.abs(p.y-y)<110){sk(w,i,9);w.knock(i,p.x<o.x?-60:60,-120);}});}}
    if(o.t==='bag'&&o.age===96){s.pl.forEach((p,i)=>{const d=Math.floor((o.h[i]-p.hp)/2);if(d>0)w.heal(i,Math.min(12,d));});w.sfx('filmbag');}
    if(o.age>(o.t==='byt'?128:o.t==='bag'?140:166))w.kill(o);},draw(g,o,I){tag(o);}};
WORLDS.film={noName:1,n:'Stumfilmen',get d(){return nu('film',3,['Et stykke film mangler: Skuddet springer frem i luften. Efter hvert skud klippes én ting om.','To stykker film mangler nu: Skuddet springer frem to gange. Efter hvert skud klippes én ting om.']);},tier:3,turns:4,noCat:true,noFlame:true,
  now:s=>bes(s)>=3?'Skuddet springer to gange.':'Skuddet springer et stykke.',
  help:'En ødelagt film fra 1912. Der mangler billeder, så skuddet pludselig springer frem. Hullet i sigtelinjen viser hvor. Efter hvert skud sker én ting: I bytter plads, filmen brænder hul, noget sker baglæns, eller han kommer nærmere. Fra tredje besøg mangler der to stykker.',
  rules:{enter(w){const s=w.st;s.wd={n:0,j:10+Math.floor(rnd(s)*7),plan:bland(w,['byt','han','brand','bag']),hp:s.pl.map(p=>p.hp)};},
    pro(w,o){const j=w.st.wd.j;if(o.age===j||(o.age===j+13&&bes(w.st)>=3)){const x=o.x,y=o.y,k=bes(w.st)>=3?.22:.32;o.x+=o.vx*k;o.y+=o.vy*k;if(!o.probe){w.em('filmhop',{x,y,x2:o.x,y2:o.y});w.sfx('filmklip');}}},
    tick:red,
    after(w){const s=w.st,d=s.wd,t=d.plan[d.n%4],q=rnd(s);d.n++;w.pr.push({k:'filmcut',t,h:d.hp,v:(bes(s)+d.n)%3,own:-1,x:t==='brand'?Math.round(700+(q*2-1)*230):700,y:330,age:0});d.j=10+Math.floor(rnd(s)*7);}},
  pal:{wall:'#5d5d5d',mot:'#525252',ice:'#d9d9d9',ice2:'#eee',lay:[['#8d8d8d',50],['#4a4a4a',10],['#a6a6a6',44]],sp:['#111','#ccc'],liq:{a:'#1c1c1c',b:'rgba(14,14,14,.93)',c:'#050505',line:'#8b8b8b'}},
  // terrænet: stablet film. På hvert billede står han et skridt nærmere
  cake(g,{top,R,path,st}){path(0);g.clip();g.fillStyle='#191817';g.fillRect(0,0,W,H);const v=bes(st);let y=250,n=0;
    while(y<H+20){const h=78,off=R()*90;g.fillStyle=n%2?'#242220':'#1b1a19';g.fillRect(0,y,W,h);for(let x=-off;x<W;x+=22){g.fillStyle=R()<.08?'#3a3733':'#aba698';g.fillRect(x,y+5,10,8);g.fillRect(x,y+h-13,10,8);}
      for(let x=-off,i=0;x<W;x+=104,i++){const c=['#989489','#7d796f','#6a665e'][Math.floor(R()*3)];g.save();g.beginPath();g.rect(x+4,y+18,96,h-36);g.clip();g.fillStyle=c;g.fillRect(x,y,110,h);
        // værelset
        g.fillStyle=shade(c,-.45);g.fillRect(x,y+h-32,110,20);g.fillStyle='#100f10';g.fillRect(x+42,y+22,22,30);streg(g,polyP([[x+4,y+h-20],[x+30,y+h-34],[x+30,y+16]],false),1.5);streg(g,polyP([[x+100,y+h-20],[x+76,y+h-34],[x+76,y+16]],false),1.5);
        const z=.35+((i*3+n*2)%12)/12*1.5,X=x+53+(i%5-2)*2,Y=y+h-24+z*9;if((i+n)%7!==3){g.fillStyle='#0b0a0b';g.beginPath();g.moveTo(X-6*z,Y);g.lineTo(X-7*z,Y-22*z);g.lineTo(X+7*z,Y-22*z);g.lineTo(X+6*z,Y);g.fill();g.fillStyle=v>=6?'#0b0a0b':'#d5cfbf';ell(g,X,Y-27*z,3.4*z,5*z);g.fill();g.fillStyle='#0b0a0b';ell(g,X-1.3*z,Y-28*z,.9*z,1.3*z);g.fill();ell(g,X+1.5*z,Y-28*z,.9*z,1.3*z);g.fill();}
        if(R()<.16)plet(g,x+20+R()*70,y+30+R()*20,16+R()*20,12+R()*12,'#0a0909',i+n*40);if(R()<.3)streg(g,crackP(x+R()*100,y+18,50,i+n*9,1.4),1.1,'#dcd6c6');g.restore();}
      g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,y+1,W,2);y+=h;n++;}
    // scenegulvet: ormædte brædder
    baand(g,top,10,46,'rgba(6,5,6,.55)',null,3,.02);const p=baand(g,top,-16,26,'#b5afa1',INKC,1,.02,0,3);baand(g,top,16,28,'#56524b',INKC,1,.02);hatch(g,p,'rgba(20,16,18,.55)',9,.02,[160,240,1080,420],1,6);
    for(let x=176;x<1230;x+=34+R()*30){const t=top[Math.floor(x/2)];if(t>9000)continue;streg(g,polyP([[x,t-2],[x-5+R()*6,t+18]],false),2.2);g.fillStyle=INKC;ell(g,x+7,t+8,1.6,1.6);g.fill();if(R()<.3)streg(g,crackP(x+12,t+3,18,x|0,1.5),1.4);}},
  wall(g,I){const v=I.visit,fl=v>=3&&v%2===1,sh=[0,1,2,3,4,5].map(i=>I.show(i,6)),d=I.st.wd||{},L=land(I),dx=L?-128:0;bag(g,I,'film'+v,g=>{if(fl){g.translate(1000,0);g.scale(-1,1);}
      const R=lrand(9);g.fillStyle='#4b4844';g.fillRect(0,0,1000,700);
      // bagvæg, sidevægge, gulv, loft: en malet kulisse, der er blevet for gammel
      const bv=polyP([[250,60],[760,70],[752,452],[240,460]]);form(g,bv,'#7a766d',[240,60,520,400],{lw:3,s:0,h:0,gr:1.6,hi:0});for(let x=262;x<750;x+=26)streg(g,`M${x} 66L${x-3} 456`,1,'rgba(20,18,20,.35)');
      form(g,polyP([[0,0],[250,60],[240,460],[0,640]]),'#5a5650',[0,0,250,640],{lw:3,s:0,hi:0,gr:1.4,gap:9});form(g,polyP([[1000,0],[760,70],[752,452],[1000,640]]),'#403d39',[752,0,250,640],{lw:3,s:0,hi:0,gap:7});
      g.fillStyle='#2f2c2a';g.fill(polyP([[0,640],[240,460],[752,452],[1000,640],[1000,700],[0,700]]));for(let i=-7;i<16;i++)streg(g,polyP([[250+i*34,458],[250+i*34+(i-7)*70,700]],false),1.6,'#141213');g.fillStyle='#262321';g.fill(polyP([[0,0],[250,60],[760,70],[1000,0]]));
      // lyset fra vinduet ligger som en flade på væggen
      g.fillStyle='rgba(214,208,194,.5)';g.fill(polyP([[560,150],[672,122],[690,330],[570,372]]));g.fillStyle='rgba(30,27,28,.8)';for(const q of[[[612,137],[620,136],[634,354],[626,358]],[[562,238],[682,218],[683,228],[563,250]]])g.fill(polyP(q));
      // døren i baggrunden
      g.save();g.translate(dx,0);ink(g,rough([[384,150],[496,148],[498,458],[380,460]],3,1.6),'#5c5750',{lw:3,s:8});g.fillStyle='#080708';g.fill(rough([[398,166],[482,164],[483,457],[396,459]],5,1.2));form(g,polyP([[396,166],[352,142],[348,490],[394,459]]),'#6b665d',[348,142,48,350],{lw:3,s:8,gr:1});g.restore();
      // vindue til venstre med tætte sprosser
      ink(g,polyP([[60,120],[170,142],[166,372],[54,400]]),'#1c1a1b',{lw:4,s:0,hi:0});g.fillStyle='#d6d0c2';for(const q of[[[72,136],[108,143],[106,232],[69,238]],[[120,145],[158,152],[156,226],[118,230]],[[68,252],[106,246],[104,364],[64,374]],[[118,244],[156,240],[154,352],[116,361]]])g.fill(polyP(q));
      // billede med vendt ryg, spejl
      g.save();g.translate(L?150:0,0);ink(g,rrP(280,150,62,82,1),'#2b2826',{lw:4,s:6});g.fillStyle='#8a857a';g.fillRect(289,160,44,62);g.fillStyle='#1b191a';g.fill(P2('M296 222Q296 198 306 194Q300 172 312 170Q325 172 318 194Q328 198 328 222Z'));g.restore();
      // tung gardin i siderne
      for(const s of[0,1]){g.save();if(s){g.translate(1000,0);g.scale(-1,1);}form(g,rough([[-20,-20],[210,-20],[176,90],[118,190],[72,330],[86,520],[60,720],[-20,720]],7,2),'#262324',[-20,-20,240,740],{lw:5,s:26,gap:8});for(const q of['M40 -10Q50 260 26 700','M95 -10Q92 160 52 300','M160 -10Q132 110 84 210'])streg(g,q,3,'#0c0b0c');g.restore();}
      for(let i=0;i<7;i++)streg(g,crackP(250+R()*480,80+R()*300,60+R()*120,i+3),1.3,'rgba(15,13,14,.8)');plet(g,690,100,110,52,'rgba(22,19,20,.42)',4);plet(g,250,430,70,60,'rgba(22,19,20,.5)',8);
      // ---- lag efter besøg
      if(sh[0]){ // tom kørestol i lyset
        g.save();g.translate(628,452);g.fillStyle='rgba(0,0,0,.5)';g.fill(polyP([[-30,0],[34,0],[130,34],[40,30]]));streg(g,'M-24 -96L-18 -30H26L30 -96M-18 -30L-28 -4M26 -58H34',5);for(const x of[-18,24]){g.strokeStyle=INKC;g.lineWidth=4;ell(g,x,-24,13,26);g.stroke();}ink(g,polyP([[-24,-94],[22,-92],[24,-40],[-20,-40]]),'#3a3634',{lw:3,s:8});g.restore();}
      if(sh[1])for(const[x,y,s]of[[88,236,1],[136,228,.9]]){ // ansigter mod ruden udefra
        g.fillStyle='#1a1819';g.fill(P2(`M${x-15*s} ${y}Q${x-14*s} ${y-20} ${x-9*s} ${y-24}Q${x-11*s} ${y-50*s} ${x} ${y-52*s}Q${x+11*s} ${y-50*s} ${x+9*s} ${y-24}Q${x+15*s} ${y-20} ${x+16*s} ${y}Z`));}
      if(sh[2]){for(let i=0;i<5;i++){const q=P2(`M${292+i*22} -4Q${286+i*22} ${78+(i%3)*14} ${302+i*22} ${96+(i%3)*14}Q${316+i*22} ${84+(i%3)*12} ${312+i*22} -4Z`);form(g,q,'#b9b3a4',[284+i*22,-4,32,120],{lw:3,s:8,gr:.6});ink(g,ellP(303+i*22,86+(i%3)*14,6,9),'#6d685e',{lw:1.6,s:0,hi:0});}} // fingre, der holder i filmen
      if(sh[4]){g.save();g.translate(L?462:312,190);g.rotate(.32);ink(g,rrP(-34,-44,68,88,1),'#2b2826',{lw:4,s:6});g.fillStyle='#0b0a0b';g.fillRect(-24,-34,48,68);g.restore();} // billedet er skævt og tomt
      if(v>=3){for(let i=0;i<9;i++)streg(g,`M${520+i*7} ${382+i%3*4}v${20+i%4*3}`,2.2,'#141213');streg(g,'M514 400L586 388M514 412L560 402',2.4,'#141213');} // nogen har talt dage på væggen
      if(v>=6){tx(g,'I ER MED NU',618,L?196:300,21,'#141213',{f:'S'});}
      // dybe skygger
      const q=g.createRadialGradient(470,300,120,500,330,560);q.addColorStop(0,'rgba(5,4,5,0)');q.addColorStop(.55,'rgba(5,4,5,.35)');q.addColorStop(1,'rgba(5,4,5,.92)');g.fillStyle=q;g.fillRect(0,0,1000,700);});
    // ham, der ikke burde være der. Han bevæger sig aldrig, mens man ser på det
    const c=I.V.pr.find(o=>o.k==='filmcut'),naer=c&&c.t==='han'&&c.age>88,n=naer?5:Math.min(4,d.n||0),P=[[440,462,.72],[446,478,.84],[466,512,1.02],[500,560,1.3],[540,620,1.62],[500,650,1.95]][n];
    if(v>=6&&!naer)return;iBag(g,I,g=>{if(fl){g.translate(1000,0);g.scale(-1,1);}mandS(g,'f',naer||(v>=3&&n>2)?1:0,P[0]+dx*(naer?.2:1),P[1],P[2],{lw:2.6});});},
  front(g,I){lys(g,I,(g,c,h)=>spr(g,'wa_fl'+h,0,-h/2-8,70,h+60,g=>{g.translate(0,h/2+8);ink(g,rrP(-4,-h+2,8,h+4,1),'#3c3936',{lw:2.4,s:3});ink(g,polyP([[-14,-h+4],[14,-h+4],[10,-h-14],[-10,-h-14]]),'#57534d',{lw:2.6,s:7});ink(g,ellP(0,-h-14,10,4),'#0c0b0c',{lw:2,s:0,hi:0});streg(g,`M4 ${-h-14}Q16 ${-h-4} 10 ${-h+16}`,1.6);}));
    for(const q of F.hop||[]){const a=1-(I.T-q.t)/1.1;if(a<=0)continue;const l=Math.hypot(q.x2-q.x,q.y2-q.y);g.save();g.globalAlpha=Math.min(1,a*2);g.translate(q.x,q.y);g.rotate(Math.atan2(q.y2-q.y,q.x2-q.x));g.fillStyle='#050405';g.fill(rough([[0,-16],[l,-19],[l,17],[0,19]],5,2));g.fillStyle='#b9b3a4';for(let x=8;x<l-8;x+=20){g.fillRect(x,-13,9,5);g.fillRect(x,8,9,5);}g.restore();}},
  over(g,I){ // publikum: hoveder i mørket. De sidder den forkerte vej
    if(!(I.show(5,6)||I.visit>=6))return;const y=I.st.coffee+26;for(let i=0;i<9;i++){const x=250+i*112+(i%3)*14,b=I.visit>=6&&i===6;spr(g,'wa_pub'+(b?'x':i%3),x,y,120,120,g=>{const p=P2('M-50 60Q-46 22 -20 14Q-24 -30 0 -32Q24 -30 20 14Q46 22 50 60Z');ink(g,p,'#0f0e0f',{lw:3,s:0,hi:1.6,light:'#5b5751'});if(b||i%3===1){g.fillStyle='#8f897b';g.fill(P2('M-13 -12Q-12 -26 0 -27Q13 -26 13 -10Q10 12 0 13Q-11 12 -13 -12Z'));g.fillStyle='#0b0a0b';ell(g,-5,-10,3.6,4.6);g.fill();ell(g,6,-10,3.6,4.6);g.fill();}});}},
  pot(g,kind,o,I){const d=retning(o),ly=o.side!==1,c=ly?'#d9d3c4':'#393633',b0=Math.ceil(o.hp*6),k=HUD.indexOf(kind),hv='#e6e0d0';castShadow(g,0,0,40,46);
    g.save();g.translate(0,-26);g.rotate(-rad(o.ang));spr(g,'wa_ftud'+ly,24,0,60,34,g=>{form(g,P2('M-22 -9Q-4 -7 10 -7L19 -10V9L10 6Q-4 7 -22 10Z'),c,[-22,-10,42,20],{lw:2.6,s:5,gap:3.4});g.fillStyle=INKC;ell(g,19,0,2.6,7);g.fill();});g.restore();
    spr(g,'wa_fpot'+k+ly+d+b0,0,-36,130,120,g=>{g.translate(0,36);g.scale(d,1);streg(g,'M-20 -36Q-46 -38 -38 -14Q-34 -8 -26 -14',8);streg(g,'M-20 -36Q-46 -38 -38 -14Q-34 -8 -26 -14',3.6,shade(c,-.15));
      for(const s of[-1,1])ink(g,rough([[s*8-4,-10],[s*8+4,-10],[s*10+5,1],[s*10-5,1]],3,.8),shade(c,-.3),{lw:2,s:2,hi:0});
      const w=k===2?27:k===5?20:24,h=k===5?60:k===2?48:54,b=P2(`M-15 -5Q-${w+6} -16 -${w} -${h*.68}Q-17 -${h} 1 -${h}Q19 -${h} ${w} -${h*.7}Q${w+4} -18 14 -6Q0 -2 -15 -5Z`);if(!ly)streg(g,b,7,'#8d887c');form(g,b,c,[-32,-h,64,h],{lw:2.8,s:13,gap:4,hc:ly?'rgba(20,14,16,.6)':'rgba(0,0,0,.8)',seed:k+4});revner(g,b,o.hp,ly?INKC:'#c9c2b2');
      if(!ly)ink(g,P2('M-10 -44Q4 -50 17 -42Q21 -24 8 -12Q-6 -12 -11 -26Z'),'#8d887c',{lw:1.8,s:4,hi:0}); // porcelænsansigtet er påsat
      // øjne: huller. Det ene er større
      g.fillStyle='#0a090a';g.fill(P2('M-7 -33Q-3 -42 3 -35Q4 -26 -2 -24Q-8 -26 -7 -33Z'));g.fill(P2('M8 -34Q12 -39 16 -34Q16 -28 12 -27Q8 -29 8 -34Z'));
      streg(g,'M-5 -24L-6 -14M12 -27L13 -18',1.1,'#0a090a');streg(g,'M-1 -17Q6 -15.5 12 -17.5',2.2);streg(g,'M-1 -17L-2 -7M12 -17.5L12 -8',1.1);
      // låg, der viser hvem det er
      g.translate(0,-h+2);const H=ly?'#77726a':hv;if(k===1){ink(g,rrP(-11,-24,22,24,1),'#1d1b1c',{lw:2.4,s:7});ink(g,rough([[-20,-2],[20,-3],[19,3],[-19,3]],2,.6),'#1d1b1c',{lw:2.2,s:0,hi:1});}else if(k===2)ink(g,P2('M-17 2Q-15 -14 2 -13Q17 -13 17 2Z'),'#4a4642',{lw:2.4,s:7});else if(k===3){ink(g,rrP(-15,-8,31,9,1),'#57534d',{lw:2.4,s:4});ink(g,rrP(-4,-15,8,8,1),'#57534d',{lw:2,s:3});}else if(k===4){ink(g,rrP(-17,-5,34,7,2),'#4a4642',{lw:2.4,s:3});streg(g,'M8 -4Q22 -20 12 -34M8 -4Q18 -12 24 -26',2.4);}else if(k===5)ink(g,rough([[-13,2],[-12,-15],[12,-16],[13,2]],2,.7),'#3a3734',{lw:2.4,s:6});else{ink(g,P2('M-16 2Q-14 -9 0 -9Q15 -9 16 2Z'),H,{lw:2.4,s:5});ink(g,ellP(1,-12,4,3.6),H,{lw:2,s:2,hi:0});}});strik(g,o);},
  ammo(g,o,I){if(o.k==='te'){spr(g,'wa_fam',0,0,40,40,g=>{form(g,rough([[-10,-8],[0,-12],[11,-7],[12,5],[3,12],[-9,9],[-13,0]],4,1),'#d9d3c4',[-13,-13,26,26],{lw:3,s:8,gap:3});});return true;}},
  screen(g,I){const{vw,vh}=I,b=vh-I.area.b,t=I.A;g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,vw,vh);g.restore();
    if(!F.vig){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=q.createRadialGradient(128,128,84,128,128,186);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.92)');q.fillStyle=r;q.fillRect(0,0,256,256);F.vig=c;const n=document.createElement('canvas');n.width=n.height=256;const z=n.getContext('2d'),R=lrand(3);for(let i=0;i<5200;i++){z.fillStyle=R()<.5?'rgba(0,0,0,.15)':'rgba(255,255,255,.1)';z.fillRect(R()*256,R()*256,1.5,1.5);}F.korn=n;}
    g.drawImage(F.vig,-10,I.area.t-40,vw+20,b-I.area.t+80);
    const R=lrand(I.calm?0:Math.floor(t*5)),ox=-R()*256,oy=-R()*256;for(let x=ox;x<vw;x+=256)for(let y=oy;y<b;y+=256)g.drawImage(F.korn,x,y); // korn (langsomt)
    // faste ridser og brandhuller i kanten: skifter kun fra besøg til besøg
    const S=lrand(I.visit*7+2);g.lineWidth=1.1;for(let i=0;i<3;i++){const x=S()*vw;g.strokeStyle=i%2?'rgba(235,230,215,.35)':'rgba(0,0,0,.5)';g.beginPath();g.moveTo(x,0);g.lineTo(x+S()*10-5,b);g.stroke();}
    const sw=vw<600?11:24,p=sw*2.4;for(const x of[0,vw-sw]){g.fillStyle='#070607';g.fillRect(x,0,sw,vh);g.fillStyle='#a49e90';for(let y=4;y<vh;y+=p)g.fillRect(x+sw*.26,y,sw*.48,sw*.9);}
    const hul=(x,y,r,s)=>{for(const[k,c]of[[1.35,'rgba(10,8,8,.75)'],[1.12,'#0b0909'],[1,'#8c8778'],[.86,'#d9d3c4']]){const q=[];for(let i=0;i<13;i++){const n=i/13*6.283,z=r*k*(1+.2*Math.sin(i*2.7+s)+.12*Math.sin(i*5+s*2));q.push([x+Math.cos(n)*z,y+Math.sin(n)*z*.9]);}g.fillStyle=c;g.fill(blobP(q));}};
    const br=Math.min(34,vw*.06);hul(vw-sw,I.area.t+(b-I.area.t)*.62,br,1);if(I.visit>1)hul(sw,I.area.t+(b-I.area.t)*.2,br*.8,3);
    if(I.show(3,6)){const x=vw-sw-4,y=I.area.t+(b-I.area.t)*.62;g.save();g.fillStyle='#0a090a';ell(g,x-2,y,br*.34,br*.42);g.fill();g.fillStyle='#d9d3c4';ell(g,x-3,y-2,1.4,1.4);g.fill();g.restore();} // nogen kigger ind ad hullet
    const c=I.V.pr.find(o=>o.k==='filmcut');
    if(c&&c.t==='han'&&c.age>84){const f=clamp((c.age-84)/10,0,1)*clamp((166-c.age)/18,0,1);g.fillStyle='rgba(2,2,3,'+.5*f+')';g.fillRect(0,0,vw,b);}
    // brandhullet er filmens eneste farve
    if(c&&c.t==='brand'&&c.age>82){const y=c.gy??=Math.min(I.V.topAt(c.x),I.st.coffee),[X,Y]=skaerm(I,c.x,y+4),f=smooth(clamp((c.age-82)/56,0,1)),r=52*I.cam.z*(.1+.9*f)*(c.age>146?Math.max(.01,1-(c.age-146)/20):1);const bl=(k,l,s)=>{const q=[];for(let i=0;i<15;i++){const n=i/15*6.283,z=r*k*(1+.2*Math.sin(i*2.7+s)+.1*Math.sin(i*5+c.age*.05));q.push([X+Math.cos(n)*z,Y+Math.sin(n)*z*.9]);}g.fillStyle=l;g.fill(blobP(q));};bl(1.45,'rgba(18,8,4,.8)',0);bl(1.18,'#6e2410',.1);bl(1.06,'#d8691f',.2);bl(.92,'#efe3c2',.3);}
    else if(I.st.wleft===1&&!c)hul(vw*.5,b-6,br*1.3,5);
    // navneskilte: lyst og mørkt, for farverne findes ikke her
    if(I.G&&I.G.mode!=='demo')I.st.pl.forEach((p,i)=>{if(p.broken||p.hp<=0)return;const[x,y]=skaerm(I,p.x,p.y-76);g.font='900 16px Figtree,sans-serif';const w=Math.max(54,g.measureText(p.name).width+18);g.fillStyle=i?'#0b0a0b':'#e6e0d0';g.strokeStyle=i?'#e6e0d0':'#0b0a0b';g.lineWidth=2;g.beginPath();g.rect(x-w/2,y-26,w,24);g.fill();g.stroke();tx(g,p.name,x,y-13,16,i?'#e6e0d0':'#0b0a0b');});
    const k=F.kort,n=FT();if(k&&n>=k.a&&n<k.b){const h0=Math.min(300,b-I.area.t-16),y=I.area.t+Math.min(60,(b-I.area.t-h0)/2),m=sw+6,w=Math.min(vw-m*2,620),x=(vw-w)/2;g.globalAlpha=clamp((n-k.a)/.12,0,1)*clamp((k.b-n)/.12,0,1);g.fillStyle='rgba(5,4,5,.97)';g.fillRect(0,I.area.t-4,vw,b-I.area.t+8);g.strokeStyle='#a49e90';g.lineWidth=2;g.stroke(rough([[x+6,y+6],[x+w-6,y+6],[x+w-6,y+h0-6],[x+6,y+h0-6]],4,1.4));g.lineWidth=1;g.stroke(rough([[x+13,y+13],[x+w-13,y+13],[x+w-13,y+h0-13],[x+13,y+h0-13]],8,1));
      const z=Math.min(32,w*.085);g.font=z+'px Shrikhand,serif';const ls=[];let l='';for(const q of k.t.split(' ')){if(l&&g.measureText(l+' '+q).width>w-54){ls.push(l);l=q;}else l=l?l+' '+q:q;}ls.push(l);ls.forEach((q,i)=>tx(g,q,vw/2,y+h0/2+(i-(ls.length-1)/2)*z*1.3,z,'#d9d3c4',{f:'S'}));}},
  trans(g,f,I,snap){const{vw,vh}=I,cx=vw/2,cy=vh*.4,R=Math.hypot(vw,vh)*.62;const hul=r=>{g.fillStyle='#050405';g.beginPath();g.rect(0,0,vw,vh);g.moveTo(cx+Math.max(.1,r),cy);g.arc(cx,cy,Math.max(.1,r),0,7,true);g.fill();};
    if(f<.42){g.drawImage(snap,0,0,vw,vh);g.globalCompositeOperation='saturation';g.fillStyle='rgba(128,128,128,'+Math.min(1,f*4)+')';g.fillRect(0,0,vw,vh);g.globalCompositeOperation='source-over';hul(R*(1-f/.42));}
    else if(f<.7){g.fillStyle='#8d887c';g.fillRect(0,0,vw,vh);streg(g,`M0 ${cy}H${vw}M${cx} 0V${vh}`,1.6);g.strokeStyle=INKC;g.lineWidth=3;ell(g,cx,cy,104,104);g.stroke();tx(g,'3',cx,cy+4,120,INKC,{f:'S'});}
    else hul(R*Math.pow((f-.7)/.3,1.5));},
  onEvent(e){const t=FT();if(e.k==='filmhop')(F.hop=(F.hop||[]).filter(q=>t-q.t<1.1)).push({...e,t});if(e.k==='filmkort'){F.kort={t:KLIP[e.t][e.v||0],a:t,b:t+1.1};snd.sfx('filmkort');}},
  tip:I=>{const d=I.st.wd||{},n=Math.min(4,d.n||0),P=[[440,300],[446,300],[466,300],[500,280],[540,260]][n],w0=(land(I)?-128:0),w=bagW(I,I.visit>=3&&I.visit%2===1?1000-P[0]-w0:P[0]+w0,P[1]);return[I.visit<6&&[w.x,w.y,60,'Ham',['Han står ikke på rollelisten. Han står stille, når du ser på ham.','Han stod længere væk før.','Du bør skyde nu.'][Math.min(2,n)]],[700,I.st.coffee+20,90,'Fremkaldervæsken','Den er kold og sort. Potter, der falder i, kommer ikke med i filmen.']];}};
SFX.filmklip=({tone,noise})=>{noise(.05,.35,4000,1800,0,'highpass');tone(140,80,.06,.15,'square');};
SFX.filmkort=({tone})=>{[[196,0],[233,0],[277,0],[185,.4],[220,.4],[262,.4]].forEach(([f,d])=>tone(f,f*.985,.9,.07,'triangle',d));};
SFX.filmhan=({tone,noise})=>{tone(62,49,1.6,.35,'sine');tone(466,440,1.4,.035,'sine',.2);noise(1.2,.08,300,120,.2);};
SFX.filmbrand=({noise})=>{for(let i=0;i<9;i++)noise(.07,.2,2600,900,i*.13);noise(1.3,.16,900,250);};
SFX.filmbag=({tone})=>{for(let i=0;i<7;i++)tone(180+i*34,200+i*40,.12,.08,'triangle',i*.1);};

// ================================================================ PIRAT: et druknet skib i tåge
const PV='#6e5a3a'; // råddent træ
PROJ.piratboelge={step(w,o){o.x+=o.dir*13;if(o.age===1)w.sfx('piratboelge');w.st.pl.forEach((p,i)=>{if(o.hit[i]||p.hp<=0||(o.x-p.x)*o.dir<0)return;o.hit[i]=1;const ud=(p.x-700)*o.dir>300;w.knock(i,ud?-o.dir*50:o.dir*175,-190);w.em('puff',{x:p.x,y:p.y-10,n:8,col:['#aeb8a4','#5f7068'],sp:170,o:{up:80,r:5}});});if(o.x<-160||o.x>1560)w.kill(o);},
  draw(g,o,I){tag(o);const y=Math.min(I.V.topAt(clamp(o.x,180,1220)),I.st.coffee)+50;F.by=F.by===undefined||o.age<3?y:F.by+(y-F.by)*.08;g.save();g.translate(o.x,F.by);g.scale(o.dir,1);
    spr(g,'wa_boelge',-90,170,620,860,g=>{g.translate(90,-170);const p=rough([[-360,120],[-250,60],[-150,-50],[-80,-160],[20,-214],[110,-206],[170,-150],[120,-150],[70,-110],[56,-40],[90,50],[160,110],[180,560],[-380,560]],5,5);form(g,p,'#2f3f3c',[-380,-220,560,780],{lw:5,s:46,gap:11,gr:.7,light:'#7f8f82',hi:4});
      // de står inde i bølgen
      for(const[x,y,s]of[[-170,110,1],[-96,60,1.25],[-20,20,1.4]]){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(8,14,14,.75)';g.fill(P2('M-22 120L-24 6Q-22 -8 -9 -10Q-14 -40 0 -42Q14 -40 9 -10Q22 -8 24 6L22 120Z'));g.fillStyle='rgba(176,186,164,.6)';ell(g,0,-25,8,12);g.fill();g.fillStyle='#0a1212';ell(g,-3,-27,2.2,3);g.fill();ell(g,3.4,-27,2.2,3);g.fill();ell(g,0,-17,2.4,3.6);g.fill();g.restore();}
      const s=rough([[176,-140],[196,-176],[150,-216],[90,-240],[10,-238],[-50,-196],[0,-206],[70,-206],[120,-186],[140,-150]],9,6);ink(g,s,'#aeb8a4',{lw:3.4,s:9,hi:0});for(let i=0;i<9;i++)streg(g,`M${150-i*22} ${-176-i*3}q${-4-i} 30 ${-30-i*3} ${70+i*8}`,1.8,'rgba(174,184,164,.55)');});g.restore();}};
// en arm rækker op ved mærket, venter, og griber
PROJ.piratarm={step(w,o){const s=w.st,a=o.age-o.w;if(a===1)w.sfx('piratarm');if(a===82){const y=Math.min(w.topAt(o.x),s.coffee);w.op(0,o.x,y+4,30);w.em('shake',{n:5});w.sfx('piratgreb');w.em('puff',{x:o.x,y,n:9,col:['#6e5a3a','#2f3f3c'],sp:150,o:{up:90}});s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<64&&Math.abs(p.y-y)<95){sk(w,i,8);w.knock(i,p.x<700?50:-50,-150);}});}if(a>122)w.kill(o);},
  draw(g,o,I){tag(o);const a=o.age-o.w;if(a<0)return;const y=o.gy??=Math.min(I.V.topAt(o.x),I.st.coffee),f=a<82?smooth(clamp(a/50,0,1))*(a<70?1:1-.42*Math.pow((a-70)/12,2)):.58*(1-smooth(clamp((a-86)/36,0,1)));g.save();g.beginPath();g.rect(o.x-160,y-420,320,428);g.clip();spr(g,'wa_arm'+(a<74?0:1),o.x,y+150-f*268,170,320,g=>arm(g,a>=74));g.restore();}};
const arm=(g,luk)=>{const c='#a9ab92';const ae=rough([[-24,160],[-20,60],[-17,-20],[19,-20],[22,60],[28,160]],3,1.4);form(g,ae,c,[-30,-20,60,180],{lw:3.4,s:13,gap:4});form(g,rough([[-36,160],[-32,74],[-20,62],[-8,76],[6,60],[18,78],[32,66],[40,160]],7,2),'#26302f',[-36,60,76,100],{lw:3.4,s:14,gap:5});
  const fi=(pts,w)=>{for(const[l,k]of[[w+5,INKC],[w,c]]){g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle=k;g.lineWidth=l;g.stroke(polyP(pts,false));g.restore();}const e=pts[pts.length-1];g.fillStyle='#4c4a34';ell(g,e[0],e[1],w*.34,w*.5);g.fill();};
  if(!luk)for(const p of[[[-16,-50],[-34,-88],[-38,-132]],[[-8,-56],[-12,-104],[-8,-152]],[[4,-56],[10,-104],[20,-150]],[[14,-50],[30,-84],[46,-122]],[[20,-28],[46,-44],[62,-66]]])fi(p,10);
  form(g,rough([[-20,-18],[-24,-52],[-8,-66],[12,-64],[24,-46],[22,-16]],4,1.2),c,[-24,-66,48,52],{lw:3.2,s:11,gap:4});streg(g,'M-10 -56Q-4 -40 -8 -24M4 -58Q6 -42 2 -26M14 -50Q14 -38 10 -26',1.5);
  if(luk)for(const p of[[[-22,-52],[-30,-74],[-16,-66],[-14,-46]],[[-10,-60],[-14,-86],[0,-76],[0,-50]],[[4,-60],[4,-86],[16,-72],[13,-48]],[[16,-50],[24,-70],[30,-52],[22,-38]]])fi(p,10);};
// den nederst vender sig
PROJ.piratvend={step(w,o){const s=w.st;if(o.age===1)w.sfx('piratvend');if(o.age===84){w.em('shake',{n:7});s.pl.forEach((p,i)=>{if(p.hp>0){sk(w,i,5);w.knock(i,p.x<700?45:-45,-230);}});}if(o.age>136)w.kill(o);},draw(g,o){tag(o);}};
WORLDS.pirat={n:'Vraget',d:'En død besætning skyder med: Hvert skud får en ekstra kugle. Gå væk fra ringene.',tier:3,turns:4,noCat:true,noFlame:true,
  now:s=>{const n=(s.wd||{}).n||0;return n===0?'Ekstra kugle. Bølge på vej.':n===2?'Ekstra kugle. Den vender sig.':'Ekstra kugle. Pas på ringene.';},
  help:'I står på vraget af et skib, og besætningen er ikke gået hjem. Hvert skud får en ekstra kugle gratis. Efter skuddet sker én ting: Først en bølge, så hænder op gennem ringene, så vender den, der ligger under vraget, sig. Gå væk fra ringene.',
  rules:{enter(w){w.st.wd={n:0,m:maerker(w)};},
    fire(w,o){if(o.k==='piratkugle')return;const c=dcos(.075),s=dsin(.075)*(o.vx>0?1:-1),k=.93;w.pr.push({k:'piratkugle',own:o.own,x:o.x,y:o.y,vx:(o.vx*c-o.vy*s)*k,vy:(o.vx*s+o.vy*c)*k,age:0,b:0});w.sfx('piratkanon');},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;if(d.n===1){const dir=rnd(s)<.5?-1:1;w.pr.push({k:'piratboelge',own:-1,dir,x:dir>0?-150:1550,y:420,hit:[0,0],age:0});}
      else if(d.n===3)w.pr.push({k:'piratvend',own:-1,x:700,y:420,age:0});
      else{d.m.forEach((x,i)=>w.pr.push({k:'piratarm',own:-1,x,y:260,w:i*46,age:0}));d.m=d.n===2?maerker(w):[];}}},
  pal:{wall:'#39443f',mot:'#333d39',ice:'#8b7a55',ice2:'#a08f66',lay:[['#5a4a32',50],['#463a28',40]],sp:['#777'],liq:{a:'#1c2b2b',b:'rgba(14,26,27,.93)',c:'#060c0e',line:'#6f8278'}},
  // vraget: rådne planker, spanter, huller. Bag hullerne ligger noget blegt
  cake(g,{top,R,path,st}){path(0);g.clip();const v=bes(st);g.fillStyle='#17201f';g.fillRect(0,0,W,H);let y=232,n=0;while(y<H+20){const h=30+R()*12;for(let x=130-R()*160;x<1260;){const l=150+R()*220,c=['#5d4c33','#4e4230','#665538','#45402f'][Math.floor(R()*4)],p=rough([[x,y],[x+l,y+(R()-.5)*5],[x+l,y+h-2],[x,y+h-3]],n*31+(x|0),1.6);ink(g,p,c,{lw:2.6,s:7,hi:1.2});for(let k=0;k<3;k++)streg(g,`M${x+R()*l*.5} ${y+6+k*8}q${20+R()*40} ${R()*6-3} ${50+R()*60} 0`,1.1,'rgba(16,12,10,.6)');g.fillStyle='#140e0b';for(const q of[8,l-8]){ell(g,x+q,y+h/2,2.4,2.4);g.fill();}if(R()<.3)plet(g,x+R()*l,y+h*.6,20+R()*30,6+R()*8,R()<.5?'rgba(62,82,60,.7)':'rgba(12,16,16,.6)',x|0);x+=l+1;}y+=h;n++;}
    // spanter på tværs
    for(let x=222;x<1230;x+=138){const t=top[x>>1]||600;form(g,rough([[x-13,t+44],[x+11,t+40],[x+19,H+10],[x-6,H+10]],x,2),'#3a3022',[x-14,t+40,34,H-t],{lw:3.4,s:9,gap:5});for(let q=t+70;q<H;q+=54){g.fillStyle='#8a3b1e';ell(g,x+2,q,3.6,3.6);g.fill();streg(g,`M${x+2} ${q+4}q2 12 0 ${16+R()*14}`,2,'rgba(138,59,30,.6)');}}
    // store hul i midten: en bleg side, et lukket øje
    const ey=(top[350]||500)+104,h=rough([[556,ey-6],[590,ey-46],[668,ey-58],[760,ey-50],[838,ey-20],[852,ey+34],[790,ey+66],[690,ey+72],[600,ey+56]],12,7);ink(g,h,'#0a0f10',{lw:5,s:0,hi:0});g.save();g.clip(h);const kr=blobP([[520,ey+20],[600,ey-34],[720,ey-46],[860,ey-22],[900,ey+80],[700,ey+130],[520,ey+100]]);form(g,kr,'#8b8f7c',[520,ey-50,380,180],{lw:3,s:30,gap:6,gr:1.4});for(let i=0;i<5;i++)streg(g,`M${600+i*14} ${ey+34+i*5}Q700 ${ey+66+i*4} ${800-i*10} ${ey+30+i*6}`,1.6,'rgba(18,22,20,.7)');streg(g,`M638 ${ey+4}Q700 ${ey+30} 766 ${ey}`,4);g.restore();
    // små huller. Fra tredje besøg er der fingre og tænder i dem
    for(const[x,q,r]of[[300,150,26],[442,190,20],[985,140,22],[1110,170,28]]){const t=(top[x>>1]||600)+q*.62;if(t>735)continue;const p=rough([[x-r*1.5,t],[x-r*.5,t-r*.8],[x+r,t-r*.6],[x+r*1.6,t+4],[x+r*.4,t+r*.8],[x-r,t+r*.6]],x,3);ink(g,p,'#0a0f10',{lw:3.4,s:0,hi:0});if(v>=3){g.save();g.clip(p);if(x%2)for(let i=0;i<7;i++){ink(g,rrP(x-r*1.3+i*r*.38,t-r*.5+(i%3)*2,r*.34,r*.62,2),'#b9b08a',{lw:1.6,s:2,hi:0});ink(g,rrP(x-r*1.2+i*r*.38,t+r*.16-(i%2)*2,r*.34,r*.5,2),'#a59c78',{lw:1.6,s:2,hi:0});}else for(const s of[-1,1]){g.fillStyle='#b9bda6';ell(g,x+s*r*.45,t,r*.26,r*.2);g.fill();g.fillStyle='#0a0f10';ell(g,x+s*r*.45+2,t+1,2,2);g.fill();}g.restore();}}
    // dækket
    baand(g,top,12,50,'rgba(6,8,8,.55)',null,3,.02);const p=baand(g,top,-16,24,'#8b7a55',INKC,1.5,.02,0,3);hatch(g,p,'rgba(24,18,12,.6)',8,.03,[160,220,1080,440],1.1,4);baand(g,top,17,28,'#3c3222',INKC,1.5,.02,1);for(let x=178;x<1226;x+=30+R()*46){const t=top[Math.floor(x/2)];if(t>9000)continue;streg(g,polyP([[x,t-2],[x+R()*6-3,t+20]],false),2.4);if(R()<.35)plet(g,x+14,t+9,13,5,'rgba(70,92,62,.85)',x|0);if(R()<.25){streg(g,`M${x+8} ${t+22}q${R()*10-5} 24 ${R()*8-4} ${30+R()*46}`,3.4,'#2c3a2c');}}
  },
  wall(g,I){const v=I.visit,sh=[0,1,2,3,4,5].map(i=>I.show(i,6)),d=I.st.wd||{},L=land(I),dx=L?-96:0,dy=L?-92:0;bag(g,I,'pirat'+v,g=>{const R=lrand(5);g.fillStyle='#4f5a52';g.fillRect(0,0,1000,700);
      patch(g,P2('M0 0H1000V170Q860 210 700 170Q520 120 340 176Q150 226 0 170Z'),'#333d3a','#222a29',2);patch(g,P2('M0 0H1000V84Q820 130 640 82Q440 40 250 96Q110 126 0 80Z'),'#232b2b','#161c1d',2.4);
      g.fillStyle='#7d8674';g.fill(P2('M0 330Q200 300 420 326T820 316T1000 330V470H0Z'));g.fillStyle='#98a08a';ell(g,L?700:612,146,42,42);g.fill();plet(g,L?700:612,150,64,14,'#4f5a52',4);plet(g,(L?700:612)-20,128,40,7,'#5a655b',7);
      if(sh[4]){g.save();g.globalAlpha=.5;g.translate(150,330);g.fillStyle='#4a554f';for(const s of[1,-1]){g.save();g.scale(1,s);g.fill(P2('M-70 0L-80 -26H64L84 -40L70 0Z'));g.fillRect(-40,-150,6,130);g.fillRect(14,-176,6,150);g.fill(P2('M-60 -130H-14L-20 -80H-62ZM-6 -160H46L38 -96H-4Z'));g.restore();}g.restore();}
      // skibet
      g.save();g.translate(dx,0);g.translate(500,420+dy);g.rotate(-.09);const S='#1b2423',M='#2c3735';
      for(const[x,h,b]of[[-120,330,7],[20,392,9],[142,300,7]]){form(g,rough([[x-b,20],[x-b*.5,-h],[x+b*.5,-h],[x+b,20]],x+200,1.4),M,[x-b,-h,b*2,h+20],{lw:2.6,s:4,gr:0});for(const[q,w]of[[.9,78],[.6,104]])streg(g,`M${x-w*.6} ${-h*q+8}L${x+w*.6} ${-h*q-6}`,6),streg(g,`M${x-w*.6} ${-h*q+8}L${x+w*.6} ${-h*q-6}`,2.4,'#4a564f');}
      const sejl=(x,y,w,h,s)=>{const q=[[x,y]];const Q=lrand(s);q.push([x+w,y-w*.13]);q.push([x+w*.94,y+h*.5]);for(let i=6;i>=0;i--)q.push([x+w*i/6.2,y+h*(.55+Q()*.6)]);q.push([x+3,y+h*.4]);form(g,rough(q,s,1.4),'#8a8468',[x,y-14,w,h*1.2],{lw:2.6,s:12,gap:6,gr:1.2});for(let i=1;i<4;i++)streg(g,`M${x+w*i/4} ${y-w*.13*i/4}q4 ${h*.3} 0 ${h*.52}`,1.2,'rgba(20,24,20,.6)');};
      sejl(-164,-288,88,84,3);sejl(-32,-342,104,112,5);sejl(-10,-226,84,96,8);sejl(104,-262,70,96,11);
      for(const q of['M20 -390L-190 -6','M20 -390L200 0','M-120 -330L-250 -20','M142 -300L230 -20','M20 -390L-120 -200','M20 -390L142 -300'])streg(g,q,1.5,'#141b1b');
      form(g,rough([[-262,-36],[-226,-6],[150,-2],[176,-46],[236,-60],[226,40],[190,150],[-196,150],[-240,60]],6,2.4),S,[-262,-60,500,210],{lw:4,s:26,gap:8,light:'#5d6b62',hi:2.4});for(let y=20;y<140;y+=22)streg(g,`M${-250+y*.3} ${y}Q-20 ${y+12} ${222-y*.2} ${y-6}`,1.6,'#0b1011');
      ink(g,rough([[-150,28],[-96,20],[-70,54],[-92,96],[-140,88],[-164,58]],5,5),'#070b0c',{lw:3,s:0,hi:0});for(let x=-30;x<150;x+=44)ink(g,rrP(x,24,22,20,1),'#070b0c',{lw:2.6,s:0,hi:0});for(let i=0;i<8;i++){const x=-230+R()*430;streg(g,`M${x} ${10+R()*20}q${R()*8-4} 40 0 ${50+R()*60}`,2.6,'rgba(78,96,70,.7)');}
      ink(g,rrP(186,-92,44,40,1),'#26302e',{lw:3,s:9});
      if(sh[2]){g.save();g.translate(-266,-40);g.rotate(-.5);form(g,P2('M-10 40Q-30 0 -14 -30Q-20 -60 0 -64Q18 -60 12 -30Q30 0 14 44Z'),'#8d8a70',[-30,-64,60,108],{lw:2.6,s:9,gap:4});streg(g,'M-8 -50L8 -34M8 -50L-8 -34',2);g.restore();} // galionsfigur uden ansigt
      if(sh[3]){streg(g,'M-120 -196V-170',2);ink(g,P2('M-134 -146Q-132 -172 -120 -172Q-108 -172 -106 -146Z'),'#6a4a2a',{lw:2.4,s:6});}
      if(v>=6){ink(g,rough([[-40,104],[150,96],[152,130],[-40,138]],4,1.4),'#8b7a55',{lw:2.6,s:4});const n=I.st.pl.map(p=>p.name.toUpperCase().slice(0,10));tx(g,n[0]+' & '+n[1],55,117,19,'#1a120c',{max:176});}
      g.restore();
      // hav og tågebanker
      patch(g,P2('M0 470Q120 456 250 470T500 468T750 470T1000 466V700H0Z'),'#26332f','#10191a',2.4);patch(g,P2('M0 512Q90 496 180 512T360 512T540 512T720 512T900 512T1080 512V700H0Z'),'#1a2625','#0b1213',3);
      if(sh[0]){for(let i=0;i<6;i++){const x=300+i*78+R()*26,y=496+R()*20;g.fillStyle='#98a08a';ell(g,x,y-3,7,8);g.fill();g.fillStyle='#101818';ell(g,x-2.4,y-4,1.6,2);g.fill();ell(g,x+2.6,y-4,1.6,2);g.fill();g.fillStyle='#1a2625';g.fillRect(x-12,y+1,24,9);streg(g,`M${x-14} ${y+2}h28`,1.6,'#5f7068');}} // hoveder i vandskorpen
      if(sh[5])for(const[x,y]of[[380,96],[404,90],[430,86],[600,152],[626,150],[656,226]]){g.save();g.translate(x+dx,y+dy);g.fillStyle='#0b1112';g.fill(P2('M-9 0Q-12 -14 0 -18Q3 -25 9 -22L16 -18L9 -16Q12 -4 4 2L-8 14Z'));g.restore();} // fugle på råerne
      if(v>=3){g.save();g.translate((L?720:690)+0,470);g.rotate(.22);form(g,rough([[-26,0],[-30,-52],[-14,-78],[14,-78],[30,-52],[24,0]],5,1.4),'#4a3b26',[-30,-78,60,78],{lw:2.8,s:9,gap:5});streg(g,'M0 -70V-34M-12 -56H12',2.6,'#8b7a55');g.restore();}}); // en kiste flyder forbi
    // besætningen ved rælingen: én mere for hver tur
    iBag(g,I,g=>{const N=Math.min(8,2+(d.n||0)+(v>=3?2:0));g.translate(500+dx,420+dy);g.rotate(-.09);for(let i=0;i<N;i++){const x=[-60,96,-8,44,-112,140,70,18][i],vend=v>=3&&i===2;spr(g,'wa_mat'+(i%4)+vend,x,-26,60,80,g=>{g.translate(0,26);const w=[14,16,13,15][i%4],h=[46,52,42,50][i%4];ink(g,P2(`M${-w} 10L${-w-1} ${-h*.42}Q${-w+2} ${-h*.62} -6 ${-h*.64}L6 ${-h*.64}Q${w-2} ${-h*.62} ${w+1} ${-h*.4}L${w} 26L${-w} 26Z`),'#1b2423',{noInk:true,lw:0,s:0,hi:1,light:'#5d6b62'});ink(g,ellP(0,-h*.82,6.4,9.4),'#98a08a',{lw:2,s:4,hi:0});g.fillStyle='#0a1010';ell(g,-2.4,-h*.85,1.8,2.4);g.fill();ell(g,2.8,-h*.85,1.8,2.4);g.fill();if(vend){ell(g,0,-h*.7,2.2,3.4);g.fill();}});}
      // lanternen er den eneste, der bevæger sig
      g.save();g.translate(214,-96);g.rotate(I.calm?0:Math.sin(I.A*.9)*.12);streg(g,'M0 -6V12',2);g.fillStyle='rgba(217,160,64,.16)';ell(g,0,24,46,46);g.fill();ink(g,polyP([[-9,12],[9,12],[11,34],[-11,34]]),'#e0a940',{lw:2.6,s:4,hi:0});streg(g,'M0 12V34',1.6);g.restore();
    });
    // tåge
    iBag(g,I,g=>{const x=I.calm?0:Math.sin(I.A*.16)*46;spr(g,'wa_taage',500+x,458,1200,150,g=>{for(const[X,y,w,h,c]of[[-260,0,330,34,'rgba(125,134,116,.5)'],[210,14,380,30,'rgba(125,134,116,.45)'],[-20,38,460,26,'rgba(88,100,92,.6)']]){const q=[],R=lrand(X+900);for(let i=0;i<16;i++){const t=i/16*6.283;q.push([X+Math.cos(t)*w*(.8+R()*.3),y+Math.sin(t)*h*(.7+R()*.6)]);}g.fillStyle=c;g.fill(blobP(q));}});});},
  front(g,I){const s=I.st,d=s.wd||{};lys(g,I,(g,c,h)=>spr(g,'wa_pm'+h,0,-h/2-10,60,h+60,g=>{g.translate(0,h/2+10);form(g,rough([[-7,5],[-6,-h-6],[-2,-h-20],[1,-h-8],[5,-h-16],[7,5]],c.h,1),'#4e4230',[-7,-h-20,14,h+24],{lw:2.6,s:4,gap:4});streg(g,`M-8 ${-h*.4}h16M-8 ${-h*.4+5}h16`,2.4,'#8b7a55');}));
    // øjet i vraget
    const o=I.V.pr.find(o=>o.k==='piratvend'),aab=o?clamp((o.age-14)/60,0,1):(d.n||0)>=3?.62:0;F.aab=(F.aab||0)+(aab-(F.aab||0))*Math.min(1,I.dt*2);if(F.aab>.03){const x=702,y=(I.V.map.top[350]||500)+108;if([[0,-30],[0,40],[-60,0],[60,0]].every(q=>I.V.solid(x+q[0],y+q[1]))){const p=P2(`M${x-66} ${y}Q${x} ${y-46*F.aab} ${x+66} ${y-4}Q${x} ${y+44*F.aab} ${x-66} ${y}Z`);ink(g,p,'#b4b594',{lw:4,s:7,hi:0});g.save();g.clip(p);const m=I.st.pl[I.st.who],k=clamp((m.x-x)/420,-1,1);F.ok=(F.ok||0)+(k-(F.ok||0))*Math.min(1,I.dt*1.2);const X=x+F.ok*24;g.fillStyle='#6b6f4e';ell(g,X,y,25,25);g.fill();g.fillStyle='#0a0f10';ell(g,X,y,8,17);g.fill();g.strokeStyle='rgba(74,20,32,.7)';g.lineWidth=1.6;g.stroke(crackP(x-62,y,40,4,0));g.stroke(crackP(x+62,y,40,9,3.1));g.restore();}}
    if(d.m&&!I.V.pr.some(o=>o.k==='piratarm')&&d.n<4&&I.G&&I.G.mode!=='demo')for(const x of d.m)varsel(g,I,x,d.n===1||d.n===3);},
  pot(g,kind,o,I){const d=retning(o),k=Math.max(0,HUD.indexOf(kind)),c=kf(kind),sd=o.side===1?1:0,sc=SIDE[sd],b0=Math.ceil(o.hp*6);castShadow(g,0,-1,46,46);
    g.save();g.translate(0,-28);g.rotate(-rad(o.ang));spr(g,'wa_ptud',20,0,64,36,g=>{form(g,P2('M-20 -9H12L15 -12H22V11H15L12 8H-20Z'),'#3f4540',[-20,-12,42,24],{lw:2.8,s:7,gap:3.4});g.fillStyle='#8a3b1e';g.fillRect(-4,-9,4,17);g.fillStyle=INKC;ell(g,21,0,2.6,8);g.fill();});g.restore();
    spr(g,'wa_ppot'+k+sd+d+b0,0,-44,150,130,g=>{g.translate(0,44);g.scale(d,1);
      // knækket mast og flænset sejl i spillerens farve
      streg(g,'M-8 -36L-15 -72',7);streg(g,'M-8 -36L-15 -72',3,'#6e5a3a');const se=rough([[-52,-66],[-6,-72],[-4,-52],[-12,-46],[-17,-54],[-24,-40],[-31,-50],[-38,-36],[-44,-48],[-51,-44]],k+3,1);ink(g,se,shade(sc,-.12),{lw:2.6,s:8,hi:1});hatch(g,se,'rgba(8,10,10,.5)',4,1.1,[-30,-74,30,44],1);
      streg(g,'M-24 -36Q-50 -36 -43 -14Q-38 -6 -26 -13',8);streg(g,'M-24 -36Q-50 -36 -43 -14Q-38 -6 -26 -13',3.6,shade(c,-.2));
      const w=k===5?22:27,h=k===5?54:k===2?42:48,b=rough([[-15,0],[-w-2,-14],[-w-1,-h*.62],[-16,-h],[14,-h+2],[w+2,-h*.62],[w,-12],[13,1]],k+5,1.3);form(g,b,c,[-30,-h,62,h+2],{lw:2.8,s:13,gap:4,gr:1.5,seed:k+2});revner(g,b,o.hp,k===1||k===3?'#c9c2a2':INKC);
      // hul i skroget med en svag lygte i, rurer, tang
      const u=rough([[-8,-30],[2,-37],[13,-32],[15,-20],[4,-13],[-7,-18]],k+9,1.2);ink(g,u,'#0a0f10',{lw:2,s:0,hi:0});if(o.hp>.35){g.fillStyle='#d9a040';ell(g,4,-24,2.6,3.4);g.fill();g.fillStyle='rgba(217,160,64,.25)';ell(g,4,-24,7,8);g.fill();}
      for(const[x,y,r]of[[-20,-8,4],[-14,-4,3],[18,-7,4],[22,-14,2.8],[-23,-17,2.6]]){ink(g,ellP(x,y,r,r*.85),'#a9ab92',{lw:1.4,s:1.4,hi:0});g.fillStyle=INKC;ell(g,x,y,r*.35,r*.35);g.fill();}
      streg(g,`M-12 ${-h+2}Q-20 -34 -15 -22Q-20 -14 -16 -6M12 ${-h+3}Q19 -36 15 -30`,3.6,'#2c3a2c');streg(g,rough([[-17,-h],[-6,-h-4],[6,-h-2],[15,-h+1]],3,1),2.6);if(k===1)streg(g,`M-14 ${-h-3}h26`,4,'#1b2423');if(k===4)streg(g,`M8 ${-h}q10 -8 6 -18`,2.6,'#6b7a4a');});strik(g,o,-12,26);},
  ammo(g,o,I){if(o.k==='te'||o.k==='piratkugle'){const r=o.k==='te'?13:10;spr(g,'wa_pk'+r,0,0,40,40,g=>{const p=ellP(0,0,r);form(g,p,o.k==='te'?'#59615a':'#a9ab92',[-r,-r,r*2,r*2],{lw:3,s:r*.6,gap:3});if(r===10){g.fillStyle=INKC;ell(g,-3.4,-1,2.2,3);g.fill();ell(g,3.6,-1,2.2,3);g.fill();}});return true;}},
  trans(g,f,I,snap){const{vw,vh}=I,y=vh*(1.15-f*1.55);g.drawImage(snap,0,0,vw,vh);if(f>.72){g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,'+smooth((f-.72)/.28)+')';}const p=new Path2D();p.moveTo(-20,vh+20);for(let x=-20;x<=vw+20;x+=12)p.lineTo(x,Math.max(-40,y+Math.sin(x*.02+f*4)*16+Math.sin(x*.047)*8));p.lineTo(vw+20,vh+20);p.closePath();if(f<=.72){g.fillStyle='rgba(16,28,28,.97)';g.fill(p);g.strokeStyle='#6f8278';g.lineWidth=4;g.stroke(p);}else{g.globalCompositeOperation='source-over';g.fillStyle='rgba(16,28,28,'+(1-smooth((f-.72)/.28))+')';g.fillRect(0,0,vw,vh);}},
  tip:I=>{const s=I.st,d=s.wd||{},dx=land(I)?-96:0,dy=land(I)?-92:0,a=bagW(I,500+dx,390+dy),b=bagW(I,706+dx,320+dy),y=(I.V.map.top[350]||500)+108;return[...(d.m||[]).map(x=>[x,Math.min(I.V.topAt(x),s.coffee),62,'Ring','Her kommer en hånd op og griber. '+(d.n===1||d.n===3?'Det sker efter dette skud.':'Du når at gå væk.')]),[a.x,a.y,70,'Besætningen',`Der stod ${1+(d.n||0)} ved rælingen før. Nu står der flere.`],[b.x,b.y,40,'Lanternen','Der er ingen, der holder den.'],[702,y,90,'Den under vraget',(d.n||0)>=3?'Den er vågen og kigger på den, der har tur.':'Vraget ligger på noget blegt. Det trækker vejret.']];}};
SFX.piratkanon=({tone,noise})=>{noise(.5,.38,500,60);tone(80,32,.45,.35);};
SFX.piratboelge=({noise,tone})=>{noise(2.6,.4,180,900);noise(1.4,.16,1500,300,1.2);tone(55,48,2.4,.18,'sine');};
SFX.piratarm=({tone,noise})=>{tone(52,86,1.6,.24,'triangle');for(let i=0;i<5;i++)noise(.07,.16,900,300,i*.27);};
SFX.piratgreb=({tone,noise})=>{noise(.35,.45,1100,70);tone(96,34,.45,.4,'sine');};
SFX.piratvend=({noise,tone})=>{tone(38,62,2.2,.4,'sine');tone(41,58,2.2,.2,'triangle');noise(1.8,.2,160,420);};

// ================================================================ KONTOR: tomt kommunekontor kl. 03
const STEMP={GODKENDT:['GODKENDT','#4d6b45','intet sker',['uden at være læst','efter 11 år','af en, der ikke er her']],KOPI:['I KOPI','#3b5878','en kugle mere',['begge er forkerte','kopien er ældre','til arkivet i kælderen']],LODRET:['LODRET AFVIST','#9c2b20','falder lige ned',['klagen er også afvist','det er sket','af hensyn til gulvet']],UDSAT:['UDSAT','#8a6a24','venter i luften',['vent venligst','lokalet er optaget','nogen tænker']]};
PROJ.kontorstempel={step(w,o){const s=w.st,a=o.age-o.w;if(a===1)w.sfx('kontorsuk');if(a===80){const y=Math.min(w.topAt(o.x),s.coffee);w.op(0,o.x,y+2,28);w.sfx('kontorbank');w.em('shake',{n:6});w.em('puff',{x:o.x,y,n:9,col:['#c9c0a2','#6b6a55'],sp:130,o:{up:70,r:4}});s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<66&&Math.abs(p.y-y)<95){sk(w,i,6);w.knock(i,p.x<700?50:-50,-140);}});}if(a>126)w.kill(o);},
  draw(g,o,I){tag(o);const a=o.age-o.w;if(a<0)return;const y=o.gy??=Math.min(I.V.topAt(o.x),I.st.coffee),f=a<80?(a<66?.52*smooth(clamp(a/40,0,1)):.52+.48*Math.pow((a-66)/14,3)):1-smooth(clamp((a-92)/34,0,1));g.fillStyle='rgba(6,8,8,.45)';ell(g,o.x,y+2,30+34*f,8);g.fill();stempel(g,o.x,y+8-(1-f)*640);}};
const stempel=(g,x,y)=>spr(g,'wa_stemp',x,y-400,220,820,g=>{g.translate(0,400);const ae=rough([[-46,-800],[-40,-250],[-34,-232],[34,-232],[44,-260],[52,-800]],5,2);form(g,ae,'#5b5f52',[-46,-800,98,570],{lw:4,s:28,gap:7});for(const y of[-268,-256])streg(g,`M-40 ${y}Q0 ${y+8} 44 ${y-2}`,3);
  // hånden har for mange led
  const H='#b5a68c';form(g,rough([[-22,-236],[-30,-196],[-36,-150],[34,-150],[30,-196],[20,-236]],6,1.4),H,[-36,-236,70,86],{lw:3.4,s:15,gap:4});for(let i=0;i<5;i++){const X=-32+i*15,p=rough([[X,-160],[X+13,-160],[X+15,-128],[X+11,-96-(i%2)*12],[X+3,-94-(i%2)*12],[X-1,-126]],i+8,1);ink(g,p,H,{lw:3,s:4,hi:1});streg(g,`M${X+2} -132h10M${X+3} -114h8`,1.3);}
  form(g,rough([[-13,-96],[13,-98],[24,-58],[-24,-58]],3,1),'#3c2a1e',[-24,-98,48,40],{lw:3.4,s:10});form(g,rough([[-72,-60],[72,-62],[74,-22],[-73,-20]],4,1.4),'#54392a',[-74,-62,148,42],{lw:4,s:12,gap:5});ink(g,rrP(-68,-22,136,16,1),'#7d2a20',{lw:3.4,s:5});});
PROJ.kontorudlign={step(w,o){const s=w.st;if(o.age===1)w.sfx('kontorsuk');if(o.age===104){const a=s.pl[0],b=s.pl[1],h=a.hp>=b.hp?0:1,d=Math.min(6,Math.floor(Math.abs(a.hp-b.hp)/2));w.sfx('kontorkasse');if(d>0){sk(w,h,d);w.heal(1-h,d);}else w.say(700,300,'Ingen ændring','#d8cdb0');}if(o.age>142)w.kill(o);},
  draw(g,o,I){tag(o);const p=I.st.pl;o.h??=p[0].hp>=p[1].hp?0:1;const a=p[o.h],b=p[1-o.h],f=smooth(clamp((o.age-14)/88,0,1)),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f-96-Math.sin(f*PI)*120;if(o.age>108)return;g.save();g.translate(x,y);g.rotate(-.06+f*.1);spr(g,'wa_rude',0,0,130,100,g=>{form(g,rough([[-48,-32],[48,-34],[50,32],[-47,34]],4,1),'#a89668',[-48,-34,98,68],{lw:3,s:9});g.fillStyle='#17191a';g.fillRect(-32,-14,44,18);streg(g,'M-46 -31L2 -2L48 -33',1.6);tx(g,'UDLIGNING',2,21,13,'#5b1c16');});g.restore();}};
// lyset går. Nogen er tættere på, når det kommer igen
PROJ.kontormoerke={step(w,o){const s=w.st;if(o.age===1)w.sfx('kontorlys');if(o.age===78){w.sfx('kontorhost');s.pl.forEach((p,i)=>{if(p.hp>0)sk(w,i,3);});}if(o.age>140)w.kill(o);},draw(g,o){tag(o);}};
const STY=s=>{const d=s.wd||{};return d.q?d.q[Math.min(d.n,4)]:'GODKENDT';};
WORLDS.kontor={n:'Kontoret',d:'Dagens stempel rammer skuddet på toppen. Og en fjerdedel af skaden betaler du selv.',tier:3,turns:4,noCat:true,noFlame:true,
  now:s=>STEMP[STY(s)][0]+': '+STEMP[STY(s)][2],
  help:'Klokken er tre om natten, og kontoret har åbent. På toppen af buen bliver skuddet stemplet. Stemplet står øverst, før du skyder: Godkendt gør ingenting, I kopi giver en ekstra kugle, Lodret afvist falder lige ned, og Udsat venter lidt i luften (fra tredje besøg). En fjerdedel af skaden betaler du selv.',
  rules:{enter(w){const s=w.st,a=bland(w,['LODRET',rnd(s)<.55?'KOPI':bes(s)>=3?'UDSAT':'GODKENDT']);s.wd={n:0,q:[a[0],a[0],a[1],a[1],a[0]],m:maerker(w),nr:300+Math.floor(rnd(s)*600)};},
    pro(w,o){if(o.vent){if(--o.vent){o.vx=0;o.vy=0;}else{o.vx=o.gx;o.vy=10;}return;}if(o.stp||o.kid||o.k==='kontorkopi')return;if(o.vy<0){o.op=1;return;}if(!o.op)return;o.stp=1;const t=STY(w.st);if(t==='LODRET'){o.vx=0;o.vy=60;}if(o.probe)return;w.em('kontorstemp',{x:o.x,y:o.y,t});w.sfx('kontorstempel');if(t==='UDSAT'){o.vent=46;o.gx=o.vx;}if(t==='KOPI')w.pr.push({k:'kontorkopi',own:o.own,x:o.x,y:o.y+8,vx:o.vx*.86,vy:o.vy+10,age:o.age,b:0});},
    hurt(w,i,d,own){if(own<0||w._ud)return d;const o=1-i,p=w.st.pl[o];if(p.hp>1&&d*.25>=1){w._ud=1;w.hurt(o,Math.min(Math.round(d*.25),p.hp-1),-1);w._ud=0;w.em('kontorud',{x:p.x,y:p.y});}return d*.75;},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;d.nr++;if(d.n===1)w.pr.push({k:'kontorudlign',own:-1,x:700,y:300,age:0});else if(d.n===3)w.pr.push({k:'kontormoerke',own:-1,x:700,y:300,age:0});
      else{d.m.forEach((x,i)=>w.pr.push({k:'kontorstempel',own:-1,x,y:260,w:i*46,age:0}));d.m=d.n===2?maerker(w):[];}}},
  pal:{wall:'#6b7360',mot:'#646c59',ice:'#c9c0a2',ice2:'#d8d0b4',lay:[['#5d665a',50],['#6b6650',50]],sp:['#ccc'],liq:{a:'#3d3a28',b:'rgba(44,41,26,.94)',c:'#14130c',line:'#8c8a3c'}},
  // arkivet: rustne skabe, forkerte mærkater
  cake(g,{top,R,path,st}){path(0);g.clip();const v=bes(st);g.fillStyle='#23271f';g.fillRect(0,0,W,H);const nv=['VENTER','VENTER ENDNU','HASTER IKKE','GEMT','GLEMT','TABT','IKKE ÅBNE','ÅBNET','LARS?','NEJ','BILAG 9','SAVNET','KLAGER','KLAGER OVER KLAGER','HVEM VAR DET','1987','DIG','ANDRE','TÆNDER','NÅ'];
    for(let c=0,x=166;x<1236;c++){const w=[92,104,86][c%3],col=['#5f6a58','#6e6a50','#59636a'][c%3];for(let y=250+(c%2)*24-66;y<H;y+=66){const op=R()<.15,p=rrP(x,y,w,65,1);form(g,p,shade(col,-R()*.14),[x,y,w,65],{lw:3,s:11,gap:7,gr:1.2,seed:c*9+(y|0)});
        if(op){g.fillStyle='#0b0d0c';g.fillRect(x+6,y+4,w-12,20);if(R()<.45&&v>=3)for(let i=0;i<4;i++){const q=rrP(x+w/2-22+i*11,y+10+(i%2)*2,8,22,4);ink(g,q,'#b5a68c',{lw:1.8,s:2,hi:0});}else for(let i=0;i<4;i++)ink(g,polyP([[x+12+i*17,y+24],[x+15+i*17,y+5+i%2*4],[x+30+i*17,y+8],[x+27+i*17,y+24]]),'#bdb498',{lw:1.6,s:3,hi:0});form(g,polyP([[x+4,y+24],[x+w-4,y+24],[x+w+3,y+60],[x-3,y+60]]),shade(col,.05),[x-3,y+24,w+6,36],{lw:3,s:8,gap:6});}
        ink(g,rrP(x+w/2-33,y+(op?29:12),66,16,1),'#c9c0a2',{lw:1.8,s:0,hi:0});tx(g,nv[Math.floor(R()*nv.length)],x+w/2,y+(op?37.5:20.5),11.5,'#1d1a16',{max:62});if(!op)ink(g,rrP(x+w/2-15,y+39,30,7,2),'#8e9188',{lw:2,s:3,hi:0});if(R()<.4){const q=x+8+R()*(w-16);streg(g,`M${q} ${y+R()*30}v${18+R()*30}`,3,'rgba(138,59,30,.55)');}if(R()<.14)plet(g,x+R()*w,y+R()*60,20,16,'rgba(77,91,69,.75)',c*7+(y|0));}
      x+=w+2;}
    baand(g,top,10,46,'rgba(8,10,8,.55)',null,3,.02);baand(g,top,-14,24,'#c2b897',INKC,0,.03,0,3);for(const d of[4,10,16]){const p=new Path2D();let on=0;for(let i=0;i<GW;i+=2){if(top[i]>9000)continue;const y=top[i]+d+(R()-.5)*1.6;on?p.lineTo(i*2,y):p.moveTo(i*2,y);on=1;}streg(g,p,1.2,'#7a7258');}
    for(let i=0;i<22;i++){const x=190+R()*1020,t=top[Math.floor(x/2)];if(t>9000)continue;g.save();g.translate(x,t+18+R()*12);g.rotate((R()-.5)*.8);ink(g,polyP([[-13,-8],[13,-8],[13,16],[-13,16]]),'#c9c0a2',{lw:1.8,s:4,hi:0});streg(g,'M-8 -2h16M-8 3h16M-8 8h10',1.3,'#6f6a58');if(i%5===0)ink(g,rrP(-10,-3,20,6,0),'#111',{lw:.5,s:0,hi:0});g.restore();}},
  wall(g,I){const v=I.visit,sh=[0,1,2,3,4,5].map(i=>I.show(i,6)),d=I.st.wd||{},L=land(I),dy=L?-74:0;bag(g,I,'kontor'+v,g=>{const R=lrand(8);g.fillStyle='#5a6252';g.fillRect(0,0,1000,700);
      // loft med rør
      patch(g,polyP([[0,0],[1000,0],[1000,20],[770,150],[230,150],[0,20]]),'#4c5347','#2a2f29',2.4);const X=(u,y)=>(u*1500-250)+((230+u*540)-(u*1500-250))*y/150;for(let i=1;i<10;i++)streg(g,polyP([[X(i/10,0),0],[X(i/10,150),150]],false),1.3,'#323830');for(const y of[24,62,94,118,136])streg(g,`M${X(0,y)} ${y}H${X(1,y)}`,1.3,'#323830');plet(g,360,80,70,24,'rgba(74,62,30,.5)',3);g.fillStyle='#0c0f0d';g.fill(polyP([[X(.6,94),94],[X(.7,94),94],[X(.7,118),118],[X(.6,118),118]]));
      // vægge
      form(g,polyP([[230,150],[770,150],[770,470],[230,470]]),'#6d7561',[230,150,540,320],{lw:2.6,s:0,hi:0,h:0,gr:1.4});form(g,polyP([[0,20],[230,150],[230,470],[0,640]]),'#59614f',[0,20,230,620],{lw:2.6,s:0,hi:0,gap:9,gr:1.3});form(g,polyP([[1000,20],[770,150],[770,470],[1000,640]]),'#434a3f',[770,20,230,620],{lw:2.6,s:0,hi:0,gap:8,gr:1.2});
      g.fillStyle='#3d4539';g.fill(polyP([[0,430],[230,372],[770,372],[1000,430],[1000,640],[770,470],[230,470],[0,640]]));streg(g,'M0 430L230 372H770L1000 430',2.4);g.fillStyle='#363527';g.fill(polyP([[0,640],[230,470],[770,470],[1000,640],[1000,700],[0,700]]));plet(g,300,200,46,90,'rgba(40,46,34,.4)',6);plet(g,706,390,60,34,'rgba(30,38,28,.5)',9);
      // døre i siden
      for(const[a,b,o]of[[60,140,sh[4]],[860,940,0]]){const y0=x=>x<500?20+130*x/230+46:20+130*(1000-x)/230+46,y1=x=>x<500?640-170*x/230:640-170*(1000-x)/230;const p=polyP([[a,y0(a)+60],[b,y0(b)+60],[b,y1(b)],[a,y1(a)]]);form(g,p,'#4b4a38',[a,120,b-a,500],{lw:3,s:10,gr:1});if(o){g.fillStyle='#070908';g.fill(polyP([[b-32,y0(b-32)+62],[b,y0(b)+60],[b,y1(b)],[b-32,y1(b-32)]]));for(let i=0;i<4;i++)ink(g,rrP(b-40,300+i*9,17,7,3),'#b5a68c',{lw:1.6,s:2,hi:0});}}
      // uret: klokken er tre. Altid
      const ur=L?[318,196]:[330,212];ink(g,ellP(ur[0],ur[1],27),'#c2b897',{lw:3.4,s:8});for(let i=0;i<12;i++){const a=i*.5236;streg(g,`M${ur[0]+Math.sin(a)*21} ${ur[1]-Math.cos(a)*21}L${ur[0]+Math.sin(a)*24} ${ur[1]-Math.cos(a)*24}`,1.8);}streg(g,`M${ur[0]} ${ur[1]}v-19M${ur[0]} ${ur[1]}h12`,3);streg(g,crackP(ur[0]-20,ur[1]-14,34,5,.6),1.2);
      // opslag
      const op=(x,y,w,h,t,r,c='#b9b092')=>{g.save();g.translate(x,y);g.rotate(r);form(g,rough([[0,0],[w,0],[w,h],[0,h]],w,.8),c,[0,0,w,h],{lw:2,s:5,h:0,gr:.8});t.forEach((q,i)=>tx(g,q,w/2,h/2+(i-(t.length-1)/2)*16,i?11:14,i?'#4a4638':'#1d1a16',{max:w-10}));g.restore();};
      op(640,L?300:300,92,64,sh[1]?['VI KAN SE DIG','Tag et nummer']:['TAG ET NUMMER','Vi har tid'],.05);op(268,268,66,58,v>=6?['VELKOMMEN','TILBAGE']:['STILHED','under skydning'],-.06);
      if(sh[5])for(let i=0;i<4;i++){const x=L?640+i*38:634+(i%2)*46,y=L?206:206+(i>1?44:0);ink(g,rrP(x,y,30,36,0),'#2b2a20',{lw:2,s:3});g.fillStyle='#a79d80';g.fillRect(x+4,y+4,22,28);g.fillStyle='#4a4638';g.fill(P2(`M${x+6} ${y+32}q1 -10 6 -11q-3 -12 3 -13q7 1 4 13q5 1 6 11z`));for(let k=0;k<5;k++)streg(g,`M${x+8+k*2} ${y+9+k}l${8-k*2} ${6+k}`,1.2,'#0f0f0c');}
      // lugen
      g.save();g.translate(0,dy);form(g,rough([[376,196],[624,194],[626,404],[374,406]],5,1),'#454c40',[374,194,252,212],{lw:4,s:9,gap:6});g.fillStyle='#0c100e';g.fillRect(392,210,217,176);form(g,polyP([[362,396],[638,394],[652,418],[348,420]]),'#6a5a3c',[348,394,304,26],{lw:3.4,s:7,gap:5});ink(g,rrP(424,176,152,24,1),'#c2b897',{lw:2.4,s:4});tx(g,'BORGERSERVICE',500,188.5,14,'#1d1a16');
      ink(g,rrP(590,376,20,18,2),'#8e9188',{lw:2.4,s:4});ink(g,ellP(600,375,5,3),'#8a3b1e',{lw:1.6,s:0,hi:0});g.restore();
      if(sh[0]){for(let i=0;i<3;i++){g.save();g.translate(264+i*36,470);streg(g,'M-12 -48V-22H12V0M-12 -22V0',4.5);ink(g,rrP(-15,-54,8,32,1),'#39465a',{lw:2,s:3});if(i===1)form(g,rough([[-20,-60],[-2,-58],[8,-20],[2,14],[-22,16]],5,2),'#2a2a26',[-22,-60,30,76],{lw:2.4,s:7,gap:4});g.restore();}} // en frakke venter
      if(sh[3]){g.save();g.translate(L?700:676,466);ink(g,rrP(-15,-40,30,42,1),'#7c8074',{lw:2.6,s:7});ink(g,rrP(-14,-92,28,52,6),'#5f7f7c',{lw:2.6,s:8});g.fillStyle='#c9bfa0';for(let i=0;i<11;i++){g.save();g.translate(-8+(i*7)%17,-46-(i%3)*5);g.rotate(i);g.fillRect(-2,-3,4,6);g.restore();}g.restore();} // tænder i vandkøleren
      if(sh[2]||v>=6){g.save();g.translate(860,300);g.restore();}
      const q=g.createRadialGradient(500,260,150,500,300,560);q.addColorStop(0,'rgba(6,10,8,0)');q.addColorStop(1,'rgba(6,10,8,.86)');g.fillStyle=q;g.fillRect(0,0,1000,700);});
    const st=I.V.pr.some(o=>o.k==='kontorstempel'),mo=I.V.pr.find(o=>o.k==='kontormoerke'),ude=(d.n||0)>=3&&v>=2||v>=3&&v%3===1;
    // rørene. Det ene er ved at give op, langsomt
    const fl=I.calm?.8:.62+.38*smooth(clamp(Math.sin(I.A*.8)+Math.sin(I.A*1.9)*.6+.75,0,1));F.fl=mo?(mo.age<92?.05:mo.age<110?.4:1):fl;
    iBag(g,I,g=>{const X=(u,y)=>(u*1500-250)+((230+u*540)-(u*1500-250))*y/150;[[.3,.4,24,62],[.6,.7,24,62],[.4,.5,94,118]].forEach(([a,b,c,e],i)=>{const l=i===1?F.fl:mo?F.fl:.9;g.globalAlpha=1;ink(g,polyP([[X(a,c),c],[X(b,c),c],[X(b,e),e],[X(a,e),e]]),shade('#d3dcb4',-.75*(1-l)),{lw:2.4,s:0,hi:0});});
      // sagsbehandleren har ikke noget ansigt. Når hun stempler, er lugen tom
      if(!st&&!ude){spr(g,'wa_sag'+(v>=6?6:0),500,298+dy,240,200,g=>{g.save();g.beginPath();g.rect(-107,-88,215,176);g.clip();form(g,rough([[-100,100],[-92,56],[-44,36],[44,36],[92,58],[100,100]],4,2),'#4a4436',[-100,36,200,64],{lw:3,s:20,gap:5});ink(g,polyP([[-18,34],[0,62],[18,34]]),'#a79d80',{lw:2.4,s:5});ink(g,rrP(-13,14,26,26,3),'#96866c',{lw:2.4,s:8,hi:0});
          ink(g,rough([[-41,-18],[-44,-50],[-20,-76],[16,-78],[42,-54],[42,-14],[30,10],[-32,10]],6,2),'#6e6c66',{lw:3,s:14});ink(g,ellP(3,-79,17,11),'#6e6c66',{lw:2.6,s:6});const f=P2('M-31 -26Q-32 -56 0 -58Q33 -56 31 -24Q30 8 14 22Q0 30 -14 22Q-30 8 -31 -26Z');form(g,f,'#b5a68c',[-32,-58,64,90],{lw:2.8,s:15,gap:4,gr:.5});for(let i=-4;i<5;i++)streg(g,`M${i*8} -76Q${i*10} -62 ${i*7} -52`,1.2);
          plet(g,-13,-20,9,5,'rgba(70,54,40,.28)',3);plet(g,13,-20,9,5,'rgba(70,54,40,.28)',5);if(v>=6){g.fillStyle='#0c0a0a';g.fill(P2('M-11 2Q0 -4 12 3Q14 20 1 24Q-12 20 -11 2Z'));g.fillStyle='#c9bfa0';for(let i=-2;i<3;i++)g.fillRect(i*4.2-1.8,1,3.6,5);} // hun har fået en mund
          ink(g,rrP(26,58,42,22,1),'#c2b897',{lw:1.8,s:3});tx(g,'OPTAGET',47,69.5,9.5,'#9c2b20');streg(g,'M-24 40L47 58',1.2,'#9c2b20');g.restore();});}
      // hun står uden for lugen nu
      if(ude||mo&&mo.age>40)mandS(g,'k',v>=6?1:0,L?330:612,L?452:520,L?.84:1.12,{f:'#3d3a2e',h:'#b5a68c',lw:2.8,r:.2});
      if(sh[2])mandS(g,'kf',2,L?738:300,L?330:470,.42,{f:'#2a2c26',lw:3}); // en, der står med ansigtet mod væggen
      // nummertavlen
      const n=L?[672,176]:[500,152+dy];ink(g,rrP(n[0]-58,n[1]-15,116,30,1),'#0b0d0c',{lw:2.6,s:0});tx(g,'NU: '+(d.nr||848),n[0],n[1]+1.5,20,shade('#d1432e',-.4*(1-Math.min(1,F.fl+.3))),{f:'monospace'});});},
  front(g,I){const d=I.st.wd||{};lys(g,I,(g,c,h)=>spr(g,'wa_km'+h,0,-h/2-6,60,h+50,g=>{g.translate(0,h/2+6);let y=4,i=0;while(y>-h-2){const a=Math.min(9,y+h+2);if(a<3)break;ink(g,rough([[-12+(i%3)*2,y-a],[11+(i%2)*2,y-a],[12+(i%2)*2,y],[-11+(i%3)*2,y]],i+c.h,.7),['#c2b897','#a79d80','#6b4a34'][i%3],{lw:2,s:3,hi:0});y-=a;i++;}}));
    if(d.m&&!I.V.pr.some(o=>o.k==='kontorstempel')&&d.n<4&&I.G&&I.G.mode!=='demo')for(const x of d.m)varsel(g,I,x,d.n===1||d.n===3);},
  over(g,I){for(const q of F.st||[]){const a=I.T-q.t;if(a>1.5)continue;const z=1/I.cam.z,S=STEMP[q.y0];g.save();g.translate(q.x,q.y);g.scale(z,z);g.globalAlpha=clamp((1.5-a)*3,0,1);const lx=(q.x-I.toWorld(0,0).x)*I.cam.z,hw=Math.max(S[0].length*7+14,86);g.translate(clamp(0,hw+8-lx,I.vw-hw-8-lx),0);g.rotate(-.09);const e=a<.16?1.6-a*3.75:1;g.scale(e,e);g.fillStyle='rgba(201,192,162,.95)';g.strokeStyle=S[1];g.lineWidth=3.4;const p=rough([[-hw,2],[hw,2],[hw,48],[-hw,48]],q.x|0,1);g.fill(p);g.stroke(p);tx(g,S[0],0,18,19,S[1]);tx(g,S[3][(I.visit+(I.st.wd.n||0))%3],0,37,14,'#2a261e',{w:700,max:hw*2-12});g.restore();}},
  pot(g,kind,o,I){const d=retning(o),k=Math.max(0,HUD.indexOf(kind)),c=kf(kind),sd=o.side===1?1:0,sc=SIDE[sd],b0=Math.ceil(o.hp*6);castShadow(g,0,0,42,46);
    g.save();g.translate(0,-26);g.rotate(-rad(o.ang));spr(g,'wa_ktud'+k,22,0,60,34,g=>{form(g,P2('M-20 -8L10 -7L18 -10V9L10 6L-20 8Z'),shade(c,-.1),[-20,-10,38,20],{lw:2.6,s:5,gap:3.4});streg(g,'M-6 -8V8M-2 -8V8',2.2,'#a89668');g.fillStyle=INKC;ell(g,18,0,2.4,7);g.fill();});g.restore();
    spr(g,'wa_kpot'+k+sd+d+b0,0,-34,130,110,g=>{g.translate(0,34);g.scale(d,1);streg(g,'M-20 -38Q-46 -38 -40 -16Q-35 -8 -24 -14',8);streg(g,'M-20 -38Q-46 -38 -40 -16Q-35 -8 -24 -14',3.6,shade(c,-.2));
      const w=k===5?21:25,h=k===5?60:k===2?48:54,b=rough([[-14,0],[-w-1,-13],[-w-1,-h*.64],[-13,-h],[12,-h+1],[w+1,-h*.62],[w+1,-14],[14,1]],k+5,1.1);form(g,b,c,[-28,-h,58,h+2],{lw:2.8,s:13,gap:4,gr:1.2,seed:k+3});revner(g,b,o.hp,k===1||k===3?'#c9c2a2':INKC);
      // pakpapir og snor om maven, journalmærkat i spillerens farve
      g.save();g.clip(b);ink(g,rough([[-34,-20],[34,-23],[34,3],[-34,3]],k+2,1.6),'#a08a5c',{lw:2,s:4,hi:0});streg(g,'M-34 -11Q0 -8 34 -12M-6 -22L-4 3',1.8,'#3c2f1c');g.restore();ink(g,rough([[10,-19],[30,-17],[29,-4],[9,-6]],3,.6),sc,{lw:2,s:3,hi:0});g.save();g.translate(19,-11);g.scale(d,1);tx(g,''+(sd+1),0,0,11,'#101010');g.restore();
      // øjnene er overstreget
      ink(g,rough([[-17,-h*.74],[23,-h*.77],[23,-h*.58],[-17,-h*.55]],k+7,.7),'#0a0a0a',{lw:1,s:0,hi:0});
      // munden er hæftet sammen
      const my=-h*.46;streg(g,`M-6 ${my}Q4 ${my+2} 15 ${my-1}`,1.8);for(let i=0;i<4;i++)streg(g,`M${-4+i*5.4} ${my-3}v6`,1.8,'#8e9188');
      const lg=rough([[-15,-h+1],[-12,-h-7],[11,-h-8],[14,-h+1]],k,.8);ink(g,lg,shade(c,-.18),{lw:2.4,s:4});ink(g,ellP(0,-h-11,4.4,4),shade(c,-.3),{lw:2,s:2});if(k===4)streg(g,`M-10 ${-h-4}Q0 ${-h-20} 11 ${-h-5}`,2);});strik(g,o,-24,24);},
  ammo(g,o,I){if(o.k==='te'){spr(g,'wa_kam',0,0,40,40,g=>{const p=rough([[-12,-5],[-5,-13],[4,-11],[12,-6],[13,5],[5,12],[-4,11],[-13,6]],3,1);form(g,p,'#c9c0a2',[-13,-13,26,26],{lw:3,s:8,gap:3});streg(g,'M-5 -13L-2 -3L-12 -5M-2 -3L6 4L12 -6M6 4L5 12',1.6);});return true;}
    if(o.k==='kontorkopi'){ink(g,rrP(-11,-14,22,28,1),'#9fa8a8',{lw:2.4,s:5});streg(g,'M-7 -7H7M-7 -2H7M-7 3H4',1.4,'#2f3a44');return true;}},
  screen(g,I){const{vw,vh}=I,d=I.st.wd||{},b=vh-I.area.b,mo=I.V.pr.find(o=>o.k==='kontormoerke');
    g.fillStyle='rgba(8,14,10,'+(mo?0:(1-(F.fl||1))*.2)+')';g.fillRect(0,0,vw,vh);
    if(mo){const f=clamp(mo.age/8,0,1)*(1-clamp((mo.age-92)/22,0,1))*(I.calm?.6:.84);g.save();g.beginPath();g.rect(0,0,vw,b);for(const p of I.st.pl){if(p.hp<=0)continue;const[x,y]=skaerm(I,p.x,p.y-26);g.moveTo(x+48,y);g.arc(x,y,48,0,7,true);}g.fillStyle='rgba(3,6,6,'+f+')';g.fill('evenodd');g.restore();}},
  trans(g,f,I,snap){const{vw,vh}=I,dp=snap.width/vw,p1=smooth(clamp(f/.3,0,1)),q=clamp((f-.42)/.58,0,1),n=14,w=vw/n;for(let i=0;i<n;i++){const y=Math.pow(q,1.8)*vh*1.2*(1+.2*Math.sin(i*2.3));g.drawImage(snap,i*w*dp,0,w*dp+1,snap.height,i*w,y,w+(q?-1:1),vh);}
    if(q<.6){g.save();g.translate(vw/2,vh*.4+q*vh*.7);g.rotate(-.12);const e=1.8-.8*p1;g.scale(e,e);g.globalAlpha=p1;const Q=Math.min(vw*.42,280),p=rough([[-Q,-40],[Q,-40],[Q,40],[-Q,40]],4,1.6);g.strokeStyle='#9c2b20';g.lineWidth=6;g.fillStyle='rgba(201,192,162,.94)';g.fill(p);g.stroke(p);tx(g,'VIDERESTILLET',0,3,38,'#9c2b20',{max:Q*1.85});g.restore();}},
  onEvent(e){if(e.k==='kontorstemp')(F.st=(F.st||[]).filter(q=>FT()-q.t<1.5)).push({x:e.x,y:e.y,y0:e.t,t:FT()});if(e.k==='kontorud'&&!(V.st.wd.n>0))word(e.x+(e.x<700?70:-70),e.y-112,'egenbetaling','#d8cdb0',17);},
  tip:I=>{const s=I.st,d=s.wd||{},L=land(I),dy=L?-74:0,a=bagW(I,500,280+dy),n=L?bagW(I,672,176):bagW(I,500,152),u=L?bagW(I,318,196):bagW(I,330,212);return[...(d.m||[]).map(x=>[x,Math.min(I.V.topAt(x),s.coffee),62,'Afkrydset felt','Her bliver der stemplet. '+(d.n===1||d.n===3?'Det sker efter dette skud.':'Du når at gå væk.')]),[a.x,a.y,80,'Sagsbehandleren','Hun hører godt efter. Hun ved bare ikke, hvor du er.'],[n.x,n.y,40,'Nummertavlen','Dit nummer er '+((d.nr||848)-1)+'. Det var lige før.'],[u.x,u.y,34,'Uret','Klokken er tre. Det var den også i går.']];}};
SFX.kontorstempel=({tone,noise})=>{noise(.08,.45,600,120);tone(120,60,.12,.35);};
SFX.kontorbank=({tone,noise})=>{noise(.5,.55,700,50);tone(70,28,.6,.5);};
SFX.kontorsuk=({noise})=>{noise(1.5,.16,900,220,0,'bandpass');};
SFX.kontorkasse=({tone,noise})=>{noise(.06,.2,3000,1500);tone(880,872,.7,.07,'sine',.08);};
SFX.kontorlys=({tone,noise})=>{noise(.06,.4,3000,600);tone(100,40,.9,.25,'sawtooth',.03);};
SFX.kontorhost=({noise})=>{noise(.16,.3,700,260,0,'bandpass');noise(.2,.26,620,220,.3,'bandpass');};

// ================================================================ ARKADE: ødelagt maskine med brændt skærm
const AX=[-420,-300,-180,-60,60,180,300,420],ax=i=>700+AX[i],ay=d=>282+d.n*22;
PROJ.arkbombe={step(w,o){const s=w.st;if(o.age<o.w)return;if(o.age===o.w)w.sfx('arkbombe');o.vy=Math.min(270,o.vy+4);o.y+=o.vy*DT;o.x+=o.dx*DT;const h=w.potHit(o,6),t=w.solid(o.x,o.y);if(h>=0||t){w.op(0,o.x,o.y,20);w.sfx('arkbum');w.em('puff',{x:o.x,y:o.y,n:8,col:['#9fb27a','#c8365a'],sp:130,o:{r:5}});s.pl.forEach((p,i)=>{if(p.hp>0&&dist(o.x,o.y,p.x,p.y-24)<56)sk(w,i,5);});w.kill(o);}else if(o.y>s.coffee||o.age>400)w.kill(o);},
  draw(g,o,I){tag(o);if(o.age<o.w)return;pixS(g,'wa_tand',TAND,o.x-15,o.y-24,6,{a:'#c9c2a0',b:'#6f6a4a',c:'#c8365a'});}};
PROJ.arkover={step(w,o){if(o.age===1){w.em('arkover',{});w.sfx('arkover');}if(o.age>160)w.kill(o);},draw(g,o){tag(o);}};
// pixelbilleder: bogstav = farve
const TAND=['.aaa.','aaaab','aaaab','a.a.b','c.c..'];
const MO=[['...aaaa..','..aaaaab.','.aaaaaaab','.a..aa.ab','.a..aa.ab','.aaaaaaab','..aa..ab.','..a...ab.','..a...ab.','...aaab..','...a.b...'],['...aaaa..','..aaaaab.','.aaaaaaab','.a..aa.ab','.a..aa.ab','.aaaaaaab','..aaaaab.','..aa..ab.','..a...ab.','..a...ab.','...aaab..','....ab...']];
const pix=(g,m,x,y,s,c)=>{for(const k in c){g.fillStyle=c[k];g.beginPath();for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++)if(m[j][i]===k)g.rect(x+i*s,y+j*s,s+.4,s+.4);g.fill();}};
const pixS=(g,k,m,x,y,s,c)=>{const w=m[0].length*s,h=m.length*s;spr(g,k,x+w/2,y+h/2,w+2,h+2,g=>pix(g,m,-w/2,-h/2,s,c));};
// egen lille pixelskrift 3x5
const PF={};const PFR='A25755B65656C34443D65556E74647F74644G34553H55755I72227J11152K55655L44447M57755N65555O75557P65644Q25563R65655S34216T72222U55557V55552W55775X55255Y55222Z71247Æ36765Ø35756Å20755075557126227271747371717455711574717674757771122875757975717.00002-00700!22202?71202:02020×05250/11244 00000%51245';
for(let i=0;i<PFR.length;i+=6)PF[PFR[i]]=PFR.slice(i+1,i+6);
const pt=(g,t,x,y,s,c,al=.5)=>{t=t.toUpperCase();const w=t.length*4*s-s;x=Math.round(x-w*al);y=Math.round(y);g.fillStyle=c;g.beginPath();for(let k=0;k<t.length;k++){const f=PF[t[k]]||PF['?'];for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(+f[r]>>(2-b)&1)g.rect(x+(k*4+b)*s,y+r*s,s+.3,s+.3);}g.fill();return w;};
// hende, der ikke hører til spillet: klippet ud af en gammel bog. 300 høj. m: 0 = ryg, 1 = halvt vendt, 2 = ansigt, 3 = mund
const dame=(g,m)=>{const S='#c4b48c',B='#2a1f16',o={lw:2.4,ink:B,s:16,hi:0,dark:'#8f7d58'};const kj=rough([[-14,-206],[-26,-172],[-20,-150],[-46,-70],[-66,0],[64,0],[46,-74],[21,-150],[27,-174],[13,-206]],5,1.4),hd=ellP(0,-242,17,23),om=new Path2D();om.addPath(kj);om.addPath(hd);om.addPath(ellP(1,-262,23,18));om.addPath(rrP(-8,-226,16,26,2));
  g.save();g.lineJoin='round';g.strokeStyle='#d8cdb0';g.lineWidth=15;g.stroke(om);g.strokeStyle=B;g.lineWidth=1;g.restore(); // papirkant fra saksen
  ink(g,rrP(-7,-226,14,26,2),S,o);ink(g,kj,S,o);for(const[a,k]of[[.95,5],[2.2,8]])hatch(g,kj,'rgba(42,31,22,.75)',k,a,[a<1?-4:-66,-206,a<1?70:132,206],.9);for(let i=-4;i<5;i++)streg(g,`M${i*4} -150Q${i*8} -80 ${i*14} -3`,1.1,B);streg(g,'M-20 -150H21M-20 -146H21',1.4,B);
  if(m===0){streg(g,'M0 -204V-152M-3 -198h6M-3 -186h6M-3 -174h6M-3 -162h6',1.2,B);for(const s of[-1,1])ink(g,rough([[s*18,-198],[s*34,-176],[s*30,-142],[s*8,-128],[s*6,-136],[s*21,-150],[s*20,-172]],4,1),S,{...o,s:5});}
  else{for(const s of[-1,1])ink(g,rough([[s*18,-198],[s*35,-172],[s*29,-138],[s*4,-126],[s*3,-135],[s*20,-150],[s*20,-172]],4,1),S,{...o,s:5});ink(g,P2('M-9 -140H9Q8 -126 0 -125Q-8 -126 -9 -140Z'),'#e0d6b8',{...o,s:3});}
  ink(g,hd,S,{...o,s:9});if(m){const q=m===1?7:0;hatch(g,hd,'rgba(42,31,22,.7)',3,1.1,[2+q,-266,18,50],.8);g.fillStyle=B;for(const s of[-1,1]){ell(g,s*6.5+q,-243,m===1&&s>0?1.6:3.6,m===3?5.6:4.6);g.fill();}if(m===3){g.fill(P2('M-6 -231Q0 -234 6 -231Q8 -214 0 -212Q-8 -214 -6 -231Z'));}else streg(g,`M${q-4} -229h8`,1.3,B);}
  const hr=m?P2('M-18 -240Q-22 -274 0 -280Q24 -276 19 -238Q14 -258 2 -259Q-12 -258 -18 -240Z'):P2('M-18 -236Q-24 -274 0 -280Q26 -276 19 -234Q10 -220 0 -220Q-12 -220 -18 -236Z');ink(g,hr,'#4a3826',{...o,s:7,dark:B});ink(g,ellP(1,-281,10,7),'#4a3826',{...o,s:3,dark:B});for(let i=-3;i<4;i++)streg(g,`M${i*5} -276Q${i*6.4} -262 ${i*5} ${m?-259:-224}`,.9,B);};
const sar=s=>bes(s)>=3?1+(s.mseed+bes(s))%6:-1; // den, der ikke hører til
WORLDS.arkade={n:'Arkaden',get d(){return nu('arkade',3,['Skyd ud i den ene side, og skuddet kommer ind i den anden. De, der er tilbage, spytter efter jer.','Skuddet går rundt om skærmen. Én af figurerne deroppe er et menneske. Den er 12 sukker værd.']);},tier:3,turns:4,noCat:true,noFlame:true,
  now:s=>(s.wd||{}).n===2?'Skud går rundt. Maskinen snyder.':'Skud går rundt om skærmen.',
  help:'En ødelagt spillemaskine. Skyd ud til venstre, og skuddet kommer ind fra højre. Skuddet dræber alle de figurer, det flyver igennem, og hver giver 6 sukker. Efter skuddet rykker resten ned og spytter en tand efter hver spiller. Fra tredje besøg er en af dem et menneske, og den giver 12.',
  rules:{enter(w){w.st.wd={n:0,a:AX.map(()=>1),p:0};},
    pro(w,o){if(o.x<60){o.x+=1280;if(!o.probe){w.sfx('arkport');w.em('arkport',{x:60});}}else if(o.x>1340){o.x-=1280;if(!o.probe){w.sfx('arkport');w.em('arkport',{x:1340});}}
      if(o.probe||o.own<0)return;const d=w.st.wd;for(let i=0;i<8;i++)if(d.a[i]&&Math.abs(o.x-ax(i))<36&&Math.abs(o.y-ay(d))<34){d.a[i]=0;const k=i===sar(w.st)?12:6;d.p+=k;w.st.pl[o.own].sugar+=k;w.em('puff',{x:ax(i),y:ay(d),n:8,col:['#9fb27a','#5f7350'],sp:150,o:{r:5}});w.say(ax(i),ay(d)-20,'+'+k+' sukker','#d8cdb0');w.sfx('arkmonster');}},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;if(d.n===3){w.pr.push({k:'arkover',own:-1,x:700,y:330,age:0});return;}w.sfx('arkned');
      s.pl.forEach((p,i)=>{let b=-1,bd=1e9;for(let k=0;k<8;k++){const q=Math.abs(ax(k)-p.x);if(d.a[k]&&q<230&&q<=bd){bd=q;b=k;}}if(b<0)return;const x=ax(b),y=ay(d)+24,m=clamp(p.x+(rnd(s)*2-1)*62,190,1210);w.pr.push({k:'arkbombe',own:-1,x,y,vy:90,dx:(m-x)/Math.max(.6,(p.y-y)/230),w:30+i*42,age:0});});}},
  pal:{wall:'#0e1513',mot:'#111a17',ice:'#7f9a5c',ice2:'#9fb27a',lay:[['#2f3d36',30],['#26322d',30]],sp:['#9fb27a'],liq:{a:'#32101f',b:'rgba(46,12,26,.95)',c:'#12040a',line:'#c8365a'}},
  cake(g,{top,R,path,st}){path(0);g.clip();const v=bes(st),q=20,D='#0a0f0d';const ord=v>=6?'ER I DER':'LUK OP';const bog=(i,j)=>{if(v<3)return 0;const x=i-27+Math.floor(ord.length*2),y=j-21,k=Math.floor(x/4),b=x-k*4;if(k<0||k>=ord.length||y<0||y>4||b>2||x<0)return 0;const f=PF[ord[k]];return f&&(+f[y]>>(2-b)&1);};
    for(let y=240,j=0;y<H;y+=q,j++)for(let x=160,i=0;x<1240;x+=q,i++){const t=top[Math.min(GW-1,(x+10)>>1)],d=y-t,br=(j%2?i:i+1)%2,z=R();let c=d<70?'#46544a':d<180?'#38453d':'#2c3731';if(z<.05)c='#5a3226';if(z>.985)c='#6b2240';if(z>.05&&z<.085&&d>50){g.fillStyle=D;g.fillRect(x,y,q,q);continue;}if(bog(i,j))c='#7d8f5e';
        g.fillStyle=c;g.fillRect(x,y,q,q);g.fillStyle=shade(c,.2);g.fillRect(x,y,q,3);if(!br)g.fillRect(x,y,3,q);g.fillStyle=shade(c,-.55);g.fillRect(x,y+q-4,q,4);if(br)g.fillRect(x+q-4,y,4,q);if(z>.3&&z<.36){g.fillStyle=D;g.fillRect(x+4,y+8,8,4);g.fillRect(x+8,y+12,4,8);}}
    for(const[x,y]of[[330,700],[1060,690],[700,650]]){g.fillStyle=D;g.fillRect(x-40,y-32,80,64);pix(g,MO[0],x-27,y-24,6,{a:'#5f7350',b:'#3b4a38'});}
    // brændt stribe hen over det hele
    for(let i=0;i<9;i++){const x=780+R()*330,y=560+i*24;g.fillStyle='rgba(6,8,7,.45)';g.fillRect(Math.floor(x/20)*20,Math.floor(y/20)*20,60+Math.floor(R()*5)*20,20);}
    for(let i=0;i<GW;i+=10){const t=top[i];if(t>9000)continue;const x=i*2,y=Math.floor(t/4)*4,w=(i/10*7)%5===0;g.fillStyle=D;g.fillRect(x,y-20,20,50+(i%20?8:0));g.fillStyle=w?'#6b6a3c':'#66804a';g.fillRect(x,y-20,20,42+(i%20?8:0));g.fillStyle=w?'#8c8a3c':'#a3b67c';g.fillRect(x,y-20,20,27);g.fillStyle='#34462c';g.fillRect(x+(i%20?4:12),y+13,4,8);}},
  wall(g,I){const v=I.visit,sh=[0,1,2,3,4,5].map(i=>I.show(i,6)),d=I.st.wd||{},L=land(I);bag(g,I,'arkade'+v,g=>{const R=lrand(6),q=8,B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*q,y*q,w*q+.4,h*q+.4);};B(0,0,125,90,'#0e1513');for(let j=0;j<5;j++)B(0,30+j*5,125,60,['#111b17','#14211b','#18281f','#1c2f24','#213628'][j]);
      // en død by: ingen lys, undtagen ét
      let h=8;for(let i=0;i<125;i+=3){h=clamp(h+Math.round((R()-.5)*9),5,28);B(i,60-h,3,40,'#0f1814');B(i,60-h,3,1,'#2a3d30');if(R()<.4)B(i+1,62-h+Math.floor(R()*5),1,2,'#1f2f25');}B(L?92:78,42,1,2,'#c8365a');h=4;for(let i=0;i<125;i+=2){h=clamp(h+Math.round((R()-.5)*4),1,9);B(i,66-h,2,40,'#0a100d');}
      // indbrændt spøgelsesbillede af et spil, nogen har glemt at slukke
      pt(g,'GAME',500,L?186:120,13,'rgba(159,178,122,.10)');pt(g,'OVER',500,L?266:200,13,'rgba(159,178,122,.10)');for(let i=0;i<8;i++)pix(g,MO[0],150+i*96,330,4,{a:'rgba(159,178,122,.07)'});
      if(sh[4]){const x=L?86:74;B(x,L?30:36,12,30,'#0a100d');B(x+1,L?31:37,10,29,'#26382c');B(x+1,L?31:37,4,29,'#c9c2a0');B(x+4,L?42:48,1,2,'#0a100d');} // en dør på klem
      if(sh[3]){const x=L?760:612,y=L?200:180;pt(g,'BEDSTE',x,y,4,'#8c8a3c');for(let i=0;i<5;i++)pt(g,(i+1)+' '+(i<4?(v>=6?I.st.pl[i%2].name.slice(0,4)+' ':'DIG  '):'HVEM ')+(9999-i*1111),x,y+28+i*24,2.6,i<4?'#5f7350':'#c8365a');}
      if(sh[2]){const x=L?690:402,y=L?250:300;pt(g,'INDSÆT MØNT',x,y,3.4,'#5f7350');pt(g,'HUN HAR BETALT',x,y+26,2.6,'#a83a54');}});
    // hun vender sig lidt mere for hver tur
    const n=Math.min(3,d.n||0),ov=I.V.pr.some(o=>o.k==='arkover');iBag(g,I,g=>{const s=L?.95:1.02,x=L?322:578,y=L?444:486;if(v>=6&&!ov)return;spr(g,'wa_dame'+(ov?3:n),x,y-140*s,170,320,g=>{g.translate(0,140);dame(g,ov?3:n);},s);});},
  front(g,I){const d=I.st.wd||{},fr=I.calm?0:Math.floor(I.A*1.1)%2;lys(g,I,(g,c,h0)=>{const h=Math.round(h0/6)*6;g.fillStyle='#0a0f0d';g.fillRect(-17,-h-28,34,h+32);g.fillStyle='#4d5b45';g.fillRect(-11,-h-22,22,h+22);g.fillStyle='#7f9a5c';g.fillRect(-11,-h-22,5,h+22);g.fillStyle='#0a0f0d';g.fillRect(-11,-h-12,22,5);});
    for(const x of[60,1340]){const hot=F.port&&I.T-F.port.t<.6;g.fillStyle=hot?'#d8cdb0':'#5f7350';for(let y=-300;y<740;y+=48)g.fillRect(x-4,y,8,30);for(const y of[80,380]){const s=x<700?-1:1;for(let k=0;k<4;k++)g.fillRect(x+s*(16+k*8)-4,y-(3-k)*8,8,(3-k)*16+8);}}
    if(!d.a)return;const y=ay(d);F.my=F.my===undefined||Math.abs(F.my-y)>90?y:F.my+clamp(y-F.my,-I.dt*40,I.dt*40);const yy=Math.round(F.my/8)*8,sa=sar(I.st);for(let i=0;i<8;i++)if(d.a[i]){const x=ax(i);if(i===sa||I.visit>=6&&i%3===0)spr(g,'wa_ans'+(i%2),x,yy,70,80,g=>{const p=P2('M-19 -8Q-20 -32 0 -34Q21 -33 19 -6Q17 20 7 28Q0 32 -8 28Q-18 18 -19 -8Z');form(g,p,'#c4b48c',[-20,-34,40,64],{lw:2.6,s:9,gap:3.4});g.fillStyle='#1a120c';ell(g,-7,-6,3.6,4.6);g.fill();ell(g,8,-6,3.6,4.6);g.fill();ell(g,0,14,4,7);g.fill();});else{const m=MO[fr],w=9*5.4,q={a:'#a3b67c',b:'#66804a'};pixS(g,'wa_mk'+fr,m,x-w/2+4,yy-30+4,5.4,{a:'#060a08',b:'#060a08'});pixS(g,'wa_mo'+fr,m,x-w/2,yy-30,5.4,q);}}},
  pot(g,kind,o,I){const sd=o.side===1?1:0,sc=SIDE[sd],k=Math.max(0,HUD.indexOf(kind)),c=k===1?'#7a2c3a':k===3?'#6d7d5a':kf(kind),d=retning(o),b0=Math.ceil(o.hp*6),s=5.2;const m=['....eeee....','.....ee.....','..aaaaaaaa..','.aaaaaaaaab.','.aakkaakkab.','hakkkakkkabh','ha.kkaakkabh','haaaakaaaabh','.akakakakab.','.sssssssss..','..kk...kk...'];
    g.save();g.translate(0,-26);g.rotate(-Math.round(o.ang/7.5)*7.5*PI/180);g.fillStyle='#060a08';g.fillRect(4,-12,42,24);g.fillStyle=shade(c,-.2);g.fillRect(8,-7,34,14);g.fillStyle=sc;g.fillRect(33,-7,9,14);g.fillStyle='#060a08';g.fillRect(38,-3,5,7);g.restore();
    spr(g,'wa_apot'+k+sd+d+b0,0,-30,90,80,g=>{g.translate(0,30);const f=d<0?m.map(r=>[...r].reverse().join('')):m,x=-31.2,y=-57;for(const[a,b]of[[s,0],[-s,0],[0,s],[0,-s]])pix(g,f.map(r=>r.replace(/[^.]/g,'z')),x+a,y+b,s,{z:'#060a08'});pix(g,f,x,y,s,{a:c,b:shade(c,-.4),s:sc,e:sc,h:shade(c,-.25),k:'#060a08'});g.fillStyle='#060a08';const R=lrand(k+5);for(let i=0;i<Math.round((1-o.hp)*14);i++)g.fillRect(x+(1+Math.floor(R()*10))*s,y+(2+Math.floor(R()*7))*s,s,s);});
    if(o.cosy>13){g.fillStyle=sc;g.fillRect(-26,-46.6,52,s);g.fillStyle='#060a08';for(let i=0;i<5;i++)g.fillRect(-22+i*10.4,-46.6,s,s);}},
  ammo(g,o,I){if(o.k==='te'||o.k==='kage'){g.rotate(-(o.k==='te'?Math.atan2(o.vy,o.vx)+Math.PI/2:o.age*.14*(o.vx>0?1:-1)));pixS(g,'wa_aa',['.kkkk.','kaaaak','kabbak','kabbak','kaaaak','.kkkk.'],-18,-18,6,{k:'#060a08',a:'#d8cdb0',b:'#c8365a'});return true;}},
  screen(g,I){const{vw,vh}=I,b=vh-I.area.b,top=I.area.t,P=Math.max(1.5,vw/420);
    if(!F.scan){const c=document.createElement('canvas');c.width=4;c.height=4;const q=c.getContext('2d');q.fillStyle='rgba(3,8,6,.3)';q.fillRect(0,0,4,2);F.scan=g.createPattern(c,'repeat');}g.save();g.scale(P/2,P/2);g.fillStyle=F.scan;g.fillRect(0,0,vw*2/P,b*2/P);g.restore();
    // mørk stribe, der ruller langsomt ned
    if(!I.calm){const y=(I.A*22)%(b+240)-120;g.fillStyle='rgba(3,8,6,.16)';g.fillRect(0,y,vw,70);g.fillRect(0,y+16,vw,34);}
    // glasset: revner, brandplet, afrundede hjørner
    const k=vw+'x'+Math.round(b)+I.visit;if(F.gk!==k){F.gk=k;const c=F.gl=document.createElement('canvas');c.width=vw;c.height=Math.max(1,b);const q=c.getContext('2d'),X=vw*.93,Y=top+(b-top)*.2,m=Math.min(vw,600);const r=q.createRadialGradient(X,Y,4,X,Y,m*.2);r.addColorStop(0,'rgba(24,10,6,.96)');r.addColorStop(.35,'rgba(60,28,14,.7)');r.addColorStop(.7,'rgba(110,90,40,.22)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,vw,b);const R0=lrand(11),st=[];for(let i=0;i<9;i++){const a=1.2+i*.47+R0()*.2,l=m*(.12+R0()*(i>3&&i<7?.16:.42));let x=X,y=Y,b=a;const L=[[x,y]];for(let k=0;k<4;k++){b+=(R0()-.5)*.3;x+=Math.cos(b)*l/4;y+=Math.sin(b)*l/4;L.push([x,y]);}st.push(L);}for(const[l,w,o]of[['rgba(2,5,4,.85)',2.4,1],['rgba(216,220,196,.55)',1,0]]){q.strokeStyle=l;q.lineWidth=w;for(const L of st)q.stroke(polyP(L.map(p=>[p[0]+o,p[1]+o]),false));q.beginPath();st.forEach((L,i)=>{if(i&&i%3)q.moveTo(st[i-1][1][0]+o,st[i-1][1][1]+o),q.lineTo(L[1][0]+o,L[1][1]+o);});q.stroke();}
        const v=q.createRadialGradient(vw/2,(top+b)/2,Math.min(vw,b)*.42,vw/2,(top+b)/2,Math.hypot(vw,b-top)*.58);v.addColorStop(0,'rgba(2,5,4,0)');v.addColorStop(1,'rgba(2,5,4,.82)');q.fillStyle=v;q.fillRect(0,0,vw,b);
        if(I.show(0,6)){q.save();q.translate(vw*.13,top+(b-top)*.26);q.rotate(-.2);const z=m/420;q.scale(z,z);q.fillStyle='rgba(180,176,140,.17)';q.fill(P2('M-24 40Q-34 10 -26 -8L-40 -46Q-40 -56 -32 -50L-16 -14L-16 -66Q-10 -76 -5 -66L-1 -14L10 -64Q17 -72 20 -62L13 -10L34 -42Q42 -46 41 -36L25 6L46 -4Q55 -2 48 6L22 40Z'));q.restore();} // håndaftryk indefra
        if(I.show(1,6)||I.visit>=6){q.save();q.translate(vw*.5,b);const z=(b-top)/420;q.scale(z,z);q.fillStyle='rgba(190,200,170,.085)';q.fill(P2('M-120 0Q-110 -90 -46 -104Q-60 -176 0 -180Q60 -176 46 -104Q110 -90 120 0Z'));q.fill(P2('M62 0L66 -190Q74 -226 104 -230Q92 -300 122 -304Q154 -300 140 -230Q172 -224 178 -190L184 0Z'));q.restore();} // spejlbillede: dig, og en bag dig
        if(I.show(5,6))for(let i=0;i<26;i++){const R=lrand(i+4),y=top+R()*(b-top)*.32;q.strokeStyle='rgba(6,6,6,.92)';q.lineWidth=.8+R()*1.4;q.beginPath();q.moveTo(-4,y);q.bezierCurveTo(m*.07,y+R()*30,m*(.06+R()*.1),y+40+R()*40,m*(.02+R()*.12),y+80+R()*60);q.stroke();}} // hår, der vokser ind
    g.drawImage(F.gl,0,0);
    // maskinen snyder: falsk GAME OVER
    const a=F.over?(I.T-F.over)/.62:9;if(a<3.5){g.fillStyle='rgba(5,8,7,'+clamp(Math.min(a*3,(3.5-a)*3),0,1)*.97+')';g.fillRect(0,top-4,vw,b-top+8);if(a>.3&&a<3.2){const cy=(top+b)/2,z=Math.min(9,Math.floor(vw/42));if(a<1.9){pt(g,'GAME',vw/2,cy-z*7,z,'#c8365a');pt(g,'OVER',vw/2,cy-z*.5,z,'#c8365a');}else{pt(g,I.visit>=6?'VI SLUTTER ALDRIG':'I ER HER STADIG',vw/2,cy-z*2,Math.min(4,vw/90),'#9fb27a');pt(g,I.visit>=3?'DET ER HUN OGSÅ':'FORTSÆT',vw/2,cy+z*2,3,'#5f7350');}}}},
  trans(g,f,I,snap){const{vw,vh}=I;if(f<.6){const n=Math.max(10,Math.floor(vw/(2+Math.pow(f/.6,2)*50))),m=Math.ceil(n*vh/vw),c=F.tc=F.tc||document.createElement('canvas');c.width=n;c.height=m;c.getContext('2d').drawImage(snap,0,0,n,m);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,vw,vh);g.fillStyle='rgba(6,10,8,'+f*.9+')';g.fillRect(0,0,vw,vh);}
    else{const k=smooth((f-.6)/.4),h=vh*.4;g.fillStyle='#060a08';g.fillRect(0,0,vw,h*(1-k));g.fillRect(0,h+(vh-h)*k,vw,vh);g.fillStyle='#9fb27a';g.fillRect(0,h*(1-k)-2,vw,2);g.fillRect(0,h+(vh-h)*k,vw,2);}},
  onEvent(e){if(e.k==='arkover')F.over=FT();if(e.k==='arkport')F.port={...e,t:FT()};},
  tip:I=>{const s=I.st,d=s.wd||{},L=land(I),a=bagW(I,L?322:578,L?250:330),sa=sar(s);return[...(d.a||[]).map((q,i)=>q&&[ax(i),ay(d),38,i===sa?'Den er ikke fra spillet':'Pixelfigur',i===sa?'Et menneske. 12 sukker, hvis du kan få dig selv til det.':'Skyd igennem den: 6 sukker. Ellers spytter den efter jer.']),I.visit<6&&[a.x,a.y,70,'Hende',['Hun er ikke fra spillet. Hun vender ryggen til.','Hun er begyndt at vende sig.','Hun kan se jer.','Hun kan se jer.'][Math.min(3,d.n||0)]],...[60,1340].map(x=>[x,300,60,'Skærmkanten','Skyd ud her, og skuddet kommer ind i den modsatte side.'])];}};
SFX.arkport=({tone})=>{tone(220,700,.18,.09,'square');};
SFX.arkbombe=({tone})=>{tone(520,130,1.1,.06,'square');};
SFX.arkbum=({tone,noise})=>{noise(.3,.32,900,80);tone(120,36,.3,.16,'square');};
SFX.arkmonster=({tone})=>{tone(440,415,.09,.09,'square');tone(311,196,.3,.08,'square',.09);};
SFX.arkned=({tone})=>{[73,69].forEach((f,i)=>tone(f,f,.24,.13,'square',i*.34));};
SFX.arkover=({tone})=>{[262,247,233,220,208,98].forEach((f,i)=>tone(f,f*.97,.3,.1,'square',.2+i*.27));};
// ---------- roll-over: ting i verdenerne ----------
HOOK.tip=HOOK.tip||[];HOOK.tip.push((x,y,I)=>{const w=WORLDS[I.st.world];if(!w||!w.tip)return null;let b=null;for(const q of w.tip(I)){if(!q)continue;const d=dist(x,y,q[0],q[1]);if(d<q[2]&&(!b||d<b.r))b={t:q[3],x:q[4],r:d+20};}return b;});
}
