// ===== VERDENER C: knogle, tegning, spejl, nul - her går selve virkeligheden i stykker =====
{
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
// ---------- fælles regelhjælp (deterministisk) ----------
const skaan=(w,i,d,own)=>own<0&&w.phase==='world'?Math.min(d,w.st.pl[i].hp-1):d; // heller ikke ved fald efter verdenens træk
const wHurt=(w,i,d)=>{const p=w.st.pl[i];if(p.hp>1)w.hurt(i,Math.min(d,p.hp-1),-1);}; // verdenen må aldrig selv slå ihjel
// ---------- fælles tegnehjælp ----------
// rør/lem med blækkontur og tre flade bånd
function tube(g,d,w,col,lw=3){const p=d instanceof Path2D?d:P2(d);g.save();g.lineCap=g.lineJoin='round';const s=(c,ww,dx,dy)=>{g.save();g.translate(dx,dy);g.strokeStyle=c;g.lineWidth=ww;g.stroke(p);g.restore();};
  s(INKC,w+lw*2,0,0);s(shade(col,-.34),w,0,0);s(shade(col,-.14),w*.72,-w*.13,-w*.08);s(col,w*.44,-w*.24,-w*.15);g.restore();}
function surf(g,top,d=0){g.beginPath();let on=false;for(let i=0;i<GW;i++){const y=top[i];if(y>9000){on=false;continue;}on?g.lineTo(i*2+1,y+d):g.moveTo(i*2+1,y+d);on=true;}}
function txt(g,t,x,y,s,c,o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.font=(o.f||'900 ')+s+'px '+(o.ff||'Figtree,sans-serif');g.textAlign=o.al||'center';if(o.max){const m=g.measureText(t).width;if(m>o.max)g.scale(o.max/m,o.max/m);}if(o.o){g.lineJoin='round';g.lineWidth=o.lw||6;g.strokeStyle=o.o;g.strokeText(t,0,0);}g.fillStyle=c;g.fillText(t,0,0);g.restore();}
const target=(I)=>{const o=I.V.pr.find(q=>q.y!==undefined&&q.x!==undefined&&q.vx!==undefined);return o||I.st.pl[I.st.who];};
function cracks(g,hp,cy,c=INKC){if(typeof CR==='undefined')return;const n=Math.round((1-hp)*7);g.save();g.translate(0,cy);g.scale(.85,.85);g.strokeStyle=c;g.lineWidth=2;for(let i=0;i<n&&i<CR.length;i++){g.beginPath();CR[i].forEach(q=>g.lineTo(q[0],q[1]));g.stroke();}g.restore();}
// Kagens udgravninger og påbygninger får verdenens egen kant: g.__cut / g.__add sættes i cake()
if(typeof Cake!=='undefined'){const old=Cake.prototype.op;Cake.prototype.op=function(o){const g=this.g,f=o[0]?g.__add:g.__cut;if(f){g.save();g.globalCompositeOperation=o[0]?'destination-over':'source-atop';f(g,o[1],o[2],o[3]);g.restore();}return old.call(this,o);};}
const inkCut=(c,w)=>(g,x,y,r)=>{g.strokeStyle=c;g.lineWidth=w*2;g.beginPath();g.arc(x,y,r,0,7);g.stroke();};
const inkAdd=(fill,line,w)=>(g,x,y,r)=>{g.fillStyle=fill;g.strokeStyle=line;g.lineWidth=w;g.beginPath();g.arc(x,y,r-w/2,0,7);g.stroke();g.fill();};

// =====================================================================================
//  KNOGLE: tapetet falder af. Bagved er der ikke en væg.
// =====================================================================================
const BONE='#f1e3c2',SKIN='#8fae8a',GRIB=80;
function skull(g,x,y,s,rot=0,o={}){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
  ink(g,P2('M-9 5V15Q0 19 9 15V5Z'),o.c||BONE,{lw:2.2/s*o.k||2.2,s:3,hi:0});
  ink(g,P2('M-17 -4C-19 -24 19 -24 17 -4C17 4 12 6 10 9H-10C-12 6 -17 4 -17 -4Z'),o.c||BONE,{lw:o.lw||2.4,s:6,hi:1.5,mid:true});
  g.fillStyle=INKC;ell(g,-7,-3,5,5.6);g.fill();ell(g,7,-3,5,5.6);g.fill();g.beginPath();g.moveTo(0,2);g.lineTo(-3,7);g.lineTo(3,7);g.fill();
  g.strokeStyle=INKC;g.lineWidth=1.4;g.beginPath();for(const q of[-5,0,5]){g.moveTo(q,9);g.lineTo(q,15);}g.stroke();g.restore();}
function bone(g,x,y,l,rot=0,w=8,lw=2.2){g.save();g.translate(x,y);g.rotate(rot);const h=l/2,a=w*.62;ink(g,P2(`M${-h} ${-w*.32}H${h}A${a} ${a} 0 1 1 ${h+a*.9} 0A${a} ${a} 0 1 1 ${h} ${w*.32}H${-h}A${a} ${a} 0 1 1 ${-h-a*.9} 0A${a} ${a} 0 1 1 ${-h} ${-w*.32}Z`),BONE,{lw,s:w*.35,hi:1});g.restore();}
// arm, der stikker op: fod i (0,0). Jakkeærme, manchet og grønlig hånd. v = variant
function armSprite(d,v){d.translate(0,70);
  const c=['#3b3f6b','#6b2f3f','#2f5a56'][v%3];ink(d,P2('M-15 12L-13 -48L13 -50L17 12Z'),c,{lw:3.2,s:8,mid:true});
  ink(d,P2('M-14 -44L-15 -56L15 -58L14 -46Z'),'#f4ead2',{lw:2.6,s:5});d.fillStyle='#ffc531';ell(d,8,-51,2.4,2.4);d.fill();
  tube(d,'M0 -58V-72',15,SKIN,3);
  tube(d,'M-9 -82Q-16 -98 -13 -112',7.5,SKIN,2.6);tube(d,'M-2 -86Q-5 -106 -1 -120',7.5,SKIN,2.6);tube(d,'M5 -85Q9 -104 13 -116',7.5,SKIN,2.6);tube(d,'M11 -80Q20 -92 25 -103',7,SKIN,2.6);
  ink(d,P2('M-15 -88Q-14 -66 -6 -64H8Q16 -70 16 -88Q0 -96 -15 -88Z'),SKIN,{lw:2.8,s:7,mid:true});tube(d,'M-12 -74Q-24 -80 -27 -93',7.5,SKIN,2.6);
  d.fillStyle='#e9d9a6';for(const[x,y]of[[-13,-113],[-1,-121],[13,-117],[25,-104],[-27,-94]]){ell(d,x,y,2.6,3.6);d.fill();}
  if(v%3===1)ink(d,ellP(5,-98,5,3),'#ffc531',{lw:2,s:2,hi:0}); // en vielsesring
  inkLine(d,P2('M-6 -76Q0 -72 8 -77M-7 -82L-4 -80'),1.6);}
const arm=(g,x,y,v,sc,rot,up=1)=>{g.save();g.translate(x,y+4);g.beginPath();g.rect(-160,-260,320,262);g.clip();g.translate(0,(1-up)*150*sc);g.rotate(rot);spr(g,'knArm'+v%3,0,-70*sc+0,110,180,d=>{armSprite(d,v);},sc);g.restore();};
function mound(g,x,y){ink(g,P2(`M${x-34} ${y+7}Q${x-26} ${y-9} ${x-10} ${y-7}Q${x+2} ${y-14} ${x+14} ${y-7}Q${x+28} ${y-7} ${x+34} ${y+7}Z`),'#8a5b3a',{lw:2.6,s:6});}

STATUS.greb={n:'Fastholdt',turn(w,i){const f=w.st.pl[i].fx.greb;if(--f.n<0){w.setFx(i,'greb',null);w.say(w.st.pl[i].x,w.st.pl[i].y-90,'FRI!','#b9f29a');}},
  body(w,i){const p=w.st.pl[i],f=p.fx.greb;if(p.y-f.y>40){w.setFx(i,'greb',null);return false;}
    if(Math.abs(p.x-f.x)>9){p.x=f.x;p.y=Math.min(p.y,f.y);let k=0;while(w.hit3(p.x,p.y)&&k++<40)p.y--;p.vx=0;p.air=false;w.em('puff',{x:p.x,y:p.y,n:3,col:'#8a5b3a',sp:90,o:{up:60,r:3}});w.sfx('knyk');}return false;},
  draw(g,p,i,I){const s=1+sin(I.T*9)*.03;g.save();g.scale(s,s);for(const d of[-1,1]){g.save();g.scale(d,1);tube(g,'M27 8Q36 -8 25 -17',9,SKIN,2.4);for(const[y,l]of[[-22,9],[-15,5],[-8,8]])tube(g,`M25 ${y+2}Q${17-l*.3} ${y-2} ${15-l} ${y+2}`,5.4,SKIN,1.9);g.restore();}g.restore();}};
PROJ.knhaand={step(w,o){if(o.age===1){w.em('shake',{n:5});w.sfx('knrumle');}if(o.age<26&&o.age%5===0)w.em('puff',{x:o.x,y:o.y,n:4,col:['#8a5b3a','#5a3527',BONE],sp:120,o:{up:90,r:4}});
    if(o.age===26)w.sfx('knogler');
    if(o.age===48){let hit=0;w.st.pl.forEach((p,i)=>{if(p.hp<=0||p.fx.greb||dist(o.x,o.y,p.x,p.y)>GRIB)return;hit=1;wHurt(w,i,7);w.setFx(i,'greb',{n:1,x:p.x,y:p.y});w.say(p.x+(p.x<700?46:-46),p.y-104,'NAPPET!','#b9f29a');w.sfx('knsmaek');w.em('shake',{n:9});});if(hit)o.h=1;}
    if(o.age>=(o.h?86:66))w.kill(o);},
  draw(g,o,I){const t=target(I),up=clamp((o.age-22)/14,0,1),near=I.st.pl.slice().sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0],d=near.x>=o.x?1:-1,sl=o.h||o.age<48?clamp((o.age-40)/8,0,1):0,back=clamp((o.age-60)/16,0,1);arm(g,o.x,o.y,o.v,.95,o.age<40?boil(I.T,1,.12):d*(-.35+1.5*sl)*(1-back),up);mound(g,o.x,o.y);}};
function kist(g,x,y,r){g.save();g.translate(x,y);g.rotate(r);ink(g,polyP([[-24,-58],[24,-58],[38,-24],[22,62],[-22,62],[-38,-24]]),'#7c4a2c',{lw:4,s:14,mid:true});inkLine(g,P2('M-28 -18H30M-25 20H27M-6 -56V60'),1.6,'#4a2719');ink(g,P2('M-15 -40H15V-12H-15Z'),'#1a1224',{lw:3,s:0,hi:0});g.fillStyle='#ffd84a';ell(g,-6,-26,4,5);g.fill();ell(g,7,-26,4,5);g.fill();g.fillStyle=INKC;ell(g,-5,-26,1.6,3.6);g.fill();ell(g,8,-26,1.6,3.6);g.fill();g.restore();}
function grav(d,k){const c=['#8d93b0','#7b84a8','#9a97b8'][k%3];
  if(k%3===0)ink(d,P2('M-34 50V-20Q-34 -52 0 -52Q34 -52 34 -20V50Z'),c,{lw:3,s:12,mid:true});
  else if(k%3===1)ink(d,P2('M-10 50V6H-34V-18H-10V-52H12V-18H36V6H12V50Z'),c,{lw:3,s:8,mid:true});
  else ink(d,P2('M-30 50L-28 -30L-14 -44L0 -30L14 -50L30 -34L32 50Z'),c,{lw:3,s:12,mid:true});
  inkLine(d,P2('M-20 30l8 -9l-3 -8M18 -20l-7 8l4 7'),1.5,'#3a3a5e');}
const flame=(g,x,y,s,T)=>{const f=sin(T*6+x)*2*s;g.fillStyle='rgba(255,190,80,.22)';ell(g,x,y-7*s,15*s,17*s);g.fill();g.fillStyle='#ff9d2e';g.beginPath();g.moveTo(x+f,y-20*s);g.quadraticCurveTo(x+8*s,y-4*s,x,y);g.quadraticCurveTo(x-8*s,y-4*s,x+f,y-20*s);g.fill();g.fillStyle='#fff0a8';ell(g,x,y-5*s,2.6*s,4.4*s);g.fill();};

WORLDS.knogle={n:'Bag tapetet',d:'Hvor der skydes, vokser en hånd op. Står du for tæt, slår den og holder dig fast.',
 help:'Bag tapetet ligger kirkegården. Hver gang et skud graver et hul, stikker en hånd op netop dér. Står en potte tæt på en hånd, får den et slag på 7 og kan ikke gå i sin næste tur. Hænderne bliver stående, så hold afstand - eller skyd dem ned.',
 tier:2,turns:4,cat:'skelet',
 rules:{hurt:skaan,enter(w){w.st.wd={h:[],v:0};},leave(w){for(const i of[0,1])if(w.st.pl[i].fx.greb)w.setFx(i,'greb',null);},
  fire(w,o){w.st.wd.n0=w.st.ops.length;},
  after(w){const s=w.st,d=s.wd;if(!d.h)d.h=[];let b=null;for(let q=d.n0===undefined?s.ops.length:d.n0;q<s.ops.length;q++){const o=s.ops[q];if(!o[0]&&(!b||o[3]>=b[3]))b=o;}delete d.n0;
    d.h=d.h.filter(h=>w.solid(h.x,h.y+6)||w.solid(h.x,h.y+14)); // skudt væk under fødderne
    // gamle hænder slår først efter dem, der er gået for tæt på
    for(const h of d.h){h.y=w.topAt(h.x);if(s.pl.some(p=>p.hp>0&&!p.fx.greb&&dist(h.x,h.y,p.x,p.y)<62)){d.h.splice(d.h.indexOf(h),1);w.pr.push({k:'knhaand',x:h.x,y:h.y,v:h.v,age:20});d.h.push(h);break;}}
    if(b){const x=clamp(b[1],180,1220),y=w.topAt(x);if(y<s.coffee-8){const v=d.v++%3;w.pr.push({k:'knhaand',x,y,v,age:0});d.h=d.h.filter(h=>Math.abs(h.x-x)>34);d.h.push({x,y,v});if(d.h.length>5)d.h.shift();}}}},
 pal:{wall:'#1b2350',mot:'#141a40',ice:'#5d7d4c',ice2:'#86a85f',lay:[['#9a6540',60],['#7f4f35',44],['#a87048',52]],sp:[BONE,'#c9b68e'],liq:{a:'#20204a',b:'rgba(38,30,82,.82)',c:'#120f30',line:'#8a7fd6'}},
 cake(g,{top,R,path}){g.__cut=inkCut('#2a1420',4);g.__add=inkAdd('#efe0bd','#2a1420',4);path(0);g.clip();
  g.fillStyle='#96613d';g.fillRect(150,150,1100,700);
  for(let i=0;i<60;i++){const x=170+R()*1060,y=300+R()*500,a=20+R()*50;patch(g,blobP([[x-a,y],[x-a*.3,y-a*.32],[x+a,y-a*.1],[x+a*.6,y+a*.3],[x-a*.4,y+a*.25]]),R()<.5?'#83502f':'#a8704a','#4a2a1e',1.3);}
  g.strokeStyle='#5a3527';g.lineWidth=2;for(let i=0;i<9;i++){let x=200+R()*1000,y=top[Math.floor(x/2)]+10;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(R()-.5)*46;y+=12+R()*24;g.lineTo(x,y);}g.stroke();}
  const pl=[];const free=(x,y,r)=>{if(pl.some(q=>dist(q[0],q[1],x,y)<q[2]+r))return false;pl.push([x,y,r]);return true;};
  for(const[x,y,r]of[[470,668,.18],[905,676,-.3]]){free(x,y,62);kist(g,x,y,r);}
  free(700,640,72);skull(g,700,640,3.1,.12,{lw:1.4,k:1.4});
  // stablede kranier i bånd, som i en katakombe
  for(let row=0;row<4;row++)for(let x=185;x<1220;x+=39){const y=590+row*46+(x%3)*2+(row%2)*3,xx=x+(row%2)*19;if(y<top[Math.floor(clamp(xx,172,1226)/2)]+44||!free(xx,y,14))continue;if(row%2)skull(g,xx,y,.98,(R()-.5)*.3,{lw:2.4});else{ink(g,ellP(xx,y,11,10),BONE,{lw:2.2,s:5,mid:true});g.fillStyle='#6b4a34';ell(g,xx+1,y+1,4.5,4);g.fill();}}
  for(let i=0;i<150;i++){const x=180+R()*1040,y=250+R()*380;if(y<top[Math.floor(x/2)]+36||!free(x,y,17))continue;R()<.7?bone(g,x,y,26+R()*22,R()*3,8):skull(g,x,y,.85,R()*6);}
  // græstørv med flosset kant
  g.save();g.lineJoin='round';const tuft=(d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(170,900);let f=0;for(let x=172;x<1230;x+=7){const t=top[Math.floor(x/2)];if(t>9000)continue;g.lineTo(x,t+d+(f++%2?9:0)+sin(x*.07)*4);}g.lineTo(1232,0);g.lineTo(168,0);g.closePath();g.fill();};tuft(25,'#2a1420');tuft(21,'#42603f');tuft(13,'#5d7d4c');surf(g,top,5);g.strokeStyle='#93b568';g.lineWidth=5;g.stroke();surf(g,top,0);g.strokeStyle='#2a1420';g.lineWidth=8;g.stroke();g.restore();},
 wall(g,I){const{vw,vh,area,T,st}=I,h=vh-area.t-area.b;g.fillStyle='#232a66';g.fillRect(0,0,vw,vh);
  const band=(y,a,c,ph)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,vh);for(let x=0;x<=vw+20;x+=20)g.lineTo(x,y+sin(x*.013+ph)*a+sin(x*.031+ph*2)*a*.4);g.lineTo(vw+20,vh);g.fill();};
  band(area.t+h*.32,16,'#33357a',1);band(area.t+h*.48,20,'#4a4090',2.4);band(area.t+h*.6,16,'#6a4d9c',4);
  g.fillStyle='#fff3c4';for(let i=0;i<46;i++){const x=(i*97.3)%vw,y=area.t*.2+(i*53.7)%(h*.5),s=(i%4===0?1.9:1.1);g.fillRect(x,y,s*1.6,s*1.6);}
  // månen. Det er ikke en måne.
  const R0=Math.min(vw*.2,h*.17,120),mx=vw*(vw>700?.13:.29),my=area.t+h*(vw>700?.34:.24),late=st.wleft<=2,c=T%11,open=clamp(late?1:c<5?0:c<5.6?(c-5)/.6:c<8.6?1:1-(c-8.6)/.5,0,1)*((T%4.1)<.13?0:1);
  g.fillStyle='rgba(255,240,190,.13)';ell(g,mx,my,R0*1.32,R0*1.32);g.fill();ell(g,mx,my,R0*1.16,R0*1.16);g.fill();
  const disc=ellP(mx,my,R0);ink(g,disc,'#f6e8b8',{lw:3,s:R0*.3,mid:true,hi:3});
  g.save();g.clip(disc);for(const[x,y,r]of[[-.55,-.5,.16],[.5,-.62,.12],[.62,.5,.17],[-.45,.66,.13]])patch(g,ellP(mx+x*R0,my+y*R0,r*R0,r*R0*.85),'#dcc88e','#8d7650',1.4);
  if(open>.02){const oh=R0*.5*open,lid=P2(`M${mx-R0*.82} ${my}Q${mx} ${my-oh*2} ${mx+R0*.82} ${my}Q${mx} ${my+oh*2} ${mx-R0*.82} ${my}Z`);ink(g,lid,'#fffbe8',{lw:4,s:R0*.1,hi:0});g.save();g.clip(lid);const q=target(I),k=I.toWorld(mx,my),dx=clamp((q.x-k.x)/600,-1,1),dy=clamp((q.y-k.y)/600,-1,1),px=mx+dx*R0*.3,py=my+dy*R0*.13;ink(g,ellP(px,py,R0*.34),'#c5402e',{lw:3,s:R0*.13,mid:true});g.fillStyle=INKC;ell(g,px,py,R0*(.08+.04*sin(T*1.3)),R0*.27);g.fill();g.fillStyle='#fff';ell(g,px-R0*.11,py-R0*.13,R0*.06,R0*.06);g.fill();
    g.strokeStyle='#d6584a';g.lineWidth=1.5;g.beginPath();for(let i=0;i<7;i++){const s=i%2?1:-1,y=my+(i-3)*R0*.09;g.moveTo(mx+s*R0*.8,y);g.lineTo(mx+s*R0*.56,y+4);g.lineTo(mx+s*R0*.46,y-3);}g.stroke();g.restore();}
  else inkLine(g,P2(`M${mx-R0*.8} ${my}Q${mx} ${my+R0*.3} ${mx+R0*.8} ${my}`),3,'#8d7650');g.restore();
  // rester af tapetet hænger endnu og blafrer
  const o=PAL[st.map]||{wall:'#0e6b66',mot:'#0b5d59'},n=Math.ceil(vw/62);for(let i=0;i<n;i++){const w=vw/n,x=i*w,e=Math.abs(i-(n-1)/2)/((n-1)/2),L=area.t*.55+18+((i*37)%50)+Math.pow(e,3)*h*(vw>700?.12:.42),sw=I.calm?0:sin(T*1.4+i*1.9)*5,cu=20+(i*13)%18;
    const p=P2(`M${x-1} -8H${x+w+1}L${x+w+sw*.6} ${L*.7}Q${x+w+sw} ${L} ${x+w*.86+sw} ${L+cu*.5}L${x+w*.5+sw} ${L+cu*.1}L${x+w*.2+sw} ${L+cu}L${x+sw*.6} ${L*.8}Z`);ink(g,p,i%2?o.wall:o.mot,{lw:3,s:9,hi:0});
    g.save();g.clip(p);g.fillStyle=i%2?o.mot:o.wall;for(let y=((i%2)*46);y<L;y+=92){const cx=x+w/2+sw*.5;for(let k=0;k<6;k++){ell(g,cx+cos(k*1.047)*8,y+sin(k*1.047)*8,4,4);g.fill();}}g.restore();
    ink(g,P2(`M${x+w*.2+sw} ${L+cu}Q${x+w*.5+sw} ${L+cu*1.5} ${x+w*.86+sw} ${L+cu*.5}L${x+w*.5+sw} ${L+cu*.1}Z`),'#efe2c4',{lw:2.4,s:5,hi:0});}},
 back(g,I){const{T,cam,st,area}=I;const row=(par,y,sc,n,c,seed)=>{g.save();g.translate(cam.x*par-700*par,0);g.fillStyle=c;g.beginPath();g.moveTo(-700,900);for(let x=-700;x<=2100;x+=40)g.lineTo(x,y+sin(x*.006+seed)*26+sin(x*.017+seed)*9);g.lineTo(2100,900);g.fill();g.strokeStyle='#171638';g.lineWidth=2.4;g.stroke();for(let i=0;i<n;i++){const x=-300+i*(2000/n)+((i*71+seed*31)%60),gy=y+sin(x*.006+seed)*26+sin(x*.017+seed)*9;spr(g,'knGr'+(i+seed)%3,x,gy-38*sc,90,116,d=>grav(d,(i+seed)%3),sc);if(i%2)flame(g,x+44*sc,gy+3,sc*1.1,T);else flame(g,x-50*sc,gy+8,sc*.9,T+3);}g.restore();};
  row(.45,432,.62,18,'#40407f',1);row(.3,500,.95,13,'#333067',2);
  // to friske grave med navne på
  g.save();g.translate((cam.x-700)*.18,0);st.pl.forEach((p,i)=>{const x=i?968:432,q=I.calm?0:0;ink(g,P2(`M${x-150} 460Q${x-120} 392 ${x-40} 384H${x+50}Q${x+130} 396 ${x+160} 460Z`),'#4a4590',{lw:2.6,s:12});castShadow(g,x,392,110,90);spr(g,'knStor'+i,x,298,190,230,d=>{ink(d,P2('M-66 100V-30Q-66 -92 0 -92Q66 -92 66 -30V100Z'),i?'#b79cb0':'#93acb0',{lw:4,s:24,mid:true});inkLine(d,P2('M-52 -28Q-52 -78 0 -78Q52 -78 52 -28M-60 70l16 -12l-4 -16M58 -10l-14 12l6 14'),2,'#3a3558');});
    txt(g,'HER HVILER',x,262,19,'#2a2040');txt(g,p.name,x,298,38,'#2a2040',{max:108});txt(g,p.hp<35?'om et øjeblik':'snart',x,328,23,'#2a2040',{f:'800 ',max:104});if(T%9>7.2){const u=sin((T%9-7.2)/1.8*Math.PI);g.save();g.beginPath();g.rect(x-110,200,220,192);g.clip();spr(g,'knArm'+(i+1),x+(i?-74:74),428-66*u,110,180,d=>armSprite(d,i+1),.6);g.restore();}});g.restore();},
 mid(g,I){},
 front(g,I){const{st,T,V}=I,d=st.wd.h;if(!d)return;for(const h of d){if(V.pr.some(o=>o.k==='knhaand'&&o.x===h.x))continue;const y=V.topAt(h.x);if(y>=st.coffee)continue;const n=st.pl.reduce((a,b)=>Math.abs(b.x-h.x)<Math.abs(a.x-h.x)?b:a),r=clamp((n.x-h.x)/160,-.4,.4)+sin(T*2.2+h.x)*.1;castShadow(g,h.x,y+2,26,60);
    g.save();g.setLineDash([9,8]);g.strokeStyle='rgba(185,242,154,.75)';g.lineWidth=3;g.beginPath();g.arc(h.x,y,62,Math.PI*1.04,Math.PI*1.96);g.stroke();g.restore();arm(g,h.x,y,h.v,.62,r);mound(g,h.x,y);}},
 over(g,I){const a=I.toWorld(0,0).x,b=I.toWorld(I.vw,0).x,y=I.st.coffee;for(let x=Math.floor(a/58)*58;x<b;x+=58){const j=(Math.abs(x)*7)%29,yy=y+16+(Math.abs(x)*3)%38+sin(I.T*1.3+x)*3,s=.8+((yy-y)/50);g.fillStyle=INKC;ell(g,x+j,yy,11*s,5*s);g.fill();g.fillStyle='#d9dcea';ell(g,x+j,yy-1.4,8.6*s,3.4*s);g.fill();flame(g,x+j,yy-2,.75*s,I.T+x);}},
 pot(g,kind,o,I){const dir=cos(rad(o.ang))>=0?1:-1,c=SIDE[o.side],m=o.mood||'n';castShadow(g,0,0,40,52);
  g.save();const sq=o.sq||0;if(o.tilt)g.rotate(o.tilt);g.scale(1+sq*.14,1-sq*.14);
  g.save();g.translate(0,-25);g.rotate(-rad(o.ang));bone(g,28,0,26,0,11,2.4);g.restore();
  const urne={kurt:['#c96f35','#8f4218'],matcha:['#4a5a50','#93b04c'],tove:['#c9d2dc','#c4283f']}[kind];
  if(urne){ink(g,P2('M-9 0H9L7 -6Q26 -14 24 -32Q22 -42 13 -44H-13Q-22 -42 -24 -32Q-26 -14 -7 -6Z'),urne[0],{lw:2.6,s:12,mid:true});g.save();g.clip(P2('M-24 -40H24V-8H-24Z'));if(kind==='kurt')inkLine(g,P2('M-22 -14H22M-24 -38H24'),2,urne[1]);if(kind==='matcha'){g.fillStyle=urne[1];for(let i=-3;i<4;i++){ell(g,i*7,-12,2,2);g.fill();}}if(kind==='tove'){g.fillStyle=urne[1];g.fillRect(-26,-17,52,6);}g.restore();
    ink(g,P2(`M-15 -44H15L12 -51H-12Z`),urne[1],{lw:2.4,s:4});g.save();g.translate(0,-51-(o.lid||0)*14);ink(g,ellP(0,-4,5,5),urne[0],{lw:2.2,s:3});g.restore();cracks(g,o.hp,-25);
    g.save();g.translate(dir*4,-27);g.fillStyle=INKC;ell(g,-8,0,6.4,7);g.fill();ell(g,8,0,6.4,7);g.fill();g.strokeStyle=INKC;g.lineWidth=2.4;g.beginPath();g.moveTo(-8,12);for(let i=0;i<5;i++)g.lineTo(-8+i*4,i%2?9:13);g.stroke();g.restore();}
  else{const jaw=(m==='o'?6:1)+(o.lid||0)*7;ink(g,P2(`M-11 ${-15+jaw}H11L9 ${-3+jaw*.4}Q0 ${1+jaw*.3} -9 ${-3+jaw*.4}Z`),kind==='chai'?'#e9fbf6':BONE,{lw:2.4,s:4,hi:0});
    ink(g,P2('M-23 -27C-26 -56 26 -56 23 -27C23 -18 16 -17 14 -11H-14C-16 -17 -23 -18 -23 -27Z'),kind==='chai'?'#f2fbf4':BONE,{lw:2.6,s:12,mid:true});cracks(g,o.hp,-32);
    if(kind==='chai'){g.fillStyle='#ff4f81';for(const[x,y]of[[-14,-43],[14,-43],[0,-47]]){ell(g,x,y,3,3);g.fill();}g.fillStyle='#1ab5b0';for(let k=0;k<2;k++)for(let i=0;i<7;i++){ell(g,dir*3+(k?9:-9)+cos(i*.9)*9,-28+sin(i*.9)*9,1.8,1.8);g.fill();}}
    g.save();g.translate(dir*3,-28);g.fillStyle=INKC;ell(g,-9,0,6.8,7.6);g.fill();ell(g,9,0,6.8,7.6);g.fill();g.beginPath();g.moveTo(0,5);g.lineTo(-3,11);g.lineTo(3,11);g.fill();g.restore();
    g.strokeStyle=INKC;g.lineWidth=1.5;g.beginPath();for(const q of[-7,-2.5,2.5,7]){g.moveTo(q,-15);g.lineTo(q,-10);g.moveTo(q,-14+jaw);g.lineTo(q,-7+jaw*.7);}g.stroke();
    if(kind==='earl'){ink(g,P2('M-21 -45Q0 -51 21 -45L20 -40Q0 -46 -20 -40Z'),'#7d1a2c',{lw:2.4,s:3});ink(g,P2('M-13 -47L-14 -66Q0 -70 14 -66L13 -47Q0 -51 -13 -47Z'),'#a3172f',{lw:2.4,s:8,mid:true});g.strokeStyle='#ffc531';g.lineWidth=2.6;ell(g,dir*3+9*dir,-28,9.5,9.5);g.stroke();}
    if(kind==='kamille')for(let i=-2;i<3;i++){const x=i*9,y=-49+Math.abs(i)*2.6;for(let k=0;k<5;k++){g.fillStyle=k?'#fff':'#fff';ell(g,x+cos(k*1.257)*4.4,y+sin(k*1.257)*4.4,3.2,3.2);g.fill();g.strokeStyle=INKC;g.lineWidth=.9;g.stroke();}g.fillStyle='#ffc531';ell(g,x,y,2.6,2.6);g.fill();}}
  // stearinlys i øjenhulerne: farven viser holdet
  const bl=(o.t%4)<.1;if(!bl)for(const s of[-1,1]){const x=dir*3+s*(urne?8:9)+(urne?dir:0)+cos(rad(o.ang))*1.8,y=-27.5-sin(rad(o.ang))*2,r=(m==='o'?4.6:3.6)+sin(o.t*8+s)*.4;g.fillStyle=c;ell(g,x,y,r,r*1.15);g.fill();g.fillStyle='#fff';ell(g,x-.8,y-1,1.4,1.7);g.fill();}
  if(o.mad){g.strokeStyle=INKC;g.lineWidth=3;g.beginPath();g.moveTo(dir*3-16,-40);g.lineTo(dir*3-4,-35);g.moveTo(dir*3+16,-40);g.lineTo(dir*3+4,-35);g.stroke();}
  if(o.cosy>0){const n=o.cosy>13?2:1;for(let i=0;i<n;i++)ink(g,P2(`M-20 ${-9+i*5}Q0 ${-4+i*5} 20 ${-9+i*5}L19 ${-4+i*5}Q0 ${1+i*5} -19 ${-4+i*5}Z`),c,{lw:1.8,s:2,hi:0});}
  g.restore();},
 ammo(g,o,I){if(o.k==='te'){skull(g,0,0,.72,PI,{lw:3});return true;}if(o.k==='kage'){bone(g,0,0,20,0,9,2.4);return true;}return false;},
 // tapetet krænges af i baner
 trans(g,f,I,snap){const n=6,w=I.vw/n,k=snap.width/I.vw;for(let i=0;i<n;i++){const q=clamp((f-.06*((i*5)%n))/.66,0,1),e=q*q*q;if(e>=1)continue;g.save();g.translate(i*w+w/2,-20);g.rotate((i%2?1:-1)*e*.5);g.translate(-w/2,e*I.vh*1.35+20);g.fillStyle=INKC;g.fillRect(-3,-3,w+7,I.vh+8);g.drawImage(snap,i*w*k,0,w*k,snap.height,0,0,w,I.vh);if(q>0){const c=26+q*120;ink(g,P2(`M0 0H${w}V${c*.6}Q${w/2} ${c*1.3} 0 ${c}Z`),'#efe2c4',{lw:3,s:10});}g.restore();}}};
SFX.knrumle=({tone,noise})=>{noise(.7,.35,220,60);tone(48,34,.7,.3,'sawtooth');};
SFX.knogler=({tone})=>{for(let i=0;i<7;i++)tone(700+((i*317)%900),500,.05,.12,'square',i*.05);};
SFX.knsmaek=({tone,noise})=>{noise(.12,.6,2600,400);tone(160,60,.25,.35,'triangle');};
SFX.knyk=({tone})=>{tone(240,130,.09,.1,'square');};

// =====================================================================================
//  TEGNING: en ufærdig barnetegning, og nogen er ikke færdig med den
// =====================================================================================
const BLY='#2b2a33',HUD='#e7a77f';
// håndtegnet streg: punkter rystes, tre faste varianter skiftes, så det koger
const jit=(s,k)=>{const v=sin(s*127.1+k*311.7)*43758.5453;return v-Math.floor(v)-.5;};
function sk(pts,sd,a,close){const p=new Path2D(),n=pts.length,q=pts.map((u,i)=>[u[0]+jit(sd+i,1)*a*2,u[1]+jit(sd+i,2)*a*2]);p.moveTo(q[0][0],q[0][1]);if(close){for(let i=1;i<=n;i++){const b=q[i%n],c=q[(i+1)%n];p.quadraticCurveTo(b[0],b[1],(b[0]+c[0])/2,(b[1]+c[1])/2);}}else{for(let i=1;i<n-1;i++){const b=q[i],c=q[i+1];p.quadraticCurveTo(b[0],b[1],(b[0]+c[0])/2,(b[1]+c[1])/2);}const e=q[n-1];p.lineTo(e[0],e[1]);}return p;}
const ring=(x,y,a,b,n=11)=>Array.from({length:n},(_,i)=>[x+cos(i/n*TAU)*a,y+sin(i/n*TAU)*b]);
const pen=(g,p,w=3,c=BLY)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.stroke(p);};
const fr=T=>Math.floor(T*5)%3; // kogetakt
function krads(g,x0,y0,x1,y1,c,w,sd,step=7){const p=new Path2D();let i=0;for(let x=x0;x<x1+(y1-y0)*.5;x+=step,i++){const a=[x+jit(sd+i,3)*5,y0+jit(sd+i,4)*6],b=[x-(y1-y0)*.5+jit(sd+i,5)*5,y1+jit(sd+i,6)*6];i?p.lineTo(...(i%2?a:b)):p.moveTo(...a);p.lineTo(...(i%2?b:a));}pen(g,p,w,c);}
function barn(g,t,x,y,s,c,sd=1){g.save();g.translate(x,y);g.font='800 '+s+'px Figtree,sans-serif';g.textAlign='left';g.fillStyle=c;let X=-g.measureText(t).width/2-t.length*s*.02;for(let i=0;i<t.length;i++){g.save();g.translate(X,jit(sd+i,7)*s*.2);g.rotate(jit(sd+i,8)*.34);const k=1+jit(sd+i,9)*.24;g.scale(k,k);g.fillText(t[i],0,0);g.restore();X+=g.measureText(t[i]).width+s*.04;}g.restore();}
// RIGTIG hånd i fuld farve. Spidsen er i (0,0), armen kommer oppe fra højre. Tæl fingrene.
function rigtigHaand(d,m){const pin='#d98f68';d.translate(-150,190);
  ink(d,P2('M128 -262L236 -196L420 -470L262 -520Z'),'#2f6fa8',{lw:4.5,s:28,mid:true});inkLine(d,P2('M176 -330L286 -262M210 -384L250 -360'),2.4,'#17395c');
  ink(d,P2('M112 -238L222 -170L244 -206L134 -276Z'),'#fbf3df',{lw:4,s:12,mid:true});
  ink(d,P2('M66 -170C60 -226 118 -262 158 -240L206 -204C222 -172 196 -118 150 -96C112 -78 72 -104 66 -170Z'),HUD,{lw:4,s:34,mid:true,hi:3});
  for(const[a,b,c]of[[150,-84,124],[136,-68,104],[120,-56,86],[104,-46,68]])tube(d,`M${a+26} ${b-40}Q${a+20} ${b+6} ${c} ${b+18}`,25,HUD,3.6); // ringfinger, lillefinger, og ... to til
  if(m==='visk'){d.save();d.translate(18,-26);d.rotate(-.5);ink(d,P2('M-34 -34H50V24H-34Z'),'#ff8fa3',{lw:4,s:16,mid:true});ink(d,P2('M6 -38H54V28H6Z'),'#3f7fd0',{lw:4,s:14,mid:true});txt(d,'BLØD',30,2,15,'#fff');d.restore();}
  else{d.save();d.rotate(-1.02);ink(d,P2('M0 0L34 -11V11Z'),'#f0d3a0',{lw:3,s:5,hi:0});d.fillStyle=BLY;d.beginPath();d.moveTo(0,0);d.lineTo(13,-4.4);d.lineTo(13,4.4);d.fill();ink(d,P2('M34 -11H226V11H34Z'),'#ffc531',{lw:3.4,s:8,mid:true});inkLine(d,P2('M40 -4H222'),1.6,'#a86f10');ink(d,P2('M226 -12H246V12H226Z'),'#c3c9d4',{lw:3,s:6});ink(d,P2('M246 -11H262Q270 0 262 11H246Z'),'#ff8fa3',{lw:3,s:6});d.restore();}
  tube(d,'M96 -204Q52 -186 40 -84',28,HUD,3.8);tube(d,'M158 -118Q104 -76 62 -78',30,HUD,3.8); // pegefinger og tommel
  ink(d,P2('M29 -92Q34 -104 46 -98L45 -76Q36 -70 31 -76Z'),'#f8d2bd',{lw:2.2,s:3,hi:0});ink(d,P2('M56 -88Q70 -92 76 -82Q70 -70 56 -70Z'),'#f8d2bd',{lw:2.2,s:3,hi:0});
  inkLine(d,P2('M62 -166q8 -5 14 0M54 -146q8 -5 14 1M120 -104q7 4 8 12M176 -190q-10 6 -8 18'),2,'#9c5638');}
const haand=(g,x,y,m,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.save();g.translate(262,-470);g.rotate(.59);g.fillStyle=INKC;g.fillRect(-88,-1400,180,1370);g.fillStyle='#2f6fa8';g.fillRect(-83,-1400,170,1370);g.fillStyle=shade('#2f6fa8',-.16);g.fillRect(8,-1400,79,1370);g.fillStyle=shade('#2f6fa8',-.34);g.fillRect(42,-1400,45,1370);g.restore();spr(g,'tgH'+m,150,-190,640,760,d=>rigtigHaand(d,m));g.restore();};
const HAND0=I=>{const m=I.vw>700?.8:.62,q=I.toWorld(I.vw*m,I.area.t+(I.vh-I.area.t-I.area.b)*(I.vw>700?.36:.2));return[q.x,q.y];};
const TGN={visk:'Hov, væk med det',mur:'Der mangler en mur',ambolt:'Jeg kan tegne en ambolt',hjerte:'Du får et hjerte',skaeg:'Overskæg!'};
PROJ.tghaand={step(w,o){const s=w.st,p=s.pl[o.i];if(o.age===1)w.em('toast',{t:TGN[o.m]});
   if(o.age>=26&&o.age<76&&o.age%9===0)w.sfx(o.m==='visk'?'tgvisk':'tgkrads');
   if(o.m==='visk'){if(o.age>=34&&o.age<=74&&o.age%8===2){const n=(o.age-34)/8,x=o.x+(n-2.5)*24;w.op(0,x,w.topAt(x)+7,23);w.em('puff',{x,y:o.y,n:7,col:['#ff8fa3','#e86f88','#fff'],sp:110,o:{up:60,r:4}});}}
   else if(o.m==='mur'){if(o.age>=34&&o.age<=74&&o.age%8===2){const n=(o.age-34)/8;w.op(1,o.x+(n%2?6:-6),o.y-6-n*24,22);w.em('puff',{x:o.x,y:o.y-n*19,n:3,col:BLY,sp:60,o:{r:2}});}}
   else if(o.m==='ambolt'){if(o.age===84){o.x=p.x;wHurt(w,o.i,10);p.vy=40;w.say(p.x+(p.x<700?50:-50),p.y-104,'KLONK!','#fff');w.em('shake',{n:14});w.sfx('tgklonk');w.em('puff',{x:p.x,y:p.y-40,n:14,col:[BLY,'#8a8a99'],sp:200,o:{r:3}});}}
   else if(o.m==='hjerte'){if(o.age===88){w.heal(o.i,10);w.em('puff',{x:p.x,y:p.y-40,n:12,col:['#ff5577','#ffb0c0'],sp:120,o:{g:-60,r:4}});}}
   else if(o.age===74){s.wd.m[o.i]=1+(s.wd.m[o.i]||0)%3;w.say(p.x,p.y-90,'Meget bedre','#fff');}
   if(o.age>118)w.kill(o);},
  draw(g,o,I){const p=I.st.pl[o.i],h=HAND0(I),q=clamp((o.age-2)/24,0,1),b=clamp((o.age-84)/30,0,1),k=q*q*(3-2*q)*(1-b*b*(3-2*b)),n=clamp((o.age-30)/46,0,1),F=fr(I.T);let x=o.x,y=o.y;
   if(o.m==='visk'){x+=(n-.5)*130+sin(o.age*.9)*16;y=I.V.topAt(clamp(o.x+(n-.5)*120,0,W-1))+8;}
   else if(o.m==='mur'){x+=sin(o.age*.8)*20;y-=n*125;}
   else if(o.m==='ambolt'){const f=clamp((o.age-70)/14,0,1),ax=p.x,ay=p.y-230+f*f*166;if(o.age<100){g.save();g.beginPath();g.rect(ax-60,ay-40,120*n,90);g.clip();const A=sk([[ax-46,ay-22],[ax+30,ay-24],[ax+48,ay-12],[ax+22,ay-2],[ax+12,ay+10],[ax+26,ay+24],[ax-26,ay+24],[ax-14,ay+8],[ax-40,ay-6]],F*9,1.4,true);g.fillStyle='#b9bcc9';g.fill(A);krads(g,ax-34,ay-20,ax+34,ay+20,'#7c8092',2.4,F);pen(g,A,4);barn(g,'100 kg',ax,ay+4,17,BLY,3);g.restore();}x=ax-46+n*92;y=p.y-230+sin(o.age*.7)*20;if(o.age>70)y-=30;}
   else if(o.m==='hjerte'){const f=clamp((o.age-74)/14,0,1),ax=p.x,ay=p.y-170+f*f*140;if(o.age<88){g.save();g.beginPath();g.rect(ax-50,ay-50,100*n,110);g.clip();const A=sk([[ax,ay-14],[ax+18,ay-36],[ax+40,ay-14],[ax+24,ay+14],[ax,ay+36],[ax-24,ay+14],[ax-40,ay-14],[ax-18,ay-36]],F*9,1.4,true);g.fillStyle='#ffc2cd';g.fill(A);krads(g,ax-26,ay-26,ax+26,ay+22,'#ff4466',4,F);pen(g,A,4,'#c41f42');g.restore();}x=ax-40+n*80;y=p.y-170+sin(o.age*.6)*26;}
   else{x=p.x-14+n*28+sin(o.age*.9)*7;y=p.y-20+sin(o.age*1.4)*4;}
   haand(g,h[0]+(x-h[0])*k,h[1]+(y-h[1])*k,o.m==='visk'?'visk':'tegn',sin(o.age*.5)*.03*k-.75*clamp((x-I.cam.x)*I.cam.z/(I.vw*.5),0,1)*k);}};
const FARV={kamille:'#4f7de0',earl:'#d63a4c',kurt:'#e58a3a',matcha:'#5c8f4a',chai:'#1fb3a8',tove:'#8b93a8'};
function papir(g,I){const{vw,vh,cam,area}=I,s=24,ox=((-cam.x*cam.z*.25)%s+s)%s,oy=((-cam.y*cam.z*.25)%s+s)%s;g.fillStyle='#fbf8ec';g.fillRect(0,0,vw,vh);g.strokeStyle='#c4d8ea';g.lineWidth=1.2;g.beginPath();for(let x=ox;x<vw;x+=s){g.moveTo(x,0);g.lineTo(x,vh);}for(let y=oy;y<vh;y+=s){g.moveTo(0,y);g.lineTo(vw,y);}g.stroke();}
WORLDS.tegning={noFlame:1,n:'Kladden',d:'Efter hver tur blander hånden sig: den visker noget ud eller tegner noget nyt.',
 help:'I er kun en tegning, og den er ikke færdig. Efter hver tur kommer den store hånd: den kan viske jorden væk under en potte, tegne en mur, slippe en ambolt (10 skade), give et hjerte (+10) eller bare tegne et overskæg. Den skiftes til at vælge offer.',
 tier:1,turns:4,noCat:1,noLiquid:1,
 rules:{hurt:skaan,enter(w){w.st.wd={s:rnd(w.st)<.5?0:1,m:[0,0],l:''};},
  after(w){const s=w.st,d=s.wd;d.s=1-d.s;const i=d.s,p=s.pl[i],q=s.pl[1-i];let r=rnd(s),m=r<.32?'visk':r<.54?'mur':r<.74?'ambolt':r<.87?'hjerte':'skaeg';if(m===d.l)m=m==='visk'?'ambolt':'visk';
    let x=Math.round(p.x+(rnd(s)-.5)*120),y;if(m==='mur')x=Math.round(p.x+(q.x-p.x)*(.3+rnd(s)*.35));x=clamp(x,215,W-215);y=w.topAt(x);
    if(m==='visk'&&y>s.coffee-120)m='mur';if(m==='mur'&&(y>s.coffee-20||s.pl.some(u=>Math.abs(u.x-x)<52)))m='skaeg';
    d.l=m;w.pr.push({k:'tghaand',m,i,x,y,age:0});}},
 pal:{wall:'#fbf8ec',mot:'#dfe8ee',ice:'#ff9db5',ice2:'#ffd0da',lay:[['#f3cf7e',52],['#d9503f',12],['#f3cf7e',46],['#fff2cf',20]],sp:[BLY,'#d9503f','#4f7de0']},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{g.strokeStyle='#fbf8ec';g.lineWidth=22;g.beginPath();g.arc(x,y,r,0,7);g.stroke();for(let k=0;k<2;k++){g.strokeStyle=BLY;g.lineWidth=k?2:5;g.beginPath();g.ellipse(x+k*2,y-k,r+3+k*3,r+2+k*2,k*.3,0,7);g.stroke();}};
  g.__add=(g,x,y,r)=>{const p=sk(ring(x,y,r-3,r-3,9),x+y,1.5,true);g.save();g.globalCompositeOperation='destination-over';pen(g,sk(ring(x,y,r*.45,r*.45,8),x,2,true),2.4);pen(g,p,4);g.fillStyle='#ffe9a8';g.fill(p);g.restore();};
  path(0);g.clip();g.fillStyle='#fffdf4';g.fillRect(150,150,1100,700);
  // farveblyant: laget, og til højre er der ikke farvet færdigt
  const lay=[[250,330,'#f6cf74'],[330,420,'#f6cf74'],[420,436,'#e0483c'],[436,520,'#f6cf74'],[520,560,'#fff0c2'],[560,640,'#f6c868'],[640,658,'#e0483c'],[658,740,'#f3c262'],[740,810,'#e9b252']];
  for(const[a,b,c]of lay){g.save();g.globalAlpha=.55;g.fillStyle=c;g.fillRect(150,a,820,b-a);g.globalAlpha=.24;g.fillRect(960,a,300,b-a);g.restore();for(let k=0;k<2;k++)krads(g,140,a+4,965+R()*40,b-4,c,k?3:5,a+k*50,9);krads(g,1000,a+6,1040+R()*50,b-6,c,3,a,16);pen(g,sk([[150,a],[400,a+3],[650,a-3],[900,a+2],[1250,a]],a,3),2,'#8a7a66');}
  let n=1;for(const[x,y]of[[1040,560],[1130,600],[1080,690],[1170,700],[1010,640]])barn(g,String(n++),x,y,30,'#8a7a66',n);
  // glasur i lyserød tusch
  surf(g,top,16);g.lineJoin='round';g.strokeStyle='#ff8fab';g.lineWidth=34;g.stroke();for(let x=185;x<1215;x+=26+R()*20){const t=top[Math.floor(x/2)];if(t>9000)continue;const h=26+R()*34;pen(g,P2(`M${x} ${t+14}V${t+h}`),15,'#ff8fab');}
  surf(g,top,12);g.strokeStyle='#ffc6d3';g.lineWidth=7;g.stroke();
  for(let i=0;i<70;i++){const x=185+R()*1030,t=top[Math.floor(x/2)];if(t>9000)continue;pen(g,P2(`M${x} ${t+10+R()*14}l${(R()-.5)*14} ${(R()-.5)*12}`),3.4,['#4f7de0','#ffffff','#2aa56a','#ffc531'][i%4]);}
  for(let k=0;k<3;k++){g.save();g.translate(jit(k,1)*5,k*1.6);surf(g,top,2);pen(g,new Path2D(),1);g.strokeStyle=BLY;g.lineWidth=k?2:7;g.stroke();g.restore();}
  barn(g,'KAGE',560,610,62,'#2b2a33',4);barn(g,'(ikke færdig)',905,590,28,'#8a7a66',8);
  // noget bor i jorden, og et barn har tegnet det
  g.save();g.translate(350,672);for(let k=0;k<3;k++)krads(g,-44,-28,36,32,BLY,4,k*30,6);g.fillStyle='#fff';ell(g,-14,-4,8,10);g.fill();ell(g,12,-6,8,10);g.fill();g.fillStyle='#e0483c';ell(g,-13,-3,3,4);g.fill();ell(g,13,-5,3,4);g.fill();g.restore();barn(g,'ikke vække',350,732,26,'#e0483c',14);},
 wall(g,I){papir(g,I);const{vw,vh,area,T,st}=I;g.strokeStyle='#ee8d8d';g.lineWidth=2;g.beginPath();g.moveTo(30,0);g.lineTo(30,vh);g.stroke();
  for(let y=area.t+40;y<vh;y+=190){g.fillStyle='#d8d2bd';ell(g,14,y,8,8);g.fill();g.fillStyle='#8f8874';g.beginPath();g.arc(14,y,8,2.6,5.6);g.fill();}
  g.strokeStyle='rgba(150,96,50,.32)';g.lineWidth=5;g.beginPath();g.ellipse(vw*.84,area.t+(vh-area.t-area.b)*.42,52,50,0,.3,5.9);g.stroke();g.lineWidth=1.5;g.beginPath();g.ellipse(vw*.84,area.t+(vh-area.t-area.b)*.42,46,44,0,0,7);g.stroke();},
 back(g,I){const{T,cam,st}=I,F=fr(I.calm?0:T),q=target(I);g.save();g.translate((cam.x-700)*.18,0);
  // solen bliver mindre og mindre glad
  const late=4-st.wleft,sx=440,sy=-40;g.fillStyle='#ffdf5a';const S=sk(ring(sx,sy,62,62),F*20,3,true);g.fill(S);krads(g,sx-40,sy-44,sx+40,sy+44,'#ffb52e',5,F,11);pen(g,S,4,'#e08a10');for(let i=0;i<12;i++){const a=i/12*TAU+jit(i+F,2)*.12;pen(g,P2(`M${sx+cos(a)*76} ${sy+sin(a)*76}L${sx+cos(a)*(98+i%2*14)} ${sy+sin(a)*(98+i%2*14)}`),5,'#ffb52e');}
  for(const s of[-1,1]){g.fillStyle=late>1?'#fff':BLY;ell(g,sx+s*22,sy-10,late>1?12:5,late>1?14:8);g.fill();if(late>1){pen(g,ellP(sx+s*22,sy-10,12,14),3);g.fillStyle=BLY;ell(g,sx+s*22+clamp((q.x-sx)/120,-5,5),sy-6,4,5);g.fill();}}pen(g,late>1?sk([[sx-30,sy+26],[sx-18,sy+14],[sx-8,sy+28],[sx+4,sy+14],[sx+16,sy+28],[sx+30,sy+14]],F,1):sk([[sx-26,sy+14],[sx,sy+24],[sx+26,sy+14]],F,2),4);
  // sky, hus
  pen(g,sk([[600,-40],[618,-74],[660,-82],[692,-104],[738,-84],[782,-74],[790,-38],[740,-22],[660,-24]],F*7,3,true),4,'#6fa6dd');
  const hs=(x,y)=>{pen(g,sk([[x,y],[x,y-90],[x+100,y-92],[x+100,y]],F,2),4);g.fillStyle='rgba(224,72,60,.3)';const t=sk([[x-16,y-88],[x+50,y-150],[x+118,y-90]],F+3,2);g.fill(t);pen(g,t,5,'#e0483c');pen(g,sk([[x+38,y],[x+38,y-46],[x+62,y-46],[x+62,y]],F+5,1.5),4);};hs(880,60);
  // familien. Den fjerde er der ingen, der har tegnet.
  const mand=(x,y,h,c,k)=>{pen(g,sk(ring(x,y-h,h*.2,h*.2,9),F+k,1.5,true),4,c);pen(g,sk([[x,y-h*.8],[x+2,y-h*.55],[x,y-h*.32]],F+k,1.5),4,c);pen(g,P2(`M${x-h*.24} ${y-h*.5+boil(T,k,2)}L${x} ${y-h*.64}L${x+h*.24} ${y-h*.52}M${x-h*.17} ${y}L${x} ${y-h*.33}L${x+h*.17} ${y}`),4,c);g.fillStyle=c;ell(g,x-h*.07,y-h*1.02,3,3);g.fill();ell(g,x+h*.07,y-h*1.02,3,3);g.fill();pen(g,P2(`M${x-h*.08} ${y-h*.93}Q${x} ${y-h*.85} ${x+h*.08} ${y-h*.93}`),3,c);};
  mand(385,300,120,'#4f7de0',1);mand(447,300,106,'#d63a4c',2);mand(502,300,74,'#2aa56a',3);barn(g,'mor',385,336,28,BLY,1);barn(g,'far',447,336,28,BLY,2);barn(g,'mig',504,336,28,BLY,3);
  {const x=1000+Math.min(3,late)*-12,y=440,h=150+late*26;for(let k=0;k<2;k++)krads(g,x-20,y-h,x+30,y,BLY,6,F*11+k*40,7);pen(g,P2(`M${x-10} ${y-h*.6}Q${x-60} ${y-h*.4} ${x-66} ${y-10}m0 0l-8 14m8 -14l0 16m0 -16l8 13`),5);g.fillStyle='#fff';ell(g,x-10,y-h*.86,10,13);g.fill();ell(g,x+16,y-h*.87,10,13);g.fill();g.fillStyle='#e0483c';ell(g,x-10+clamp((q.x-x)/90,-4,4),y-h*.85,4,5);g.fill();ell(g,x+16+clamp((q.x-x)/90,-4,4),y-h*.86,4,5);g.fill();barn(g,'ham der',x+2,y-h-16,34,'#e0483c',9);}
  // KAT, tegnet efter hukommelsen
  const cx=700,cy=300,B=sk([[610,540],[586,470],[600,400],[660,380],[740,380],[800,400],[816,470],[790,540]],F*13,4);g.fillStyle='#fffdf4';g.fill(B);krads(g,615,400,790,540,'#5a5666',5,F,13);pen(g,B,6);const H=sk([[602,310],[588,196],[640,232],[700,222],[760,232],[812,196],[798,310],[760,372],[700,384],[640,372]],F*17,4,true);g.fillStyle='#fffdf4';g.fill(H);krads(g,625,250,775,370,'#5a5666',5,F+4,13);pen(g,H,6);
  const er=[[650,290,34],[752,296,24]];if(late>2)er.push([704,246,15]);for(const[x,y,r]of er){const p=sk(ring(x,y,r,r),F+x,2.4,true);g.fillStyle='#ffe25a';g.fill(p);pen(g,p,5);const dx=clamp((q.x-x)/420,-1,1)*r*.45,dy=clamp((q.y-y)/420,-1,1)*r*.45;g.fillStyle=BLY;ell(g,x+dx,y+dy,r*.34,r*.42);g.fill();}
  pen(g,sk([[640,338],[664,356],[684,342],[704,358],[722,342],[742,356],[764,338]],F+2,2),5);pen(g,P2(`M598 330L520 ${318+F*2}M600 344L524 352M802 330L880 ${316+F*2}M800 344L874 354`),3);pen(g,sk([[806,500],[880,470],[860,400],[900,370]],F+8,4),12);
  barn(g,'KAT',838,250,40,BLY,5);pen(g,P2('M826 262L806 280M806 280l12 -2M806 280l2 -12'),4);
  if(!I.V.pr.some(o=>o.k==='tghaand')){g.restore();const h=HAND0(I);haand(g,h[0],h[1]+(I.calm?0:Math.max(0,sin(T*7))*5*(sin(T*.7)>0?1:0)),'tegn',sin(T*.8)*.02);}else g.restore();},
 over(g,I){const a=I.toWorld(-20,0).x,b=I.toWorld(I.vw+20,0).x,y=I.st.coffee,F=fr(I.T);g.fillStyle='rgba(140,188,244,.86)';g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.lineTo(b,y+400);g.lineTo(a,y+400);g.fill();for(let r=0;r<4;r++){const p=new Path2D();let i=0;for(let x=Math.floor(a/40)*40;x<=b+40;x+=20,i++)i?p.quadraticCurveTo(x-10,y+r*26+(i%2?-13:9)+jit(x+F,r)*5,x,y+r*26):p.moveTo(x,y+r*26);pen(g,p,r?3:5,r?'#4f7de0':'#234a9c');}},
 screen(g,I){const{vw,area,st,vh}=I,k=['Se på hinanden!','Pænere streger, tak','Hvor er skyggerne?','Ingen af jer ligner'][st.turn%4];g.save();g.translate(vw>700?vw*.3:vw*.29,area.t+(vh-area.t-area.b)*.17);g.rotate(-.05);barn(g,k,0,0,vw>700?26:21,'#d2202f',st.turn+2);pen(g,P2('M-70 10Q0 4 74 11'),2.5,'#d2202f');g.restore();},
 pot(g,kind,o,I){const F=fr(o.t),c=FARV[kind]||'#888',dir=cos(rad(o.ang))>=0?1:-1,m=o.mood;g.save();if(o.tilt)g.rotate(o.tilt);const sq=o.sq||0;g.scale(1+sq*.14,1-sq*.14);
  krads(g,-14,-1,40,7,'rgba(43,42,51,.45)',2,3,6);
  pen(g,sk(ring(-dir*26,-25,11,13,8),F+4,1,true),4);
  g.save();g.translate(0,-25);g.rotate(-rad(o.ang));const T0=sk([[8,-9],[26,-6],[44,-6],[44,5],[26,6],[8,9]],F+2,.9,true);g.fillStyle='#fffdf4';g.fill(T0);g.fillStyle=SIDE[o.side];g.fillRect(32,-5,11,9);pen(g,T0,3.4);g.restore();
  const B=sk(kind==='tove'?[[-18,-48],[18,-48],[20,-2],[-20,-2]].flatMap((q,i,a)=>[q,[(q[0]+a[(i+1)%4][0])/2,(q[1]+a[(i+1)%4][1])/2]]):kind==='earl'?ring(0,-26,24,25):kind==='matcha'?ring(0,-20,28,19):ring(0,-24,25,23),F*7+1,1.3,true);g.fillStyle='#fffdf4';g.fill(B);g.save();g.globalAlpha=.62;g.fillStyle=c;g.fill(B);g.restore();g.save();g.clip(B);krads(g,-22,-46,24,-2,'rgba(255,255,255,.5)',2.4,F,9);g.restore();pen(g,B,3.6);cracks(g,o.hp,-24,BLY);
  g.save();g.translate(0,-(o.lid||0)*15);const top=kind==='matcha'?-39:-48;pen(g,sk([[-13,top],[0,top-5],[13,top]],F+6,.8),4);g.fillStyle=c;const K=sk(ring(0,top-9,5,5,7),F+7,.6,true);g.fill(K);pen(g,K,3);g.restore();
  const ex=dir*4;g.fillStyle='#fff';for(const s of[-1,1]){const E=sk(ring(ex+s*8.5,-29,s>0?8.6:6.8,m==='o'?10:8,7),F+s,.5,true);g.fillStyle='#fff';g.fill(E);pen(g,E,2.2);g.fillStyle=BLY;ell(g,ex+s*8+cos(rad(o.ang))*2.4,-29-sin(rad(o.ang))*2.4,2.9,3.4);g.fill();if(o.mad)pen(g,P2(`M${ex+s*3} -38L${ex+s*14} -43`),3);}
  if(m==='o')pen(g,sk(ring(ex,-14,4,5,7),F,.5,true),2.6);else pen(g,o.hp<.4?P2(`M${ex-7} -11Q${ex} -18 ${ex+7} -11`):P2(`M${ex-8} -17Q${ex} -8 ${ex+8} -17`),2.8);
  const mu=(I.st.wd.m||[])[o.i]||(kind==='earl'?1:0);if(mu===1){g.fillStyle=BLY;g.fill(P2(`M${ex} -21Q${ex+10} -27 ${ex+20} -17Q${ex+9} -14 ${ex} -18Q${ex-9} -14 ${ex-20} -17Q${ex-10} -27 ${ex} -21Z`));}else if(mu===2)pen(g,P2(`M${ex} -20q8 -5 12 1q4 5 8 -2q2 -5 -3 -5M${ex} -20q-8 -5 -12 1q-4 5 -8 -2q-2 -5 3 -5`),3);else if(mu===3){krads(g,ex-15,-17,ex+13,-3,'#7a4a2a',3,F,4);pen(g,P2(`M${ex-6} -15Q${ex} -10 ${ex+6} -15`),2.6,'#fff');}
  if(o.cosy>0){pen(g,sk([[-24,-3],[-8,1],[8,-2],[24,-3]],F,1),6,SIDE[o.side]);pen(g,sk([[-22,2],[0,5],[22,2]],F,1),2);}g.restore();},
 ammo(g,o,I){const F=fr(I.T),c=o.k==='te'?'#a8602a':o.k==='kage'?'#d99a3e':null;if(!c)return false;const p=sk(ring(0,0,11,12,8),F*3,1.6,true);g.fillStyle='#fffdf4';g.fill(p);krads(g,-6,-9,8,9,c,4,F,4);pen(g,p,3.4);return true;},
 // arket rives af blokken og krølles
 trans(g,f,I,snap){const e=f*f;g.save();g.translate(I.vw*.5,-20);g.rotate(-e*.5);g.translate(-I.vw*.5+e*e*I.vw*.5,20-e*I.vh*1.25);g.fillStyle='rgba(30,14,44,.38)';g.fillRect(12,14,I.vw,I.vh);g.drawImage(snap,0,0,I.vw,I.vh);g.fillStyle='#fbf8ec';g.strokeStyle=BLY;g.lineWidth=2;g.beginPath();g.moveTo(I.vw+2,I.vh+2);for(let i=0;i<=16;i++)g.lineTo(I.vw*(1-i/16),I.vh-(i%2?8:20)-e*40*sin(i));g.lineTo(-2,I.vh+2);g.closePath();g.fill();g.stroke();if(f>.05){const c=Math.min(1,f*2.2)*I.vw*.7;g.fillStyle='#e6e0c9';g.beginPath();g.moveTo(I.vw-c,I.vh);g.lineTo(I.vw,I.vh-c);g.lineTo(I.vw-c*.8,I.vh-c*.8);g.closePath();g.fill();g.stroke();}g.restore();}};
SFX.tgkrads=({noise})=>{noise(.1,.16,3800,2400,0,'bandpass');noise(.08,.13,3000,4200,.07,'bandpass');};
SFX.tgvisk=({noise})=>{noise(.14,.3,900,500,0,'bandpass');};
SFX.tgklonk=({tone,noise})=>{tone(330,310,.7,.25,'triangle');tone(873,840,.5,.12,'sine');noise(.1,.5,2000,200);};

// =====================================================================================
//  SPEJL: hvem af jer er det egentlig, der står dér?
// =====================================================================================
PROJ.byt={step(w,o){const a=w.st.pl[0],b=w.st.pl[1];if(o.age===1){o.a=[a.x,a.y];o.b=[b.x,b.y];w.sfx('spbyt');w.say(700,330,'BYTTEDAG!','#fff');}
   if(o.age===36){const x=a.x,y=a.y;a.x=b.x;a.y=b.y;b.x=x;b.y=y;for(const i of[0,1]){const p=w.st.pl[i];p.vx=p.vy=0;p.ang=180-p.ang;if(p.fx.greb)w.setFx(i,'greb',null);}
     for(const p of w.st.pl)w.em('puff',{x:p.x,y:p.y-24,n:16,col:['#e8fbff','#8fe0f2','#ff9ad5'],sp:240,o:{sh:1,r:5}});w.em('shake',{n:6});w.sfx('spklir');}
   if(o.age>66)w.kill(o);},
  draw(g,o,I){if(!o.a||o.age>58)return;const f=clamp(o.age/36,0,1),e=f*f*(3-2*f),al=o.age>36?1-(o.age-36)/22:1;g.globalAlpha=al;[0,1].forEach(i=>{const A=i?o.b:o.a,B=i?o.a:o.b,h=i?-250:-130,c=SIDE[i],P=t=>[A[0]+(B[0]-A[0])*t,A[1]-24+(B[1]-A[1])*t+h*4*t*(1-t)];
    g.lineCap='round';for(const[cc,w]of[[INKC,17],[c,10]]){g.strokeStyle=cc;g.lineWidth=w;g.beginPath();for(let t=0;t<=e+.001;t+=.04)g.lineTo(...P(Math.min(t,e)));g.stroke();}
    const q=P(e),t2=P(Math.min(1,e+.05)),r=Math.atan2(t2[1]-q[1],t2[0]-q[0]);if(o.age<=36){g.save();g.translate(q[0],q[1]);g.save();g.rotate(o.age*.35*(i?-1:1));g.translate(0,24);drawPot(g,I.st.pl[i].pot,{ang:i?120:60,hp:1,side:i,t:I.T,mood:'o'});g.restore();g.restore();}});}};
const _sk=[];const skaar=(i,w,h)=>{let c=_sk[i];if(!c){c=_sk[i]=document.createElement('canvas');}if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const FAC=['#dff7fb','#a9dbe8','#79b9d6','#c9c6ef','#f0c5dd','#5b8fbf','#eefcff'];
WORLDS.spejl={n:'Spejlsalen',d:'Byttedag! Efter hvert skud bytter I plads med hinanden.',
 help:'Efter hvert skud bytter de to potter plads - med huller, udsigt og det hele. Graver du modstanderen ned, ender du selv i hullet. Tænk en tur frem, og hold øje med farven på dit navn.',
 tier:2,turns:4,
 rules:{hurt:skaan,after(w){{const[a,b]=w.st.pl;w.pr.push({k:'byt',age:0,x:(a.x+b.x)/2,y:360});};}},
 pal:{wall:'#3a1a5e',mot:'#5b2380',ice:'#dff7fb',ice2:'#ffffff',lay:[['#a9dbe8',50],['#79b9d6',36],['#c9c6ef',44]],sp:['#fff','#f0c5dd'],liq:{a:'#4a5a86',b:'rgba(150,176,214,.86)',c:'#3a4678',line:'#f2fbff'}},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{g.strokeStyle='#241038';g.lineWidth=9;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='#3a2456';for(let i=0;i<9;i++){const a=i/9*TAU+x,b=r+18+((i*37)%5)*9;g.beginPath();g.moveTo(x+cos(a)*r,y+sin(a)*r);g.lineTo(x+cos(a+.06)*(r+b)*.72,y+sin(a+.06)*(r+b)*.72);g.lineTo(x+cos(a-.03)*(r+b)*.86,y+sin(a-.03)*(r+b)*.86);g.stroke();}};g.__add=inkAdd('#eefcff','#241038',4);
  path(0);g.clip();const S=64,nx=19,ny=11,P=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([120+i*S+(j%2)*S/2+(R()-.5)*30,170+j*S+(R()-.5)*30]);
  const tri=(a,b,c)=>{const k=Math.floor(R()*FAC.length),p=polyP([a,b,c]);g.fillStyle=FAC[k];g.fill(p);const m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];g.fillStyle=shade(FAC[k],-.2);g.fill(polyP([b,c,m]));g.fillStyle=shade(FAC[k],.45);if(R()<.35)g.fill(polyP([a,m,[(a[0]+c[0])/2,(a[1]+c[1])/2]]));g.strokeStyle='#33224f';g.lineWidth=2.6;g.lineJoin='round';g.stroke(p);};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i,a=P[q],b=P[q+1],c=P[q+nx+1],d=P[q+nx+2];if(j%2){tri(a,b,d);tri(a,d,c);}else{tri(a,b,c);tri(b,d,c);}}
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=7;for(let i=0;i<13;i++){const x=200+R()*1000,y=430+R()*330;g.beginPath();g.moveTo(x,y);g.lineTo(x+26,y-44);g.moveTo(x+15,y+2);g.lineTo(x+30,y-24);g.stroke();}
  // ansigter i glasset, der ikke er jeres
  for(const[x,y,s]of[[330,640,1],[700,700,1.3],[1060,630,1]]){g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=.85;ink(g,P2('M-26 -8Q-26 -40 0 -40Q26 -40 26 -8Q24 26 0 34Q-24 26 -26 -8Z'),'#8db8d4',{lw:2.4,s:12,mid:true});g.fillStyle='#241038';ell(g,-10,-8,6,8);g.fill();ell(g,10,-8,6,8);g.fill();ell(g,0,17,6,10);g.fill();g.restore();}
  surf(g,top,7);g.strokeStyle='#ffd76a';g.lineWidth=15;g.stroke();surf(g,top,13);g.strokeStyle='#b9832a';g.lineWidth=4;g.stroke();surf(g,top,0);g.strokeStyle='#241038';g.lineWidth=8;g.stroke();},
 wall(g,I){const{vw,vh,area}=I,t=I.calm?0:I.T,cx=vw/2,cy=area.t+(vh-area.t-area.b)*.43,RM=Math.sqrt(vw*vw+vh*vh)*.62;g.fillStyle='#2a1248';g.fillRect(0,0,vw,vh);const N=12;
  const C=[['#5c1f7a','#2f3f9c'],['#8c2468','#4a2a90'],['#23688c','#3b1f70'],['#a03a5c','#5c1f7a'],['#2c7f86','#33307f'],['#7a2c8c','#a03a5c'],['#2f3f9c','#23688c']];
  g.lineJoin='round';for(let j=6;j>=0;j--){const r1=RM*Math.pow((j+1)/7,1.25)*(1+.05*sin(t*.7+j)),r0=r1*(.42+.12*sin(t*.5+j*1.7)),ro=(j%2?1:-1)*t*.055+j*.4,tw=.5+.3*sin(t*.4+j*2.1);for(let c=0;c<2;c++){g.fillStyle=C[(j+Math.floor(t/7))%7][c];g.beginPath();for(let i=0;i<N;i++)for(const m of[-1,1]){const a=ro+(i+(c?.5:0))/N*TAU,b=m*Math.PI/N*(c?1:1.02);g.moveTo(cx+cos(a)*r0,cy+sin(a)*r0);g.lineTo(cx+cos(a+b*tw)*(r0+r1)*.56,cy+sin(a+b*tw)*(r0+r1)*.56);g.lineTo(cx+cos(a+b)*r1,cy+sin(a+b)*r1);g.lineTo(cx+cos(a)*r1*.94,cy+sin(a)*r1*.94);g.closePath();}g.fill();g.strokeStyle='#1c0a34';g.lineWidth=1+j*.35;g.stroke();}}
  // krans af øjne, som alle ser på den, der har tur
  const q=target(I),re=Math.min(vw*.4,(vh-area.t-area.b)*.34),w=[],ir=[],pu=[],A=new Path2D(),B=new Path2D(),D=new Path2D();const bl=(t%5)<.16;for(let i=0;i<N;i++){const a=-t*.05+i/N*TAU,x=cx+cos(a)*re,y=cy+sin(a)*re*1.0,s=15+4*sin(t+i),h=bl&&i%3===0?.1:1,k=I.toWorld(x,y),dx=q.x-k.x,dy=q.y-k.y,l=Math.sqrt(dx*dx+dy*dy)||1,px=x+dx/l*s*.42,py=y+dy/l*s*.2;A.moveTo(x-s*1.35,y);A.quadraticCurveTo(x,y-s*1.35*h,x+s*1.35,y);A.quadraticCurveTo(x,y+s*1.35*h,x-s*1.35,y);if(h>.5){B.moveTo(px+s*.5,py);B.arc(px,py,s*.5,0,7);D.moveTo(px+s*.24,py);D.arc(px,py,s*.24,0,7);}}
  g.strokeStyle='#1c0a34';g.lineWidth=6;g.stroke(A);g.fillStyle='#f4e9ff';g.fill(A);g.fillStyle='#e2b23a';g.fill(B);g.fillStyle='#1c0a34';g.fill(D);},
 screen(g,I){const{vw,vh,area,T}=I,h=vh-area.t-area.b,D=I.dpr,cvs=g.canvas,k=vw>700?1.35:1;
  // tre skår, der viser salen spejlvendt og alt for tæt på
  const sh=[[[0,area.t+h*.1],[92*k,area.t+h*.13],[70*k,area.t+h*.31],[0,area.t+h*.36]],[[vw,area.t+h*.33],[vw-86*k,area.t+h*.36],[vw-64*k,area.t+h*.52],[vw,area.t+h*.55]]];
  sh.forEach((s,i)=>{const m=I.toWorld(0,0),z=I.cam.z,p=I.st.pl[i?0:1],px=(p.x-m.x)*z,py=(p.y-30-m.y)*z,x0=i?vw-86*k:0,y0=s[0][1],w=92*k,H=h*.26,P=polyP(s),sw=I.calm?0:sin(T*.9+i*2)*10,q=.72;
    g.save();g.strokeStyle='#ffd76a';g.lineWidth=11;g.lineJoin='round';g.strokeStyle=INKC;g.stroke(P);g.clip(P);g.fillStyle='#2a1248';g.fillRect(x0,y0-20,w,H+40);const ww=w*q,hh=H*q,sx=clamp(px-ww/2+sw,0,vw-ww),sy=clamp(py-hh*.6,0,vh-hh);g.translate(x0+w,y0);g.scale(-1,1);const M=skaar(i,Math.ceil(ww*1.5),Math.ceil(hh*1.5));M.n=(M.n||0)+1;const per=M.per||8;if(M.n<2||M.n%per===(i*per>>1)){const t0=performance.now();M.getContext('2d').drawImage(cvs,sx*D,sy*D,ww*D,hh*D,0,0,M.width,M.height);M.per=performance.now()-t0>7?80:8;}g.drawImage(M,0,0,w,H);g.fillStyle='rgba(190,240,255,.16)';g.fillRect(0,0,w,H);g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(w*.2,0);g.lineTo(w*.34,0);g.lineTo(w*.06,H);g.lineTo(-w*.06,H);g.fill();g.restore();g.save();g.lineJoin='round';g.strokeStyle='#ffd76a';g.lineWidth=5;g.stroke(P);g.strokeStyle=INKC;g.lineWidth=1.6;g.stroke(P);g.restore();});},
 pot(g,kind,o,I){const t=I.calm?0:I.T,w=sin(t*1.5+o.i*3)*.16;if(I.V.pr.some(q=>q.k==='byt'&&q.age>2&&q.age<36))return;
  // spejlbilledet under fødderne lever sit eget liv
  g.save();g.beginPath();g.rect(-60,1,120,46);g.clip();g.scale(1-w*.6,-.8-w*.3);g.globalAlpha=.8;drawPot(g,kind,{...o,mood:'n',mad:false,lid:0,ang:90+sin(t*1.1+o.i)*60,cosy:0});g.globalAlpha=1;g.fillStyle='#fff';ell(g,-8,-29,7,8);g.fill();ell(g,8,-29,7,8);g.fill();g.fillStyle='#d1123f';ell(g,-8,-27,2.6,4);g.fill();ell(g,8,-27,2.6,4);g.fill();ink(g,P2('M-14 -19Q0 -2 14 -19Q0 -13 -14 -19Z'),'#fff',{lw:1.8,s:0,hi:0});inkLine(g,P2('M-7 -16v5M0 -15v6M7 -16v5'),1.3);g.restore();
  ink(g,ellP(0,-30,41,45),'#e0a93a',{lw:2.6,s:5});ink(g,ellP(0,-30,34,38),'#f2ecff',{lw:2,s:0,hi:0});g.save();g.clip(ellP(0,-30,33,37));g.fillStyle='#d6c9f4';g.fill(P2('M-6 -80L34 -80V20L-30 20Z'));g.restore();
  g.save();g.scale(1+w,1-w);const c=SIDE[o.side];drawPot(g,kind,o);g.globalAlpha=.5;g.fillStyle='#fff';g.beginPath();g.moveTo(-15,-38);g.lineTo(-7,-43);g.lineTo(-13,-12);g.lineTo(-19,-16);g.fill();g.globalAlpha=1;g.restore();
  // holdfarvet krone, så man altid kan se, hvem man er
  g.save();g.translate(0,-77);g.scale(1.25,1.25);ink(g,P2('M-13 6V-6L-6.5 0L0 -9L6.5 0L13 -6V6Z'),c,{lw:2.2,s:4});g.restore();},
 // billedet splintrer
 trans(g,f,I,snap){const nx=4,ny=7,w=I.vw/nx,h=I.vh/ny,k=snap.width/I.vw,e=Math.pow(f,1.8);if(f>=1)return;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)for(let t=0;t<2;t++){const n=j*nx+i+t*.5,cx=(i+.5)*w,cy=(j+.5)*h;g.save();g.translate(cx+(cx-I.vw/2)*e*1.5,cy+(cy-I.vh/2)*e*.8+e*e*I.vh*.7);g.rotate((jit(n,1)*4)*e);const q=1-e*.45;g.scale(q*(1-e*.5),q);g.beginPath();if(t){g.moveTo(-w/2-1,-h/2-1);g.lineTo(w/2+1,-h/2-1);g.lineTo(w/2+1,h/2+1);}else{g.moveTo(-w/2-1,-h/2-1);g.lineTo(-w/2-1,h/2+1);g.lineTo(w/2+1,h/2+1);}g.closePath();g.save();g.clip();g.drawImage(snap,i*w*k,j*h*k,w*k,h*k,-w/2-1,-h/2-1,w+2,h+2);g.restore();if(f>.02){g.strokeStyle=INKC;g.lineWidth=5;g.stroke();g.strokeStyle='#dff7fb';g.lineWidth=2;g.stroke();}g.restore();}}};
SFX.spbyt=({tone})=>{for(let i=0;i<8;i++){tone(300+i*90,380+i*90,.12,.09,'triangle',i*.06);tone(1100-i*90,1000-i*90,.12,.07,'sine',i*.06);}};
SFX.spklir=({tone,noise})=>{for(let i=0;i<9;i++)tone(2200+((i*811)%2600),1900,.16,.05,'sine',i*.02);noise(.2,.2,7000,3000,0,'highpass');};

// =====================================================================================
//  NUL: resten af virkeligheden er ikke kommet endnu
// =====================================================================================
const LOFT=-20;
const TYN={let:{n:'LET',k:.45,a:1,t:'Skud falder langsomt'},tung:{n:'TUNG',k:1.75,a:3,t:'Skud falder hurtigt'},op:{n:'OPAD',k:-.55,up:1,a:2,t:'Op til loftet, så ned'},ost:{n:'MOD HØJRE',k:.7,sx:.5,a:2,t:'Skud falder til højre'},vest:{n:'MOD VENSTRE',k:.7,sx:-.5,a:2,t:'Skud falder til venstre'},nul:{n:'NÆSTEN INGEN',k:.14,a:1,t:'Lige ud - til en start'}};
const vaelg=w=>{const d=w.st.wd,k=Object.keys(TYN).filter(q=>q!==d.g);d.g=k[Math.floor(rnd(w.st)*k.length)];};
function checker(g,x,y,w,h,s=20,a='#e23fc0',b='#1b1226'){g.fillStyle=b;g.fillRect(x,y,w,h);g.fillStyle=a;g.beginPath();for(let j=0;j*s<h;j++)for(let i=j%2;i*s<w;i+=2)g.rect(x+i*s,y+j*s,Math.min(s,w-i*s),Math.min(s,h-j*s));g.fill();}
const FEJL=(st)=>{const a=st.pl[0].name,b=st.pl[1].name;return['Katten blev ikke fundet. Den er her alligevel.',a+' er kun en pladsholder. Bliv ikke knyttet.','Der er én for meget i dette rum.','Bunden mangler. Lad være med at kigge ned.','Denne besked var til '+b+'. Sig ikke noget.','Kunne ikke slette noget. Det bad om at blive.','Kagen er udsolgt. Vi har stillet noget andet.','Virkeligheden svarer ikke. Den har bare ikke lyst.','Mening mangler. Fortsæt som normalt.','Baggrunden er på vej. Det siger den altid.','Skygge fundet. Ejeren mangler.','Døren burde ikke være der. Den ved det godt.'];};
function seddel(g,t,x,y,rot,k){g.save();g.translate(x,y);g.rotate(rot);g.font='800 34px Figtree,sans-serif';const L=[];let l='';for(const o of t.split(' ')){if(g.measureText(l+' '+o).width>330){L.push(l);l=o;}else l=l?l+' '+o:o;}L.push(l);const h=L.length*36+58,c=['#ffe25a','#ffd0dc','#bdeee0'][k%3];ink(g,polyP([[-185,-h/2],[178,-h/2+7],[186,h/2-20],[158,h/2],[-180,h/2-5]]),c,{lw:4,s:12});ink(g,P2(`M158 ${h/2}L156 ${h/2-24}L186 ${h/2-20}Z`),shade(c,-.2),{lw:3,s:0,hi:0});g.save();g.translate(-10,-h/2);g.rotate(.06);g.fillStyle='rgba(180,190,205,.85)';g.fillRect(-46,-14,92,26);g.restore();txt(g,['HOV','ØV','NÅ'][k%3],-160,-h/2+38,24,'#b3122f',{al:'left',ff:'Shrikhand,serif',f:'400 '});L.forEach((q,i)=>txt(g,q,-160,-h/2+72+i*36,34,INKC,{al:'left',f:'800 '}));g.restore();}
function pil(g,m,s){g.save();if(m.sx)g.rotate(m.sx>0?-Math.PI/2:Math.PI/2);else if(m.up)g.rotate(Math.PI);ink(g,P2(`M${-s*.24} ${-s*.6}H${s*.24}V${s*.06}H${s*.56}L0 ${s*.66}L${-s*.56} ${s*.06}H${-s*.24}Z`),'#ffc531',{lw:2.6,s:s*.18});g.restore();}
const KATP='M500 800C490 520 560 430 610 392C560 360 566 300 578 250L572 122Q600 122 652 176Q700 164 748 176Q800 122 828 122L822 250C834 300 840 360 790 392C840 430 910 520 900 800Z';
WORLDS.nul={noFlame:1,n:'Virkeligheden mangler',d:'Tyngdekraften er ny i hver tur. Se på pilen, før du skyder.',
 help:'Kulisserne er ikke kommet, og tyngdekraften trækkes på ny efter hvert skud: let, tung, mod siden, næsten ingen - eller opad. Falder skud opad, rammer de loftet og kommer ned igen. Skiltet øverst viser, hvad der gælder i din tur, og sigtelinjen er altid ærlig.',
 tier:3,turns:4,noCat:1,noLiquid:1,
 rules:{enter(w){w.st.wd={};vaelg(w);},
  pro(w,o){const m=TYN[w.st.wd.g];if(!m)return;const f=(o.k==='espresso'?.45:o.slow||1)*GRAV*DT;let k=m.k;if(k<.2&&o.age>210)k=1;if(m.up){if(o.tur)k=1;else if(o.y<LOFT){o.tur=1;o.vy=Math.abs(o.vy)*.2+30;k=1;if(!o.probe)w.em('loft',{x:o.x});}}o.vy+=f*(k-1);if(m.sx)o.vx+=f*m.sx;},
  after(w){vaelg(w);w.pr.push({k:'nulskift',age:0,x:(w.st.pl[0].x+w.st.pl[1].x)/2,y:400});}},
 pal:{wall:'#eef0f3',mot:'#d6dbe4',ice:'#e9edf2',ice2:'#fff',lay:[['#b9c6d8',50],['#e23fc0',40],['#8fa3bd',50]],sp:['#1b1226','#e23fc0'],liq:{a:'#ccc',b:'#ccc',c:'#aaa',line:'#222'}},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{g.strokeStyle='#1b1226';g.lineWidth=8;const s=16;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle='#e23fc0';for(let i=0;i<12;i++){const a=i/12*TAU;g.fillRect(Math.round((x+cos(a)*(r+8))/s)*s,Math.round((y+sin(a)*(r+8))/s)*s,i%2?s:8,8);}};g.__add=(g,x,y,r)=>{g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.lineWidth=7;g.strokeStyle='#1b1226';g.stroke();checker(g,x-r,y-r,r*2,r*2,12,'#ffffff','#9fb0c8');g.restore();};
  path(0);g.save();g.clip();const S=36,ph=[R()*9,R()*9,R()*9];for(let y=144;y<820;y+=S)for(let x=144;x<1260;x+=S){const v=sin(x*.0125+ph[0])+sin(y*.017+ph[1]+x*.006)+sin((x-y)*.009+ph[2]);
    if(v>1.05)checker(g,x,y,S+.5,S+.5,S/2);
    else if(v>-.15){g.fillStyle=((x+y)/S)%2?'#c3d0e0':'#d7e1ec';g.fillRect(x,y,S+.5,S+.5);g.strokeStyle='#33507c';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y+S);g.lineTo(x,y);g.lineTo(x+S,y);g.moveTo(x,y);g.lineTo(x+S,y+S);g.stroke();}
    else if(v>-.75){const k=((x+y)/S)%2;g.fillStyle=k?'#8c96a8':'#a9b3c4';g.fillRect(x,y,S+.5,S+.5);if(k)txt(g,'ABCDEFGH'[Math.floor((y-144)/S)%8]+Math.floor((x-144)/S),x+S/2,y+S/2+5,13,'#2a3348');}
    else if((x/S+y/S*3)%7<1){g.fillStyle='#1b1226';g.fillRect(x+S*.2,y+S*.3,S*.6,S*.4);}} // resten er rigtig kage, der har overlevet
  txt(g,'KAGE_ENDELIG_ENDELIG_2',700,664,42,'#fff',{o:'#1b1226',lw:10});txt(g,'(erstattes senere)',700,704,28,'#ffe25a',{o:'#1b1226',lw:8});surf(g,top,8);g.strokeStyle='#ffffff';g.lineWidth=7;g.stroke();surf(g,top,0);g.strokeStyle='#1b1226';g.lineWidth=9;g.stroke();g.restore();
  // hjørnepunkter, som om nogen stadig redigerer
  g.fillStyle='#fff';g.strokeStyle='#1b1226';g.lineWidth=2.5;for(let x=190;x<1220;x+=74){const t=top[Math.floor(x/2)];if(t>780)continue;g.beginPath();g.rect(x-5,t-1,10,10);g.fill();g.stroke();}},
 wall(g,I){const{vw,vh,area,cam,T}=I,h=vh-area.t-area.b;g.fillStyle='#f3f4f6';g.fillRect(0,0,vw,vh);
  const hy=area.t+h*.56,ox=(cam.x-700)*cam.z*.2;g.strokeStyle='#a9b7ca';g.lineWidth=1.4;g.beginPath();for(let i=-16;i<=16;i++){g.moveTo(vw/2-ox+i*14,hy);g.lineTo(vw/2-ox+i*150,vh);}for(let i=0;i<12;i++){const y=hy+Math.pow(i/11,2)*(vh-hy);g.moveTo(0,y);g.lineTo(vw,y);}g.stroke();
  // en flig himmel, der nåede frem - og et sort hul, hvor resten skulle være
  g.save();const sx=vw*.06,sy=area.t+h*.32,sw=vw*.3,shh=h*.19;ink(g,rrP(sx,sy,sw,shh,0),'#8fc4e0',{lw:2.6,s:0,hi:0});g.beginPath();g.rect(sx,sy,sw,shh);g.clip();for(const[x,y,a]of[[.3,.4,.3],[.8,.66,.26]]){const X=sx+x*sw+sin(T*.2+x*9)*8,Y=sy+y*shh,q=a*sw;patch(g,blobP([[X-q,Y+6],[X-q*.5,Y-q*.35],[X,Y-q*.5],[X+q*.6,Y-q*.3],[X+q,Y+6]]),'#fff3dc','#7a6a70',1.6);}g.restore();
  checker(g,vw*.72,area.t+h*.36,vw*.28,h*.13,vw*.035);g.strokeStyle='#1b1226';g.lineWidth=2.6;g.strokeRect(vw*.72,area.t+h*.36,vw*.28+4,h*.13);},
 back(g,I){const{T,cam,st}=I,t=I.calm?0:T,late=4-st.wleft,q=target(I),m=TYN[st.wd.g]||TYN.let;g.save();g.translate((cam.x-700)*.18,0);
  // svævende ting
  spr(g,'nuDoer',1010,300+sin(t*.7)*14,130,230,d=>{ink(d,P2('M-46 -98H46V100H-46Z'),'#b8713d',{lw:4,s:14,mid:true});ink(d,P2('M-34 -86H34V92H-34Z'),'#120a1c',{lw:3,s:0,hi:0});ink(d,P2('M-34 -86L8 -72V104L-34 92Z'),'#d9864a',{lw:3.4,s:10,mid:true});inkLine(d,P2('M-24 -66L0 -58V0L-24 -4ZM-24 14L0 20V84L-24 76Z'),2);d.fillStyle='#ffc531';ell(d,2,14,4,4);d.fill();});
  if((T%8)>5){const u=Math.min(1,(T%8-5)*2,(8-T%8)*2);g.fillStyle='#fff';ell(g,1030,268+sin(t*.7)*14,5,7*u);g.fill();ell(g,1040,268+sin(t*.7)*14,4,7*u);g.fill();}
  g.save();g.translate(930,20+sin(t*.6+2)*16);g.rotate(sin(t*.3)*.3+.3);spr(g,'nuStol',0,0,150,190,d=>{ink(d,P2('M-44 -84H-28V4H40V20H36V84H22V22H-26V84H-42Z'),'#c4453a',{lw:3.6,s:7,mid:true});inkLine(d,P2('M-42 -60H-30M-42 -40H-30'),2);});g.restore();
  // KATTEN: omrids fundet, indhold mangler
  const K=P2(KATP);g.save();g.clip(K);checker(g,480,110,440,720,44);if(late>1){g.fillStyle='#1b1226';g.globalAlpha=.55;g.fillRect(480,110,440,720);g.globalAlpha=1;}g.restore();inkLine(g,K,6,'#1b1226');
  const OJ=[[648,272,28],[752,272,28],[700,222,13],[612,330,12],[790,336,14],[668,346,16],[738,352,11],[700,430,24],[630,470,15],[776,462,18],[690,520,13],[600,560,20],[812,556,17]],n=Math.min(OJ.length,2+late*4);for(let i=0;i<n;i++){const[x,y,r]=OJ[i],b=((T*1.0+i*1.37)%4.6)<.15;if(b){inkLine(g,P2(`M${x-r} ${y}H${x+r}`),5,'#fff');continue;}ink(g,ellP(x,y,r,r*.92),'#fff',{lw:3.4,s:r*.3,hi:0});g.fillStyle=INKC;ell(g,x+clamp((q.x-x)/400,-1,1)*r*.5,y+clamp((q.y-y)/400,-1,1)*r*.4,r*.26,r*.6);g.fill();}
  if(late<2)txt(g,'kat.mangler',700,204,25,'#fff',{o:'#1b1226',lw:9});
  // to beskeder ad gangen
  const F=FEJL(st),big=I.vw>700,z=I.cam.z,N=I.toWorld(big?I.vw*.2:98,I.area.t+(big?170:124)),ss=(big?.72:.5)/z;g.save();g.translate(-(cam.x-700)*.18,0);g.translate(N.x,N.y);g.scale(ss,ss);seddel(g,F[(st.turn*5+st.round*3)%F.length],0,0,-.05+sin(t*.5)*.02,st.turn);g.restore();
  g.restore();
  // tyngdekraften som rigtige pile i luften
  if(!m.up||1){const a=I.toWorld(0,I.area.t),b=I.toWorld(I.vw,I.vh-I.area.b),v=(m.up?-1:1)*(m.a*46),dx=m.sx?Math.sign(m.sx)*70:0;g.save();g.globalAlpha=.5;g.strokeStyle='#33507c';g.fillStyle='#33507c';g.lineWidth=5;g.lineCap='round';for(let i=0;i<14;i++){const H=b.y-a.y,Wd=b.x-a.x,x=a.x+((((i*.271)%1)*Wd+t*dx)%Wd+Wd)%Wd,y=a.y+((((i*.618)%1)*H+(dx?t*18:t*v))%H+H)%H,r=dx?(dx>0?-Math.PI/2:Math.PI/2):m.up?Math.PI:0,l=14+m.a*8;g.save();g.translate(x,y);g.rotate(r);g.beginPath();g.moveTo(0,-l);g.lineTo(0,l);g.moveTo(-9,l-10);g.lineTo(0,l);g.lineTo(9,l-10);g.stroke();g.restore();}g.restore();}
  if(m.up){const a=I.toWorld(-10,0).x,b=I.toWorld(I.vw+10,0).x;checker(g,Math.floor(a/60)*60,LOFT-46,b-a+120,30,15,'#ffffff','#6f829e');g.strokeStyle='#1b1226';g.lineWidth=5;g.beginPath();g.moveTo(a,LOFT-14);g.lineTo(b,LOFT-14);g.stroke();txt(g,'loft (låner vi bare)',830,LOFT+22,28,'#1b1226');}},
 over(g,I){const{T,st}=I,a=I.toWorld(-20,0).x,b=I.toWorld(I.vw+20,0).x,y=st.coffee,t=I.calm?0:T;
  g.fillStyle='#ffd21f';g.fillRect(a,y,b-a,26);g.fillStyle='#1b1226';g.beginPath();for(let x=Math.floor(a/60)*60-60;x<b;x+=60){const o=(t*12)%60;g.moveTo(x+o,y+24);g.lineTo(x+o+30,y+24);g.lineTo(x+o+56,y);g.lineTo(x+o+26,y);g.closePath();}g.fill();g.fillStyle='#1b1226';g.fillRect(a,y+24,b-a,500);g.fillRect(a,y-4,b-a,6);txt(g,'her skulle være kaffe',clamp(700,a+250,b-250),y+52,28,'#ffd21f');
  // en andens markør
  const p=st.pl[(st.turn+1)%2],s=T%7,k=clamp(s-1,0,1)*clamp(6.6-s,0,1),hx=I.cam.x+sin(t*.8)*230,hy=250+sin(t*1.3)*120,cx=hx+(p.x+16-hx)*k,cy=hy+(p.y-30-hy)*k,z=.62/I.cam.z;
  if(k>.98){g.save();g.strokeStyle='#e23fc0';g.lineWidth=3*z;g.setLineDash([8*z,6*z]);g.lineDashOffset=-t*20;g.strokeRect(p.x-36,p.y-64,72,72);g.restore();}
  g.save();g.translate(cx,cy);g.scale(z*(k>.98&&s%1<.15?.84:1),z*(k>.98&&s%1<.15?.84:1));ink(g,P2('M0 0V44L11 34L18 51L26 47L19 31H34Z'),'#e23fc0',{lw:3.4,s:6});{const L=cx>I.cam.x?-96:26;ink(g,rrP(L,50,100,32,5),'#7d1f6b',{lw:3,s:5,hi:0});txt(g,['ikke dig','ukendt','mig','???'][st.turn%4],L+50,73,22,'#fff');}g.restore();},
 screen(g,I){const{vw,area,st,T}=I,m=TYN[st.wd.g]||TYN.let,x=vw>700?14:8,y=area.t+(vw>700?14:8),w=206;g.save();g.translate(x,y);g.fillStyle=INKC;g.beginPath();g.roundRect(4,5,w,56,8);g.fill();g.fillStyle='#14203f';g.strokeStyle='#fff6e4';g.lineWidth=2.6;g.beginPath();g.roundRect(0,0,w,56,8);g.fill();g.stroke();g.save();g.translate(30,28+(I.calm?0:sin(T*4)*3));pil(g,m,27);g.restore();txt(g,m.n,56,25,21,'#ffc531',{al:'left',max:142});txt(g,m.t,56,46,17,'#fff',{al:'left',f:'700 ',max:142});g.restore();},
 onEvent(e,V){if(e.k==='loft'&&typeof puff==='function')puff(e.x,LOFT,12,['#6f829e','#fff'],140,{r:4});},
 // T-positur, ingen tekstur, og ansigtet sidder ikke helt fast
 pot(g,kind,o,I){const dir=cos(rad(o.ang))>=0?1:-1,c={kamille:'#dfe6f7',earl:'#b3263c',kurt:'#d9793c',matcha:'#5d7a5e',chai:'#1ab5b0',tove:'#aab6c4'}[kind]||'#aaa',s=SIDE[o.side],t=I.calm?0:o.t;castShadow(g,0,0,40,40);
  g.save();if(o.tilt)g.rotate(o.tilt);g.translate(0,-3+sin(t*2)*1.5);
  // arme lige ud
  for(const d of[-1,1]){tube(g,`M${d*18} -27H${d*44}`,8,'#c5ccd8',2.2);ink(g,ellP(d*48,-27,6,5.4),s,{lw:2.2,s:3});}
  g.save();g.translate(0,-25);g.rotate(-rad(o.ang));ink(g,P2('M10 -8L44 -6V6L10 9Z'),c,{lw:2.6,s:6,mid:true});ink(g,P2('M36 -8H46V8H36Z'),s,{lw:2.2,s:4});g.restore();
  const B=kind==='tove'?P2('M-18 -47H18V-1H-18Z'):P2('M-14 -47L12 -48L25 -34L27 -16L15 -1H-15L-27 -15L-24 -35Z');ink(g,B,c,{lw:2.8,s:0,hi:0});g.save();g.clip(B);g.fillStyle=shade(c,-.16);g.fill(P2('M4 -50L10 -24L2 2H30V-50Z'));g.fillStyle=shade(c,-.36);g.fill(P2('M14 -50L19 -24L12 2H34V-50Z'));checker(g,-28,-15,56,18,7);g.restore();inkLine(g,B,2.8);cracks(g,o.hp,-26);
  g.save();g.translate(0,-49-(o.lid||0)*14);ink(g,P2('M-13 2L-9 -4H9L13 2Z'),c,{lw:2.4,s:3});ink(g,P2('M-4 -5L0 -12L5 -5Z'),s,{lw:2.2,s:2,hi:0});g.restore();
  // ansigt på en løs plade
  const fx=dir*5+sin(t*1.7)*2.5,fy=-30+cos(t*1.3)*2;g.save();g.translate(fx,fy);for(const e of[-1,1]){ink(g,ellP(e*8,0,o.mood==='o'?7:5.6,o.mood==='o'?8:6.4),'#fff',{lw:2,s:0,hi:0});g.fillStyle=INKC;ell(g,e*8+cos(rad(o.ang))*2.2,-sin(rad(o.ang))*2.2,2.4,2.8);g.fill();if(o.mad)inkLine(g,P2(`M${e*3} -7L${e*13} -11`),2.6);}inkLine(g,P2(o.mood==='o'?'M-5 13H5V19H-5Z':'M-6 13H6'),2.6);g.restore();
  if(o.cosy>0)ink(g,P2('M-22 -7L22 -7L20 -1H-20Z'),s,{lw:2,s:2,hi:0});g.restore();},
 ammo(g,o,I){if(o.k!=='te'&&o.k!=='kage')return false;g.save();const q=P2('M-10 -10H10V10H-10Z');checker(g,-10,-10,20,20,10);inkLine(g,q,3);g.restore();return true;},
 // virkeligheden hentes væk, klods for klods
 trans(g,f,I,snap){const nx=9,ny=16,w=I.vw/nx,h=I.vh/ny,k=snap.width/I.vw;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const d=(jit(j*nx+i,3)+.5)*.6+ (1-j/ny)*.22,q=(f-d)/.16;if(q>=1)continue;if(q<=0)g.drawImage(snap,i*w*k,j*h*k,w*k,h*k,i*w,j*h,w+1,h+1);else if(q<.5)checker(g,i*w,j*h,w+1,h+1,w/2);else{g.strokeStyle='#33507c';g.lineWidth=1.5;g.strokeRect(i*w,j*h,w,h);g.beginPath();g.moveTo(i*w,j*h);g.lineTo(i*w+w,j*h+h);g.stroke();}}}};
PROJ.nulskift={step(w,o){if(o.age===1){const m=TYN[w.st.wd.g];w.sfx('nulskift');w.em('toast',{t:'Ny tyngdekraft: '+m.n});}if(o.age>26)w.kill(o);},draw(){}};
SFX.nulskift=({tone})=>{for(let i=0;i<6;i++)tone([220,440,175,660,110,330][i],[220,440,175,660,110,330][i],.05,.09,'square',i*.055);};
}
