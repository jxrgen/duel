// ===== VERDENER C: knogle, tegning, spejl, nul - stille, slidte steder. Næsten alt er bagt én gang og står helt stille =====
{
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const KN='#d8cdb0',RUST='#8a3b1e',VIN='#4a1420',NAT='#141a24',MUG='#4d5b45';
// ---------- fælles regelhjælp (deterministisk) ----------
const skaan=(w,i,d,own)=>own<0&&w.phase==='world'?Math.min(d,w.st.pl[i].hp-1):d; // heller ikke ved fald efter verdenens træk
const wHurt=(w,i,d)=>{const p=w.st.pl[i];if(p.hp>1)w.hurt(i,Math.min(d,p.hp-1),-1);}; // verdenen må aldrig selv slå ihjel
const besog=w=>w.st.vis&&w.st.vis[w.st.world]||1;
// ---------- fælles tegnehjælp ----------
const ez=q=>{q=clamp(q,0,1);return q*q*(3-2*q);};
// bagt lag: tegnes kun igen, når sig ændrer sig. Kun to store lærreder i alt, delt af de fire verdener
const BK={};
function bake(slot,sig,w,h,q,draw){let b=BK[slot];if(!b)b=BK[slot]={c:document.createElement('canvas')};if(b.sig!==sig){b.sig=sig;b.c.width=Math.ceil(w*q);b.c.height=Math.ceil(h*q);const d=b.c.getContext('2d');d.scale(q,q);draw(d);}return b.c;}
// baggrunden bliver stående, når knapperne glider væk under et skud: feltets mål låses, til der sigtes igen
let LAAS=null;const felt=I=>{const k=I.vw+'x'+I.vh;if(!LAAS||LAAS.k!==k||(!I.busy&&LAAS.b!==I.area.b)||LAAS.t!==I.area.t)LAAS={k,t:I.area.t,b:I.busy&&LAAS&&LAAS.k===k?LAAS.b:I.area.b};return LAAS;};
const vaeg=(g,I0,sig,draw)=>{const I=Object.assign({},I0,{area:Object.assign({},I0.area,felt(I0))});vaegB(g,I,sig,q=>draw(q,I));};
const vaegB=(g,I,sig,draw)=>g.drawImage(bake('v',[I.st.world,I.vw,I.vh,I.area.t,I.area.b,I.dpr,I.visit,sig].join(),I.vw,I.vh,Math.min(2,I.dpr),draw),0,0,I.vw,I.vh);
const BX=-420,BY=-520,BW=2240,BH=1420; // bagscenens udsnit i verdenskoordinater
const PARA=.18,bag=(g,I,sig,draw)=>g.drawImage(bake('b',[I.st.world,I.visit,sig].join(),BW,BH,1,d=>{d.translate(-BX,-BY);draw(d);}),BX+(I.cam.x-700)*PARA,BY+NED(I),BW,BH);
const NED=I=>I.vw>700?80:0; // på bred skærm ser man mindre himmel, så scenen rykkes lidt ned
// ekstra-ting: 6 pr. verden. 0-1 fra start, 2-4 først fra besøg 3, 5 først fra besøg 6
const EX=(I,i)=>I.show(i,6)&&I.visit>=[1,1,3,3,3,6][i];
function surf(g,top,d=0){g.beginPath();let on=false;for(let i=0;i<GW;i++){const y=top[i];if(y>9000){on=false;continue;}on?g.lineTo(i*2+1,y+d):g.moveTo(i*2+1,y+d);on=true;}}
function txt(g,t,x,y,s,c,o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.font=(o.f||'900 ')+s+'px '+(o.ff||'Figtree,sans-serif');g.textAlign=o.al||'center';if(o.max){const m=g.measureText(t).width;if(m>o.max)g.scale(o.max/m,o.max/m);}if(o.o){g.lineJoin='round';g.lineWidth=o.lw||6;g.strokeStyle=o.o;g.strokeText(t,0,0);}g.fillStyle=c;g.fillText(t,0,0);g.restore();}
const jit=(s,k)=>{const v=sin(s*127.1+k*311.7)*43758.5453;return v-Math.floor(v)-.5;};
const pen=(g,p,w,c)=>{g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.stroke(p);};
// raderede vandrette streger: ujævne, brudte, tætheden styres af gap(y)
function riller(g,x0,x1,y0,y1,gap,c,w,R){g.strokeStyle=c;g.lineCap='round';for(let y=y0;y<y1;y+=gap(y)*(.7+R()*.6)){let x=x0-R()*60;while(x<x1){const l=40+R()*220;g.lineWidth=w*(.4+R()*.9);g.beginPath();g.moveTo(x,y+(R()-.5)*2);g.quadraticCurveTo(x+l/2,y+(R()-.5)*3,x+l,y+(R()-.5)*2);g.stroke();x+=l+4+R()*26;}}}
// skygge i lag: flad flade med ujævn kant
function bund(g,x0,x1,y,h,c,sd,a=14){g.fillStyle=c;g.beginPath();g.moveTo(x0,y+h);for(let x=x0;x<=x1;x+=14)g.lineTo(x,y+sin(x*.011+sd)*a+sin(x*.031+sd*2)*a*.4+jit(x,sd)*a*.35);g.lineTo(x1,y+h);g.fill();}
// kul: samme streg trukket flere gange, lidt ved siden af
function kul(g,pts,w,c,sd=1,n=3,u=2){for(let k=0;k<n;k++){const p=new Path2D(),q=pts.map((v,i)=>[v[0]+jit(sd+i*3,k+1)*u*2,v[1]+jit(sd+i*5,k+9)*u*2]);p.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=l*.03;p.quadraticCurveTo((a[0]+b[0])/2+jit(sd+i,k+20)*m*2,(a[1]+b[1])/2+jit(sd+i,k+30)*m*2,b[0],b[1]);}g.save();g.globalAlpha*=k?.45:.85;pen(g,p,w*(k?.6:1),c);g.restore();}}
// kradseri: zigzag, klippet til en form
function krads(g,path,x0,y0,x1,y1,step,w,c,sd,sl=.5){g.save();if(path)g.clip(path);const p=new Path2D(),h=y1-y0;let i=0;for(let x=x0;x<x1+h*sl;x+=step,i++){const a=[x+jit(sd+i,3)*step,y0+jit(sd+i,4)*8],b=[x-h*sl+jit(sd+i,5)*step,y1+jit(sd+i,6)*8];i?p.lineTo(...(i%2?a:b)):p.moveTo(...a);p.lineTo(...(i%2?b:a));}pen(g,p,w,c);g.restore();}
// udtværet plet: brede, næsten gennemsigtige strøg
function tvaer(g,x,y,a,b,c,al,sd,n=16,rot=-.3){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=al;g.strokeStyle=c;g.lineCap='round';for(let i=0;i<n;i++){const v=jit(sd,i)*2,l=a*Math.sqrt(Math.max(.05,1-v*v))*(.7+jit(sd,i+40)*.6);g.lineWidth=b*(.18+Math.abs(jit(sd,i+80))*.5);g.beginPath();g.moveTo(-l,v*b);g.lineTo(l,v*b+jit(sd,i+120)*b*.4);g.stroke();}g.restore();}
const pletter=(g,x0,y0,w,h,n,R,cs,m=14)=>{for(let i=0;i<n;i++){const x=x0+R()*w,y=y0+R()*h,r=m*(.15+R()*R());g.fillStyle=cs[i%cs.length];g.beginPath();for(let a=0;a<9;a++){const q=r*(.8+R()*.35);g.lineTo(x+cos(a*.698)*q*1.25,y+sin(a*.698)*q);}g.fill();}};
// Kagens udgravninger og påbygninger får verdenens egen kant: g.__cut / g.__add sættes i cake()
if(typeof Cake!=='undefined'){const old=Cake.prototype.op;Cake.prototype.op=function(o){const g=this.g,f=o[0]?g.__add:g.__cut;if(f){g.save();g.globalCompositeOperation=o[0]?'destination-over':'source-atop';f(g,o[1],o[2],o[3]);g.restore();}return old.call(this,o);};}
const kant=(x,y,r,u,sd)=>{const n=Math.max(12,Math.round(r*.7)),p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU,q=r+jit(sd+i,2)*u*2;p.lineTo(x+cos(a)*q,y+sin(a)*q);}p.closePath();return p;};
const inkCut=(c,w,h)=>(g,x,y,r)=>{pen(g,kant(x,y,r+w*.4,w*.35,x+y),w*2,c);if(h&&r>14){g.lineWidth=1.3;g.strokeStyle=c;g.beginPath();for(let i=0;i<26;i++){const a=i/26*TAU+jit(x,i)*.2,l=w+5+Math.abs(jit(y,i))*r*.5;g.moveTo(x+cos(a)*r,y+sin(a)*r);g.lineTo(x+cos(a+.05)*(r+l),y+sin(a+.05)*(r+l));}g.stroke();}};
const inkAdd=(fill,line,w,kr)=>(g,x,y,r)=>{g.save();const p=ellP(x,y,r+3.6-w*.6,r+3.6-w*.6);if(kr)krads(g,p,x-r,y-r,x+r,y+r,7,1.4,kr,x);g.fillStyle=fill;g.fill(p);g.restore();};
// ---------- potterne: samme seks omrids, forskelligt materiale i hver verden. Ingen ansigter at holde af ----------
const PROF={kamille:[[10,0],[20,-5],[25,-16],[24,-29],[16,-41],[11,-45]],earl:[[11,0],[16,-4],[21,-16],[23,-30],[18,-42],[12,-47]],kurt:[[17,0],[26,-6],[27,-18],[21,-33],[14,-42],[10,-45]],matcha:[[14,0],[26,-6],[29,-17],[24,-29],[14,-35],[10,-37]],chai:[[9,0],[18,-4],[26,-14],[22,-27],[13,-38],[11,-46]],tove:[[17,0],[18,-3],[18,-20],[18,-36],[17,-46],[12,-49]]};
const krop=k=>{const a=PROF[k]||PROF.kamille,s=k.length;return blobP([...a.map((q,i)=>[q[0]+jit(s,i)*2.4,q[1]]),...a.slice().reverse().map((q,i)=>[-q[0]+jit(s,i+9)*2.4,q[1]+jit(s,i+20)])]);};
const topY=k=>(PROF[k]||PROF.kamille)[5][1];
// S={id,c,lw,skin(d,path,kind,lv,dir)} : skin maler materialet ovenpå den flade krop
function potte(g,kind,o,I,S){const dir=cos(rad(o.ang))>=-1e-9?1:-1,lv=Math.round((1-clamp(o.hp??1,0,1))*7),side=SIDE[o.side]||'#999',ty=topY(kind);
  castShadow(g,0,0,40,46);g.save();if(o.tilt)g.rotate(o.tilt);const sq=o.sq||0;g.scale(1+sq*.1,1-sq*.1);
  g.save();g.translate(0,-25);g.rotate(-rad(o.ang));ink(g,P2(dir>0?'M8 -9L24 -7L42 -6L43 5L25 8L8 11Z':'M8 9L24 7L42 6L43 -5L25 -8L8 -11Z'),S.c,{lw:S.lw,s:4,hi:0});ink(g,P2('M35 -8L45 -8V8L35 7Z'),side,{lw:2,s:2.4,hi:0});g.fillStyle=INKC;ell(g,45,0,1.8,5.4);g.fill();g.restore();
  spr(g,'c'+S.id+kind+dir+lv+o.side,0,-26,150,110,d=>{d.translate(0,26);const h=P2(`M${-dir*18} -37Q${-dir*39} -40 ${-dir*37} -23Q${-dir*35} -10 ${-dir*20} -10`);pen(d,h,8.6,INKC);pen(d,h,4.6,shade(S.c,-.18));
    const p=krop(kind);ink(d,p,S.c,{lw:S.lw,s:9,hi:0,mid:true});S.skin(d,p,kind,lv,dir);
    d.save();d.clip(p);for(let i=0;i<lv;i++){const c=crackP(-16+(i*13)%33,-40+(i*17)%30,16+i*3,i*7+kind.length,i*2.1);pen(d,c,2.4,INKC);}d.restore();pen(d,p,S.lw,INKC);
    const nb=P2(`M-13 ${ty+4}Q0 ${ty+9} 13 ${ty+3}L13 ${ty+9}Q0 ${ty+15} -13 ${ty+10}Z`);ink(d,nb,side,{lw:1.6,s:2.4,hi:0});});
  g.save();g.translate(0,ty-(o.lid||0)*10);if(o.lid)g.rotate(o.lid*.16);ink(g,P2('M-13 3Q-12 -4 0 -5Q12 -4 13 2Q0 6 -13 3Z'),S.c,{lw:S.lw*.9,s:3,hi:0});ink(g,ellP(1,-7,3.4,3),S.c,{lw:1.8,s:1.6,hi:0});g.restore();
  if(o.cosy>0)ink(g,P2(o.cosy>13?'M-23 -16Q0 -9 24 -17L25 -6Q0 3 -24 -5Z':'M-23 -11Q0 -5 24 -12L25 -6Q0 2 -24 -5Z'),shade(side,-.12),{lw:1.8,s:3,hi:0});
  g.restore();}
// roll-over: hver verden giver en liste af {x,y,r,t,x}
const tip=(id,f)=>{(HOOK.tip=HOOK.tip||[]).push((wx,wy,I)=>{if(I.st.world!==id)return null;let b=null;for(const q of f(I)){const d=Math.hypot(wx-q.at[0],wy-q.at[1]);if(d<q.at[2]&&(!b||d<b.r))b={t:q.t,x:q.x,r:d};}return b;});};
const pa=(I,x)=>x+(I.cam.x-700)*PARA; // x i bagscenen -> x i verden

// =====================================================================================
//  KNOGLE: tapetet er faldet af. Bagved er der ikke en væg.
// =====================================================================================
const GRIB=80,TOR='#b3a688',HUD0='#9b9176';
// jordfaren arm: hoften i (0,70). Muldent ærme, lange led, negle der er blevet ved med at gro
function armSprite(d,v){d.translate(0,70);const st=(q,w,c)=>{const p=polyP(q,false);pen(d,p,w+4.4,INKC);pen(d,p,w,shade(c,-.3));d.save();d.translate(-w*.16,-w*.08);pen(d,p,w*.5,c);d.restore();};
  const c=['#39382f','#402a26','#2f3533'][v%3],a=P2('M-14 12L-11 -46L-7 -40L-2 -49L4 -41L9 -48L12 -38L16 12Z');
  st([[0,-20],[1,-70]],10,HUD0);ink(d,a,c,{lw:2.8,s:9,hi:0,mid:true});hatch(d,a,INKC,5,1.3,[-20,-60,40,80],1,v+2);
  const F=[[[-7,-78],[-17,-93],[-14,-108],[-19,-122]],[[-2,-82],[-6,-101],[0,-116],[-3,-131]],[[4,-82],[8,-100],[5,-115],[11,-127]],[[9,-78],[21,-90],[20,-105],[27,-115]]];
  F.forEach((q,i)=>{if(v%3===1&&i===3)q=q.slice(0,2);st(q,5.4,HUD0);for(const k of q.slice(1,3)){d.fillStyle=INKC;ell(d,k[0],k[1],4.6,4.2);d.fill();d.fillStyle=TOR;ell(d,k[0]-.6,k[1]-.7,3,2.7);d.fill();}});
  st([[-8,-68],[-21,-76],[-27,-92]],5.4,HUD0);
  const h=rough([[-10,-82],[10,-82],[13,-70],[5,-58],[-5,-58],[-13,-70]],v+3,1);ink(d,h,HUD0,{lw:2.6,s:6,hi:0,mid:true});inkLine(d,P2('M-5 -80L-2 -62M1 -81L1 -62M7 -80L4 -63M-9 -72L-5 -64'),1.3);
  if(v%3===2){inkLine(d,ellP(6.5,-91,4.6,2.2),2.4,RUST);}
  grime(d,h,v+5,2,[-16,-90,34,36]);}
const arm=(g,x,y,v,sc,rot,up=1)=>{g.save();g.translate(x,y+4);g.beginPath();g.rect(-200,-300,400,302);g.clip();g.translate(0,(1-up)*150*sc);g.rotate(rot);spr(g,'knA'+v%3,0,-70*sc,110,180,d=>armSprite(d,v),sc);g.restore();};
const mound=(g,x,y,f=1)=>{g.save();g.translate(x,y+4);g.scale(f,f);spr(g,'knM',0,0,100,40,d=>{const p=rough([[-36,8],[-22,-6],[-8,-4],[2,-11],[15,-5],[27,-4],[36,8]],4,1.6);ink(d,p,'#4b4132',{lw:2.4,s:6,hi:0});hatch(d,p,INKC,4,.4,[-40,-14,80,26],1,2);});g.restore();};
const teltx=(I,h)=>{const n=I.st.pl.reduce((a,b)=>Math.abs(b.x-h.x)<Math.abs(a.x-h.x)?b:a);return clamp((n.x-h.x)/160,-.4,.4);};

STATUS.greb={n:'Fastholdt',turn(w,i){const f=w.st.pl[i].fx.greb;if(--f.n<0)w.setFx(i,'greb',null);},
  body(w,i){const p=w.st.pl[i],f=p.fx.greb;if(p.y-f.y>40){w.setFx(i,'greb',null);return false;}
    if(Math.abs(p.x-f.x)>9){p.x=f.x;p.y=Math.min(p.y,f.y);let k=0;while(w.hit3(p.x,p.y)&&k++<40)p.y--;p.vx=0;p.air=false;w.sfx('knyk');}return false;},
  draw(g,p,i,I){spr(g,'knG',0,-10,90,60,d=>{d.translate(0,10);for(const s of[-1,1]){d.save();d.scale(s,1);for(const[y,l]of[[-24,14],[-16,18],[-8,13]]){const q=polyP([[31,y+8],[27,y-1],[27-l*.5,y-2],[27-l,y+2]],false);pen(d,q,7.6,INKC);pen(d,q,4,HUD0);d.fillStyle=TOR;ell(d,27,y-1,2.4,2.4);d.fill();}d.restore();}});}};
// én hånd ad gangen: jorden revner (1 s) - den rejser sig (0,7 s) - den lægger sig langsomt over potten - stilhed
PROJ.knhaand={step(w,o){if(o.age===1)w.sfx('knrumle');if(o.age===14||o.age===30)w.em('puff',{x:o.x,y:o.y,n:4,col:['#4b4132','#2e2a24'],sp:70,o:{up:50,r:3}});
    if(o.age===46)w.sfx('knogler');
    if(o.age===94){let hit=0;w.st.pl.forEach((p,i)=>{if(p.hp<=0||p.fx.greb||dist(o.x,o.y,p.x,p.y)>GRIB)return;hit=1;wHurt(w,i,7);w.setFx(i,'greb',{n:1,x:p.x,y:p.y});w.say(p.x+(p.x<700?50:-50),p.y-104,'Den holder fast',KN);w.sfx('knsmaek');w.em('shake',{n:5});});if(hit)o.h=1;}
    if(o.age>=(o.h?140:108))w.kill(o);},
  draw(g,o,I){const up=ez((o.age-38)/32),r=teltx(I,o),near=I.st.pl.some(p=>p.hp>0&&dist(o.x,o.y,p.x,p.y)<=GRIB),sl=near?ez((o.age-72)/22)*(o.h?1-ez((o.age-112)/26):1):0;
    if(o.age<44){const f=ez(o.age/38);g.save();g.beginPath();g.rect(o.x-70*f,o.y-30,140*f,70);g.clip();inkLine(g,P2(`M${o.x-60} ${o.y+3}l16 5l9 -8l14 7l12 -9l13 8l10 -7l22 5M${o.x-10} ${o.y+3}l-6 18l7 14M${o.x+14} ${o.y+4}l9 16`),4);g.restore();}
    arm(g,o.x,o.y,o.v,.62+.3*sl,r*(1-sl)+Math.sign(r||1)*1.15*sl,up);mound(g,o.x,o.y,.4+.6*ez(o.age/50));}};
function kist(g,x,y,r,aaben){g.save();g.translate(x,y);g.rotate(r);const p=rough([[-92,-26],[-60,-34],[78,-24],[80,24],[-58,32],[-92,24]],x,1.4);ink(g,p,'#3a2a1e',{lw:3.4,s:9,hi:0});hatch(g,p,'#160e0a',4,.06,[-96,-38,190,76],1.2,4);
  if(aaben){const q=rough([[-82,-18],[-54,-25],[68,-16],[70,16],[-52,23],[-82,16]],x+1,1);ink(g,q,'#0d0c0e',{lw:2,s:0,hi:0});ligger(g,-60,0,.82);}else{inkLine(g,P2('M-90 -8L80 -6M-88 10L80 11M-40 -31L-38 29M48 -27L49 26'),1.6);g.fillStyle='#6b6251';for(const[a,b]of[[-36,-20],[-35,18],[50,-16],[51,16]]){ell(g,a,b,2.2,2.2);g.fill();}}g.restore();}
// et skelet på siden, som på en gammel anatomisk plakat. Kæben mangler. Hovedet er drejet væk
function ligger(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);const B=TOR,L=(q,w)=>{const p=polyP(q,false);pen(g,p,w+3,INKC);pen(g,p,w,B);};
  ink(g,rough([[-14,-6],[-8,-14],[5,-14],[13,-6],[12,4],[6,9],[-4,9],[-13,4]],3,.8),B,{lw:2,s:5,hi:0,mid:true});g.fillStyle=INKC;ell(g,5,-1,3.6,4.4);g.fill();g.beginPath();g.moveTo(11,3);g.lineTo(8,8);g.lineTo(13,7);g.fill();inkLine(g,crackP(-9,-9,12,4,.8),1.2);
  L([[14,3],[62,5]],3.4);for(let i=0;i<7;i++){const X=24+i*5.6,h=11-Math.abs(i-2.4)*1.5;pen(g,P2(`M${X} ${4-h}Q${X+7} 4 ${X-1} ${5+h}`),4,INKC);pen(g,P2(`M${X} ${4-h}Q${X+7} 4 ${X-1} ${5+h}`),1.8,B);}
  L([[22,-9],[40,-15],[58,-12]],3);ink(g,rough([[60,-5],[69,-8],[73,3],[68,13],[60,12]],5,.8),B,{lw:1.8,s:3,hi:0});L([[70,-2],[100,-6],[132,-2]],3.8);L([[70,9],[101,12],[130,9]],3.8);g.restore();}
const knok=(g,x,y,l,r,w=5)=>{g.save();g.translate(x,y);g.rotate(r);const p=P2(`M${-l/2} 0H${l/2}`);pen(g,p,w+3,INKC);for(const s of[-1,1]){g.fillStyle=INKC;ell(g,s*l/2,-w*.4,w*.75+1,w*.6+1.2);g.fill();ell(g,s*l/2+s,w*.45,w*.7+1,w*.55+1.2);g.fill();}pen(g,p,w,TOR);g.fillStyle=TOR;for(const s of[-1,1]){ell(g,s*l/2,-w*.4,w*.62,w*.5);g.fill();ell(g,s*l/2+s,w*.45,w*.58,w*.46);g.fill();}inkLine(g,P2(`M${-l*.3} ${w*.2}H${l*.36}`),1);g.restore();};
function traae(d,x,y,l,a,w,R){if(l<9||w<.7)return;const n=3;let X=x,Y=y;for(let i=0;i<n;i++){a+=(R()-.5)*.42;const u=X+cos(a)*l/n,v=Y+sin(a)*l/n;d.lineWidth=w*(1-i*.16);d.beginPath();d.moveTo(X,Y);d.lineTo(u,v);d.stroke();X=u;Y=v;if(i&&R()<.6)traae(d,X,Y,l*.5,a+(R()<.5?-1:1)*(.7+R()*.5),w*.45,R);}traae(d,X,Y,l*.72,a-.35-R()*.3,w*.62,R);traae(d,X,Y,l*.66,a+.35+R()*.3,w*.58,R);}
function sten(d,x,y,w,h,k,c,r,sd){d.save();d.translate(x,y);d.rotate(r);const p=k===0?rough([[-w,0],[-w,-h*.7],[-w*.7,-h*.93],[0,-h],[w*.72,-h*.92],[w,-h*.68],[w*.98,0]],sd,w*.03):k===1?rough([[-w*.2,0],[-w*.22,-h*.5],[-w*.8,-h*.5],[-w*.8,-h*.68],[-w*.2,-h*.68],[-w*.18,-h],[w*.2,-h],[w*.2,-h*.68],[w*.8,-h*.66],[w*.8,-h*.48],[w*.2,-h*.5],[w*.22,0]],sd,1):rough([[-w*.8,0],[-w*.8,-h*.62],[-w*.2,-h*.8],[w*.1,-h*.6],[w*.7,-h*.74],[w*.82,0]],sd,1.6);
  ink(d,p,c,{lw:w>40?3.2:2,s:w*.22,hi:0,mid:true});const A=[-w-4,-h-4,w*2+8,h+8];hatch(d,p,'rgba(18,20,24,.55)',w>40?6:4.5,1.1,A,1,sd);grime(d,p,sd,w>40?1.2:.7,A);if(k!==1)inkLine(d,crackP(w*.5,-h*.8,h*.5,sd,2),w>40?1.8:1.2);d.restore();}
const STENTXT=(I,i)=>{const v=I.visit,p=I.st.pl[i],lav=p.hp<35;if(EX(I,5))return['HER LÅ',p.name,i?'gået selv':'ikke set siden'];if(EX(I,2))return['HER HVILER',p.name,'for '+(v===3?'tredje':v===4?'fjerde':v===5?'femte':v+'.')+' gang'];return['HER HVILER',p.name,lav?'om et øjeblik':['når det passer','plads reserveret','vi har tid nok'][(v+i)%3]];};

WORLDS.knogle={n:'Bag tapetet',d:'Hænder kommer op i hullerne. Hold afstand.',
 help:'Bag tapetet ligger kirkegården. Graver et skud et hul, stikker en hånd op netop dér. Står en potte inden for den stiplede bue, koster det 7 porcelæn, og potten kan ikke gå i sin næste tur. Hænderne bliver stående, til de skydes ned. Fra tredje besøg står der allerede en hånd midt på graven, når I kommer.',
 tier:3,turns:4,cat:'skelet',
 rules:{hurt:skaan,enter(w){const d=w.st.wd={h:[],v:0};if(besog(w)>=3){const y=w.topAt(700);if(y<w.st.coffee-8)d.h.push({x:700,y,v:d.v++});}},leave(w){for(const i of[0,1])if(w.st.pl[i].fx.greb)w.setFx(i,'greb',null);},
  fire(w){w.st.wd.n0=w.st.ops.length;},
  after(w){const s=w.st,d=s.wd;if(!d.h)d.h=[];let b=null;for(let q=d.n0===undefined?s.ops.length:d.n0;q<s.ops.length;q++){const o=s.ops[q];if(!o[0]&&(!b||o[3]>=b[3]))b=o;}delete d.n0;
    d.h=d.h.filter(h=>w.solid(h.x,h.y+6)||w.solid(h.x,h.y+14)); // skudt væk under fødderne
    // én hånd pr. tur: en gammel, som nogen er gået for tæt på, går forud for en ny
    for(const h of d.h){h.y=w.topAt(h.x);if(s.pl.some(p=>p.hp>0&&!p.fx.greb&&dist(h.x,h.y,p.x,p.y)<62)){d.h.splice(d.h.indexOf(h),1);d.h.push(h);w.pr.push({k:'knhaand',x:h.x,y:h.y,v:h.v,age:62});return;}}
    if(b){const x=clamp(b[1],180,1220),y=w.topAt(x);if(y<s.coffee-8){const v=d.v++%3;w.pr.push({k:'knhaand',x,y,v,age:0});d.h=d.h.filter(h=>Math.abs(h.x-x)>34);d.h.push({x,y,v});if(d.h.length>5)d.h.shift();}}}},
 pal:{wall:'#2a3136',mot:'#232a2e',ice:'#4d5b45',ice2:'#6b7558',lay:[['#4b4132',60],['#3a332a',44],['#554836',52]],sp:[TOR,'#6b6251'],liq:{a:'#1b2224',b:'rgba(20,26,28,.86)',c:'#0c0f12',line:'#6d7a6a'}},
 cake(g,{top,R,path}){g.__cut=inkCut('#14110e',4,1);g.__add=inkAdd('#8d8268','#14110e',4,'#554c3a');path(0);g.clip();
  g.fillStyle='#4b4132';g.fillRect(150,150,1100,700);
  // jordlag: hvert lag sin farve og sin skravering
  const L=[[470,'#40382c'],[560,'#57493a'],[628,'#332d26'],[700,'#433a2e'],[766,'#26221e']];for(const[y,c]of L){bund(g,150,1250,y,400,c,y*.01,12);const e=new Path2D();for(let x=150;x<=1250;x+=14)e.lineTo(x,y+sin(x*.011+y*.01)*12+sin(x*.031+y*.02)*4.8+jit(x,y*.01)*4.2);pen(g,e,2,'#14110e');}
  riller(g,160,1240,300,800,y=>8+((y*.013)%1)*9,'rgba(14,11,8,.5)',1.3,R);
  for(let i=0;i<70;i++){const x=180+R()*1040,y=300+R()*480,r=3+R()*R()*13;if(y<top[Math.floor(x/2)]+40)continue;ink(g,rough([[x-r*1.4,y],[x-r*.6,y-r*.8],[x+r*.8,y-r*.7],[x+r*1.3,y+r*.2],[x+r*.2,y+r*.7]],i,.8),['#6d6858','#58544a','#7c725c'][i%3],{lw:1.6,s:r*.5,hi:0});}
  // rødder
  g.strokeStyle='#14110e';g.lineCap='round';for(let i=0;i<8;i++){const x=210+i*132+R()*50,t=top[Math.floor(x/2)];if(t<9000)traae(g,x,t+12,46,1.57+(R()-.5)*.6,5,R);}
  // to kister og enkelte tørre knogler. Der er ikke flere, end man kan nå at tælle
  kist(g,470,662,.1,1);kist(g,935,684,-.13,EXC===5);
  for(const[x,y,l,r]of[[330,600,40,.5],[610,560,34,-.7],[720,640,52,.16],[742,663,44,-.3],[830,590,30,1.2],[1085,600,42,-.4],[1130,690,34,.7],[640,716,46,.05],[265,700,36,-.2]])if(y>top[Math.floor(x/2)]+46)knok(g,x,y,l,r);
  // dødt græs og sort muldkant
  const tt=new Path2D();tt.moveTo(168,0);let f=0;for(let x=170;x<1232;x+=5){const t=top[Math.floor(x/2)];if(t>9000)continue;tt.lineTo(x,t+(f++%2?11+R()*13:7));}tt.lineTo(1234,0);tt.closePath();g.save();g.translate(3,6);g.fillStyle='#14110e';g.fill(tt);g.restore();g.fillStyle='#5f684c';g.fill(tt);surf(g,top,3);g.strokeStyle='#a3a37a';g.lineWidth=4;g.stroke();
  for(let i=0;i<120;i++){const x=175+R()*1050,t=top[Math.floor(x/2)];if(t>9000)continue;inkLine(g,P2(`M${x} ${t+12}l${(R()-.5)*7} ${-8}`),1.2,'#1c1e16');}},
 wall(g,I){vaeg(g,I,I.st.map,(g,I)=>{const{vw,vh,area}=I,R=lrand(31),h=vh-area.t-area.b,hy=area.t+h*.62;
   g.fillStyle='#29333a';g.fillRect(0,0,vw,vh);bund(g,0,vw,area.t+h*.12,vh,'#3f4a4b',1,18);bund(g,0,vw,area.t+h*.27,vh,'#5a645c',2.2,16);bund(g,0,vw,area.t+h*.4,vh,'#7d816c',3.1,14);bund(g,0,vw,area.t+h*.5,vh,'#a09c80',4.4,10);
   // månen: et hul med en smule lys i
   const r=Math.min(vw*.13,h*.13,86),mx=vw*(vw>700?.16:.24),my=area.t+h*(vw>700?.2:.16);g.fillStyle='#c9c2a2';ell(g,mx,my,r,r);g.fill();g.save();g.beginPath();g.arc(mx,my,r,0,7);g.clip();g.fillStyle='#aaa488';ell(g,mx+r*.45,my+r*.3,r*1.05,r);g.fill();g.fillStyle='#c9c2a2';ell(g,mx-r*.25,my-r*.15,r*.8,r*.8);g.fill();pletter(g,mx-r,my-r,r*2,r*2,14,R,['rgba(90,86,66,.35)'],r*.3);g.restore();pen(g,kant(mx,my,r,.8,3),1.6,INKC);
   riller(g,0,vw,0,hy,y=>2.6+Math.max(0,(y-area.t)/h)*9,'rgba(12,16,20,.55)',1,R);
   // tapetet er revet væk; resterne hænger ned som gammel hud, bagsiden er gul af lim
   const o=PAL[I.st.map]||{wall:'#5b4a3a',mot:'#4d3e31'},tw=shade(o.wall,-.42),mt=shade(o.mot,-.55),n=Math.max(7,Math.round(vw/70)),w=vw/n;for(let i=0;i<n;i++){const x=i*w,e=Math.abs(i-(n-1)/2)/((n-1)/2),l=area.t*.7+10+((i*37)%44)+Math.pow(e,4)*h*.5,cu=14+(i*13)%26,sd=i*7;
     const p=rough([[x-1,-10],[x+w+1,-10],[x+w+1,l*.8],[x+w*.8,l+cu*.3],[x+w*.55,l-6],[x+w*.28,l+cu],[x-1,l*.86]],sd,1.6);ink(g,p,tw,{lw:2.4,s:7,hi:0});g.save();g.clip(p);g.fillStyle=mt;for(let y=(i%2)*40;y<l;y+=80)for(let k=0;k<6;k++){ell(g,x+w/2+cos(k*1.047)*9,y+sin(k*1.047)*9,3.6,4.6);g.fill();}g.restore();hatch(g,p,'rgba(8,8,10,.5)',6,1.45,[x-4,-12,w+8,l+cu+16],1,sd);grime(g,p,sd,1.2,[x,0,w,l+cu]);
     ink(g,rough([[x+w*.1,l*.93],[x+w*.28,l+cu],[x+w*.55,l-6],[x+w*.42,l+cu*.2]],sd+1,1),'#b3a27a',{lw:1.6,s:3,hi:0});}});},
 back(g,I){const{st,A}=I,nm=st.pl.map((p,i)=>STENTXT(I,i).join('|')).join();
  bag(g,I,nm,d=>{const R=lrand(9);
   bund(d,BX,BX+BW,432,600,'#6a705e',1,16);for(let i=0;i<17;i++){const x=-280+i*122+R()*40;sten(d,x,446+R()*12,15+R()*5,44+R()*18,i%3,'#767a68',(R()-.5)*.3,i);}
   d.strokeStyle='#1c2022';traae(d,1140,470,120,-1.62,17,lrand(5));traae(d,226,470,84,-1.5,10,lrand(12));
   // gitter
   d.lineWidth=2.6;d.beginPath();for(let x=BX;x<BX+BW;x+=17){if((x>560&&x<620)||x%11===3)continue;const t=jit(x,2)*5;d.moveTo(x+t,498);d.lineTo(x+t*1.6,452+Math.abs(t));}d.moveTo(BX,468);d.lineTo(BX+BW,471);d.stroke();
   bund(d,BX,BX+BW,496,600,'#5b6253',2,14);riller(d,BX,BX+BW,506,790,()=>9,'rgba(12,14,14,.6)',1.4,R);
   if(EX(I,4)){d.save();const x=560;ink(d,rough([[x-72,470],[x-50,458],[x+30,456],[x+62,470],[x+40,486],[x-52,487]],4,2),'#0b0c0e',{lw:3,s:0,hi:0});inkLine(d,P2(`M${x-22} 420L${x-30} 474M${x+4} 418L${x} 476M${x-25} 432H${x+3}M${x-27} 448H${x+2}`),4,'#6b5a42');d.restore();}
   if(EX(I,0))sten(d,1058,470,30,74,2,'#8b8c7a',.12,44);
   // to sten med navne på
   st.pl.forEach((p,i)=>{const x=i?962:438,T=STENTXT(I,i),r=i?.05:-.04;bund(d,x-120,x+130,430,80,'#454338',i+1,10);sten(d,x,440,74,204,0,i?'#99927f':'#8f9382',r,20+i);d.save();d.translate(x,440);d.rotate(r);txt(d,T[0],0,-146,20,'#1a1a1c');txt(d,T[1],0,-106,40,'#1a1a1c',{max:122});inkLine(d,P2('M-40 -94L38 -95'),2);txt(d,T[2],0,-66,23,'#1a1a1c',{f:'700 ',max:126});d.restore();if(EX(I,5)&&i===0){inkLine(d,polyP([[x-70,322],[x-38,336],[x-20,330],[x+8,352],[x+30,346],[x+72,366]],false),4);}});
  });
  g.translate((I.cam.x-700)*PARA,NED(I));
  // nogen under træet. Flytter sig kun, når I ikke ser efter (mellem turene)
  if(EX(I,3)){const k=4-st.wleft,s=.42+k*.1,x=872+k*3,y=456+k*8;spr(g,'knF',x,y-62*s,60,140,d=>{const p=rough([[-9,60],[-13,8],[-11,-30],[-5,-40],[-7,-56],[0,-64],[7,-56],[5,-40],[12,-28],[13,12],[9,60]],8,1);ink(d,p,'#15181b',{lw:2,s:0,hi:0});d.fillStyle='#a8a288';ell(d,1,-54,3.4,4.6);d.fill();},s);}
  // bevægelse 1: ét lys. bevægelse 2: tågen
  if(EX(I,1)||I.visit===1){const x=512,y=474,f=I.calm?0:sin(A*2.2)*1.4;g.fillStyle='rgba(216,190,120,.16)';ell(g,x,y-20,30,28);g.fill();ink(g,rrP(x-4,y-14,8,20,1),'#b3a688',{lw:1.8,s:3,hi:0});g.fillStyle='#e2c46a';g.beginPath();g.moveTo(x+f,y-32);g.quadraticCurveTo(x+6,y-19,x,y-15);g.quadraticCurveTo(x-6,y-19,x+f,y-32);g.fill();}
  const q=I.calm?0:sin(A*.09)*110;g.globalAlpha=.3;for(const[x,y,a]of[[420+q,488,300],[1010-q*.7,506,360]]){g.fillStyle='#a3a48e';ell(g,x,y,a,13);g.fill();ell(g,x+90,y+11,a*.7,9);g.fill();}},
 front(g,I){const{st,V}=I,d=st.wd.h;if(!d)return;for(const h of d){if(V.pr.some(o=>o.k==='knhaand'&&o.x===h.x))continue;const y=V.topAt(h.x);if(y>=st.coffee)continue;
    castShadow(g,h.x,y+2,22,46);g.setLineDash([7,9]);g.strokeStyle='rgba(230,220,190,.75)';g.lineWidth=2.6;g.beginPath();g.arc(h.x,y,62,Math.PI*1.04,Math.PI*1.96);g.stroke();g.setLineDash([]);arm(g,h.x,y,h.v,.62,teltx(I,h));mound(g,h.x,y);}},
 pot(g,kind,o,I){potte(g,kind,o,I,{id:'kn',c:{kamille:'#c9bd9d',earl:'#a8937a',kurt:'#97765a',matcha:'#7f8468',chai:'#b9b39a',tove:'#9ba09a'}[kind]||KN,lw:2.6,skin(d,p,k,lv,dir){const A=[-32,-52,64,56];hatch(d,p,'rgba(20,14,10,.6)',5,1.15,A,1,k.length);grime(d,p,k.length*3,2.2,A);
   // to huller, ikke lige store. Det ene sidder forkert
   d.fillStyle=INKC;ell(d,dir*4-7,-27,3.6,4.6,.2);d.fill();ell(d,dir*4+8,-24.5,2.6,3.4,-.2);d.fill();
   const s=P2(`M${dir*4-9} -13L${dir*4-3} -11L${dir*4+4} -12L${dir*4+11} -9`);inkLine(d,s,1.6);for(let i=0;i<5;i++)inkLine(d,P2(`M${dir*4-7+i*4} ${-15+i*.5}v5`),1.2);
   if(lv>3){const h=rough([[-dir*4,-10],[-dir*12,-14],[-dir*17,-8],[-dir*11,-3]],k.length,1);d.fillStyle=INKC;d.fill(h);d.fillStyle=KN;for(let i=0;i<3;i++)d.fillRect(-dir*9-4+i*3,-11,2.2,4.4);}}});},
 ammo(g,o,I){if(o.k==='te'){spr(g,'knT',0,0,36,36,d=>{const p=rough([[-10,-3],[-5,-11],[5,-11],[11,-3],[8,6],[2,10],[-6,8]],2,.8);ink(d,p,KN,{lw:2.6,s:5,hi:0,mid:true});d.fillStyle=INKC;ell(d,3,-1,3,3.8);d.fill();inkLine(d,crackP(-6,-6,11,3,.6),1.3);});return true;}return false;},
 // tapetet slipper væggen, én bane ad gangen
 trans(g,f,I,snap){const n=I.vw>700?7:4,w=I.vw/n,k=snap.width/I.vw;for(let i=0;i<n;i++){const q=clamp((f-.1*((i*3)%n)/n*3)/.7,0,1),e=q*q;if(e>=1)continue;g.save();g.translate(i*w+w/2,0);g.rotate((i%2?1:-1)*e*.12);g.translate(-w/2,e*I.vh*1.25);g.fillStyle='#b3a27a';g.fillRect(-2,-34*Math.min(1,q*6),w+4,40);g.fillStyle=INKC;g.fillRect(-2,0,w+4,I.vh);g.drawImage(snap,i*w*k,0,w*k,snap.height,0,0,w+.5,I.vh);g.restore();}}};
// kagen males uden I; besøget læses ved siden af
let EXC=0;{const c=WORLDS.knogle.cake;WORLDS.knogle.cake=(g,a)=>{const v=a.st.vis&&a.st.vis.knogle||1;EXC=v>=6?5:0;c(g,a);};}
tip('knogle',I=>[...(I.st.wd.h||[]).map(h=>({at:[h.x,h.y-30,48],t:'Hånd fra graven',x:'Står du inden for buen, når skuddet er faldet til ro, koster det 7, og du kan ikke gå. Kan skydes ned.'})),
  ...[0,1].map(i=>({at:[pa(I,i?962:438),330+NED(I),80],t:'Gravsten',x:STENTXT(I,i).join(' ')+'. Datoen er ikke hugget ind endnu.'})),
  ...(EX(I,3)?[{at:[pa(I,874),420+NED(I),40],t:'Nogen under træet',x:'Går kun, når I ikke ser efter. Har aldrig gjort noget. Endnu.'}]:[]),
  ...(EX(I,4)?[{at:[pa(I,560),460+NED(I),50],t:'Åben grav',x:'Stigen er slidt på de øverste trin. Kun på vej op.'}]:[]),
  ...(EX(I,0)?[{at:[pa(I,1058),430+NED(I),40],t:'Sten uden navn',x:'Der er kun plads til ét navn mere.'}]:[])]);
SFX.knrumle=({tone,noise})=>{noise(1.1,.22,180,50);tone(44,34,1,.2,'sine');};
SFX.knogler=({tone})=>{for(let i=0;i<4;i++)tone(420+((i*317)%300),300,.06,.07,'square',i*.17);};
SFX.knsmaek=({tone,noise})=>{noise(.16,.4,1200,300);tone(110,50,.4,.3,'triangle');};
SFX.knyk=({tone})=>{tone(150,90,.14,.08,'square');};

// =====================================================================================
//  TEGNING: fundet på et loft. Kul og blyant, trykket for hårdt. Nogen retter stadig på den
// =====================================================================================
const KUL='#201d1c',PAP='#cdc0a0',ROED='#8a2a1e',HUDG='#a39378';
// håndskrift i kul: skæv, trykket, ikke pæn
function skrift(g,t,x,y,s,c,sd=1,o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.font='700 '+s+'px Figtree,sans-serif';let w=g.measureText(t).width+t.length*s*.05;if(o.max&&w>o.max){g.scale(o.max/w,o.max/w);}g.textAlign='left';g.fillStyle=c;let X=-w/2;for(let i=0;i<t.length;i++){for(let k=0;k<2;k++){g.save();g.globalAlpha*=k?.5:.9;g.translate(X+k*1.3,jit(sd+i,7)*s*.12+k);g.rotate(jit(sd+i,8)*.2);g.scale(.92,1.06+jit(sd+i,9)*.24);g.fillText(t[i],0,0);g.restore();}X+=g.measureText(t[i]).width+s*.05;}g.restore();}
// HÅNDEN. Spidsen er i (0,0), armen kommer oppe fra højre. Den er meget gammel, og den har et led for meget
function gammelHaand(d,m){d.translate(-150,190);const S='#a39378';
  const led=(q,w)=>{const p=polyP(q,false);pen(d,p,w+6,INKC);pen(d,p,w,shade(S,-.36));d.save();d.translate(-w*.14,-w*.1);pen(d,p,w*.62,shade(S,-.12));d.translate(-w*.1,-w*.08);pen(d,p,w*.26,shade(S,.16));d.restore();for(let i=1;i<q.length-1;i++){const[x,y]=q[i];d.fillStyle=shade(S,-.3);ell(d,x+1,y+1,w*.56,w*.5);d.fill();d.fillStyle=shade(S,-.04);ell(d,x-w*.1,y-w*.1,w*.4,w*.34);d.fill();inkLine(d,P2(`M${x-w*.3} ${y-2}q${w*.3} -4 ${w*.6} 0M${x-w*.26} ${y+4}q${w*.26} -4 ${w*.5} 0`),1.4);}};
  const ne=(x,y,r)=>{d.save();d.translate(x,y);d.rotate(r);ink(d,rough([[-7,0],[-6,-15],[5,-15],[6,0],[2,11],[-3,8]],x,.8),'#6d6046',{lw:2,s:3,hi:0});d.restore();};
  const a=rough([[128,-262],[236,-196],[420,-470],[262,-520]],3,2);ink(d,a,'#2c2a28',{lw:4,s:30,hi:0,mid:true});hatch(d,a,INKC,9,-.9,[110,-530,320,350],1.6,4);
  for(let i=0;i<9;i++)inkLine(d,P2(`M${124+i*13} ${-262+i*8}l${-10+jit(i,1)*10} ${14+jit(i,2)*14}`),2,'#2c2a28');
  led([[178,-104],[158,-62],[150,-22],[131,-8]],17);led([[160,-96],[136,-50],[132,-18],[110,-2]],18);led([[140,-90],[112,-50],[110,-16],[88,2]],18); // tre bagerste fingre
  const h=rough([[70,-150],[84,-208],[124,-244],[186,-222],[206,-178],[190,-116],[150,-84],[104,-84]],7,2.4);ink(d,h,S,{lw:4,s:32,hi:0,mid:true});hatch(d,h,'rgba(24,16,10,.6)',7,.5,[60,-250,150,170],1.3,6);
  inkLine(d,P2('M96 -200Q110 -160 100 -118M124 -218Q132 -170 124 -112M152 -214Q154 -170 150 -116M110 -168L128 -152M136 -160L152 -172'),2.4,'#5f5440');pletter(d,82,-226,110,130,16,lrand(4),['rgba(74,48,24,.6)','rgba(74,20,32,.35)'],11);
  if(m==='visk'){const v=rough([[-30,-30],[34,-38],[46,8],[-22,20]],4,3);ink(d,v,'#77706a',{lw:3.4,s:14,hi:0,mid:true});grime(d,v,6,3,[-34,-44,86,70]);}
  else{d.save();d.rotate(-1.02);const k=rough([[0,0],[14,-7],[120,-9],[124,8],[16,8]],6,1.2);ink(d,k,'#2b2726',{lw:2.6,s:5,hi:0});inkLine(d,P2('M18 -3H112'),1.6,'#77706a');d.restore();}
  led([[104,-206],[62,-176],[54,-128],[34,-92]],20);ne(30,-78,.35);led([[146,-110],[104,-86],[78,-90]],23);ne(64,-84,1.2);}
const haand=(g,x,y,m,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.save();g.translate(262,-470);g.rotate(.59);for(const[a,b,c]of[[-86,176,INKC],[-81,166,'#2c2a28'],[14,71,'#1e1c1b']]){g.fillStyle=c;g.fillRect(a,-1400,b,1374);}g.restore();spr(g,'tgO'+m,150,-190,640,760,d=>gammelHaand(d,m));g.restore();};
const HAND0=I=>{const q=I.toWorld(I.vw+10,I.area.t-30);return[q.x+40/I.cam.z,q.y-40/I.cam.z];}; // helt ude af billedet, når den hviler
const TGN={visk:'Den visker jorden ud',mur:'Den tegner en mur',ambolt:'Den tegner noget tungt',hjerte:'Den lapper dig: +10',skaeg:'Den retter på dit ansigt'};
PROJ.tghaand={step(w,o){const s=w.st,p=s.pl[o.i];if(o.age===1)w.em('toast',{t:TGN[o.m]});
   if(o.age>=44&&o.age<92&&o.age%12===0)w.sfx(o.m==='visk'?'tgvisk':'tgkrads');
   if(o.m==='visk'){if(o.age>=48&&o.age<=88&&o.age%8===0){const n=(o.age-48)/8,x=o.x+(n-2.5)*24;w.op(0,x,w.topAt(x)+7,23);w.em('puff',{x,y:o.y,n:2,col:['#77706a','#a89c84'],sp:50,o:{up:30,r:3}});}}
   else if(o.m==='mur'){if(o.age>=48&&o.age<=88&&o.age%8===0){const n=(o.age-48)/8;w.op(1,o.x+(n%2?6:-6),o.y-6-n*24,22);}}
   else if(o.m==='ambolt'){if(o.age===116){o.x=p.x;wHurt(w,o.i,10);p.vy=40;w.em('shake',{n:7});w.sfx('tgklonk');w.em('puff',{x:p.x,y:p.y-40,n:6,col:[KUL,'#77706a'],sp:120,o:{r:3}});}}
   else if(o.m==='hjerte'){if(o.age===92)w.heal(o.i,10);}
   else if(o.age===90)s.wd.m[o.i]=1+(s.wd.m[o.i]||0)%3;
   if(o.age>150)w.kill(o);},
  draw(g,o,I){const p=I.st.pl[o.i],h=HAND0(I),k=ez((o.age-2)/38)*(1-ez((o.age-108)/40)),n=clamp((o.age-44)/46,0,1),wk=o.age>42&&o.age<94?1:0;let x=o.x,y=o.y;
   if(o.m==='visk'){x+=(n-.5)*130+sin(o.age*.42)*9*wk;y=I.V.topAt(clamp(o.x+(n-.5)*120,0,W-1))+8;}
   else if(o.m==='mur'){x+=sin(o.age*.4)*16*wk;y-=n*125;}
   else if(o.m==='ambolt'){const f=clamp((o.age-100)/16,0,1),ax=p.x,ay=p.y-230+f*f*166;if(o.age<134){g.save();g.globalAlpha=1-clamp((o.age-122)/12,0,1);g.beginPath();g.rect(ax-60,ay-60,120*n,110);g.clip();spr(g,'tgL',ax,ay,120,110,d=>{const a=rough([[-24,-18],[24,-19],[38,34],[-39,33]],3,1.4);d.fillStyle='#4a4543';d.fill(a);krads(d,a,-44,-22,44,38,5,2.6,KUL,4);kul(d,[[-24,-18],[24,-19],[38,34],[-39,33],[-24,-18]],4,KUL,2);kul(d,[[-9,-20],[-13,-36],[0,-44],[13,-36],[9,-20]],5,KUL,6);});g.restore();}x=ax-46+n*92;y=p.y-230+sin(o.age*.36)*12*wk;if(o.age>92)y-=26;}
   else if(o.m==='hjerte'){x=p.x-20+n*40;y=p.y-24+(Math.floor(n*8)%2?-9:9)*wk;const f=1-clamp((o.age-128)/20,0,1);g.save();g.globalAlpha=f;for(let i=0;i<n*7;i++)inkLine(g,P2(`M${p.x-20+i*6.4} ${p.y-34}l3 17`),3.4,ROED);if(n>0)inkLine(g,P2(`M${p.x-22} ${p.y-25}L${p.x-22+44*n} ${p.y-26}`),2.4,KUL);g.restore();}
   else{x=p.x-14+n*28;y=p.y-26+sin(o.age*.5)*7*wk;}
   haand(g,h[0]+(x-h[0])*k,h[1]+(y-h[1])*k,o.m==='visk'?'visk':'tegn',-.75*clamp((x-I.cam.x)*I.cam.z/(I.vw*.5),0,1)*k);}};
// huset på tegningen. For hvert besøg kommer det tættere på, og det ligner mere og mere stuen her - set udefra
function hus(d,v,st){const s=[.6,.68,.76,.84,.92,.98][v-1],x=[452,450,446,442,436,430][v-1],y=388;d.save();d.translate(x,y);d.scale(s,s);
  const b=rough([[-112,0],[-108,-150],[104,-158],[110,2]],5,2);d.fillStyle='rgba(32,29,28,.2)';d.fill(b);krads(d,b,-120,-165,120,8,11,2.4,'rgba(32,29,28,.6)',3);
  const t=rough([[-134,-146],[-10,-262],[128,-152]],7,2);d.fillStyle='rgba(32,29,28,.5)';d.fill(t);krads(d,t,-140,-268,136,-140,7,3.4,KUL,8,.3);
  kul(d,[[-112,2],[-108,-150],[104,-158],[110,2]],4.4,KUL,2);kul(d,[[-138,-142],[-10,-264],[132,-150]],5.4,KUL,4);kul(d,[[56,-214],[55,-262],[78,-264],[80,-194]],4,KUL,5);
  // vinduet: først mørkt, så lyst, så sidder der nogen
  d.fillStyle=v>1?'#e6dcbe':'#2b2726';d.fillRect(-78,-124,96,78);if(v>2){d.fillStyle='#8f8468';d.fillRect(-78,-66,96,20);d.fillStyle=KUL;d.save();for(const q of[-1,1]){d.save();d.translate(-30+q*26,-66);d.scale(.36*(v>4?1.25:1),.36*(v>4?1.25:1));d.fill(krop(st.pl[q<0?0:1].pot));pen(d,P2(`M0 -26L${-q*40} -44`),9,KUL);d.restore();}d.restore();}
  if(v>3){d.fillStyle=KUL;d.beginPath();d.moveTo(-52,-124);d.lineTo(-48,-96);d.lineTo(-40,-108);d.lineTo(-20,-108);d.lineTo(-12,-97);d.lineTo(-8,-124);d.fill();}
  if(v>5){d.strokeStyle=KUL;d.lineWidth=5;d.beginPath();d.moveTo(18,-122);d.lineTo(-2,-104);d.lineTo(-10,-84);d.stroke();}
  kul(d,[[-78,-124],[18,-126],[19,-46],[-78,-45],[-78,-124]],4,KUL,9);if(v<4)kul(d,[[-30,-124],[-30,-46]],2.6,KUL,11,2);
  d.fillStyle=v>4?'#0f0d0d':'rgba(32,29,28,.75)';d.fillRect(46,-92,38,92);kul(d,[[46,0],[46,-93],[85,-94],[85,0]],3.6,KUL,12);d.restore();
  kul(d,[[250,390],[380,392],[560,388],[640,394]],3,KUL,14);}
const MRK=['Hvem holder kullet?','Ikke færdig','Vend den ikke om','Den ligner mere og mere'];

WORLDS.tegning={noFlame:1,n:'Tegningen fra loftet',d:'Hånden retter på den, der har krydset.',
 help:'I er kun en tegning, og nogen retter stadig på den. Efter hvert skud kommer hånden: den visker jord væk, tegner en mur, tegner noget tungt (10 skade), lapper en potte (+10) eller retter på et ansigt. Den skiftes mellem jer, og det røde kryds viser, hvem der står for tur.',
 tier:3,turns:4,noCat:1,noLiquid:1,
 rules:{hurt:skaan,enter(w){w.st.wd={s:rnd(w.st)<.5?0:1,m:[0,0],l:''};},
  after(w){const s=w.st,d=s.wd;d.s=1-d.s;const i=d.s,p=s.pl[i],q=s.pl[1-i];let r=rnd(s),m=r<.32?'visk':r<.54?'mur':r<.74?'ambolt':r<.87?'hjerte':'skaeg';if(m===d.l)m=m==='visk'?'ambolt':'visk';
    let x=Math.round(p.x+(rnd(s)-.5)*120),y;if(m==='mur')x=Math.round(p.x+(q.x-p.x)*(.3+rnd(s)*.35));x=clamp(x,215,W-215);y=w.topAt(x);
    if(m==='visk'&&y>s.coffee-120)m='mur';if(m==='mur'&&(y>s.coffee-20||s.pl.some(u=>Math.abs(u.x-x)<52)))m='skaeg';
    d.l=m;w.pr.push({k:'tghaand',m,i,x,y,age:0});}},
 pal:{wall:PAP,mot:'#b9ab89',ice:'#77706a',ice2:'#a89c84',lay:[['#6b6256',52],['#4c463f',40],['#7a7062',46]],sp:[KUL,'#77706a']},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{g.strokeStyle='rgba(205,192,160,.5)';g.lineWidth=26;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.strokeStyle='rgba(205,192,160,.75)';g.lineWidth=5;g.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU+x;g.moveTo(x+cos(a)*r,y+sin(a)*r);g.lineTo(x+cos(a)*(r+16+jit(x,i)*22),y+sin(a)*(r+16)-6);}g.stroke();pen(g,kant(x,y,r+2,1.6,x),3,KUL);};
  g.__add=(g,x,y,r)=>{g.save();const p=ellP(x,y,r+1,r+1);krads(g,p,x-r,y-r,x+r,y+r,7,2.2,KUL,x+y);g.fillStyle='#8f8468';g.fill(p);g.restore();};
  path(0);g.clip();g.fillStyle='#857a66';g.fillRect(150,150,1100,700);
  for(const[y,c]of[[430,'rgba(32,29,28,.16)'],[540,'rgba(32,29,28,.2)'],[640,'rgba(32,29,28,.26)']])bund(g,150,1250,y,400,c,y*.02,12);
  krads(g,null,130,200,1260,520,15,2.6,'rgba(32,29,28,.42)',2,.4);krads(g,null,130,430,1260,650,12,3.4,'rgba(32,29,28,.5)',7,.7);krads(g,null,130,610,1260,810,9,4.4,'rgba(32,29,28,.62)',12,-.4);
  for(const[x,y,a,b]of[[380,560,90,18],[860,610,120,22],[1090,520,60,14]])tvaer(g,x,y,a,b,'#cdc0a0',.13,x);
  // noget har ligget her, og er blevet tegnet over
  krads(g,ellP(330,668,72,40),250,625,410,712,6,5,KUL,33,.5);g.fillStyle='#b9ab89';ell(g,314,660,3.4,5);g.fill();ell(g,342,663,2.6,3.6);g.fill();
  skrift(g,'her går det ned',700,640,30,'rgba(205,192,160,.72)',5);
  for(let k=0;k<4;k++){g.save();g.translate(jit(k,1)*7,k*2.2+2);surf(g,top,3);g.globalAlpha=k?.5:1;g.strokeStyle=KUL;g.lineWidth=k?4:12;g.lineJoin='round';g.stroke();g.restore();}
  g.strokeStyle=KUL;for(let x=176;x<1226;x+=5+R()*8){const t=top[Math.floor(x/2)];if(t>9000)continue;g.lineWidth=1.4+R()*2.4;g.beginPath();g.moveTo(x,t+8);g.lineTo(x-6-R()*8,t+20+R()*24);g.stroke();}},
 wall(g,I){vaeg(g,I,'',(g,I)=>{const{vw,vh,area}=I,R=lrand(77),h=vh-area.t-area.b,m=Math.max(vw,vh);g.fillStyle=PAP;g.fillRect(0,0,vw,vh);
   for(let i=0;i<9;i++){const x=R()*vw,y=R()*vh,r=60+R()*m*.16;g.fillStyle=i%2?'rgba(120,92,48,.10)':'rgba(240,228,196,.16)';g.fill(kant(x,y,r,r*.08,i));}
   for(const[x,y,r]of[[vw*.12,area.t+h*.3,64],[vw*.9,area.t+h*.72,90]]){g.fillStyle='rgba(110,78,36,.13)';const p=kant(x,y,r,3,r);g.fill(p);pen(g,p,2.4,'rgba(96,64,28,.42)');}
   krads(g,null,0,0,vw,vh,26,1,'rgba(90,72,44,.16)',5,.1);
   // foldet i fire og gemt længe
   for(const[a,b,c,d]of[[vw*.5,0,vw*.505,vh],[0,area.t+h*.47,vw,area.t+h*.46]]){pen(g,P2(`M${a} ${b}L${c} ${d}`),5,'rgba(90,66,34,.28)');pen(g,P2(`M${a-2} ${b-2}L${c-2} ${d-2}`),1.6,'rgba(244,234,206,.7)');}
   tvaer(g,vw*.72,area.t+h*.34,vw*.2,16,KUL,.05,4);tvaer(g,vw*.2,area.t+h*.14,vw*.18,14,KUL,.05,9);pletter(g,0,0,vw,vh,46,R,['rgba(60,40,20,.4)','rgba(32,29,28,.35)'],4);
   // brændt kant
   const e=new Path2D();e.rect(-40,-40,vw+80,vh+80);const q=[];for(let i=0;i<=60;i++)q.push([vw*i/60,area.t*.4+jit(i,1)*8]);for(let i=0;i<=60;i++)q.push([vw-5+jit(i,2)*7,area.t*.4+(vh-area.t*.4)*i/60]);for(let i=60;i>=0;i--)q.push([5+jit(i,3)*7,area.t*.4+(vh-area.t*.4)*i/60]);e.addPath(polyP(q));g.fillStyle='rgba(74,44,18,.55)';g.save();g.lineWidth=14;g.strokeStyle='rgba(74,44,18,.3)';g.stroke(polyP(q));g.restore();g.fillStyle='#17120f';g.fill(e,'evenodd');});},
 back(g,I){const{st}=I,v=Math.min(6,I.visit);bag(g,I,st.pl.map(p=>p.pot+p.name).join(),d=>{
   hus(d,v,st);
   // en sol, der er kradset ud
   if(!EX(I,2)&&!EX(I,5))kul(d,Array.from({length:14},(_,i)=>[960+cos(i*.483)*46,20+sin(i*.483)*44]),4,KUL,3);if(!EX(I,2)&&!EX(I,5))krads(d,ellP(960,20,60,52),890,-40,1030,76,8,4,KUL,6,.6);
   // det i midten. Skulle have været en kat
   const K=rough([[560,470],[566,372],[604,300],[598,196],[640,238],[700,226],[762,240],[806,190],[800,304],[836,380],[842,470]],6,3);d.fillStyle='rgba(32,29,28,.5)';d.fill(K);krads(d,K,540,190,860,480,9,5,KUL,3,.5);krads(d,K,540,190,860,480,13,4,'#2b2726',9,-.4);kul(d,[[560,470],[566,372],[604,300],[598,196],[640,238],[700,226],[762,240],[806,190],[800,304],[836,380],[842,470]],5.4,KUL,8,3,3);
   for(const[x,y,a,b]of[[662,292,11,7],[742,297,8,9]]){d.fillStyle=PAP;d.fill(kant(x,y,a,1.6,x));d.fillStyle=KUL;ell(d,x+1,y+1,2.4,b*.34);d.fill();}
   tvaer(d,706,352,60,9,PAP,.2,5);
   // i højre side: en skikkelse, der er visket ud - indtil den er tegnet igen
   const F=(x,y,s,al)=>{d.save();d.globalAlpha=al;d.translate(x,y);d.scale(s,s);kul(d,[[0,-190],[-13,-180],[-14,-160],[0,-148],[13,-160],[12,-181],[0,-190]],4,KUL,2);krads(d,ellP(0,-169,14,21),-20,-192,20,-146,4,3,KUL,4);const b=rough([[-16,-146],[16,-146],[24,-60],[20,0],[-22,0],[-22,-60]],4,2);krads(d,b,-34,-148,34,2,6,4,KUL,7,.3);kul(d,[[-16,-140],[-34,-84],[-36,-20],[-40,-2]],5,KUL,8);kul(d,[[16,-140],[33,-80],[37,-14],[42,4]],5,KUL,9);for(const q of[-1,1])for(let i=0;i<4;i++)kul(d,[[q*37,-14],[q*(34+i*5),18+i%2*7]],2.4,KUL,i+q,2);d.restore();};
   if(EX(I,3)){F(980,420,1.25,1);d.fillStyle=PAP;ell(d,975,208,3,4);d.fill();ell(d,988,210,2.4,3);d.fill();}
   else if(!EX(I,5)&&!EX(I,2)){F(990,408,.95,.22);tvaer(d,990,320,64,46,PAP,.16,3,22);tvaer(d,1000,330,58,34,KUL,.06,8,16);}
   // streger for hvert besøg. Nogen tæller
   if(EX(I,0)||v>2){const n=Math.min(40,I.visit);d.save();d.translate(292,128);for(let i=0;i<n;i++){const k=Math.floor(i/5),j=i%5;if(j<4)kul(d,[[k*52+j*9,0],[k*52+j*9+2,38]],3.6,KUL,i,2);else kul(d,[[k*52-6,30],[k*52+34,8]],3.6,ROED,i,2);}d.restore();}
   if(EX(I,1)&&!EX(I,2)&&!EX(I,5)&&!EX(I,3)){skrift(d,'den holder øje',1000,176,30,KUL,8,{max:190,r:.04});skrift(d,'med hullerne',996,212,30,KUL,3,{max:190,r:.04});}
   if(EX(I,2)){for(let i=0;i<9;i++)skrift(d,'ikke mig ikke mig ikke mig',1000+i*4,-80+i*38,34,'rgba(32,29,28,.8)',i*9,{r:-.03,max:260});}
   if(EX(I,4)){const x=322,y=250,p=kant(x,y,50,7,6);d.fillStyle='rgba(74,44,18,.6)';d.fill(kant(x,y,62,7,6));d.fillStyle='#0b0908';d.fill(p);for(let i=0;i<4;i++){const q=polyP([[x-30+i*15,y+20],[x-29+i*15,y+40],[x-27+i*14,y+58+i%2*6]],false);pen(d,q,11,INKC);pen(d,q,7,HUDG);d.fillStyle='#6d6046';ell(d,x-27+i*14,y+60+i%2*6,2.6,4);d.fill();}}
   if(EX(I,5)){const a=st.pl[0].name,b=st.pl[1].name;for(let i=0;i<8;i++){const t=i%2?a:b,y=150+i*36;skrift(d,t,1010,y,34,KUL,i*5,{max:170});if(i<7)kul(d,[[930,y-9],[1085,y-13]],4,ROED,i,2);}}
   else if(!EX(I,2))skrift(d,MRK[(I.visit-1)%4],700,166,30,ROED,I.visit,{r:-.02});});
  // eneste bevægelse: håndens skygge langs kanten, når den venter
  if(!I.V.pr.some(o=>o.k==='tghaand')){const q=I.toWorld(I.vw,I.area.t+(I.vh-I.area.t-I.area.b)*.3),s=I.calm?0:sin(I.A*.35)*14,z=1/I.cam.z;g.save();g.translate(q.x+s*z*.6,q.y);g.scale(z,z);g.fillStyle='rgba(32,22,12,.22)';g.beginPath();g.moveTo(20,-90);g.bezierCurveTo(-20,-84,-36,-50,-52,-12);g.lineTo(-46,-6);g.lineTo(-24,-34);g.lineTo(-40,18);g.lineTo(-32,22);g.lineTo(-10,-20);g.lineTo(-20,32);g.lineTo(-11,34);g.lineTo(6,-10);g.lineTo(2,34);g.lineTo(20,34);g.fill();g.restore();}},
 front(g,I){const{st,V}=I,n=1-(st.wd.s||0),p=st.pl[n];if(V.pr.length||I.busy)return;spr(g,'tgX',p.x-46,p.y-26,34,34,d=>{kul(d,[[-10,-11],[11,10]],5,ROED,2);kul(d,[[10,-12],[-11,11]],5,ROED,5);});},
 over(g,I){const a=I.toWorld(-20,0).x,b=I.toWorld(I.vw+20,0).x,y=I.st.coffee;g.save();g.beginPath();g.rect(a,y-14,b-a,600);g.clip();const c=bake('b2',['tg'].join(),2400,70,1,d=>{const p=new Path2D();p.moveTo(0,80);for(let x=0;x<=2400;x+=12)p.lineTo(x,14+jit(x,3)*5+sin(x*.03)*3);p.lineTo(2400,80);d.fillStyle='#2b2726';d.fill(p);pen(d,p,5,KUL);for(let r=0;r<4;r++){const q=new Path2D();for(let x=0;x<=2400;x+=12)q.lineTo(x,26+r*13+jit(x,r+8)*4+sin(x*.026+r)*3);pen(d,q,2,'rgba(205,192,160,.28)');}});g.drawImage(c,-500,y-14);g.fillStyle='#2b2726';g.fillRect(a,y+54,b-a,600);g.restore();},
 pot(g,kind,o,I){const mu=(I.st.wd.m||[])[o.i]||0;potte(g,kind,o,I,{id:'tg'+mu,c:'#bfb193',lw:3.4,skin(d,p,k,lv,dir){const A=[-32,-52,64,56],n=k.length;krads(d,p,-34,-50,34,4,{kamille:9,earl:4,kurt:6,matcha:5,chai:7,tove:8}[k]||7,2.2,'rgba(32,29,28,.75)',n,.5);
   d.save();d.clip(p);d.fillStyle='rgba(32,29,28,.4)';d.fill(P2('M8 -52L16 -26L8 4H40V-52Z'));
   if(mu===0){tvaer(d,dir*4,-24,15,8,PAP,.3,n,12);d.fillStyle=KUL;ell(d,dir*4-6,-26,2.4,3.4);d.fill();ell(d,dir*4+7,-24,2,2.6);d.fill();}
   else if(mu===1)krads(d,ellP(dir*4,-24,17,13),dir*4-20,-38,dir*4+20,-10,4,3.4,KUL,n,.5);
   else if(mu===2){tvaer(d,dir*4,-22,18,10,PAP,.35,n,14);d.fillStyle='#e6dcbe';const q=rough([[-15,-24],[14,-26],[17,-16],[4,-11],[-13,-14]],n,1);d.fill(q);kul(d,[[-15,-24],[14,-26],[17,-16],[4,-11],[-13,-14],[-15,-24]],2.4,KUL,3);for(let i=0;i<7;i++)kul(d,[[-12+i*4.2,-25],[-11+i*4.2,-13]],1.4,KUL,i,1,1);kul(d,[[-14,-19],[16,-20]],1.6,KUL,8,1);}
   else{tvaer(d,0,-24,20,12,PAP,.3,n,14);d.fillStyle=KUL;for(const[x,y]of[[-13,-31],[-5,-33],[4,-31],[12,-33],[-10,-21],[0,-22],[10,-20]]){ell(d,x,y,1.7,2.3);d.fill();}}
   d.restore();const q=krop(k);d.save();d.translate(1.6,-1.2);d.globalAlpha=.5;pen(d,q,2,KUL);d.restore();}});},
 ammo(g,o,I){const c={te:1,kage:1}[o.k];if(!c)return false;spr(g,'tgA',0,0,34,34,d=>{const p=kant(0,0,10,1.6,4);d.fillStyle='#5a534b';d.fill(p);krads(d,p,-12,-12,12,12,4,2.6,KUL,3);pen(d,p,3.6,KUL);});return true;},
 // arket trækkes langsomt af bunken
 trans(g,f,I,snap){const e=ez(f);g.save();g.translate(-e*I.vw*1.3,e*e*I.vh*.16);g.rotate(-e*.16);g.fillStyle='rgba(20,12,6,.4)';g.fillRect(10,12,I.vw,I.vh);g.drawImage(snap,0,0,I.vw,I.vh);const p=new Path2D();p.moveTo(I.vw,0);for(let i=0;i<=24;i++)p.lineTo(I.vw+8+jit(i,4)*14,I.vh*i/24);p.lineTo(I.vw-2,I.vh);p.closePath();g.fillStyle=PAP;g.fill(p);pen(g,p,1.6,KUL);g.restore();}};
tip('tegning',I=>{const v=I.visit,n=1-(I.st.wd.s||0);return[{at:[I.st.pl[n].x-46,I.st.pl[n].y-26,20],t:'Rødt kryds',x:'Hånden retter på '+I.st.pl[n].name+' næste gang. Du ved ikke, om den visker, tegner eller lapper.'},
  {at:[pa(I,452),300+NED(I),120],t:'Huset',x:v<2?'Der er ikke lys i vinduet.':v<4?'Der er lys i vinduet nu. Det var der ikke sidst.':'Det er her. Sådan ser stuen ud udefra. Hvem har stået dér?'},
  {at:[pa(I,700),320+NED(I),120],t:'Skulle have været en kat',x:'Trykket er sat så hårdt, at papiret er gået igennem.'},
  {at:[pa(I,985),300+NED(I),90],t:EX(I,3)?'Den er tegnet igen':'Visket ud',x:EX(I,3)?'Den er større end før.':'Her har stået en. Man kan stadig se trykket i papiret.'},
  ...(EX(I,4)?[{at:[pa(I,322),260+NED(I),56],t:'Hul i papiret',x:'Der burde være et bord bag arket.'}]:[])];});
SFX.tgkrads=({noise})=>{noise(.16,.13,2600,1700,0,'bandpass');noise(.14,.1,1900,2800,.14,'bandpass');};
SFX.tgvisk=({noise})=>{noise(.22,.22,700,420,0,'bandpass');};
SFX.tgklonk=({tone,noise})=>{tone(120,96,.8,.3,'triangle');tone(311,300,.6,.08,'sine');noise(.12,.35,900,160);};

// =====================================================================================
//  SPEJL: et plettet gammelt spejl. Det viser jer. Bare ikke helt samtidig
// =====================================================================================
const SOLV=['#8b948a','#a2a695','#727c76','#b4b49e','#626c67','#969a88'],FORG='#8a6d38';
// jævn deling i få, store skår: Voronoi ved at skære en firkant til med halvplaner
function skaarDel(P,x0,y0,x1,y1){return P.map((a,i)=>{let q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];P.forEach((b,j)=>{if(i===j)return;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,nx=b[0]-a[0],ny=b[1]-a[1],f=p=>(p[0]-mx)*nx+(p[1]-my)*ny,o=[];for(let k=0;k<q.length;k++){const u=q[k],v=q[(k+1)%q.length],fu=f(u),fv=f(v);if(fu<=0)o.push(u);if(fu*fv<0){const t=fu/(fu-fv);o.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}}q=o;});return q;});}
PROJ.byt={step(w,o){const a=w.st.pl[0],b=w.st.pl[1];if(o.age===1){o.a=[a.x,a.y];o.b=[b.x,b.y];w.sfx('spbyt');}
   if(o.age===96){const x=a.x,y=a.y;a.x=b.x;a.y=b.y;b.x=x;b.y=y;for(const i of[0,1]){const p=w.st.pl[i];p.vx=p.vy=0;p.ang=180-p.ang;if(p.fx.greb)w.setFx(i,'greb',null);}w.sfx('spklir');}
   if(o.age>126)w.kill(o);},
  // begge glider langsomt over til hinandens plads, hver i sin bue med sin farve
  draw(g,o,I){if(!o.a)return;const e=ez((o.age-10)/84),al=1-clamp((o.age-98)/26,0,1);[0,1].forEach(i=>{const A=i?o.b:o.a,B=i?o.a:o.b,h=i?-270:-130,P=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+h*4*t*(1-t)];
    const p=new Path2D();for(let t=0;t<=e+.001;t+=.04)p.lineTo(P(Math.min(t,e))[0],P(Math.min(t,e))[1]-24);g.save();g.globalAlpha=al;g.setLineDash([3,15]);pen(g,p,9,INKC);pen(g,p,5,SIDE[i]);g.restore();
    if(o.age<96){const q=P(e),u=I.st.pl[i];g.save();g.translate(q[0],q[1]);g.scale(1.12,1.12);drawPot(g,u.pot,{ang:u.ang+(180-2*u.ang)*e,hp:u.hp/u.max,side:i,t:0,mood:'n'});g.restore();}});}};
const LAG=[{},{}]; // spejlbilledernes egen, forsinkede vinkel (kun visning)
const stativ=(g,x,y,rev)=>spr(g,'spS'+rev,x,y-116,150,250,d=>{d.translate(0,116);inkLine(d,P2('M-40 6L-34 -26M40 6L34 -26M-46 6H46'),9);inkLine(d,P2('M-40 5L-34 -26M40 5L34 -26'),4.6,'#5e4a28');
   const p=rough([[-56,-22],[-60,-150],[-44,-202],[0,-222],[44,-204],[60,-150],[56,-22]],6,1.4),q=rough([[-43,-32],[-46,-148],[-32,-190],[0,-204],[33,-190],[46,-148],[43,-32]],7,.8);const f=new Path2D(p);f.addPath(q);
   d.save();d.fillStyle='#39453f';d.fill(q);d.clip(q);d.fillStyle='#4c5a52';d.fill(P2('M-60 -100L60 -210V-150L-60 -30Z'));pletter(d,-46,-206,92,176,26,lrand(5+rev),['rgba(94,66,30,.55)','rgba(20,24,22,.6)','rgba(150,146,120,.3)'],13);d.restore();
   d.save();d.lineJoin='round';d.fillStyle=FORG;d.fill(f,'evenodd');d.fillStyle='#4c3a1c';d.beginPath();d.save();d.clip(f,'evenodd');d.fillRect(20,-230,60,240);d.restore();hatch(d,p,'rgba(20,12,6,.0)',9,1);pen(d,p,3,INKC);pen(d,q,2.4,INKC);d.restore();
   for(const[a,b]of[[-52,-90],[53,-60],[-20,-212],[50,-170]])inkLine(d,crackP(a,b,14,a+60,1.6),1.6);
   if(rev){const c=crackP(34,-170,120,9,2.3);pen(d,c,3.2,INKC);pen(d,c,1,'#c4c4ae');}});
WORLDS.spejl={n:'Det plettede spejl',d:'Efter hvert skud bytter I plads.',
 help:'Efter hvert skud bytter de to potter plads - med huller, udsigt og det hele. Graver du modstanderen ned, ender du selv i hullet. Følg den prikkede linje i din egen farve, så ser du, hvor du havner.',
 tier:3,turns:4,
 rules:{hurt:skaan,after(w){const[a,b]=w.st.pl;w.pr.push({k:'byt',age:0,x:(a.x+b.x)/2,y:360});}},
 pal:{wall:'#2b3532',mot:'#242d2b',ice:'#c4c4ae',ice2:'#dedcc4',lay:[['#8b948a',50],['#626c67',36],['#a2a695',44]],sp:['#dedcc4','#8a6d38'],liq:{a:'#1d2624',b:'rgba(52,66,60,.86)',c:'#141a19',line:'#a2a695'}},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{pen(g,kant(x,y,r+2,3,x),9,'#141a19');g.lineCap='round';for(let i=0;i<6;i++){const p=crackP(x+cos(i*1.05+x)*r,y+sin(i*1.05+x)*r,24+r*.6,x+i,i*1.05+x);pen(g,p,2.6,'#141a19');}};g.__add=inkAdd('#b4b49e','#141a19',4,'#727c76');
  path(0);g.clip();g.fillStyle='#141a19';g.fillRect(150,150,1100,700);
  const P=[];for(let j=0;j<3;j++)for(let i=0;i<6;i++)P.push([200+i*200+(j%2)*90+(R()-.5)*110,370+j*165+(R()-.5)*90]);
  skaarDel(P,150,150,1250,820).forEach((q,i)=>{if(q.length<3)return;const c=[0,0];q.forEach(p=>{c[0]+=p[0]/q.length;c[1]+=p[1]/q.length;});const s=q.map(p=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1])||1,f=1-3.4/l;return[c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f];}),p=rough(s,i+2,.5),k=SOLV[i%6];g.fillStyle=k;g.fill(p);
    g.save();g.clip(p);g.translate(c[0],c[1]);g.rotate(jit(i,3)*1.5);
    // det samme mørke rum, brudt i hvert skår
    g.fillStyle=shade(k,-.24);g.fillRect(-300,20+jit(i,4)*50,600,400);g.fillStyle=shade(k,-.42);g.fillRect(-300,74+jit(i,4)*50,600,400);
    if(i%5===2){g.fillStyle='rgba(20,24,22,.62)';g.save();g.translate(0,14);g.fill(rough([[-10,34],[-15,0],[-5,-7],[-9,-19],[0,-29],[9,-19],[5,-7],[15,0],[11,34]],i,.8));g.restore();}
    g.fillStyle='rgba(222,220,196,.3)';g.fill(P2('M-170 -160L-130 -160L-190 200L-230 200Z'));g.restore();
    pen(g,p,2,'rgba(222,220,196,.55)');});
  pletter(g,160,260,1080,540,110,R,['rgba(84,58,26,.5)','rgba(20,24,22,.45)','rgba(110,84,44,.34)'],11);pletter(g,160,640,1080,170,60,R,['rgba(20,24,22,.55)','rgba(70,50,24,.5)'],17);
  surf(g,top,6);g.lineJoin='round';g.strokeStyle='#141a19';g.lineWidth=17;g.stroke();surf(g,top,5);g.strokeStyle='#c9c7ae';g.lineWidth=8;g.stroke();
  for(let i=0;i<46;i++){const x=180+R()*1040,t=top[Math.floor(x/2)];if(t>9000)continue;g.fillStyle='#141a19';g.fill(P2(`M${x} ${t-2}l${4+R()*9} 0l${-3} ${9+R()*8}Z`));}},
 wall(g,I){vaeg(g,I,'',(g,I)=>{const{vw,vh,area}=I,h=vh-area.t-area.b,R=lrand(19);g.fillStyle='#38433e';g.fillRect(0,0,vw,vh);
   // salen: høje spejlfelter, der er blevet blinde
   const n=vw>700?7:3,w=vw/n;for(let i=0;i<n;i++){const x=i*w+7,W0=w-14,y=area.t*.4,H0=h*.62+area.t*.6,p=rough([[x,y],[x+W0,y],[x+W0,y+H0],[x,y+H0]],i+3,1);g.fillStyle=['#55625a','#5e6a60','#4d5a53'][i%3];g.fill(p);g.save();g.clip(p);g.fillStyle='rgba(180,180,158,.16)';g.fill(P2(`M${x} ${y+H0*.62}L${x+W0} ${y+H0*.12}V${y+H0*.4}L${x} ${y+H0*.9}Z`));g.fillStyle='rgba(20,26,25,.34)';g.fillRect(x,y+H0*.74,W0,H0);
     pletter(g,x,y,W0,H0,90,R,['rgba(84,60,28,.36)','rgba(20,24,22,.36)','rgba(170,166,140,.18)'],8);for(let k=0;k<26;k++){const e=R()*2*(W0+H0),X=e<W0?x+e:e<W0+H0?x+W0:e<2*W0+H0?x+e-W0-H0:x,Y=e<W0?y:e<W0+H0?y+e-W0:e<2*W0+H0?y+H0:y+e-2*W0-H0;g.fillStyle='rgba(20,24,22,.32)';g.fill(kant(X,Y,5+R()*20,1.6,k));g.fill(kant(X,Y,3+R()*9,1,k));}g.restore();
     pen(g,p,9,INKC);pen(g,p,5,'#5e4a28');pen(g,p,1.2,'#a88a4e');}
   const fy=area.t+h*.62;g.fillStyle='#1c2322';g.fillRect(0,fy,vw,vh);riller(g,0,vw,fy,vh,y=>7+(y-fy)*.06,'rgba(140,142,122,.22)',1.2,R);g.fillStyle='#4c3a1c';g.fillRect(0,fy-5,vw,7);pen(g,P2(`M0 ${fy+3}H${vw}M0 ${fy-6}H${vw}`),2.2,INKC);});},
 back(g,I){const{st,V,A,dt}=I,M=V.map,tom=EX(I,5);
  M.starts.forEach((sx,i)=>{const x=sx+(i?-84:84),j=Math.floor(x/2),y=Math.min(M.top[j],M.top[clamp(j-20,86,613)],M.top[clamp(j+20,86,613)])+8;
    // hvem kommer til at stå her? Den, der står længst væk nu
    const k=Math.abs(st.pl[0].x-sx)>Math.abs(st.pl[1].x-sx)?0:1,p=st.pl[k],L=LAG[i];
    if(L.k!==k){if(L.k===undefined)L.k=k;L.w=(L.w||0)+dt;if(L.w>1.1+Math.min(3,I.visit)*.4){L.k=k;L.w=0;L.a=undefined;}}else L.w=0;
    const u=st.pl[L.k],mod=EX(I,2)&&!I.busy&&A%14>8,goal=mod?(i?150:30):180-(u.sa===undefined?u.ang:u.sa);L.a=L.a===undefined?goal:L.a+(goal-L.a)*Math.min(1,dt*(I.visit>2?.8:1.5));
    stativ(g,x,y,EX(I,0)&&i===0?1:0);
    if(!tom){g.save();g.beginPath();g.ellipse(x,y-112,41,84,0,0,TAU);g.clip();g.globalAlpha=.8;g.translate(x,y-66);g.scale(-1.12,1.12);g.scale(-1,1);drawPot(g,u.pot,{ang:L.a,hp:u.hp/u.max,side:L.k,t:0,mood:'n'});g.globalAlpha=1;g.translate(0,0);g.fillStyle='rgba(46,58,52,.42)';g.fillRect(-60,-130,120,170);g.restore();}
    // et lagen er trukket halvt ned over det ene
    if(EX(I,1)&&i===1)spr(g,'spK',x,y-150,160,180,d=>{d.translate(0,150);const p=rough([[-66,-96],[-66,-150],[-50,-206],[-8,-228],[46,-208],[64,-140],[68,-128],[58,-108],[40,-122],[22,-104],[4,-118],[-16,-98],[-34,-108],[-52,-82]],3,2);ink(d,p,'#a8a48c',{lw:3,s:16,hi:0,mid:true});inkLine(d,P2('M-30 -210Q-46 -150 -50 -92M4 -222Q-6 -160 -14 -104M34 -206Q38 -160 40 -126M-8 -190Q12 -150 22 -112'),2);hatch(d,p,'rgba(20,20,18,.35)',7,1.4,[-66,-230,134,160],1.1,3);});
    if(EX(I,3)&&i===0){txt(g,'byt',x-3,y-166,29,'rgba(222,220,196,.85)',{f:'italic 600 ',r:-.09});txt(g,'tilbage',x,y-140,25,'rgba(222,220,196,.85)',{f:'italic 600 ',r:-.07,max:80});}
    if(tom)txt(g,i?'her':'vi er',x,y-(i?80:112),34,'rgba(222,220,196,.8)',{f:'italic 600 '});});
  // en tredje potte mellem de to spejle, langt inde i glasset. Ingen spiller den
  if(EX(I,4)){g.save();g.translate(700+(I.cam.x-700)*PARA+190,300);g.globalAlpha=.6;g.scale(.78,.78);g.fillStyle='rgba(20,24,22,.5)';ell(g,4,0,34,6);g.fill();drawPot(g,Object.keys(POTS).find(k=>k!==st.pl[0].pot&&k!==st.pl[1].pot),{ang:90,hp:.2,t:0,mood:'n'});g.restore();}},
 pot(g,kind,o,I){const b=I.V.pr.find(q=>q.k==='byt');if(b&&b.a&&b.age<96)return;drawPot(g,kind,o);},
 // glasset slipper væggen i få store stykker
 trans(g,f,I,snap){const P=[[.2,.16],[.72,.1],[.5,.36],[.14,.56],[.86,.48],[.42,.72],[.8,.86],[.18,.92]].map(q=>[q[0]*I.vw,q[1]*I.vh]),k=snap.width/I.vw;skaarDel(P,0,0,I.vw,I.vh).forEach((q,i)=>{const e=Math.pow(clamp((f-.12-(i*3%8)*.045)/.55,0,1),2);if(e>=1)return;const c=P[i],p=polyP(q);g.save();g.translate(c[0],c[1]+e*I.vh*1.2);g.rotate(jit(i,1)*.7*e);g.translate(-c[0],-c[1]);g.save();g.clip(p);g.drawImage(snap,0,0,snap.width,snap.height,0,0,I.vw,I.vh);g.restore();if(f>.02){pen(g,p,3.4,INKC);pen(g,p,1.2,'#dedcc4');}g.restore();});}};
tip('spejl',I=>{const M=I.V.map;return M.starts.map((sx,i)=>{const x=sx+(i?-84:84),y=M.top[Math.floor(x/2)],k=Math.abs(I.st.pl[0].x-sx)>Math.abs(I.st.pl[1].x-sx)?0:1;return{at:[x,y-150,80],t:'Spejl',x:EX(I,5)?'Det er tomt. I står foran det, men det er tomt.':I.st.pl[k].name+' står her efter skuddet. Billedet er lidt bagud - '+(I.visit>2?'og nogle gange foran.':'det plejer det ikke at være.')};}).concat(EX(I,4)?[{at:[pa(I,890),280,46],t:'En tredje potte',x:'Den er kun i glasset. Lad være med at vende dig om.'}]:[]);});
SFX.spbyt=({tone})=>{tone(196,185,1.6,.09,'sine');tone(294,311,1.6,.06,'sine',.15);};
SFX.spklir=({tone})=>{for(let i=0;i<4;i++)tone(1500+((i*811)%1300),1400,.3,.035,'sine',i*.07);};

// =====================================================================================
//  NUL: her er ikke noget. Det er meget stille
// =====================================================================================
const LOFT=-20,GIPS='#b9bdb9',DYB='#23282b',SIG='#8a3b1e';
const TYN={let:{n:'LET',k:.45,a:1,t:'Skud falder langsomt'},tung:{n:'TUNG',k:1.75,a:3,t:'Skud falder hurtigt'},op:{n:'OPAD',k:-.55,up:1,a:2,t:'Op til loftet, så ned'},ost:{n:'MOD HØJRE',k:.7,sx:.5,a:2,t:'Skud falder til højre'},vest:{n:'MOD VENSTRE',k:.7,sx:-.5,a:2,t:'Skud falder til venstre'},nul:{n:'NÆSTEN INGEN',k:.14,a:1,t:'Lige ud - til en start'}};
const andre=(w,g)=>{const k=Object.keys(TYN).filter(q=>q!==g);return k[Math.floor(rnd(w.st)*k.length)];};
const vaelg=w=>{const d=w.st.wd;d.f=d.g;d.g=d.nx||andre(w,d.g);if(besog(w)>=3)d.nx=andre(w,d.g);}; // fra tredje besøg kendes også den næste
const rot=m=>m.sx?(m.sx>0?-Math.PI/2:Math.PI/2):m.up?Math.PI:0;
// sedlen på væggen. Den husker (alt sammen kun om selve spillet)
const SEDDEL=I=>{const st=I.st,v=I.visit,a=st.pl[0],b=st.pl[1],n=st.turn+st.round*3;const L=['Her skulle have været et rum.','Der er talt efter. Der er én for meget.','Bunden mangler. Lad være med at kigge ned.','Skygge fundet. Ejeren mangler.','Det bad om at blive. Det fik det lov til.','Døren burde ikke være der. Den ved det godt.'];
  const H=['Besøg nummer '+v+'. Det er noteret.','Sidst stod '+a.name+' længere til venstre.',b.name+' har '+b.hp+' porcelæn tilbage. Vi tæller igen om lidt.','I sagde også sidst, at det var sidste gang.','Stillingen er '+st.score[0]+'-'+st.score[1]+'. Den tredje har ikke skudt endnu.'];if(v>3)H.push('Der var to stole ved besøg '+(v-1)+'.');const Q=v<2?L:v<3?L.concat(H.slice(0,2)):H;return Q[n%Q.length];};
const HZ=I=>I.toWorld(0,I.area.t+(I.vh-I.area.t-felt(I).b)*(I.vw>700?.38:.5)).y; // horisonten i verdenskoordinater
const pilP=s=>P2(`M${-s*.07} ${-s*.6}H${s*.07}V${s*.34}H${s*.24}L0 ${s*.66}L${-s*.24} ${s*.34}H${-s*.07}Z`);
WORLDS.nul={noFlame:1,n:'Ingenting',d:'Tyngdekraften er ny i hver tur. Se pilen.',
 help:'Her er tomt, og tyngdekraften trækkes på ny efter hvert skud: let, tung, til siden, næsten ingen - eller opad. Falder skud opad, rammer de loftet og kommer ned igen. Pilen øverst viser, hvad der gælder, og sigtelinjen passer altid. Fra tredje besøg står der også, hvad der gælder bagefter.',
 tier:4,turns:4,noCat:1,noLiquid:1,
 rules:{enter(w){w.st.wd={};vaelg(w);},
  pro(w,o){const m=TYN[w.st.wd.g];if(!m)return;const f=(o.k==='espresso'?.45:o.slow||1)*GRAV*DT;let k=m.k;if(k<.2&&o.age>150)k=1;if(m.up){if(o.tur)k=1;else if(o.y<LOFT){o.tur=1;o.vy=Math.abs(o.vy)*.2+30;k=1;if(!o.probe)w.em('loft',{x:o.x});}}o.vy+=f*(k-1);if(m.sx)o.vx+=f*m.sx;},
  after(w){vaelg(w);w.pr.push({k:'nulskift',age:0,x:(w.st.pl[0].x+w.st.pl[1].x)/2,y:400});}},
 pal:{wall:'#c3c7c3',mot:'#bcc0bc',ice:'#d2d4ce',ice2:'#dedfd8',lay:[['#7d8584',50],['#737b7a',40],['#7d8584',50]],sp:['#5d6665','#5d6665'],liq:{a:DYB,b:DYB,c:DYB,line:DYB}},
 cake(g,{top,R,path}){g.__cut=(g,x,y,r)=>{pen(g,kant(x,y,r+1,1,x),7,'#3a4142');g.strokeStyle='#5d6665';g.lineWidth=1.4;g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU+x,l=8+Math.abs(jit(x,i))*20;g.moveTo(x+cos(a)*(r+4),y+sin(a)*(r+4));g.lineTo(x+cos(a)*(r+4+l),y+sin(a)*(r+4+l));}g.stroke();};g.__add=inkAdd('#d2d4ce','#3a4142',3.4,'#9aa19f');
  path(0);g.clip();g.fillStyle='#7d8584';g.fillRect(150,150,1100,700);
  // råt gips i tre toner. Ingen har givet det en overflade
  for(const[y,c]of[[500,'#717978'],[620,'#626a6a'],[720,'#4b5355']])bund(g,150,1250,y,400,c,y*.013,7);
  pletter(g,170,300,1060,480,70,R,['rgba(58,65,66,.22)','rgba(210,212,206,.14)'],16);riller(g,160,1240,560,800,y=>22-(y-560)*.05,'rgba(35,40,43,.4)',1.1,R);
  for(const[x,y,l,a]of[[420,470,90,1.5],[930,520,120,1.7],[690,430,70,1.3],[1130,560,80,1.9]])pen(g,crackP(x,y,l,x,a),1.8,'#3a4142');
  // opmåling, der aldrig blev færdig
  g.strokeStyle='rgba(35,40,43,.55)';g.lineWidth=1.4;g.setLineDash([10,8]);g.beginPath();g.moveTo(700,200);g.lineTo(700,800);g.stroke();g.setLineDash([]);txt(g,'ca. her',752,640,22,'rgba(222,224,216,.7)',{f:'600 '});
  surf(g,top,6);g.lineJoin='round';g.strokeStyle='#d9dbd4';g.lineWidth=13;g.stroke();surf(g,top,13);g.strokeStyle='#4b5355';g.lineWidth=2;g.stroke();},
 wall(g,I){vaeg(g,I,'',(g,I)=>{const{vw,vh,area}=I,h=vh-area.t-area.b,R=lrand(3),hy=area.t+h*.5;g.fillStyle='#c3c7c3';g.fillRect(0,0,vw,vh);g.fillStyle='#b4b9b6';g.fillRect(0,hy,vw,vh);pletter(g,0,0,vw,vh,16,R,['rgba(90,98,96,.10)'],40);g.fillStyle='rgba(35,40,43,.5)';g.fillRect(0,hy,vw*.61,1.4);g.fillRect(vw*.68,hy+.4,vw*.32,1.2);});},
 back(g,I){const{st,A}=I,m=TYN[st.wd.g]||TYN.let,hz=HZ(I),dx=(I.cam.x-700)*PARA,k=4-st.wleft;
  g.save();g.translate(dx,0);
  // en dør. Den er der altid. Ved sjette besøg er den kommet tættere på
  const naer=EX(I,5),aab=EX(I,2)||naer,ds=naer?1.7:.72,dX=naer?880:968;g.fillStyle='rgba(35,40,43,.2)';g.beginPath();g.moveTo(dX-30*ds,hz+2);g.lineTo(dX+30*ds,hz+2);g.lineTo(dX+130*ds,hz+40*ds);g.lineTo(dX+66*ds,hz+40*ds);g.fill();
  spr(g,'nuD'+aab+naer,dX,hz-66*ds,100,150,d=>{d.translate(0,66);ink(d,rough([[-34,2],[-33,-128],[34,-129],[34,2]],3,.7),'#8d9492',{lw:2.4,s:4,hi:0});d.fillStyle='#101314';d.fillRect(-26,-121,52,122);
    if(naer){d.fillStyle='#4b2c22';d.fillRect(-10,-121,36,122);d.fillStyle='#3b211b';for(let x=-8;x<26;x+=10)d.fillRect(x,-121,4,90);d.fillStyle='#1a1210';d.fillRect(-10,-28,36,29);d.fillStyle='#d8b45a';d.fillRect(4,-96,12,16);}
    ink(d,aab?polyP([[-26,-121],[-6,-111],[-6,12],[-26,1]]):rough([[-26,1],[-26,-121],[26,-121],[26,1]],5,.5),'#a4aaa7',{lw:2,s:5,hi:0});if(!aab)inkLine(d,P2('M-17 -110H17V-66H-17ZM-17 -54H17V-10H-17Z'),1.4,'#5d6665');d.fillStyle=SIG;ell(d,aab?-9:18,-58,2,2.6);d.fill();},ds);
  // de få ting, der kan være her. Ikke på én gang
  if(EX(I,0)){const x=574,y=hz+14;castShadow(g,x-4,y+30,40,80);spr(g,'nuS',x,y-10,80,110,d=>{d.translate(0,10);inkLine(d,P2('M-18 -48L-16 32M14 -50L15 28M-16 0L-6 24M16 0L26 26'),6.4);inkLine(d,P2('M-18 -48L-16 32M14 -50L15 28M-16 0L-6 24M16 0L26 26'),3,'#5d6665');ink(d,polyP([[-20,-4],[16,-6],[28,4],[-10,7]]),'#8d9492',{lw:2.2,s:3,hi:0});inkLine(d,P2('M-17 -42L14 -44M-17 -28L14 -30'),4.6);});}
  if(EX(I,1)){g.save();g.translate(800,hz+42);g.fillStyle='rgba(35,40,43,.34)';g.transform(1,0,-1.5,.42,0,0);g.fill(krop('earl'));g.beginPath();g.rect(-3,-60,6,16);g.fill();pen(g,P2('M16 -30L38 -40'),8,'rgba(35,40,43,.34)');g.restore();}
  if(EX(I,3))spr(g,'nuK',700,330,460,480,d=>{d.translate(-700,-330);const p=P2('M540 560C530 440 580 400 620 372C574 340 576 290 586 244L580 128Q606 130 654 178Q700 166 746 178Q794 130 820 128L814 244C824 290 826 340 780 372C820 400 870 440 860 560');d.setLineDash([26,9,70,14]);pen(d,p,3.4,'rgba(35,40,43,.42)');d.setLineDash([]);txt(d,'har været her',700,300,24,'rgba(35,40,43,.6)',{f:'600 '});});
  // den tredje. Nærmere for hver tur
  if(EX(I,4)){const s=.4+k*.18,x=390+k*52;g.save();g.translate(x,hz+4+k*8);g.scale(s,s);castShadow(g,0,0,40,90);g.fillStyle=DYB;g.fill(krop('kamille'));pen(g,P2('M0 -25L42 -34'),10,DYB);pen(g,P2('M-18 -37Q-39 -40 -37 -23Q-35 -10 -20 -10'),5,DYB);pen(g,P2('M-9 -47H9M0 -47V-54'),6,DYB);g.restore();}
  g.restore();
  // væggens seddel: lille, skrevet på maskine
  if(!m.up){const big=I.vw>700,z=1/I.cam.z,N=I.toWorld(I.vw*(big?.13:naer?.32:.5),I.area.t+(I.vh-I.area.t-felt(I).b)*(big?.25:.27)),t=SEDDEL(I);g.save();g.translate(N.x,N.y);g.scale(z,z);g.font='600 17px Figtree,sans-serif';const L=[];let l='';for(const o of t.split(' ')){if(g.measureText(l+' '+o).width>(naer&&!big?160:200)){L.push(l);l=o;}else l=l?l+' '+o:o;}L.push(l);g.rotate(-.012);L.forEach((q,i)=>txt(g,q,0,i*21,17,'#3a4142',{f:'600 '}));g.restore();}
  if(m.up){const a=I.toWorld(-10,0).x,b=I.toWorld(I.vw+10,0).x;g.fillStyle='#7d8584';g.fillRect(a,LOFT-60,b-a,48);g.fillStyle='#4b5355';g.fillRect(a,LOFT-18,b-a,7);pen(g,P2(`M${a} ${LOFT-11}H${b}`),3.4,DYB);}},
 over(g,I){const a=I.toWorld(-20,0).x,b=I.toWorld(I.vw+20,0).x,y=I.st.coffee;g.fillStyle=DYB;g.fillRect(a,y,b-a,600);g.fillStyle='#0f1213';g.fillRect(a,y+34,b-a,600);g.fillStyle='#d9dbd4';g.fillRect(a,y-2,b-a,2.4);},
 screen(g,I){const{vw,area,st,A}=I,s=I.V.pr.find(o=>o.k==='nulskift'),m=TYN[st.wd.g]||TYN.let,nx=st.wd.nx&&TYN[st.wd.nx],x=vw>700?16:8,y=area.t+(vw>700?14:6),w=nx?186:178,h=nx?64:46;g.translate(x,y);g.fillStyle='rgba(222,224,216,.94)';g.fillRect(0,0,w,h);g.strokeStyle=DYB;g.lineWidth=1.6;g.strokeRect(0,0,w,h);
   const r1=rot(m),f=st.wd.f&&TYN[st.wd.f];let r=r1;if(s&&f){const e=ez((s.age-16)/60),r0=rot(f);let d=(r1-r0)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;r=r0+d*e;}
   g.save();g.translate(23,23);g.rotate(r);g.translate(0,I.calm?0:sin(A*1.6)*1.4);g.fillStyle=SIG;g.scale(1.5,1);g.fill(pilP(28));g.restore();txt(g,m.n,44,20,17,DYB,{al:'left',max:w-50});txt(g,m.t,44,38,14.5,'#3a4142',{al:'left',f:'700 ',max:w-50});if(nx)txt(g,'Bagefter: '+nx.n.toLowerCase(),44,56,14.5,SIG,{al:'left',f:'800 ',max:w-50});},
 onEvent(e){if(e.k==='loft'&&typeof puff==='function')puff(e.x,LOFT,4,['#7d8584','#d9dbd4'],70,{r:3});},
 pot(g,kind,o,I){potte(g,kind,o,I,{id:'nu',c:{kamille:'#dcddd6',earl:'#c3c5bf',kurt:'#cfd0c8',matcha:'#b4b8b2',chai:'#e0e0d8',tove:'#c9ccc8'}[kind]||'#d2d4ce',lw:2.6,skin(d,p,k,lv,dir){const A=[-32,-52,64,56];pletter(d,-26,-46,52,46,8,lrand(k.length),['rgba(58,65,66,.18)'],7);d.save();d.clip(p);hatch(d,P2('M6 -52L14 -26L6 4H40V-52Z'),'rgba(35,40,43,.5)',4.4,1.2,A,1,2);d.restore();
   // hvor ansigtet skulle have siddet, er der kun trykket fra to tommelfingre
   for(const[x,y]of[[-6,-27],[8,-25]]){d.fillStyle='rgba(35,40,43,.42)';ell(d,dir*3+x,y,4,4.6);d.fill();d.fillStyle='rgba(35,40,43,.5)';ell(d,dir*3+x+1,y+1.2,2.6,3);d.fill();}}});},
 ammo(g,o){if(o.k!=='te'&&o.k!=='kage')return false;ink(g,ellP(0,0,9,9),'#d9dbd4',{lw:2.6,s:4,hi:0,mid:true});return true;},
 // virkeligheden trækkes ned som et rullegardin
 trans(g,f,I,snap){const e=ez(f),y=e*I.vh,k=snap.height/I.vh;g.drawImage(snap,0,0,snap.width,snap.height-y*k,0,y,I.vw,I.vh-y);g.fillStyle='rgba(35,40,43,.3)';g.fillRect(0,y-7,I.vw,7);g.fillStyle='#8d9492';g.fillRect(0,y-3,I.vw,9);g.fillStyle=INKC;g.fillRect(0,y+6,I.vw,2);}};
// pilen drejer langsomt fra den gamle retning til den nye, stort og midt i billedet
PROJ.nulskift={step(w,o){if(o.age===1){const m=TYN[w.st.wd.g];w.sfx('nulskift');w.em('toast',{t:'Ny tyngdekraft: '+m.n});}if(o.age>112)w.kill(o);},
 draw(g,o,I){const d=I.st.wd,m=TYN[d.g],f=TYN[d.f]||m,e=ez((o.age-16)/60),a=ez(o.age/14)*(1-ez((o.age-92)/20));let r0=rot(f),r=(rot(m)-r0)%TAU;if(r>Math.PI)r-=TAU;if(r<-Math.PI)r+=TAU;const q=I.toWorld(I.area.l+(I.vw-I.area.l)/2,I.area.t+(I.vh-I.area.t-I.area.b)*.36);g.globalAlpha=a;g.translate(q.x,q.y);g.rotate(r0+r*e);const w=[0,.8,1.05,1.4],s=w[f.a]+(w[m.a]-w[f.a])*e;g.scale(1.5*s,s);ink(g,pilP(200),SIG,{lw:3,s:7,hi:0});}};
tip('nul',I=>{const hz=HZ(I),m=TYN[I.st.wd.g]||TYN.let,q=I.toWorld((I.vw>700?16:8)+90,I.area.t+30),big=EX(I,5);return[{at:[q.x,q.y,95/I.cam.z],t:'Tyngdekraft: '+m.n.toLowerCase(),x:m.t+'. Skifter efter hvert skud. Sigtelinjen passer altid.'},
  {at:[pa(I,big?880:968),hz-60,big?100:50],t:'Dør',x:big?'Den er kommet tættere på. Derinde er stuen. Den ser tom ud.':EX(I,2)?'Den er åben nu.':'Den fører ikke noget sted hen. Den er låst udefra.'},
  ...(EX(I,0)?[{at:[pa(I,574),hz,44],t:'Stol',x:'Sædet er varmt.'}]:[]),...(EX(I,1)?[{at:[pa(I,830),hz+30,44],t:'Skygge',x:'Der står ikke nogen dér.'}]:[]),...(EX(I,3)?[{at:[pa(I,700),280,110],t:'Omrids',x:'Kattens plads. Den har ikke været her længe.'}]:[]),...(EX(I,4)?[{at:[pa(I,390+(4-I.st.wleft)*52),hz-10,46],t:'Den tredje',x:'Den har ingen tur. Den kommer nærmere, hver gang I har.'}]:[]),
  ...(m.up?[{at:[wxc(I),LOFT-34,60],t:'Loftet',x:'Skud falder op hertil og derefter ned igen.'}]:[])];});
const wxc=I=>I.cam.x;
SFX.nulskift=({tone})=>{tone(82,78,1.8,.16,'sine');tone(123,117,1.8,.07,'sine',.2);};
}
