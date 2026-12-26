// ===== VERDENER B (v3, FORFALD): kælder, hav, mave, vhs =====
// Princip: én stor bagt grundscene pr. verden + højst to langsomme bevægelser (I.A). Under et skud står resten stille.
{
const kink=ink;
{
const ink=(g,p,c,o={})=>{const lw=o.lw??3,s=o.s??5;kink(g,p,c,{...o,lw:lw>4?2.4+(lw-4)*.55:lw*.72,s:s*(s>9?1.7:2),hi:o.hi===0?0:Math.min(2,o.hi??1),mid:s>=4,dots:false});};

// ---------- regel-hjælpere (deterministiske) ----------
const nip=(w,i,d)=>{const p=w.st.pl[i];d=Math.min(d,p.hp-1);if(d>0)w.hurt(i,d,-1);}; // verdenen må aldrig slå ihjel selv
const ground=(w,x)=>Math.min(w.topAt(clamp(x,2,W-3)),w.st.coffee-4);
const visOf=w=>w.st.vis&&w.st.vis[w.st.world]||1;

// ---------- tegne-hjælpere ----------
const S={}; // ren visningstilstand
const ease=f=>f<0?0:f>1?1:f*f*(3-2*f);
const lay2=(I,f)=>I.cam.x*f-700*f;
const line=(...a)=>polyP(a,false);
const proj=(I,k)=>I.V.pr.find(o=>o.k===k);
const dirOf=o=>Math.cos(rad(o.ang??40))>=0?1:-1;
// BAGTE LAG: ét lærred pr. navn, laves om når nøglen skifter, smides ud når verdenen skifter
let BK={},bkW='';
function bake(g,I,name,key,x,y,w,h,sc,draw){if(bkW!==I.st.world){BK={};bkW=I.st.world;}let b=BK[name];if(!b||b.k!==key){const c=b?b.c:document.createElement('canvas');c.width=Math.ceil(w*sc);c.height=Math.ceil(h*sc);const q=c.getContext('2d');q.scale(sc,sc);q.translate(-x,-y);q.lineJoin=q.lineCap='round';draw(q);b=BK[name]={k:key,c};}g.drawImage(b.c,x,y,w,h);}
const rk=(x,y,w,h,s=1,u=2)=>rough([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],s,u);
// figur: blæk + skravering i skyggesiden + snavs. a=[x,y,w,h] omtrentlig ramme
function fig(g,p,c,a,o={}){const[x,y,w,h]=a,sd=o.seed||Math.abs(Math.round(x*3+y*7))+3;ink(g,p,c,{lw:o.lw??3.4,s:o.s??Math.min(9,Math.min(w,h)*.13),hi:o.hi??1});if(o.gap!==0)hatch(g,p,o.hc||'rgba(10,7,12,.55)',o.gap||6,o.an??.95,[x+w*.42,y+h*.25,w*.58,h*.75],1.2,sd);if(o.k!==0)mud(g,p,sd,o.k??.7,a);}
// snavs i felter på højst 110 enheder, så store ting ikke får kæmpestore pletter
function mud(g,p,sd,k,[x,y,w,h]){const nx=Math.ceil(w/110),ny=Math.ceil(h/110);if(nx*ny<2){grime(g,p,sd,k,[x,y,w,h]);return;}g.save();g.clip(p);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=[x+i*w/nx,y+j*h/ny,w/nx,h/ny];grime(g,rk(a[0],a[1],a[2],a[3],1,0),sd+i*7+j*31,k*.5,a);}g.restore();}
// lodret vandskade på en væg
function stain(g,x,y,w,h,seed,c='rgba(8,12,14,.34)'){const R=lrand(seed),p=[[x-w/2,y],[x+w/2,y]];for(let i=5;i>=0;i--)p.push([x-w/2+w*i/5+(R()-.5)*w*.12,y+h*(.35+R()*.65)]);g.fillStyle=c;g.fill(rough(p,seed,5));}
const drip=(g,x,y,l,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-2.4,y);g.lineTo(x+2.4,y);g.lineTo(x+1.2,y+l);g.lineTo(x-1.2,y+l);g.fill();};
// snavs på store flader: små pletter i felter i stedet for få kæmpestore
function soil(g,seed,k=1){const R=lrand(seed);for(let y=230;y<H;y+=95)for(let x=160;x<1240;x+=135)if(R()<k)grime(g,rk(x,y,135,95,1,0),seed+x+y,.35,[x,y,135,95]);}
// kanten af scenen forsvinder i mørke
function fade(g,x,y,w,h,c,m=330){const q=hexrgb(c).join(','),e=(x0,y0,x1,y1,...r)=>{const k=g.createLinearGradient(x0,y0,x1,y1);k.addColorStop(0,`rgb(${q})`);k.addColorStop(.12,`rgb(${q})`);k.addColorStop(1,`rgba(${q},0)`);g.fillStyle=k;g.fillRect(...r);};e(x,0,x+m,0,x,y,m,h);e(x+w,0,x+w-m,0,x+w-m,y,m,h);e(0,y,0,y+m,x,y,w,m);}
// terrænets overkant som sti (caches, til huller laves)
function edge(I){const V=I.V,k=I.st.mseed+'/'+I.st.ops.length+I.st.world;if(S.ek!==k){S.ek=k;const p=new Path2D();let on=false,l=0;for(let x=172;x<1230;x+=6){const y=V.topAt(x);if(y>I.st.coffee){on=false;continue;}on&&Math.abs(y-l)<90?p.lineTo(x,y):p.moveTo(x,y);on=true;l=y;}S.ep=p;}return S.ep;}
// kort besked nederst på banen
function note(g,I,t,c){if(I.ui!=='aim')return;const y=I.vh-I.area.b-16;g.font='900 '+(I.vw<500?17:20)+'px Figtree,sans-serif';g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#07080b';const x=(I.area.l||0)+(I.vw-(I.area.l||0))/2;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);}
// et voksent menneske, der bare står der. ansigtet er slidt væk. o:{c,face,back,hat}
function man(g,x,y,h,o={}){const s=h/200,c=o.c||'#15171b';g.save();g.translate(x,y);g.scale(s,s);
  const b=rough([[-17,-150],[17,-151],[30,-138],[34,-70],[31,-8],[24,0],[6,0],[1,-48],[-5,0],[-25,0],[-30,-60],[-31,-137]],o.seed||4,1.6);ink(g,b,c,{lw:4,s:5,hi:o.hi??1,light:'#4a5058'});hatch(g,b,'rgba(0,0,0,.6)',5,1.3,[-10,-140,46,140],1.3,7);
  for(const e of[-1,1]){ink(g,rough([[e*28,-138],[e*37,-120],[e*38,-62],[e*34,-46],[e*28,-60]],3,1),c,{lw:3.4,s:3,hi:0});if(!o.back)ink(g,rough([[e*30,-52],[e*39,-52],[e*41,-22],[e*36,-26],[e*33,-20],[e*30,-32]],6,.8),o.face||'#8f8873',{lw:2.6,s:2,hi:0});}
  ink(g,rk(-6,-162,12,14,2,1),o.back?c:'#6f6957',{lw:2.6,s:2,hi:0});const hd=rough([[-14,-190],[-4,-201],[9,-199],[16,-186],[14,-168],[5,-157],[-6,-158],[-14,-170]],8,.8);ink(g,hd,o.back?'#191612':o.face||'#a39b83',{lw:3.6,s:4,hi:0});
  if(!o.back){g.save();g.clip(hd);g.fillStyle='rgba(18,12,14,.85)';for(const e of[-5,7]){ell(g,e,-180,3.4,4.4);g.fill();}hatch(g,hd,'rgba(20,14,16,.75)',3,.1,[-14,-184,30,20],1.4,5);g.fillStyle='#14100f';g.fillRect(-20,-206,40,13);g.restore();}
  g.restore();}

// =====================================================================
// KÆLDEREN - den i sækken er blind, men hører godt
// =====================================================================
const larm=v=>v>=4?54:60; // fra 4. besøg hører den bedre
WORLDS.kaelder={n:'Kælderen',d:'Skyd blødt: over grænsen kommer den og bider.',tier:3,turns:4,noCat:1,
  help:'Noget sidder i mørket og lytter. Skyder du med mere kraft end grænsen (den står nederst på banen), kravler det hen til dig og bider: 12 skade. Skyd blødere, eller gå tættere på. Våben uden kraft er lydløse. Fra fjerde besøg hører det bedre.',
  rules:{
    enter(w){w.st.wd={n:0,bx:700,l:0,g:larm(visOf(w))};},
    fire(w,o,a){w.st.wd.l=Math.round(a.pow);},
    after(w){const d=w.st.wd,v=d.l>d.g?w.st.who:-1;d.l=0;w.pr.push({k:'b_ben',own:-1,x:d.bx,y:ground(w,d.bx)-20,v,age:0});}},
  pal:{wall:'#1b2226',mot:'#171d21',ice:'#4d5b45',ice2:'#6f7c5c',lay:[['#4a3a34',60]],sp:['#4d5b45'],liq:{a:'#0a0f10',b:'rgba(10,18,18,.92)',c:'#040607',line:'#3c4f4a'}},
  cake(g,{top,R}){g.clip(); // gammelt murværk, jord og det, nogen har gravet ned
    g.fillStyle='#1d1716';g.fillRect(0,0,W,H);const cols=['#6d4a3c','#5c3d33','#77594a','#4f3a34','#64503f'];
    for(let r=0;r<20;r++)for(let c=-1;c<18;c++){const x=160+c*62+(r%2)*31,y=230+r*30;if(top[clamp(Math.floor((x+30)/2),0,GW-1)]>y+90||R()<.07)continue;const p=rk(x+2+R()*3,y+2+R()*2,56-R()*7,25-R()*2,r*31+c,1.3);ink(g,p,cols[Math.floor(R()*5)],{lw:2.6,s:2.4});if(R()<.4)hatch(g,p,'rgba(14,8,10,.55)',5,.9,[x+20,y,38,28],1,r+c);if(R()<.2)inkLine(g,crackP(x+10+R()*30,y+3,26,r*c+5,1.3),1.3);}
    soil(g,9);
    const at=(x,dy,f)=>{const t=top[Math.floor(x/2)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    const hole=(w,h,s)=>{const p=rough([[-w,-h*.4],[-w*.2,-h],[w*.8,-h*.7],[w,h*.3],[w*.2,h],[-w*.7,h*.7]],s,3);ink(g,p,'#070506',{lw:4,s:0,hi:0});};
    at(300,120,()=>{hole(52,34,2);for(let i=0;i<4;i++)fig(g,rough([[-26+i*13,30],[-24+i*13,2-i%2*9],[-20+i*13,-14-i%2*8],[-15+i*13,-2],[-15+i*13,30]],i+4,.8),'#a89c80',[-26+i*13,-20,12,50],{lw:2.6,s:2,gap:4});}); // fingre
    at(850,112,()=>{hole(60,42,5);const p=rough([[-26,-14],[-10,-32],[14,-30],[27,-10],[20,8],[12,24],[-12,26],[-22,8]],4,1);fig(g,p,'#b8ad90',[-28,-32,56,58],{gap:5});g.fillStyle='#0a0708';for(const e of[-11,9]){ell(g,e,-6,6.4,7.4);g.fill();}inkLine(g,line([-13,14],[13,13]),2);for(let i=-3;i<4;i++)inkLine(g,line([i*3.6,9],[i*3.6,18]),1.3);});
    at(1090,96,()=>{fig(g,rough([[-46,-10],[44,-22],[48,12],[-40,22]],8,2),'#5b4a36',[-46,-22,94,44],{gap:5});inkLine(g,line([-44,2],[46,-6]),2);});
    const e=new Path2D();let on=0;for(let q=86;q<614;q++){const t=top[q];if(t>9000)continue;on?e.lineTo(q*2,t):e.moveTo(q*2,t);on=1;} // skimmel og fugt langs kanten
    inkLine(g,e,20,'#0f1210');inkLine(g,e,14,'#56634a');inkLine(g,e,5,'#8b9472');for(let q=90;q<610;q+=5){const t=top[q];if(t<9000&&R()<.7)drip(g,q*2,t+4,8+R()*R()*42,R()<.5?'#56634a':'#39452f');}},
  wall(g,I){g.fillStyle='#0a0c0e';g.fillRect(0,0,I.vw,I.vh);},
  back(g,I){const v=I.visit||1,n=I.st.wd.n||0,sh=I.show||(()=>false),A=I.A??I.T;g.translate(lay2(I,.12),0);
    const ex=[0,1,2,3,4,5].map(i=>sh(i,6)?1:0);ex[2]&=v>=3;ex[4]&=v>=3;
    bake(g,I,'rum',ex.join('')+(v>=6?'x':''),-350,-560,2100,1260,1,q=>cellar(q,ex,v));
    const m=v<2?0:v===2?1:n<2?2:3;bake(g,I,'dor',m,820,150,190,440,1.2,q=>cdoor(q,m));
    // bevægelse 1: pæren svinger næsten umærkeligt
    const a=Math.sin(A*.9)*.09;S.bulb=[700+Math.sin(a)*210+lay2(I,.12),-90+Math.cos(a)*210,a];g.save();g.translate(700,-90);g.rotate(-a);inkLine(g,line([0,-500],[0,186]),4);spr(g,'k3bulb',0,206,40,56,q=>{ink(q,rk(-7,-24,14,18,2,.8),'#3a3128',{lw:3,s:2});ink(q,rough([[-7,-8],[-13,6],[-8,20],[4,23],[13,10],[7,-8]],3,.6),'#d9a441',{lw:3,s:4});inkLine(q,line([-3,-4],[-2,8],[3,8],[3,-4]),1.6,'#5a2a10');});g.restore();},
  mid(g,I){sack(g,I);},
  over(g,I){const st=I.st,wd=st.wd,V=I.V;if(!I.G)return;const z=1/I.cam.z,L=[],C=[],b=S.bulb||[700,120,0];
    C.push([b[0],b[1],Math.PI/2-b[2],760,.42]);L.push([b[0],b[1],64]);
    st.pl.forEach((p,i)=>{if(p.hp<=0||p.broken)return;const on=i===st.who;L.push([p.x,p.y-26,Math.max(on?92:78,(on?40:34)*z)]);if(on){const a=p.sa??p.ang,m=V.muzzle(p,a);C.push([m.x,m.y,-rad(a),620,.17]);}});
    for(const o of V.pr)if(o.x!==undefined&&o.k!=='b_ben')L.push([o.x,o.y,o.k==='drop'?24:92]);
    if(typeof parts!=='undefined')for(const q of parts)if(q.ring)L.push([q.x,q.y,q.ring*(3-2*q.t/q.l)]);
    if(typeof cake!=='undefined'&&cake)for(const c of cake.m.candles)if(V.solid(c.x,c.y-c.h+3))L.push([c.x,c.y-c.h-8,46]);
    L.push([wd.bx??700,(S.by||400)-40,88]);for(const c of st.crates)L.push([c.x,c.y-14,30]);
    darkness(g,I,.86,L,C);
    g.globalAlpha=.8;inkLine(g,edge(I),2.4*Math.max(1,z*.55),'#8b9472');g.globalAlpha=1;}, // terrænet kan altid anes
  screen(g,I){const d=I.st.wd,a=I.aim;if(I.ui!=='aim'||!a||d.g===undefined)return;const w=WEAP[a.w],q=w&&(w.cast||w.target),l=!q&&Math.round(a.pow)>d.g;note(g,I,q?'Lydløst våben':l?'Over '+d.g+' kraft: DEN HØRER DIG':'Stille nok (grænsen er '+d.g+')',l?'#e2603c':'#d8cdb0');},
  pot(g,kind,o){drawPot(g,kind,o);spr(g,'k3pot',0,-10,64,34,q=>{const p=rough([[-22,-2],[-8,3],[10,2],[23,-3],[21,7],[6,11],[-14,10]],5,1);ink(q,p,'#6b5b41',{lw:2.4,s:2});hatch(q,p,'rgba(20,14,8,.6)',3,.8,[-24,-4,50,16],.8,2);hatch(q,p,'rgba(20,14,8,.5)',3,-.8,[-24,-4,50,16],.8,4);inkLine(q,line([15,6],[19,15],[17,20]),1.6);});},
  trans(g,f,I,snap){const{vw,vh}=I;if(f<.2){g.drawImage(snap,0,0,vw,vh);g.fillStyle='rgba(5,6,8,'+f*5+')';g.fillRect(0,0,vw,vh);return;}g.fillStyle='rgba(5,6,8,'+(f<.6?1:1-ease((f-.6)/.4))+')';g.fillRect(0,0,vw,vh);}
};
function cellar(g,ex,v){const X=-350,Y=-560,WW=2100,HH=1260,R=lrand(12);g.fillStyle='#1a2125';g.fillRect(X,Y,WW,HH);
  const c=['#323c3e','#2c3538','#384343','#273033'];for(let r=0;r<22;r++)for(let k=-1;k<18;k++){const x=X+k*124+(r%2)*62,y=Y+r*58,p=rk(x+3,y+3,117,51,r*40+k,1.8);ink(g,p,c[Math.floor(R()*4)],{lw:3,s:3,hi:.8});if(R()<.35)hatch(g,p,'rgba(6,10,12,.5)',6,.9,[x+40,y+10,80,44],1.1,r+k*3);if(R()<.12)inkLine(g,crackP(x+20+R()*70,y+4,60,r*9+k,1.4),1.6);}
  for(let i=0;i<15;i++)stain(g,-200+i*130+R()*70,-420+R()*440,70+R()*130,180+R()*330,i+3,i%3?'rgba(6,10,12,.36)':'rgba(70,84,58,.26)');
  // rør, der dypper ingen steder hen
  const pipe=(x,y,w,h,s)=>fig(g,rk(x,y,w,h,s,1.2),'#4c3a30',[x,y,w,h],{lw:4,gap:7,an:.1,k:1.2});pipe(-350,-40,2100,34,3);pipe(-350,6,2100,18,4);pipe(520,-24,26,600,5);pipe(1086,16,34,560,6);for(const x of[120,420,820,1180]){fig(g,rk(x,-50,26,54,x,1),'#6b4430',[x,-50,26,54],{gap:5});drip(g,x+13,4,60+R()*60,'#6b3a20');}
  // fyret: koldt, men lågen er varm
  fig(g,rk(292,-20,64,250,7,2),'#3a3634',[292,-20,64,250],{lw:4});const f=rough([[232,650],[228,300],[250,236],[300,214],[352,216],[402,240],[422,300],[420,650]],9,3);fig(g,f,'#4a302a',[228,214,194,430],{lw:5,s:14,k:1});for(const y of[300,470])fig(g,rk(222,y,206,16,y,1.4),'#332624',[222,y,206,16],{gap:0});fig(g,rk(272,340,106,84,4,1.5),'#1c1312',[272,340,106,84],{lw:4});for(let i=0;i<5;i++){g.fillStyle='#8a3b1e';g.fillRect(284+i*18,356,9,50);inkLine(g,line([284+i*18,356],[284+i*18,406]),2);}
  // hylde med glas: noget ligger på bunden
  for(const[y,k]of[[318,0],[214,1]]){fig(g,rk(438,y,176,13,k+3,1.4),'#5a4634',[438,y,176,13],{gap:4});for(let j=0;j<3;j++){if(k&&j===1)continue;const x=468+j*58,p=rk(x-20,y-62,40,60,j+k*3,1.2);ink(g,p,['#46503a','#5b4a2c','#3c4a4c'][(j+k)%3],{lw:3,s:4});g.save();g.clip(p);g.fillStyle='rgba(8,8,8,.55)';g.fill(rough([[x-15,y-6],[x-12,y-22-j*7],[x+2,y-30-k*8],[x+13,y-18],[x+15,y-6]],j+9,2.4));g.fillStyle='rgba(216,205,176,.28)';g.fillRect(x-15,y-56,4,40);g.restore();fig(g,rk(x-22,y-70,44,11,j+2,1),'#6b5a42',[x-22,y-70,44,11],{gap:3});}}
  // højt lille vindue
  ink(g,rk(640,60,130,72,3,2),'#242b2c',{lw:5,s:4});ink(g,rk(650,68,110,56,4,1.4),'#4b5a5a',{lw:3,s:0,hi:0});if(ex[5]){for(const x of[676,706]){ink(g,rough([[x,64],[x+22,64],[x+21,104],[x+33,116],[x+32,125],[x-2,125]],x,1),'#0c0d0f',{lw:2.4,s:0,hi:0});}}for(const x of[678,706,732])inkLine(g,line([x,66],[x,126]),5);
  if(ex[0]){ // en frakke på en krog - og sko under
    inkLine(g,line([1190,240],[1190,262]),5);fig(g,rough([[1172,262],[1208,260],[1236,300],[1228,430],[1216,470],[1168,474],[1150,430],[1146,300]],3,3),'#2b2a2c',[1146,260,90,214],{lw:4});for(const x of[1160,1200])fig(g,rough([[x,560],[x+22,558],[x+26,576],[x-8,578]],x,1),'#1a1614',[x-8,558,34,20],{gap:4});}
  if(ex[1])for(const[x,y,r]of[[620,356,-.3],[668,340,.1],[640,410,-.1],[700,392,.35],[752,360,.2]]){g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(74,20,32,.75)';g.fill(rk(-13,0,26,24,x,2.4));for(let i=0;i<5;i++)g.fill(rk(-15+i*6.4,-22-(i===2?6:i===0||i===4?-9:0),4.6,27,x+i,.8));g.restore();} // håndaftryk
  if(ex[2]){ // en række stole med ryggen til
    for(let i=0;i<3;i++){const x=590+i*78,y=440;for(const d of[0,40])fig(g,rk(x+d,y-120,8,200,i+d+2,1.2),'#4a3626',[x+d,y-120,8,200],{gap:0});for(const h of[-108,-82])fig(g,rk(x+4,y+h,40,11,i+h+200,1),'#4a3626',[x+4,y+h,40,11],{gap:3});fig(g,rk(x-4,y-40,56,12,i+5,1),'#5a4230',[x-4,y-40,56,12],{gap:3});}}
  if(ex[3]){g.strokeStyle='#b8ad90';g.lineWidth=3;const q=lrand(6);for(let r=0;r<4;r++)for(let i=0;i<7;i++){const x=628+i*25+r*3,y=170+r*36;for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+j*4.4,y+q()*4);g.lineTo(x+j*4.4+q()*2,y+22+q()*4);g.stroke();}g.beginPath();g.moveTo(x-3,y+18);g.lineTo(x+17,y+6);g.stroke();}} // nogen har talt dage
  if(ex[4]){inkLine(g,line([430,40],[430,90]),3);for(const[x,l,s]of[[446,190,1],[580,120,2],[804,170,3]]){inkLine(g,line([x,20],[x,l]),2.4,'#1a1510');const p=rough([[x-24,l+8],[x-8,l],[x+10,l+1],[x+25,l+10],[x+22,l+42],[x+8,l+50],[x-12,l+49],[x-24,l+34]],s,2);fig(g,p,'#a89c80',[x-25,l,50,50],{gap:5});inkLine(g,crackP(x-4,l+4,46,s+4,1.5),1.8);g.fillStyle='#0a0708';ell(g,x-7,l+22,5,6);g.fill();ell(g,x+9,l+21,4,5);g.fill();}} // hængte potter
  if(v>=6)man(g,652,590,330,{back:1,seed:7,c:'#101214'}); // han er kommet ind. Han vender ryggen til
  fade(g,X,Y,WW,HH,'#0a0c0e');}
function cdoor(g,m){const x=838,y=170,w=140,h=400;fig(g,rk(x-14,y-14,w+28,h+30,5,2),'#3b3028',[x-14,y-14,w+28,h+30],{lw:5});ink(g,rk(x,y,w,h,2,1),'#040506',{lw:3,s:0,hi:0});
  if(m===2)man(g,x+w*.62,y+h-4,330,{seed:3,c:'#22272a',face:'#b8ad90'});
  const dw=[w,w*.8,w*.3,w*.16][m],sk=(w-dw)*.16,p=rough([[x,y],[x+dw,y-sk],[x+dw,y+h+sk*.6],[x,y+h]],6,1.2);fig(g,p,'#54463a',[x,y,dw,h],{lw:4,gap:7,k:1.4});for(let i=1;i<4;i++)inkLine(g,line([x+dw*i/4,y+6],[x+dw*i/4,y+h-6]),2);if(m<2){ink(g,ellP(x+dw-14,y+216,6,8),'#8a6a3a',{lw:3,s:2});for(let i=0;i<3;i++)inkLine(g,line([x+dw-30-i*5,y+330],[x+dw-38-i*5,y+392]),1.6,'#c9bb96');}}
function darkness(g,I,a,L,C){const q=.34,w=Math.ceil(I.vw*q),h=Math.ceil(I.vh*q);let c=S.dc;if(!c||c.width!==w||c.height!==h){c=S.dc=document.createElement('canvas');c.width=w;c.height=h;}const d=c.getContext('2d'),M=g.getTransform(),s=q/I.dpr;
  d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='copy';d.fillStyle='rgba(5,7,9,'+a+')';d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';d.setTransform(M.a*s,M.b*s,M.c*s,M.d*s,M.e*s,M.f*s);
  for(const[m,k]of[[1.45,.38],[1.18,.5],[1,1]]){d.fillStyle='rgba(0,0,0,'+k+')';for(const[x,y,r]of L){d.beginPath();d.arc(x,y,Math.max(1,r*m),0,7);d.fill();}for(const[x,y,an,len,half]of C){d.fillStyle='rgba(0,0,0,'+k*.62+')';d.beginPath();d.moveTo(x-Math.cos(an)*10,y-Math.sin(an)*10);d.arc(x,y,len*(m*.3+.7),an-half*m,an+half*m);d.fill();d.fillStyle='rgba(0,0,0,'+k+')';}}
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0,w,h,0,0,I.vw*I.dpr,I.vh*I.dpr);g.restore();}
// den i sækken: et stort, sammenkrøbet menneske under sækkelærred. bevægelse 2: den trækker vejret
function sack(g,I){const wd=I.st.wd,o=proj(I,'b_ben'),x=wd.bx??700;if(S.bx!==undefined&&Math.abs(S.bx-x)>120)S.ba=0;S.bx=x;S.ba=Math.min(1,(S.ba??1)+I.dt*.7);const y=ground(I.V,x)+2;S.by=S.by===undefined||S.ba<.1?y:S.by+(y-S.by)*Math.min(1,I.dt*7);
  const mv=o&&o.v>=0&&o.age>20&&!o.bid,A=I.A??I.T,br=mv?0:Math.sin(A*1.5)*.028,face=o&&o.v>=0?(I.st.pl[o.v].x<x?-1:1):S.bd||-1;if(o&&o.v>=0&&!o.bid)S.bd=face;const st=mv?o.age*.115:0,lean=mv?.2:0;
  g.save();g.globalAlpha=S.ba;g.translate(x,S.by);g.scale(face,1);
  // arme: for lange, og de kommer først
  const arm=(ph,c)=>{const r=mv?Math.sin(st+ph):0,hx=mv?58+r*24:36+ph*4,hy=mv?-Math.max(0,Math.cos(st+ph))*14:0,p=line([14,-52],[36+(mv?r*9:6),-64],[hx,hy-6]);inkLine(g,p,11);inkLine(g,p,6.4,c);for(let i=0;i<4;i++)inkLine(g,line([hx,hy-6],[hx+7+i*4,hy+(i%2)*3]),3.6),inkLine(g,line([hx,hy-6],[hx+7+i*4,hy+(i%2)*3]),1.6,c);};
  arm(3.14,'#7d7560');g.save();g.rotate(lean);g.scale(1+br*.5,1+br);spr(g,'k3sack',4,-52,150,130,q=>{const p=rough([[-52,52],[-50,16],[-34,-18],[-14,-34],[2,-52],[24,-54],[38,-38],[38,-16],[30,-2],[40,22],[44,52]],7,2.4);fig(q,p,'#7a6748',[-52,-54,96,106],{lw:4,s:9,gap:5,k:1});for(const a of[.35,-1.2])hatch(q,p,'rgba(30,20,12,.42)',5,a,[-52,-54,96,106],.9,a*9+20);inkLine(q,P2('M4 -8Q20 0 36 -8'),4,'#2a1d14');inkLine(q,P2('M4 -8Q20 0 36 -8'),1.6,'#c9bb96');ink(q,rough([[14,-30],[32,-31],[33,-19],[24,-15],[15,-19]],3,1.4),'#0b0708',{lw:2.6,s:0,hi:0});for(let i=0;i<5;i++)ink(q,rk(16+i*3.4,-30,2.9,5+i%2*2,i+2,.3),'#b9ad86',{lw:1.4,s:0,hi:0});for(let i=0;i<5;i++)inkLine(q,line([-40+i*5,18-i*9],[-34+i*5,24-i*9]),2.2,'#c9bb96');});g.restore();arm(0,'#a39b83');g.restore();}
PROJ.b_ben={step(w,o){const d=w.st.wd,p=o.v>=0?w.st.pl[o.v]:null;
    if(o.v<0){if(o.age>34){d.n++;w.kill(o);}return;}
    if(o.age===8)w.sfx('b_ben');if(o.age<22)return;
    if(!o.bid){const s=p.x<d.bx?-1:1,g=Math.abs(p.x-d.bx)-46;if(g>0&&o.age<170){d.bx=Math.round(d.bx+s*Math.min(3.4,g+.5));if(o.age%34===0)w.sfx('b_ben');}else{o.bid=o.age;w.em('shake',{n:6});w.sfx('b_bid');nip(w,o.v,12);w.knock(o.v,(p.x<700?1:-1)*30,-120);}}
    o.x=d.bx;o.y=ground(w,d.bx)-20;if(o.bid&&o.age-o.bid>46){d.bx=700;d.n++;w.kill(o);}}};
SFX.b_ben=({tone,noise})=>{noise(.5,.16,500,180,0,'lowpass');noise(.4,.12,700,240,.5,'lowpass');tone(70,52,.7,.14,'sine',.1);};
SFX.b_bid=({tone,noise})=>{noise(.09,.5,3000,500);noise(.16,.4,2200,300,.11);tone(130,44,.5,.3,'sawtooth');};

// =====================================================================
// HAVET - sort dyb. Lampen sidder på noget
// =====================================================================
const lure=(w,n)=>{const x=700+[0,-70,70,0][n%4];return[x,Math.round(Math.min(372,w.topAt(x)-120))];};
// fra 4. besøg er der to lamper, én på hver side af midten
const lamps=(w,n)=>{const d=w.st.wd;if(visOf(w)<4){const q=lure(w,n);d.lx=q[0];d.ly=q[1];return;}const f=[0,-40,40,0][n%4],y=Math.round(Math.min(372,w.topAt(700)-120));d.lx=610+f;d.ly=y;d.lz=790+f;};
WORLDS.hav={noFlame:1,n:'Havets bund',d:'Ram ikke lyset: så får du skuddet tilbage.',tier:3,turns:4,noCat:1,noLiquid:1,
  help:'Vandet bremser alt: skud daler langsomt, og I flyver længere, når I bliver ramt. Vinden er en strøm. Lyset i midten sidder på noget meget stort. Rammer dit skud det, bliver skuddet spyttet tilbage mod dig (12 skade). Efter fjerde tur bider det midten af. Fra fjerde besøg er der to lys.',
  rules:{g:.44,bg:.42,wind:.6,drag:.3,
    enter(w){w.st.wd={n:0};lamps(w,0);},
    pro(w,o){const d=w.st.wd;if(d.lx===undefined)return;const h=dist(o.x,o.y,d.lx,d.ly)<34?d.lx:d.lz&&dist(o.x,o.y,d.lz,d.ly)<34?d.lz:0;if(h){if(o.probe){o.dead=true;return;}w.kill(o);if(w.pr.some(q=>q.k==='b_sild'))return;w.em('b_glub',{});w.sfx('b_glub');w.say(h,d.ly-60,'SLUGT','#b9d98a');const p=w.st.pl[Math.max(0,o.own)];w.pr.push({k:'b_sild',own:-1,x:h,y:d.ly+70,x0:h,y0:d.ly+70,tx:clamp(Math.round(p.x+(rnd(w.st)*2-1)*70),60,1340),ty:p.y-20,age:0});}},
    tick(w){for(const p of w.st.pl)if(p.air){p.vx*=.982;if(p.vy>210)p.vy=210;}},
    after(w){const d=w.st.wd;if(d.n>=3)w.pr.push({k:'b_gab',own:-1,x:700,y:ground(w,700)-40,age:0});else w.pr.push({k:'b_nap',own:-1,x:700,y:400,age:0});}},
  pal:{wall:'#0c171c',mot:'#0a1418',ice:'#7d8370',ice2:'#a3a688',lay:[['#4c5148',60]],sp:['#7d8370'],liq:{a:'#04080a',b:'rgba(4,8,10,.9)',c:'#020304',line:'#1f2f33'}},
  cake(g,{top,R}){g.clip(); // bundfald i lag, og det, der er sunket ned i det
    let i=0;for(let y=230;y<H+30;y+=52,i++){const q=[];for(let x=0;x<=W;x+=24)q.push([x,y+Math.sin(x*.013+i*2)*10+(R()-.5)*7]);q.push([W,H+60],[0,H+60]);const p=polyP(q);ink(g,p,['#5d6153','#4c5148','#565340','#3e4540'][i%4],{lw:4,s:3});hatch(g,p,'rgba(8,12,12,.42)',11,.12,[160,y,1080,54],1.2,i+2);}
    soil(g,4,.8);
    const at=(x,dy,f)=>{const t=top[clamp(Math.floor(x/2),0,GW-1)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    at(560,150,()=>{g.rotate(-.16);const p=rough([[-120,-20],[118,-26],[104,20],[60,46],[-70,48],[-108,22]],3,4);fig(g,p,'#3c2f26',[-120,-26,240,74],{lw:5,k:1.2});for(const y of[-4,14,30])inkLine(g,line([-112,y],[108,y-5]),2);for(const x of[-60,-10,42])ink(g,rough([[x-11,2],[x,-8],[x+11,1],[x+8,14],[x-8,14]],x+80,1.6),'#050708',{lw:3.4,s:0,hi:0});});
    at(860,112,()=>{for(let k=0;k<5;k++){const x=-62+k*28;inkLine(g,P2(`M${x} 40Q${x-16} -6 ${x+12} -34`),9);inkLine(g,P2(`M${x} 40Q${x-16} -6 ${x+12} -34`),5,'#a39b80');}inkLine(g,line([-58,-28],[70,-40]),10);inkLine(g,line([-58,-28],[70,-40]),5.4,'#a39b80');}); // ribben, for store
    at(1090,104,()=>{g.rotate(.5);inkLine(g,line([0,-60],[0,44]),13);inkLine(g,line([0,-60],[0,44]),8,'#6b3a22');inkLine(g,P2('M-44 14Q-34 48 0 48Q34 48 44 14'),13);inkLine(g,P2('M-44 14Q-34 48 0 48Q34 48 44 14'),8,'#6b3a22');});
    at(310,108,()=>{const p=rough([[-34,-20],[-12,-40],[16,-39],[36,-16],[34,20],[14,36],[-16,36],[-34,16]],6,1);fig(g,p,'#6b5a36',[-34,-40,70,76],{lw:4.4});ink(g,ellP(0,-4,19,18),'#050708',{lw:4.4,s:0,hi:0});for(const x of[-7,7])inkLine(g,line([x,-22],[x,14]),3.4,'#8a7440');}); // dykkerhjelm. Tom
    const e=new Path2D();let on=0;for(let q=86;q<614;q++){const t=top[q];if(t>9000)continue;on?e.lineTo(q*2,t):e.moveTo(q*2,t);on=1;}inkLine(g,e,26,'#1c2322');inkLine(g,e,20,'#8b8f78');inkLine(g,e,8,'#b9ba9a');
    for(let k=0;k<60;k++){const x=190+R()*1020,t=top[Math.floor(x/2)];if(t<9000){g.fillStyle=R()<.5?'#5d6153':'#cdcaa8';ell(g,x,t+4+R()*8,1.5+R()*3,1.2+R()*1.6);g.fill();}}},
  wall(g,I){g.fillStyle='#070d10';g.fillRect(0,0,I.vw,I.vh);},
  back(g,I){const v=I.visit||1,sh=I.show||(()=>false),A=I.A??I.T,px=lay2(I,.12);g.save();g.translate(px,0);
    const ex=[0,1,2,3,4].map(i=>sh(i,5)?1:0);ex[2]&=v>=3;ex[3]&=v>=3;bake(g,I,'dyb',ex.join('')+(v>=6?'x':''),-350,-600,2100,1400,.8,q=>deep(q,ex,v));
    // bevægelse 1: en alt for stor skygge glider forbi
    const sx=1900-(A*26+900)%2900;g.save();g.translate(sx,40);bake(g,I,'skyg','1',-620,-150,1240,330,.6,shadow);g.restore();g.restore();
    angler(g,I);},
  front(g,I){const wd=I.st.wd,A=I.A??I.T;
    if(wd.lx!==undefined&&!proj(I,'b_gab'))for(const L of lampPos(I))spr(g,'h3lamp',L[0],L[1],190,190,q=>{for(const[r,a]of[[90,.08],[64,.12],[42,.2]]){q.fillStyle='rgba(185,217,138,'+a+')';ell(q,0,0,r,r);q.fill();}ink(q,rough([[-9,-18],[8,-19],[17,2],[10,19],[-8,20],[-17,4]],4,1),'#dbeaa8',{lw:3.4,s:4});inkLine(q,crackP(-6,-12,22,3,1.2),1.4,'#7a8a4a');fig(q,rough([[-12,-30],[10,-32],[12,-16],[-11,-15]],2,1.4),'#3b3a30',[-12,-32,24,16],{gap:3});});
    // bevægelse 2: bundfald daler, skævt med strømmen
    const w=I.st.wind,a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh),W2=b.x-a.x+80,H2=b.y-a.y+40,z=Math.max(1,.5/I.cam.z);g.fillStyle='rgba(205,202,168,.42)';g.beginPath();for(let k=0;k<44;k++){const x=((k*211.7+A*w*5)%W2+W2)%W2+a.x-40,y=(k*139.3+A*(9+k%4*3))%H2+a.y-20,r=(1.2+k%3*.8)*z;g.rect(x,y,r*1.6,r);}g.fill();},
  over(g,I){const y=I.st.coffee,a=I.toWorld(-20,0),b=I.toWorld(I.vw+20,I.vh+20),p=new Path2D();p.moveTo(a.x,b.y+40);for(let x=a.x;x<=b.x+30;x+=30)p.lineTo(x,y+Math.sin(x*.02)*5+Math.sin(x*.007)*7);p.lineTo(b.x+30,b.y+40);p.closePath();g.fillStyle='#030607';g.fill(p);inkLine(g,p,3,'#24363a');
    if((I.st.wd.n||0)>=3&&!proj(I,'b_gab'))jaws(g,I,.1);},
  screen(g,I){const o=proj(I,'b_gab');if(!o)return;const f=o.age<90?ease(o.age/90):o.age<116?1:1-ease((o.age-116)/48);g.save();g.translate((I.area.l||0)+(I.vw-(I.area.l||0))/2,I.area.t+(I.vh-I.area.t-I.area.b)/2);g.scale(I.cam.z,I.cam.z);g.translate(-I.cam.x,-I.cam.y);jaws(g,I,.1+f*.95);g.restore();},
  pot(g,kind,o){spr(g,'h3glow',0,-24,130,130,q=>{for(const[r,a]of[[62,.09],[46,.13]]){q.fillStyle='rgba(170,190,170,'+a+')';ell(q,0,0,r,r);q.fill();}});drawPot(g,kind,o);spr(g,'h3pot'+(o.side||0),0,-16,72,60,q=>{const R=lrand(3+(o.side||0));for(let i=0;i<9;i++){const x=-22+R()*44,y=8+R()*13;ink(q,rough([[x-3.6,y+3],[x-2,y-3],[x+2,y-3],[x+3.6,y+3]],i+2,.5),'#8b8f78',{lw:1.8,s:1.4,hi:0});q.fillStyle=INKC;ell(q,x,y-2.4,1.2,.8);q.fill();}for(let i=0;i<4;i++)inkLine(q,P2(`M${-20+i*13} -4q${-3+R()*6} 9 ${R()*4-2} ${15+R()*9}`),2.2,'#26302a');});},
  ammo(g,o){if(o.k!=='te')return false;spr(g,'h3am',0,0,40,40,q=>{q.fillStyle='rgba(219,234,168,.2)';ell(q,0,0,18,18);q.fill();ink(q,rough([[-4,-13],[4,-13],[9,4],[6,12],[-6,12],[-9,4]],5,.8),'#cfc7a4',{lw:3,s:3});});return true;}, // et blylod
  onEvent(e){if(e.k==='b_glub')S.glub=T;},
  trans(g,f,I,snap){const{vw,vh}=I,y=vh*(1.04-ease(f)*1.14);if(y>0){g.save();g.beginPath();g.rect(0,0,vw,y);g.clip();g.drawImage(snap,0,0,vw,vh);g.restore();}const q=1-ease((f-.55)/.45);g.fillStyle='rgba(4,8,10,'+q+')';g.fillRect(0,Math.max(0,y),vw,vh);g.fillStyle='#5d7470';g.fillRect(0,y-2,vw,3);}
};
function deep(g,ex,v){const X=-350,Y=-600,R=lrand(5);const c=['#16262b','#122025','#0f1b1f','#0c161a','#0a1215'];c.forEach((k,i)=>{const y=Y+i*270+(i?40:0),p=[];for(let x=X;x<=1750;x+=50)p.push([x,y+(i?Math.sin(x*.006+i)*26+(R()-.5)*14:0)]);p.push([1750,820],[X,820]);g.fillStyle=k;g.fill(polyP(p));});
  const rock=(x,y,w,h,s,k)=>{const p=rough([[x-w,y],[x-w*.7,y-h*.5],[x-w*.3,y-h*.8],[x,y-h],[x+w*.4,y-h*.62],[x+w*.8,y-h*.4],[x+w,y]],s,9);ink(g,p,k,{lw:4,s:9,hi:1,light:'#2d4248'});hatch(g,p,'rgba(2,5,6,.6)',9,1.2,[x-w*.1,y-h,w,h],1.5,s);};
  rock(120,700,330,520,3,'#141f23');rock(1330,700,360,600,4,'#141f23');rock(560,720,240,260,5,'#182529');rock(960,720,250,300,6,'#182529');
  // stævnen af et skib, der ikke nåede hjem
  g.save();g.translate(1050,420);g.rotate(.14);const s=rough([[-150,250],[-190,40],[-170,-120],[-60,-150],[230,-90],[300,260]],8,5);fig(g,s,'#1f2a2c',[-190,-150,490,410],{lw:5,s:12,gap:9,hc:'rgba(1,4,5,.7)'});for(const y of[-60,10,80])inkLine(g,line([-180,y],[260,y+34]),2.2);for(const x of[-90,-20,50])ink(g,ellP(x,-20+x*.12,14,15),'#050809',{lw:4,s:0,hi:0});inkLine(g,line([-60,-150],[-110,-420]),10);inkLine(g,line([-60,-150],[-110,-420]),4,'#2a3638');inkLine(g,line([-104,-390],[40,-130]),2);g.restore();
  if(ex[0]){const x=430,y=390;for(const d of[-86,-60,64,90])fig(g,rk(x+d,y-60,8,130,d+100,1.4),'#25302f',[x+d,y-60,8,130],{gap:0});fig(g,rk(x-104,y-74,210,14,3,1.6),'#34403c',[x-104,y-74,210,14],{gap:4});for(const d of[-66,-10,48]){fig(g,rough([[x+d-13,y-90],[x+d+13,y-91],[x+d+9,y-75],[x+d-9,y-75]],d+90,.8),'#a39b80',[x+d-13,y-91,26,16],{gap:3});}for(const d of[-150,146])fig(g,rough([[x+d,y-130],[x+d+9,y-130],[x+d+9,y+70],[x+d,y+70]],d+200,1.4),'#25302f',[x+d,y-130,9,200],{gap:0});} // dækket bord på havbunden
  if(ex[1]){for(const[x,l,t]of[[300,60,.2],[352,120,-.15],[560,10,.1],[880,70,-.1]]){inkLine(g,line([x,-600],[x+t*60,l]),3,'#050809');g.save();g.translate(x+t*60,l);g.rotate(t);fig(g,rough([[-9,0],[9,0],[17,36],[24,44],[-24,44],[-17,36]],l+4,1),'#5a4a2a',[-24,0,48,44],{gap:5});ell(g,0,50,5,6);g.fillStyle='#050809';g.fill();g.restore();}} // klokker i reb
  if(ex[2]){man(g,360,560,270,{c:'#1b2324',face:'#0b1011'});fig(g,rough([[322,322],[340,292],[376,290],[398,318],[394,356],[370,368],[340,366],[324,350]],4,1.4),'#4d4a34',[322,290,76,78],{lw:4});ink(g,ellP(358,330,20,19),'#040607',{lw:4,s:0,hi:0});} // dykkeren har ikke bevæget sig
  if(ex[3]){const x=270,y=330;fig(g,rough([[x-80,y+250],[x-80,y],[x,y-76],[x+82,y+4],[x+82,y+250]],7,3),'#1d2829',[x-80,y-76,162,320],{lw:5});ink(g,rk(x-22,y+40,42,50,3,1.4),'#b9a25a',{lw:4,s:3});inkLine(g,line([x-1,y+40],[x-1,y+90]),3);ink(g,rough([[x+4,y+90],[x+5,y+62],[x+10,y+56],[x+16,y+62],[x+18,y+90]],2,.8),'#0a0d0d',{lw:2,s:0,hi:0});} // et hus. Der er lys
  if(ex[4]){g.save();g.translate(620,20);g.rotate(-.1);fig(g,rough([[-130,-20],[130,-24],[92,26],[-88,28]],6,2),'#0b1011',[-130,-24,260,52],{lw:4});for(const x of[-60,-14,36])inkLine(g,line([x,28],[x-6,92+x*.3]),4,'#0b1011');g.restore();} // båden over jer. Nogen har armen i vandet
  fade(g,X,Y,2100,1400,'#070d10');}
function shadow(g){const p=rough([[-600,10],[-470,-50],[-250,-96],[20,-108],[260,-70],[430,-16],[560,-70],[604,-60],[540,8],[600,72],[552,80],[420,26],[250,52],[60,86],[40,150],[-20,92],[-260,78],[-480,44]],3,5);g.fillStyle='rgba(2,5,7,.88)';g.fill(p);g.strokeStyle='rgba(74,98,100,.5)';g.lineWidth=3;g.stroke(p);g.fillStyle='rgba(150,160,130,.55)';ell(g,-470,-8,5,4);g.fill();}
function lampPos(I){const d=I.st.wd,to=d.lz?[d.lx,d.lz]:[d.lx];let L=S.lu;if(!L||S.lus!==I.st.mseed||L.length!==to.length){L=S.lu=to.map(x=>[x,d.ly]);S.lus=I.st.mseed;}if(S.lut!==I.T){S.lut=I.T;const k=Math.min(1,I.dt*1.8);L.forEach((q,i)=>{q[0]+=(to[i]-q[0])*k;q[1]+=(d.ly-q[1])*k;});}return L;}
// det, lampen sidder på: kun tænder og mælkede øjne kan anes. Kommer lidt højere op for hver tur
function angler(g,I){const n=I.st.wd.n||0,A=I.A??I.T;S.fo=S.fo===undefined||S.fos!==I.st.mseed?n:S.fo+(n-S.fo)*Math.min(1,I.dt*.8);S.fos=I.st.mseed;const y=I.st.wd.ly===undefined?470:I.st.wd.ly+118-S.fo*24,gl=S.glub?clamp(1-(I.T-S.glub)/1.6,0,1):0;
  for(const L of lampPos(I)){const p=P2(`M${700+(L[0]-700)*.4} ${y-60}C${L[0]-40} ${y-250} ${L[0]+76} ${L[1]-150} ${L[0]} ${L[1]-28}`);inkLine(g,p,9);inkLine(g,p,4.4,'#3b3a30');}
  g.save();g.translate(700,y+gl*14);const v6=(I.visit||1)>=6;bake(g,I,'fisk',v6,-420,-320,840,610,1,q=>{if(v6)[[-300,-62],[-252,-88],[-206,-112],[176,-118],[226,-98],[276,-60]].forEach(([x,y],i)=>man(q,x,y+10,118+(i*37)%26,{c:'#121a1b',face:'#8f9a84',seed:i+2})); // fra 6. besøg står der nogen på den
      const p=rough([[-400,270],[-380,60],[-300,-70],[-140,-150],[60,-160],[240,-100],[360,10],[396,270]],5,7);ink(q,p,'#161d1c',{lw:6,s:16,hi:1,light:'#4a5a4c'});hatch(q,p,'rgba(1,3,3,.7)',9,1.1,[0,-150,390,400],1.7,4);hatch(q,p,'rgba(110,124,96,.28)',14,.5,[-380,-150,500,300],1.2,9);
      const m=rough([[-330,92],[-180,40],[0,24],[190,42],[326,98],[300,290],[-300,290]],8,4);ink(q,m,'#020303',{lw:5,s:0,hi:0});const R=lrand(2);for(let i=0;i<19;i++){const x=-306+i*34,y0=30+Math.abs(x)*Math.abs(x)*.00058,l=50+R()*76;fig(q,rough([[x-7,y0],[x+7,y0],[x+3+R()*6,y0+l*.6],[x+R()*8,y0+l]],i+3,1),'#b3ab88',[x-7,y0,16,l],{lw:2.8,s:2,gap:5});}
      for(const[x,r]of[[-212,19],[196,15]]){const e=x<0?-1:1;ink(q,rough([[x-r*2.1,2],[x-r,-r*1.2],[x+r*.8,-r*1.3],[x+r*2,-4],[x+r*1.3,r],[x-r*.9,r*1.2]],r,2.4),'#050707',{lw:4,s:0,hi:0});ink(q,rough([[x-r*.9,-2],[x-r*.3,-r*.7],[x+r*.6,-r*.6],[x+r*.9,2],[x+r*.3,r*.7],[x-r*.6,r*.6]],r+4,.8),'#8f9a84',{lw:2.6,s:4,hi:0});inkLine(q,line([x-r*1.6,-r*.5+e*4],[x,-r*.35],[x+r*1.6,-r*.5-e*4]),6,'#161d1c');for(let i=0;i<4;i++)inkLine(q,P2(`M${x-r*1.8} ${r*1.3+i*6}q${r*1.7} ${8+i} ${r*3.4} ${-2}`),1.8,'#050707');}});g.restore();}
function jaws(g,I,f){const a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh-I.area.b),t=I.toWorld(0,I.area.t).y,h=b.y-t,w=b.x-a.x,n=9,k=w/n;
  for(const s of[1,-1]){const y=s>0?t+h*f*.42:b.y-h*f*.42+(f<.3?h*.03:0),R=lrand(s+5);for(let i=-1;i<=n;i++){const x=a.x+k*(i+.5),l=k*(.9+R()*1),q=polyP([[x-k*.22,y-s*30],[x-k*.12,y+s*l*.5],[x+k*(R()-.5)*.3,y+s*l],[x+k*.13,y+s*l*.45],[x+k*.24,y-s*30]]);ink(g,q,i%3?'#b3ab88':'#938a68',{lw:5,s:k*.05});inkLine(g,line([x-k*.04,y],[x,y+s*l*.6]),1.6,'#4a4430');}
    const p=[[a.x-60,y-s*h*2],[a.x-60,y-s*14]];for(let i=0;i<=n*2;i++)p.push([a.x+k*i/2,y-s*(8+R()*18)]);p.push([b.x+60,y-s*h*2]);const m=polyP(p);ink(g,m,'#12100f',{lw:6,s:0,hi:0});for(let i=0;i<n*2;i++)inkLine(g,line([a.x+k*(i*.5+.2),y-s*24],[a.x+k*(i*.5+.3),y-s*(50+R()*90)]),2.4,'#3a2226');}}
PROJ.b_sild={step(w,o){const n=96;if(o.age<26)return;const f=(o.age-26)/n,x=o.x0+(o.tx-o.x0)*f,y=o.y0+(o.ty-o.y0)*f-90*4*f*(1-f);o.dx=x-o.x;o.dy=y-o.y;o.x=x;o.y=y;
    if(f>.25&&(w.potHit(o,6)>=0||w.solid(o.x,o.y))||f>=1.25||o.y>w.st.coffee){w.kill(o);w.boom(o.x,o.y,40,12,-1,1,'te');w.say(o.x,o.y-44,'RETUR','#b9d98a');}},
  draw(g,o){if(o.age<26)return;g.translate(o.x,o.y);spr(g,'h3retur',0,0,60,60,q=>{q.fillStyle='rgba(185,217,138,.22)';ell(q,0,0,27,27);q.fill();const p=rough([[-16,-6],[-4,-17],[12,-12],[17,4],[6,16],[-12,13]],4,2);fig(q,p,'#c9c29c',[-16,-17,33,33],{gap:4});});}};
PROJ.b_nap={step(w,o){if(o.age===14){const d=w.st.wd;d.n++;lamps(w,d.n);}if(o.age>60)w.kill(o);}};
PROJ.b_gab={step(w,o){if(o.age===1)w.sfx('b_gab');if(o.age===90){const y=ground(w,700);w.op(0,640,y+6,52);w.op(0,700,y+22,60);w.op(0,760,y+6,52);w.em('shake',{n:12});w.say(700,y-60,'VÆK','#b9d98a');w.st.pl.forEach((p,i)=>{if(Math.abs(p.x-700)<115){nip(w,i,10);w.knock(i,p.x<700?-150:150,-160);}});}if(o.age>164)w.kill(o);}};
SFX.b_glub=({tone,noise})=>{for(let i=0;i<4;i++)tone(110-i*9,64-i*6,.3,.14,'sine',i*.17);noise(.7,.14,320,90,0,'lowpass');};
SFX.b_gab=({tone,noise})=>{tone(38,72,2,.4,'sawtooth');tone(41,76,2,.3,'sine');noise(2,.26,140,700,0,'lowpass');noise(.25,.5,1200,160,2.1);tone(80,28,.7,.6,'sine',2.1);};

// =====================================================================
// MAVEN - anatomisk plakat, set indefra. Når begge har skudt, gør den ÉN ting
// =====================================================================
const SAFE=200; // så langt fra midten er man i sikkerhed for klemmen
const drops=w=>{const s=w.st,o=[0,1].map(i=>Math.round(clamp(s.pl[i].x+(rnd(s)*2-1)*40,190,1210)));let k=0;while(o.length<4&&k++<40){const x=Math.round(330+rnd(s)*740);if(o.every(q=>Math.abs(q-x)>75))o.push(x);}return o;};
WORLDS.mave={n:'Slugt',d:'Hvert andet skud klemmer den eller drypper syre.',tier:3,turns:4,noCat:1,
  help:'Når I begge har skudt, rører maven på sig. Først klemmer den: står du uden for de to sener, koster det 10, og du skubbes indad. Efter de næste to skud drypper syren på de gule pletter: flyt dig, ellers koster det 10. Fra fjerde besøg kommer syren først.',
  rules:{
    enter(w){const s=w.st;s.wd={n:0,a:visOf(w)>=4?['syre','klem']:['klem','syre'],s:[]};if(s.wd.a[0]==='syre')s.wd.s=drops(w);},
    after(w){const d=w.st.wd;d.n++;if(d.n%2)return;const a=d.a[d.n/2-1];if(a)w.pr.push({k:a==='klem'?'b_klem':'b_syre',own:-1,x:700,y:330,age:0});}},
  pal:{wall:'#2a0c14',mot:'#240a11',ice:'#8a4a34',ice2:'#a8746a',lay:[['#5a1c26',60]],sp:['#a8746a'],liq:{a:'#3a3a12',b:'rgba(88,86,30,.9)',c:'#26260c',line:'#a8a648'}},
  cake(g,{top,R}){g.clip(); // et snit gennem kød, fedt og hinder - tegnet efter naturen
    let i=0;for(let y=205;y<H+30;y+=40+(i%3)*9,i++){const q=[];for(let x=0;x<=W;x+=20)q.push([x,y+Math.sin(x*.02+i*2.3)*9+Math.sin(x*.0071+i)*15+(R()-.5)*4]);q.push([W,H+80],[0,H+80]);const p=polyP(q);ink(g,p,['#7a2c30','#5a1c26','#9a7a48','#6a2229','#4a1420'][i%5],{lw:4.5,s:3.4});hatch(g,p,'rgba(24,4,10,.5)',i%5===2?7:10,1.35+Math.sin(i)*.2,[160,y,1080,48],1.3,i+3);}
    soil(g,14,.8);
    const at=(x,dy,f)=>{const t=top[clamp(Math.floor(x/2),0,GW-1)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    at(300,112,()=>{ink(g,rough([[-50,-20],[-10,-36],[44,-22],[52,14],[8,34],[-46,20]],4,3),'#1a060c',{lw:4,s:0,hi:0});for(let k=0;k<6;k++)fig(g,rough([[-38+k*13,-17+(k%2)*3],[-28+k*13,-18],[-27+k*13,4],[-31+k*13,18],[-35+k*13,17]],k+3,.8),'#b8ad85',[-38+k*13,-18,12,36],{lw:2.4,s:2,gap:4});}); // tænder, hvor der ikke skal være tænder
    at(560,130,()=>{g.rotate(-.3);inkLine(g,line([-50,0],[24,0]),10);inkLine(g,line([-50,0],[24,0]),5.4,'#8f8a78');ink(g,ellP(40,0,20,14),'#8f8a78',{lw:3.6,s:3});ink(g,ellP(38,-1,12,8),'#4c4a42',{lw:2,s:0,hi:0});});
    at(905,106,()=>{fig(g,ellP(0,0,34,35),'#a89c74',[-34,-34,68,68],{gap:6});for(let a=0;a<12;a++)inkLine(g,line([Math.sin(a*.5236)*25,-Math.cos(a*.5236)*25],[Math.sin(a*.5236)*30,-Math.cos(a*.5236)*30]),2);inkLine(g,line([0,0],[-9,-18]),3.4);inkLine(g,line([0,0],[2,-24]),2.4);inkLine(g,crackP(-20,-24,56,4,.8),1.6);});
    at(1100,110,()=>{g.rotate(.4);fig(g,rough([[-26,-46],[10,-46],[12,4],[46,18],[48,34],[-26,34]],5,1.6),'#2e2a26',[-26,-46,74,80],{gap:5});for(const y of[-30,-18,-6])inkLine(g,line([-10,y],[10,y+3]),2,'#8f8a78');});
    const e=new Path2D();let on=0;for(let q=86;q<614;q++){const t=top[q];if(t>9000)continue;on?e.lineTo(q*2,t):e.moveTo(q*2,t);on=1;}inkLine(g,e,24,'#24060e');inkLine(g,e,18,'#a8604e');inkLine(g,e,7,'#cf9a7c');for(let q=90;q<610;q+=4){const t=top[q];if(t<9000)inkLine(g,line([q*2,t+2],[q*2+(R()-.5)*5,t+10+R()*7]),1.3,'#5a1c26');}},
  wall(g,I){g.fillStyle='#14060b';g.fillRect(0,0,I.vw,I.vh);},
  back(g,I){const v=I.visit||1,sh=I.show||(()=>false),A=I.A??I.T,ex=[0,1,2,3,4].map(i=>sh(i,5)?1:0);ex[2]&=v>=3;ex[3]&=v>=3;
    // bevægelse 1: det hele trækker sig sammen, meget langsomt
    const k=1+Math.sin(A*1.3)*.009;g.save();g.translate(700+lay2(I,.12),250);g.scale(k,2-k);g.translate(-700,-250);bake(g,I,'mave',ex.join('')+(v>=6?'x':''),-350,-600,2100,1400,.9,q=>gut(q,ex,v));g.restore();},
  front(g,I){const wd=I.st.wd,V=I.V,k=proj(I,'b_syre'),c=proj(I,'b_klem'),A=I.A??I.T,next=wd.a&&wd.a[Math.floor((wd.n||0)/2)],z=Math.max(1,.5/I.cam.z);
    if(next==='klem'&&!c||c&&c.age<100)for(const s of[-1,1]){const x=700+s*SAFE,y=ground(V,x),t=I.toWorld(0,I.area.t).y-40,b=c?Math.sin(Math.min(1,c.age/60)*1.57)*-s*16:0,p=P2(`M${x+s*30} ${t}Q${x+b} ${(t+y)/2} ${x} ${y+4}`);inkLine(g,p,9*z);inkLine(g,p,5*z,'#cf9a7c');spr(g,'m3rod',x,y+2,60,30,q=>fig(q,rough([[-24,10],[-9,-8],[8,-9],[25,10]],4,2),'#8a4a34',[-24,-9,50,20],{gap:4}));} // de to sener
    if(wd.s)wd.s.forEach((x,i)=>{const y=ground(V,x),f=k?clamp((k.age-24)/56,0,1):0,t=Math.max(I.toWorld(0,I.area.t).y,y-520)-30;if(k&&k.age>86)return;
      spr(g,'m3plet',x,y+1,90,34,q=>{const p=rough([[-34,0],[-20,-7],[6,-8],[33,-2],[27,7],[-4,9],[-28,7]],6,2);ink(q,p,'#c4bd3c',{lw:3.4,s:0,hi:0});ink(q,rough([[-17,0],[0,-4],[18,0],[0,5]],3,1),'#4a4712',{lw:2,s:0,hi:0});},z);
      const l=k?0:14+Math.sin(A*1.1+i)*0,dy=t+60+l+(y-t-64)*f*f,p=P2(`M${x} ${t-300}V${f?t+20:dy-10}`);inkLine(g,p,7*z);inkLine(g,p,3.4*z,'#8c8a3c');if(!f){const q=P2(`M${x} ${dy}V${y-8}`);g.save();g.setLineDash([5,16]);g.globalAlpha=.55;inkLine(g,q,2.4*z,'#c4bd3c');g.restore();}
      spr(g,'m3draabe',x,dy,40,54,q=>{ink(q,rough([[0,-22],[7,-4],[11,8],[4,19],[-6,18],[-11,7],[-6,-6]],4,.5),'#c4bd3c',{lw:3.4,s:4});},z);});},
  screen(g,I){const{vw,vh}=I,k=proj(I,'b_klem'),q=k?squeeze(k.age):0,w=Math.min(vw*.24,190),d=(vw<600?9:18)+q*w,wd=I.st.wd;for(const s of[0,1]){g.save();if(s){g.translate(vw,0);g.scale(-1,1);}g.translate(d-240,0);bake(g,I,'fold',vh,0,-10,260,vh+20,1,c=>{const R=lrand(8),p=[[-20,-30]];for(let i=0;i<=14;i++)p.push([238-(i%2)*13-R()*9,i*vh/14]);p.push([-20,vh+30]);const h=polyP(p);ink(c,h,'#5a1c26',{lw:6,s:12,hi:0});hatch(c,h,'rgba(24,4,10,.65)',8,.05,[60,0,190,vh],1.7,4);for(let i=1;i<14;i++)inkLine(c,P2(`M0 ${i*vh/14+12}Q120 ${i*vh/14-16} ${222+R()*8} ${i*vh/14}`),3,'#2a0a12');mud(c,h,7,1,[0,0,240,vh]);});g.restore();}
    const nx=wd.a&&wd.a[Math.floor((wd.n||0)/2)];if(nx){const l=2-(wd.n||0)%2,t=l===1?'efter dit skud':'om 2 skud';note(g,I,nx==='klem'?'Klemmer '+t+': stå mellem senerne':'Syre '+t+': væk fra det gule',l===1?'#e2c84a':'#d8cdb0');}},
  pot(g,kind,o){drawPot(g,kind,o);spr(g,'m3pot'+(o.side||0),0,-24,76,84,q=>{const R=lrand(5+(o.side||0)*3),p=[[-19,-23],[-8,-27],[8,-27],[19,-22]];for(let i=5;i>=0;i--)p.push([-20+i*8,-19+(i%2?R()*18:R()*6)]);const h=rough(p,4,.6);q.globalAlpha=.88;ink(q,h,'#8c8a3c',{lw:2.4,s:2.4});q.globalAlpha=1;for(let i=0;i<5;i++){q.fillStyle='#14060b';ell(q,-16+R()*32,4+R()*16,1.4+R()*2.4,1.2+R()*2);q.fill();}});}, // halvt fordøjede
  ammo(g,o){if(o.k!=='te')return false;spr(g,'m3am',0,0,44,44,q=>fig(q,rough([[-9,-14],[0,-10],[10,-14],[11,-1],[7,15],[2,5],[-3,5],[-8,15],[-11,-1]],4,.8),'#d8cdb0',[-11,-14,22,30],{lw:3,gap:4,k:.4}));return true;}, // en kindtand
  trans(g,f,I,snap){const{vw,vh}=I;if(f<.55)g.drawImage(snap,0,0,vw,vh);const c=f<.5?ease(f/.5):1-ease((f-.55)/.45),r=Math.hypot(vw,vh)*.62*(1-c),R=lrand(3),p=[];for(let i=0;i<22;i++){const t=i/22*6.283,q=r*(.86+R()*.28);p.push([vw/2+Math.cos(t)*q,vh*.45+Math.sin(t)*q]);}const h=new Path2D();h.rect(-20,-20,vw+40,vh+40);h.addPath(polyP(p));g.fillStyle='#24060e';g.fill(h,'evenodd');inkLine(g,polyP(p),6,'#7a2c30');}
};
const squeeze=a=>a<12?0:a<66?ease((a-12)/54):a<100?1:1-ease((a-100)/46);
function gut(g,ex,v){const X=-350,Y=-600,cx=700,cy=170;g.fillStyle='#6a4a2c';g.fillRect(X,Y,2100,1400);const R=lrand(21),C=['#7a3a30','#6a2a2a','#5c2028','#4a1822','#36101a','#220a12','#0d0407'];
  C.forEach((c,i)=>{const r=980*Math.pow(.735,i)*(i===6?.9:1),n=26,p=[];for(let a=0;a<n;a++){const t=a/n*6.283+i*.13,q=r*((a%2?1.045:.93)+(R()-.5)*.06);p.push([cx+Math.cos(t)*q*1.12,cy+Math.sin(t)*q*.84]);}const b=blobP(p);ink(g,b,c,{lw:6,s:i<6?r*.03:0,hi:i<6?2:0,light:'#a8746a'});
    if(i<6){for(let a=0;a<130-i*12;a++){const t=R()*6.283,u=r*(.99-R()*.03),l=u*(1-.05-R()*.13),dx=Math.cos(t)*1.12,dy=Math.sin(t)*.84;g.strokeStyle=R()<.24?'rgba(200,150,110,.34)':'rgba(18,3,8,.6)';g.lineWidth=1+R()*1.7;g.beginPath();g.moveTo(cx+dx*u,cy+dy*u);g.quadraticCurveTo(cx+dx*(u+l)/2+R()*7,cy+dy*(u+l)/2,cx+dx*l,cy+dy*l);g.stroke();}
      for(let a=0;a<4;a++){const t=R()*6.283;patch(g,rough([[-16,-5],[6,-9],[20,3],[2,10],[-14,7]].map(q=>[q[0]+cx+Math.cos(t)*r*.94,q[1]+cy+Math.sin(t)*r*.72]),a+i*9,2.4),i%2?'#8c7a3c':'#8a4a34','#1a060c',1.6);}}});
  // plakatens henvisninger
  const ref=(x,y,x2,y2,t,al)=>{inkLine(g,line([x,y],[x2,y2]),2.4,'#d8cdb0');g.fillStyle='#d8cdb0';ell(g,x2,y2,4,4);g.fill();g.font='italic 30px Georgia,"Times New Roman",serif';g.textAlign=al;g.fillText(t,x+(al==='left'?8:-8),y+9);};
  ref(410,-10,560,60,'a. vejen ind','right');ref(1000,190,850,226,'b. vejen ud (lukket)','left');
  if(ex[0]){g.save();g.translate(420,150);g.rotate(.5);inkLine(g,line([0,-70],[0,110]),8);inkLine(g,line([0,-70],[0,110]),3.6,'#8f8a78');fig(g,rough([[0,-80],[26,-40],[30,46],[8,70],[-8,70],[-28,44],[-24,-40]],5,2),'#1f1a1e',[-28,-80,58,150],{lw:4});inkLine(g,P2('M0 108Q2 130 18 126'),8);inkLine(g,P2('M0 108Q2 130 18 126'),3.6,'#6b4430');g.restore();}
  if(ex[1]){g.save();g.translate(960,330);g.rotate(-.35);for(const x of[-66,66]){inkLine(g,ellP(x,24,46),7);inkLine(g,ellP(x,24,46),2.8,'#7a7058');for(let a=0;a<7;a++)inkLine(g,line([x,24],[x+Math.cos(a*.9)*45,24+Math.sin(a*.9)*45]),1.2);}for(const w of[8,3.6])inkLine(g,P2('M-66 24L-28 -32H36L0 24ZM36 -32L66 24M-28 -32L0 24M36 -32L30 -58H50M-28 -32L-32 -46'),w,w>4?INKC:'#6b3a22');g.restore();} // en cykel. Den er tom
  if(ex[2]){const x=470,y=330;for(const d of[0,58])fig(g,rk(x+d,y,8,110,d+3,1.6),'#4a3626',[x+d,y,8,110],{gap:0});fig(g,rough([[x-6,y-130],[x+72,y-132],[x+74,y+6],[x-8,y+6]],4,3),'#4d4a2c',[x-8,y-132,82,138],{lw:4});fig(g,rough([[x+2,y-96],[x+30,y-110],[x+62,y-94],[x+76,y+10],[x+66,y+70],[x+4,y+72],[x-8,y+8]],6,3),'#1f1a1e',[x-8,y-110,84,182],{lw:4});fig(g,rough([[x+16,y-140],[x+52,y-142],[x+54,y-124],[x+70,y-118],[x,y-116],[x+14,y-124]],3,1.4),'#1a1418',[x,y-142,70,26],{gap:4});} // frakke og hat er blevet siddende
  if(ex[3]){const x=900,y=-20;fig(g,rk(x-12,y-12,134,250,5,4),'#5a3a26',[x-12,y-12,134,250],{lw:5});ink(g,rk(x,y,110,238,3,3),'#050203',{lw:4,s:0,hi:0});fig(g,rough([[x,y],[x+34,y-8],[x+34,y+250],[x,y+238]],7,2),'#8a6a42',[x,y-8,34,258],{lw:4});g.fillStyle='#c4bd3c';g.fillRect(x+70,y+120,4,3);g.fillRect(x+84,y+120,4,3);} // en dør
  if(ex[4])for(let i=0;i<11;i++){const t=.5+i*.21,x=cx-Math.cos(t)*420,y=cy+Math.sin(t)*70-250,s=1+(i%3)*.25;fig(g,rough([[x-13*s,y],[x+13*s,y-2],[x+11*s,y+26*s],[x+3,y+38*s],[x-8*s,y+28*s]],i+3,1.4),'#b8ad85',[x-13*s,y,26*s,38*s],{lw:3.4,gap:5});} // tænder i ganen
  if(v>=6)for(const[x,y,r,s]of[[380,40,-.3,1.5],[1010,60,.4,1.6]]){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.globalAlpha=.9;const h=[rk(-20,-4,40,42,x,3)];for(let i=0;i<4;i++)h.push(rk(-21+i*11,-44-(i===1?9:i===2?6:0),8.6,46,i+x,1.2));h.push(rough([[-20,30],[-42,8],[-36,2],[-16,16]],3,1));for(const p of h){g.save();g.translate(5,6);g.fillStyle='rgba(14,2,6,.7)';g.fill(p);g.restore();}for(const p of h){g.fillStyle='#a2584c';g.fill(p);}for(const p of h)hatch(g,p,'rgba(30,6,10,.6)',5,.8,[0,-40,30,80],1.1,4);g.restore();} // nogen trykker på fra den anden side
  fade(g,X,Y,2100,1400,'#14060b');}
PROJ.b_klem={step(w,o){const s=w.st,d=s.wd;if(o.age===2)w.sfx('b_klem');
    if(o.age===64){w.em('shake',{n:7});s.pl.forEach((p,i)=>{if(Math.abs(p.x-700)>SAFE)nip(w,i,10);});}
    if(o.age>40&&o.age<=76)s.pl.forEach((p,i)=>{const dir=p.x<700?1:-1;for(let n=0;n<2;n++){if(Math.abs(p.x-700)<75||p.air||w.topAt(clamp(p.x+dir*14,2,W-3))>s.coffee-30)break;w.walk(i,dir);}});
    if(o.age>=146){if(d.a[d.n/2]==='syre')d.s=drops(w);w.kill(o);}}};
PROJ.b_syre={step(w,o){const s=w.st,d=s.wd;
    if(o.age===80){for(const x of d.s){const y=ground(w,x);s.pl.forEach((p,i)=>{if(Math.abs(p.x-x)<32)nip(w,i,10);});w.em('puff',{x,y:y-6,n:4,col:['#c4bd3c','#6a6824'],sp:70,o:{r:4}});if(y<s.coffee-95){w.op(0,x,y,24);w.op(0,x-6,y+22,15);}}w.sfx('b_syre');}
    if(o.age>=130){d.s=[];w.kill(o);}}};
SFX.b_klem=({tone,noise})=>{noise(1.5,.3,140,460,0,'lowpass');tone(52,88,1.2,.24,'sawtooth');tone(88,40,1.2,.2,'sawtooth',1.2);};
SFX.b_syre=({noise})=>{noise(1.4,.18,6000,2000,0,'highpass');};

// =====================================================================
// VHS - Juleaften 1987. De sidder helt stille
// =====================================================================
const snapS=s=>({c:s.ops.length,p:s.pl.map(p=>[p.x,p.y,p.hp])});
WORLDS.vhs={n:'Juleaften 1987',d:'Hvert andet skud spoles båndet tilbage.',tier:3,turns:4,noCat:1,
  help:'I sidder fast på et gammelt videobånd. Efter hvert andet skud spoles det tilbage: I står, hvor I stod, hullerne er lukket, og halvdelen af skaden er væk. Teksten på skærmen viser hvornår. Anden gang bytter I plads. Tæl ikke familien. Der bliver én mere, hver gang I er her.',
  rules:{
    enter(w){const s=w.st;s.wd=Object.assign({n:0},snapS(s));},
    after(w){const d=w.st.wd;w.pr.push({k:d.n%2?'b_rew':'b_ryk',own:-1,x:700,y:380,age:0});}},
  pal:{wall:'#3a3428',mot:'#342f25',ice:'#3d4636',ice2:'#5b6450',lay:[['#5b4a36',60]],sp:['#6b6a50'],liq:{a:'#17120f',b:'rgba(28,20,16,.92)',c:'#0c0908',line:'#5b4a3a'}},
  cake(g,{top,R}){g.clip(); // stuvet kælderrumsgods: pakker i gråpapir og alle båndene
    g.fillStyle='#14100f';g.fillRect(0,0,W,H);const L=['JUL 81','JUL 82','JUL 83','JUL 84','JUL 85','JUL 86','JUL 87','JUL 87','IKKE DENNE','JUL 87'];let k=0;
    for(let y=810;y>190;y-=54)for(let x=130+R()*40;x<1260;){const tape=R()<.42,w=tape?96+R()*14:70+R()*84,h=tape?52:52;if(top[clamp(Math.floor((x+w/2)/2),0,GW-1)]<y+50){k++;
      if(tape){const p=rk(x+2,y-50,w-5,23,k,.8),q=rk(x+4,y-25,w-6,23,k+5,.8);for(const[z,yy]of[[p,y-50],[q,y-25]]){ink(g,z,'#1f1d1f',{lw:3,s:2});const l=rk(x+12,yy+4,w-24,14,k,.8);ink(g,l,R()<.5?'#b8ad8c':'#a3957a',{lw:1.8,s:0,hi:0});g.font='700 13px "Courier New",monospace';g.textAlign='center';g.fillStyle='#2a2320';g.save();g.translate(x+w/2,yy+15);g.rotate((R()-.5)*.05);g.fillText(L[Math.floor(R()*10)],0,0);g.restore();}}
      else{const c=['#6b5638','#5b4a36','#70402f','#4d5b45','#7a6b52','#57303a'][Math.floor(R()*6)],p=rk(x+2,y-51,w-5,h-3,k,1.6);fig(g,p,c,[x+2,y-51,w-5,h-3],{lw:3,s:5,gap:6,k:1});if(R()<.7){inkLine(g,line([x+w*.42,y-50],[x+w*.44,y-3]),3.6);inkLine(g,line([x+w*.42,y-50],[x+w*.44,y-3]),1.6,'#c9bb96');inkLine(g,line([x+4,y-28],[x+w-5,y-25]),3.6);inkLine(g,line([x+4,y-28],[x+w-5,y-25]),1.6,'#c9bb96');}if(R()<.13){ink(g,rough([[x+w*.55,y-46],[x+w*.85,y-40],[x+w*.8,y-14],[x+w*.6,y-18]],k,3),'#050405',{lw:3,s:0,hi:0});g.fillStyle='#b8ad8c';ell(g,x+w*.67,y-31,2,2.4);g.fill();ell(g,x+w*.75,y-30,2,2.4);g.fill();}}}x+=w;}
    const e=new Path2D();let on=0;for(let q=86;q<614;q++){const t=top[q];if(t>9000)continue;on?e.lineTo(q*2,t):e.moveTo(q*2,t);on=1;}inkLine(g,e,17,'#14100f');inkLine(g,e,11,'#8f8b70');inkLine(g,e,4.6,'#c9c3a0'); // støv og visne grannåle
    for(let i=0;i<340;i++){const x=180+R()*1040,t=top[Math.floor(x/2)];if(t<9000)inkLine(g,line([x,t+R()*14],[x+(R()-.5)*14,t+4+R()*16]),1.5,R()<.6?'#3d4636':'#6b4430');}},
  wall(g,I){g.fillStyle='#14120f';g.fillRect(0,0,I.vw,I.vh);},
  back(g,I){const v=I.visit||1,n=I.st.wd.n||0,sh=I.show||(()=>false),A=I.A??I.T,ex=[0,1,2,3,4].map(i=>sh(i,5)?1:0);ex[2]&=v>=3;ex[3]&=v>=3;g.translate(lay2(I,.12),0);
    bake(g,I,'stue',ex.join(''),-350,-560,2100,1260,1,q=>parlour(q,ex));
    const gone=n>=2?1:0,c=Math.min(9,2+v);bake(g,I,'fam',c+'/'+gone,430,120,540,400,1.2,q=>family(q,c,gone));
    // bevægelse 1: fjernsynets skær
    const f=.5+.5*Math.sin(A*1.7)*Math.sin(A*.63);bake(g,I,'tv',gone,960,240,230,220,1,q=>telly(q,gone));g.globalAlpha=.1+f*.12;g.fillStyle='#a9c6cc';g.beginPath();g.moveTo(982,280);g.lineTo(982,372);g.lineTo(560,540);g.lineTo(560,250);g.fill();g.globalAlpha=1;},
  screen(g,I){vhsScreen(g,I);},
  pot(g,kind,o){drawPot(g,kind,o);spr(g,'v3pot'+(o.side||0),0,-24,76,70,q=>{const R=lrand(9+(o.side||0));const s=o.side?-1:1;ink(q,rough([[-19,8],[18,2],[19,11],[-18,18]],3,.7),'#b3a988',{lw:2.2,s:2});q.save();q.translate(0,13);q.rotate(-.16);q.font='700 9px "Courier New",monospace';q.textAlign='center';q.fillStyle='#2a2320';q.fillText(s>0?'1987':'SLET',0,1);q.restore();for(let i=0;i<3;i++)inkLine(q,crackP(-14+R()*28,-14,14,i+4,1.3),1.2);});}, // tapet sammen
  ammo(g,o){if(o.k!=='te')return false;spr(g,'v3am',0,0,48,48,q=>{ink(q,ellP(0,0,16),'#2a2526',{lw:3,s:4});ink(q,ellP(0,0,8),'#c9bb96',{lw:2.4,s:2});for(let a=0;a<6;a++){q.fillStyle=INKC;ell(q,Math.cos(a*1.047)*5,Math.sin(a*1.047)*5,1.4,1.4);q.fill();}inkLine(q,ellP(0,0,16.5),1.4,'#d8cdb0');});return true;}, // en båndspole
  onEvent(e){if(e.k==='b_vhs')S.vb=T;if(e.k==='b_klip'&&typeof Cake!=='undefined')cake=new Cake(V.st);},
  trans(g,f,I,snap){const{vw,vh}=I;g.fillStyle='#08080a';if(f<.45){g.fillRect(0,0,vw,vh);const h=Math.max(3,vh*(1-ease(f/.45)));g.drawImage(snap,0,vh/2-h/2,vw,h);g.fillStyle='rgba(200,214,214,'+f*.8+')';g.fillRect(0,vh/2-h/2,vw,h);}else{const q=1-ease((f-.6)/.4);g.fillStyle='rgba(16,24,60,'+q+')';g.fillRect(0,0,vw,vh);osd(g,'PLAY',20,I.area.t+44,26,'left');}}
};
function parlour(g,ex){const X=-350,Y=-560,R=lrand(17);g.fillStyle='#4a4232';g.fillRect(X,Y,2100,1260);
  for(let x=X;x<1750;x+=66){g.fillStyle='#443c2e';g.fillRect(x,Y,33,1260);for(let y=Y+(x/66%2?30:0);y<600;y+=62){const p=rough([[x+16,y-15],[x+27,y],[x+17,y+17],[x+6,y+1]],Math.abs(x+y)+3,1);g.fillStyle='#5a4e38';g.fill(p);inkLine(g,line([x+16,y-20],[x+17,y+23]),1.2,'#2e281e');}}
  for(let i=0;i<13;i++)stain(g,-220+i*140+R()*60,-460+R()*300,90+R()*150,240+R()*420,i+30,i%3?'rgba(18,16,12,.34)':'rgba(110,92,50,.2)');
  for(let i=0;i<4;i++){const x=120+i*330+R()*90,y=-140+R()*90;const p=rough([[x,y],[x+62,y-8],[x+50,y+90],[x+26,y+130],[x+4,y+70]],i+3,4);ink(g,p,'#7a705a',{lw:3,s:4});hatch(g,p,'rgba(20,16,12,.5)',7,.4,[x,y,62,130],1.1,i);} // tapetet slipper
  fig(g,rk(X,470,2100,20,3,1.4),'#3a2c20',[X,470,2100,20],{gap:0});
  // vindue, sort udenfor
  fig(g,rk(612,-6,180,166,5,2),'#6b6048',[612,-6,180,166],{lw:4.4,gap:8});ink(g,rk(626,8,152,138,3,1.4),'#0a0d12',{lw:3,s:0,hi:0});if(ex[2])man(g,742,206,190,{c:'#10131a',face:'#77786c',seed:5});g.save();for(const p of[line([702,8],[702,146]),line([626,76],[778,76])]){inkLine(g,p,8);inkLine(g,p,4.6,'#6b6048');}g.restore();if(ex[2]){g.fillStyle='#3a2c20';g.fillRect(620,160,170,40);}
  for(const s of[-1,1]){const x=702+s*74,p=rough([[x-s*8,-20],[x+s*56,-18],[x+s*50,190],[x+s*22,196],[x+s*12,90]],s+6,4);fig(g,p,'#4d2a2c',[Math.min(x-s*8,x+s*56),-20,64,214],{lw:4,gap:6,an:1.5,k:1});}
  // juletræ, der har stået for længe
  inkLine(g,line([318,540],[322,60]),12);inkLine(g,line([318,540],[322,60]),6,'#3a2a1e');for(let i=0;i<150;i++){const f=i/150,y=80+f*410,l=(14+f*112)*(.6+R()*.5),s=i%2?1:-1;g.strokeStyle=i%5?'#262e24':'#5b4430';g.lineWidth=3+R()*3;g.beginPath();g.moveTo(320,y);g.quadraticCurveTo(320+s*l*.6,y+8,320+s*l,y+22+f*24);g.stroke();g.lineWidth=1.4;for(let k=1;k<5;k++){g.beginPath();g.moveTo(320+s*l*k/5,y+k*3);g.lineTo(320+s*l*k/5+(R()-.5)*16,y+k*3+13);g.stroke();}}
  for(const[x,y]of[[262,300],[372,250],[300,400],[404,440],[338,180]]){inkLine(g,line([x,y-16],[x,y]),1.6);ink(g,ellP(x,y+8,9,10),'#5a2a2a',{lw:2.6,s:3});}
  fig(g,rk(250,520,140,30,4,2),'#3a2a20',[250,520,140,30],{gap:5});
  if(ex[0]){const x=878,y=20;for(const[a,b,s]of[[0,0,1],[84,14,2],[10,110,3]]){fig(g,rk(x+a,y+b,66,82,s+4,1.6),'#5a4430',[x+a,y+b,66,82],{gap:0});ink(g,rk(x+a+8,y+b+8,50,66,s,1),'#8d8468',{lw:2.4,s:0,hi:0});g.fillStyle='#211d1a';g.fill(rough([[x+a+18,y+b+74],[x+a+20,y+b+50],[x+a+28,y+b+44],[x+a+24,y+b+24],[x+a+42,y+b+24],[x+a+39,y+b+44],[x+a+48,y+b+50],[x+a+50,y+b+74]],s,1));for(let i=0;i<7;i++)inkLine(g,line([x+a+18+R()*8,y+b+20+R()*20],[x+a+38+R()*12,y+b+20+R()*20]),1.7,'#d8cdb0');}} // familiebilleder. Nogen har ridset i dem
  if(ex[1]){inkLine(g,line([452,-560],[452,30]),2.6);for(const s of[-1,1])ink(g,rough([[452,34],[452+s*30,22],[452+s*44,40],[452+s*24,70],[452,92]],s+3,1.6),s>0?'#6a2a2c':'#8d8468',{lw:3,s:4});} // et flettet hjerte, gulnet
  if(ex[3]){const x=1010,y=-60;fig(g,rk(x+60,y+20,150,470,5,2),'#4a3a2a',[x+60,y+20,150,470],{lw:4.4});ink(g,rk(x+72,y+34,126,452,3,1.4),'#050506',{lw:3,s:0,hi:0});for(let i=0;i<4;i++)ink(g,rough([[x+60,y+190+i*9],[x+82,y+188+i*9],[x+84,y+194+i*9],[x+60,y+197+i*9]],i+2,.6),'#8d8468',{lw:2,s:1,hi:0});} // en hånd på dørkarmen
  if(ex[4]){for(let i=0;i<6;i++){const x=470+i*82;inkLine(g,line([x,-560],[x+3,-150+(i%3)*26]),1.8);ink(g,rough([[x-12,-150+(i%3)*26],[x+16,-152+(i%3)*26],[x+18,-112+(i%3)*26],[x-10,-110+(i%3)*26]],i+2,1),'#8d8468',{lw:2.6,s:3});g.font='700 19px "Courier New",monospace';g.textAlign='center';g.fillStyle='#2a2320';g.fillText(['dig','mor','far','ham','ham','ham'][i],x+3,-124+(i%3)*26);}} // navnesedler i loftet
  fade(g,X,Y,2100,1260,'#14120f');}
function family(g,c,gone){ // sofaen er vendt mod dig. bageste række står op
  const face=(x,y,s,k)=>{g.save();g.translate(x,y);g.scale(s,s);g.rotate([.05,-.04,.09,0,-.07,.03,-.02,.06,0][k]);const cl=['#3a3a36','#4a3232','#38403a','#443a2a','#2e3036','#4a4238','#362c34','#3a3a30','#201f22'][k],b=rough([[-19,-34],[19,-35],[42,-18],[50,34],[52,96],[-52,96],[-50,30],[-42,-18]],k+5,2.4);fig(g,b,cl,[-52,-35,104,130],{lw:4,s:8,gap:6});ink(g,rk(-8,-50,16,20,k+2,1),'#7d755e',{lw:2.6,s:3,hi:0});const h=rough([[-20,-88],[-6,-100],[10,-99],[21,-86],[19,-64],[8,-46],[-7,-46],[-19,-64]],k+3,1.2);ink(g,h,'#a89f86',{lw:3.6,s:5});
    g.save();g.clip(h);if(k===8){g.fillStyle='#0c0a0b';for(const e of[-8,8]){ell(g,e,-74,4.6,6);g.fill();}ell(g,0,-56,8,3);g.fill();}else{hatch(g,h,'rgba(24,18,16,.7)',2.6,.04,[-20,-84,40,30],1.7,k+4);hatch(g,h,'rgba(190,182,154,.6)',5,.02,[-20,-80,40,26],2,k+9);}g.restore(); // ansigterne er tværet ud - undtagen ét
    const hr=[[[-22,-78],[-22,-104],[4,-112],[24,-98],[22,-80],[10,-92],[-12,-90]],[[-26,-50],[-30,-86],[-14,-112],[14,-112],[30,-88],[26,-48],[18,-84],[0,-92],[-18,-84]],[[-21,-84],[-10,-106],[14,-105],[22,-84],[0,-94]]][k%3];ink(g,rough(hr,k+2,1.6),['#221c18','#4a4034','#6b6452'][(k+(k>4))%3],{lw:3,s:3,hi:0});if(k<4)for(const e of[-1,1])ink(g,rk(e*20-9,78,18,12,k+e+3,1),'#8a8168',{lw:2.4,s:2,hi:0});g.restore();};
  const back=[[590,268,4],[812,266,5],[702,250,8],[516,278,6],[886,280,7]],n=Math.max(0,c-4);back.slice(0,0);const list=[];if(c>=3)list.push(back[2]);[back[0],back[1],back[3],back[4]].slice(0,Math.max(0,n-1)).forEach(q=>list.push(q)); // den midterste var der hele tiden
  for(const[x,y,k]of list)if(!(gone&&k===8))face(x,y,k===8?1.02:.86,k);
  g.fillStyle='rgba(8,6,6,.4)';g.fillRect(470,440,480,70);fig(g,rough([[462,300],[500,280],[910,281],[944,300],[946,480],[462,480]],6,3),'#56462c',[462,280,484,200],{lw:5,s:10,gap:9});for(const x of[582,702,822])inkLine(g,line([x,290],[x,400]),2.4);
  [[540,366,0],[650,362,1],[760,364,2],[866,368,3]].slice(0,Math.min(4,c-1)).forEach(([x,y,k])=>face(x,y,.92,k));fig(g,rk(490,436,424,46,7,2),'#5f4e32',[490,436,424,46],{gap:7});for(const x of[446,914])fig(g,rough([[x,350],[x+44,348],[x+48,500],[x-2,500]],x,2.4),'#56462c',[x,350,46,150],{lw:4.6});}
function telly(g,gone){fig(g,rk(972,262,204,176,5,2),'#4a3626',[972,262,204,176],{lw:5,s:8,gap:7});inkLine(g,line([1060,262],[1024,246]),3);ink(g,rough([[986,280],[1118,276],[1122,378],[984,382]],3,2),'#8fa3a4',{lw:4.4,s:0,hi:0});g.save();g.beginPath();g.rect(990,282,126,94);g.clip();const R=lrand(4);for(let i=0;i<520;i++){g.fillStyle=R()<.5?'rgba(20,26,30,.5)':'rgba(214,224,214,.35)';g.fillRect(990+R()*126,282+Math.floor(R()*47)*2,2+R()*7,2);}
  if(gone){const h=rough([[1026,302],[1052,286],[1080,304],[1078,346],[1056,374],[1034,348]],4,2);g.fillStyle='rgba(206,212,196,.92)';g.fill(h);g.fillStyle='#07080a';for(const e of[1042,1066]){ell(g,e,318,5.4,8);g.fill();}ell(g,1055,352,9,4);g.fill();}g.restore();for(const y of[296,330])ink(g,ellP(1148,y,9),'#8d8468',{lw:3.4,s:3});for(let i=0;i<4;i++)inkLine(g,line([1136,358+i*11],[1162,358+i*11]),2.4);} // den, der manglede i sofaen
function osd(g,t,x,y,s,al='left',c='#e8ead8'){g.font='700 '+s+'px ui-monospace,Menlo,Consolas,"Courier New",monospace';g.textAlign=al;g.fillStyle='#08080a';g.fillText(t,x+2,y+2);g.fillStyle=c;g.fillText(t,x,y);}
function vhsScreen(g,I){const{vw,vh,dpr}=I,n=I.st.wd.n||0,v=I.visit||1,A=I.A??I.T,o=proj(I,'b_rew'),rw=o?clamp(Math.min(o.age/16,(140-o.age)/18),0,1):0,C=g.canvas;
  const slice=(y,h,dx)=>{y=Math.max(0,Math.floor(y));h=Math.min(Math.floor(h),vh-y-1);if(h>0)g.drawImage(C,0,y*dpr,C.width,h*dpr,dx,y,vw,h);};
  // scanlinjer, farvetone og mørke hjørner i ét bagt lag
  bake(g,I,'scan',vw+'x'+vh+(v>=6?'x':''),0,0,vw,vh,1,q=>{q.fillStyle='rgba(58,78,74,.13)';q.fillRect(0,0,vw,vh);q.fillStyle='rgba(6,6,10,.15)';for(let y=0;y<vh;y+=4)q.fillRect(0,y,vw,2);const k=q.createRadialGradient(vw/2,vh*.48,Math.min(vw,vh)*.35,vw/2,vh*.48,Math.hypot(vw,vh)*.56);k.addColorStop(0,'rgba(6,6,8,0)');k.addColorStop(1,'rgba(6,6,8,.45)');q.fillStyle=k;q.fillRect(0,0,vw,vh);
    if(v>=6){const b=vh-I.area.b,h=Math.min(260,(b-I.area.t)*.62);q.save();q.translate(vw*.9,b+h*.18);q.scale(h/200,h/200);const p=rough([[-46,10],[-44,-40],[-20,-62],[-22,-96],[-8,-118],[14,-118],[26,-98],[22,-62],[60,-40],[80,10]],5,1.6);q.fillStyle='#070708';q.fill(p);q.strokeStyle='rgba(150,160,150,.3)';q.lineWidth=2;q.stroke(p);q.restore();}}); // fra 6. besøg: nogen sidder foran dig og ser med
  if(!I.calm&&!o){const y=((A*20)%(vh*1.6))-40;slice(y,12,9);g.fillStyle='rgba(220,226,210,.13)';g.fillRect(0,y+4,vw,3);} // bevægelse 2: en fejl i båndet synker ned
  if(rw>0){if(!I.calm)for(let i=0;i<6;i++)slice(i*vh/6,vh/6,Math.sin(o.age*.045+i*2.1)*22*rw);g.fillStyle='rgba(40,58,110,'+.26*rw+')';g.fillRect(0,0,vw,vh);g.fillStyle='rgba(214,220,210,'+.3*rw+')';for(let i=0;i<3;i++)g.fillRect(0,vh-((o.age*3+i*vh/3)%vh),vw,5+i*5);}
  const t0=I.area.t+30,x0=(I.area.l||0)+16;if(o){osd(g,'◀◀ TILBAGE',x0,t0,26);}else{const l=2-n%2;osd(g,l===1?'Næste skud spoler':'Spoler om 2 skud',x0,t0,17,'left',l===1?'#e2c84a':'#e8ead8');}
  if(vh-I.area.b-I.area.t>240)osd(g,v>=3&&n>=2?'24. DEC 1987  VI KAN SE JER':'24. DEC 1987',x0,vh-I.area.b-18,17);}
PROJ.b_ryk={step(w,o){if(o.age===8){w.em('b_vhs',{});w.sfx('b_stat');w.st.wd.n++;}if(o.age>30)w.kill(o);}};
PROJ.b_rew={step(w,o){const s=w.st,d=s.wd,by=d.n>=3;if(o.age===1){w.sfx('b_rew');o.a=s.pl.map(p=>[p.x,p.y]);w.em('toast',{t:by?'Båndet hopper: I bytter plads':'Båndet spoles tilbage',big:1});}
    if(o.age===50){ // hullerne lukker sig: samme terræn som ved sidste mærke på båndet
      s.ops=s.ops.slice(0,d.c);w.mask=w.map.mask.slice();for(const q of s.ops)stamp(w.mask,q);for(const c of s.crates){let k=0;while(w.solid(c.x,c.y)&&k++<200)c.y--;}w.em('b_klip',{});}
    if(o.age>=8&&o.age<=110)s.pl.forEach((p,i)=>{const f=smooth(clamp((o.age-16)/82,0,1)),t=d.p[by?1-i:i],y=Math.min(o.a[i][1]+(t[1]-o.a[i][1])*f,s.coffee-20);p.x=o.a[i][0]+(t[0]-o.a[i][0])*f;p.y=y-dsin(PI*f)*(by?(i?190:90):46);p.vx=0;p.vy=0;p.air=true;
      if(o.age===110){p.x=t[0];p.y=t[1];p.air=false;if(by)p.ang=180-p.ang;const back=Math.floor((d.p[i][2]-p.hp)/2);if(back>0)w.heal(i,back);}});
    if(o.age>=140){d.n++;Object.assign(d,snapS(s));w.em('b_vhs',{});w.kill(o);}}};
SFX.b_rew=({tone,noise})=>{tone(240,900,.9,.07,'sawtooth');tone(900,1100,1.6,.045,'sawtooth',.9);for(let i=0;i<12;i++)noise(.06,.1,3000+(i%3)*500,2000,i*.2,'bandpass');tone(500,60,.4,.18,'square',2.5);};
SFX.b_stat=({noise})=>{noise(.5,.18,5000,3000,0,'highpass');noise(.4,.14,1400,700);};

// =====================================================================
// ROLL-OVER: hvad er det, du peger på?
// =====================================================================
const inBox=(x,y,a,b,c,d)=>x>a&&x<c&&y>b&&y<d;
HOOK.tip=HOOK.tip||[];
HOOK.tip.push((x,y,I)=>{const st=I.st,wd=st.wd||{},v=I.visit||1,px=x-lay2(I,.12),s=I.show||(()=>false),on=(i,n)=>s(i,n);
  if(st.world==='kaelder'){
    if(Math.abs(x-(wd.bx??700))<62&&Math.abs(y-(S.by||400)+50)<66)return{t:'Den i sækken',x:'Blind, men hører alt. Skyder du med over '+wd.g+' i kraft, kommer den og bider (12).',r:Math.abs(x-wd.bx)};
    if(inBox(px,y,824,150,990,580))return{t:'Døren',x:v<2?'Låst. Udefra.':v<3?'Den var lukket sidste gang.':(wd.n||0)<2?'Han står der bare.':'Nu er der ingen i døren. Det er ikke bedre.',r:50};
    if(inBox(px,y,228,210,422,560))return{t:'Fyret',x:'Slukket i 1987. Lågen er stadig varm.',r:60};if(inBox(px,y,436,140,616,335))return{t:'Syltetøj',x:'Etiketterne er navne.',r:60};
    if(on(0,6)&&inBox(px,y,1140,240,1240,580))return{t:'Frakken',x:'Den hang her ikke før. Skoene er våde.',r:50};if(on(3,6)&&inBox(px,y,620,165,810,310))return{t:'Streger',x:'Nogen har talt dage. Den sidste er helt frisk.',r:60};if(v>=6&&inBox(px,y,595,255,710,420))return{t:'Ham fra døren',x:'Han er kommet indenfor. Vend dig ikke om.',r:40};}
  if(st.world==='hav'){
    for(const q of[wd.lx,wd.lz])if(q&&dist(x,y,q,wd.ly)<46)return{t:'Lyset',x:'Rammer du det, bliver dit skud spyttet tilbage mod dig (12 skade).',r:dist(x,y,q,wd.ly)};
    if(wd.ly&&Math.abs(x-700)<330&&y>wd.ly+30&&y<wd.ly+260&&!I.V.solid(x,y))return{t:'Det, lyset sidder på',x:'Kommer lidt nærmere for hvert skud. Efter fjerde skud bider det midten væk.',r:120};
    if(on(2,5)&&v>=3&&inBox(px,y,300,280,420,560))return{t:'Dykkeren',x:'Slangen går opad, men ikke hele vejen.',r:50};if(v>=6&&wd.ly&&Math.abs(x-700)>160&&Math.abs(x-700)<320&&y>wd.ly-110&&y<wd.ly+70)return{t:'Dem, der står på den',x:'De har ikke travlt. De venter på, at I bliver færdige.',r:70};}
  if(st.world==='mave'){
    for(const q of wd.s||[])if(Math.abs(x-q)<36&&y<ground(I.V,q)+24)return{t:'Syre',x:'Her drypper syren, når I begge har skudt: 10 skade. Gå væk fra pletten.',r:Math.abs(x-q)};
    if(wd.a&&wd.a[Math.floor((wd.n||0)/2)]==='klem')for(const e of[-1,1])if(Math.abs(x-700-e*SAFE)<22&&y<ground(I.V,700+e*SAFE)+20)return{t:'Sene',x:'Stå mellem de to sener, når maven klemmer. Udenfor koster det 10.',r:Math.abs(x-700-e*SAFE)};
    if(on(1,5)&&inBox(px,y,850,250,1070,420))return{t:'Cyklen',x:'Slugt for længe siden. Den tilhørte en, der ledte efter jer.',r:70};if(on(3,5)&&v>=3&&inBox(px,y,890,-30,1020,230))return{t:'En dør',x:'Der burde ikke være en dør her.',r:60};}
  if(st.world==='vhs'){
    if(inBox(px,y,970,250,1180,440))return{t:'Fjernsynet',x:(wd.n||0)>=2?'Den, der mangler i sofaen, er herinde nu.':'Det er ikke sat til.',r:60};
    if(inBox(px,y,440,150,960,480)&&!I.V.solid(x,y)){const c=Math.min(9,2+v)-((wd.n||0)>=2?1:0);return{t:'Familien',x:'De er '+c+'. De bevæger sig ikke, så længe du kigger.',r:100};}
    if(inBox(px,y,220,40,440,550))return{t:'Juletræet',x:'Det har stået siden 1987.',r:80};}
  return null;});
}
}
