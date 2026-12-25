// ===== GYS: kun visning. Intet her må ændre spiltilstanden =====
{
const FIG='Figtree,sans-serif',SHR='Shrikhand,serif',NAVY='#14203f',PCREAM='#fff3d6',GUL='#ffc531',ROED='#c8281e';
const I3=(g,p,c,o={})=>{const s=o.s??5;ink(g,p,c,{lw:(o.lw??3)*.74,s:s*(s>5?1.7:1.35),hi:(o.hi??2)*.7,mid:s>5,ink:o.ink,dark:o.dark,light:o.light});};
const ease=f=>f*f*(3-2*f),up=(f,k=3)=>1-Math.pow(1-clamp(f,0,1),k);
const oje=(g,x,y,a,b,px,py,ir='#c8281e',pr=.3,lw=3)=>{if(b<1.2){inkLine(g,P2(`M${x-a} ${y} H${x+a}`),lw);return;}I3(g,ellP(x,y,a,b),'#fff6df',{lw,s:a*.2,hi:0,dark:'#cdbfc4'});g.save();g.clip(ellP(x,y,a,b));const m=Math.min(a,b);g.fillStyle=ir;g.beginPath();g.arc(x+px*a*.36,y+py*b*.36,m*.6,0,7);g.fill();g.fillStyle=INKC;g.beginPath();g.arc(x+px*a*.42,y+py*b*.42,m*pr,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+px*a*.42-m*.2,y+py*b*.42-m*.22,m*.13,0,7);g.fill();g.restore();};
const spiller=()=>V.st.pl[V.st.who];

// ---------- plan pr. tur: samme kamp, samme gys ----------
let S={key:'',list:[],t:0,an:0,dr:0},act=[],dod=null,hudT=0,tving=null;
const SMAA=['skygge','ansigt','haender','kaffe','tal','hvisk'],STORE=['brag','mange','lysud'];
function plan(st){const m=st.mad||0,R=lrand(((st.mseed|0)^(st.turn*92821)^(st.round*7919))|0),l=[],hj=st.world==='kage';R();if(m<30)return l;
  const big=m>75?st.turn%2===st.mseed%2:m>48&&st.turn%3===st.mseed%3;
  if(big&&R()<.8&&hj)l.push({id:STORE[Math.floor(R()*STORE.length)],t0:1.3+R()*1.6});
  const n=!hj?(R()<.35?1:0):m>75?(big?1:2):R()<.16+m/170?1:0,p=SMAA.slice();for(let i=0;i<n;i++)l.push({id:p.splice(Math.floor(R()*p.length),1)[0],t0:(big?6:2)+i*5+R()*3});
  if(hj&&m>55&&R()<(m>75?.4:.16))l.push({id:'klip',an:1,t0:.05+R()*.2});for(const q of l)q.s=Math.floor(R()*1e6);return l;}
const DUR={skygge:6.4,ansigt:99,haender:3.6,kaffe:5,tal:1.1,hvisk:2,brag:3.3,mange:3,lysud:2.7,klip:.13};
const LYD={skygge:'gys_skridt',haender:'gys_negle',kaffe:'gys_kaffe',hvisk:'gys_hvisk',mange:'gys_sug',lysud:'gys_lys_ud',klip:'gys_klip'};
function start(id,s=1){if(id==='klip'&&calm)return;act.push({id,s,t:0,d:calm&&id==='brag'?3.3:DUR[id]});if(LYD[id])snd.sfx(LYD[id]);if(id==='brag'&&HOOK.duck)HOOK.duck(3.1,0);if(id==='tal')talGys(s);}
// til afprøvning: HOOK.gys('brag')
HOOK.gys=(id,s)=>start(id,s||1);HOOK.gysDoed=(i,k)=>{const p=V.st.pl[i];dod={i,k,x:p.x,y:p.y,t:0,m:V.st.mseed};};
const har=id=>act.find(a=>a.id===id);
HOOK.frame.push(dt=>{if(!V||!G)return;const st=V.st;if(G.mode==='demo'||ui==='home'){act=[];return;}
  const k=st.mseed+'/'+st.turn;if(k!==S.key){S={key:k,list:plan(st),t:0,an:0,dr:0};act=act.filter(a=>a.id==='klip');}
  const dragging=!!(drag&&drag.on);if(trans)return;if(ui==='aim'||ui==='wait')S.t+=dt;if(ui==='anim')S.an+=dt;
  for(const q of S.list){if(q.done||q.id==='ansigt')continue;if(q.an?ui==='anim'&&S.an>q.t0&&cur&&cur.stage===1:(ui==='aim'||ui==='wait')&&S.t>q.t0&&!dragging&&$('sheet').hidden){q.done=1;start(q.id,q.s);}}
  S.dr=dragging?S.dr+dt:0;
  for(const a of act){a.t+=dt;if(dragging||(ui==='anim'&&a.id!=='klip'))a.flugt=(a.flugt||0)+dt;
    if(a.id==='brag'&&!a.b&&a.t>2.05){a.b=1;if(!a.flugt){snd.sfx('gys_stort');if(!calm)shake=18;}}}
  act=act.filter(a=>a.t<a.d&&(a.flugt||0)<.28);
  if(hudT>0){hudT-=dt;if(hudT<=0)hud();}
  if(dod){dod.t+=dt;if(dod.t>3||dod.m!==st.mseed)dod=null;}});

// ---------- tal der lyver et øjeblik ----------
function talGys(s){const i=s%2,e=$('p'+i);if(!e)return;const h=e.querySelector('.hp'),n=e.querySelector('.nm');const T=[['666','Nogen'],['13','Løb'],['AV','Kød'],['0','Ingen'],['−1','Bag dig'],['TE','Hjælp']][Math.floor(s/2)%6];if(h)h.textContent=T[0];if(n)n.textContent=T[1];hudT=1;snd.sfx('gys_lille');}

// ---------- baggrund ----------
const wc=()=>{const p=palOf(V.st);return hexrgb(p.wall)?p.wall:'#3a2a44';};
const FL=[[.1,.17],[.88,.3],[.3,.07],[.74,.13],[.94,.44],[.06,.42],[.52,.06]];
function skyggeFigur(g,k,T,x,h){const s=Math.sin(T*5),f=h/200;g.save();g.scale(f,f);
  if(k===0){ // for lang mand med hat
    g.beginPath();g.ellipse(0,-172,17,22,0,0,7);g.fill();g.fill(P2('M-36 -186 h72 v6 h-72 z M-20 -186 v-40 h40 v40 z M-20 -150 Q0 -158 20 -150 L26 -62 H-26 Z'));g.lineWidth=13;g.beginPath();g.moveTo(-9,-66);g.lineTo(-8-s*22,-34);g.lineTo(-14-s*30,0);g.moveTo(9,-66);g.lineTo(8+s*22,-34);g.lineTo(2+s*30,0);g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(-18,-142);g.quadraticCurveTo(-44+s*10,-90,-34+s*16,-18);g.moveTo(18,-142);g.quadraticCurveTo(44+s*10,-90,34+s*16,-18);g.stroke();g.lineWidth=3;g.beginPath();for(const q of[-34,34])for(let i=-2;i<3;i++){g.moveTo(q+s*16,-20);g.lineTo(q+s*16+i*5,2);}g.stroke();}
  else if(k===1){ // tekande på edderkoppeben
    g.beginPath();g.ellipse(0,-120,44,38,0,0,7);g.fill();g.fill(P2('M38 -128 Q64 -126 76 -154 l10 4 Q74 -108 40 -106 z M-10 -158 h20 v-10 h-20 z'));g.lineWidth=9;g.beginPath();g.ellipse(-48,-122,18,20,0,0,7);g.stroke();g.lineWidth=8;g.beginPath();for(let i=0;i<6;i++){const d=i<3?-1:1,q=(i%3)*22+30,u=Math.sin(T*7+i*2)*10;g.moveTo(d*22,-96);g.lineTo(d*(q+14),-120-(i%3)*12+u);g.lineTo(d*(q+30)+u,0);}g.stroke();}
  else{ // familie på række, der holder i hånd
    for(let i=0;i<4;i++){const q=(i-1.5)*52,a=[1,.86,.52,.3][i],u=Math.abs(Math.sin(T*5+i))*5;g.save();g.translate(q,-u);g.scale(a,a);g.beginPath();g.ellipse(0,-168,20,24,0,0,7);g.fill();g.fill(P2('M-24 -140 Q0 -156 24 -140 L34 -40 H-34 Z M-16 -44 h11 V0 h-11 z M5 -44 h11 V0 h-11 z'));g.restore();}g.lineWidth=7;g.beginPath();g.moveTo(-78,-90);g.lineTo(-26,-80);g.lineTo(26,-52);g.lineTo(78,-30);g.stroke();}
  g.restore();}
HOOK.draw.wall.push((g,I)=>{if(!V||G.mode==='demo')return;const m=I.mad,T=I.T,h=I.vh-I.area.t-I.area.b,wl=wc(),dk=shade(wl,-.42);
  // te siver ned ad væggen
  if(m>45&&V.st.world==='kage'){const n=Math.floor((m-40)/9),q=(m-45)/55;for(let i=0;i<n;i++){const x=((i*137+V.st.mseed%89)%100)/100*I.vw,l=h*(.12+((i*53)%40)/100)*q*(1+.06*Math.sin(T*.5+i))+20,w=5+(i*7)%8,t=I.area.t-6;patch(g,P2(`M${x-w*1.6} ${t} Q${x-w*.5} ${t+l*.3} ${x-w*.55} ${t+l} Q${x} ${t+l+w*1.8} ${x+w*.55} ${t+l} Q${x+w*.5} ${t+l*.3} ${x+w*1.6} ${t} Z`),shade(wl,-.5),INKC,1.6);}}
  // blomsterne begynder at kigge
  if(m>62&&V.st.world==='kage'){const a=I.V.pr.find(o=>o.x!==undefined&&o.y!==undefined)||spiller(),n=Math.min(FL.length,Math.floor((m-55)/6));for(let i=0;i<n;i++){const x=FL[i][0]*I.vw,y=I.area.t+FL[i][1]*h,c=Math.sin(T*.7+i*2.4),op=clamp(c*5+3.6,0,1)*((T+i*1.7)%4.3<.13?.05:1),wx=I.toWorld(x,y),d=Math.hypot(a.x-wx.x,a.y-wx.y)||1;g.save();g.globalAlpha=.9;for(let k=0;k<7;k++){const q=k*.9;I3(g,ellP(x+Math.cos(q)*17,y+Math.sin(q)*17,8,8),shade(wl,-.24),{lw:2,s:3,hi:0});}oje(g,x,y,13,13*op,(a.x-wx.x)/d,(a.y-wx.y)/d,GUL,.34,2.6);g.restore();}}
  const sk=har('skygge');if(sk){const f=sk.t/sk.d,k=sk.s%3,d=sk.s&8?1:-1,stop=f>.42&&f<.62,ff=f<.42?f/.42*.5:f<.62?.5:.5+(f-.62)/.38*.5,x=I.vw/2+d*(-.85+1.7*ff)*I.vw,H=h*.92;g.save();g.globalAlpha=(I.calm?.5:.62)*(1-(sk.flugt||0)*3);g.translate(x,I.area.t+h*.98);g.scale(d,1);g.fillStyle=g.strokeStyle=shade(wl,-.72);g.lineCap=g.lineJoin='round';skyggeFigur(g,k,stop?0:T,x,H);g.restore();
    if(stop&&k<2){const e=clamp((f-.46)*30,0,1)*clamp((.6-f)*30,0,1),s=H/200,y0=I.area.t+h*.98-(k?122:172)*s;for(const q of[-1,1])oje(g,x+q*(k?17:8)*s,y0,(k?9:6)*s,(k?9:6)*s*e,0,.2,'#fff6df',.3,2.4);}}
  // ansigtet i tapetet: kun mens man trækker
  const pl=S.list.find(q=>q.id==='ansigt');if((pl||tving==='ansigt')&&S.dr>.5&&drag&&drag.on){const f=ease(clamp((S.dr-.5)/2.2,0,1)),r=Math.min(I.vw*.44,h*.4),cx=I.vw*.5,cy=I.area.t+r*.98,op=.25+.75*clamp((aim?aim.pow:50)/100,0,1);if(!S.hv&&f>.6){S.hv=1;snd.sfx('gys_hvisk');}
    g.save();g.globalAlpha=f*.92;g.translate(cx,cy);g.scale(r/100,r/100);const L=shade(wl,.2),D=shade(wl,-.3),DD=shade(wl,-.66);
    const hd=P2('M-84 -20 C-92 -84 -44 -98 0 -98 C44 -98 92 -84 84 -20 C82 50 44 100 0 100 C-44 100 -82 50 -84 -20 Z');I3(g,hd,L,{lw:2.6,s:17,hi:3,dark:D,ink:DD});g.save();g.clip(hd);g.globalAlpha=f*.35;g.fillStyle=D;for(let i=-90;i<90;i+=30)g.fillRect(i,-100,15,210);g.restore();
    for(const s of[-1,1]){g.fillStyle=DD;g.fill(P2(`M${s*12} -26 Q${s*30} -62 ${s*62} -34 Q${s*56} 0 ${s*32} 0 Q${s*12} -6 ${s*12} -26 Z`));const a=aim?rad(aim.ang):1;g.fillStyle='#fff6df';g.beginPath();g.arc(s*36+Math.cos(a)*9,-24-Math.sin(a)*8,5.5,0,7);g.fill();inkLine(g,P2(`M${s*8} -50 Q${s*36} -78 ${s*70} -52`),3,DD);inkLine(g,P2(`M${s*28} 12 Q${s*46} 34 ${s*34} 58`),2.4,DD);}
    g.fillStyle=D;g.fill(P2('M-3 -22 L-14 20 Q0 30 14 20 L6 -22 Z'));inkLine(g,P2('M-14 20 Q0 30 14 20'),2.6,DD);const mo=P2(`M-40 40 Q0 ${30-op*6} 40 40 Q${34} ${46+op*48} 0 ${48+op*48} Q-34 ${46+op*48} -40 40 Z`);g.fillStyle=DD;g.fill(mo);g.save();g.clip(mo);g.fillStyle=L;for(let i=-3;i<4;i++){g.fill(rrP(i*12-5,28,10,17,3));g.fill(rrP(i*12-5,42+op*44,10,17,3));}g.restore();inkLine(g,mo,2.6,DD);g.restore();}
});
// den fjerde ved bordet: nærmere for hver tur, og så væk igen
const fjerde=st=>{const m=st.mad||0;if(m<40||st.world!=='kage')return 0;const b=Math.floor(st.turn/4),R=lrand((st.mseed^(b*4099))|0);R();return R()<(m>75?.75:.5)?1+st.turn%4:0;};
function gaest(g,T,n,s){ // fod i 0,0
  I3(g,P2('M-78 60 C-84 -70 -56 -150 0 -154 C56 -150 84 -70 78 60 Z'),'#4a3f57',{lw:6,s:22,hi:4});inkLine(g,P2('M0 -146 V60 M-30 -140 L0 -96 L30 -140'),4);for(let i=0;i<4;i++)I3(g,ellP(0,-76+i*34,6),'#cfc3b0',{lw:3,s:3,hi:0});
  g.save();g.translate(0,-150);g.rotate(Math.sin(T*.37)*.05+(n>2?.24:.1)*s);I3(g,rrP(-14,-24,28,50,8),'#b8ab98',{lw:5,s:8});const h=P2('M-50 -92 C-54 -156 54 -156 50 -92 C52 -36 34 -4 0 -2 C-34 -4 -52 -36 -50 -92 Z');I3(g,h,'#e2d6c0',{lw:6,s:22,hi:5});inkLine(g,P2('M-46 -112 Q-20 -140 0 -122 Q22 -140 46 -112 M-40 -124 L-46 -150 M36 -126 L46 -148'),4);
  if(n<3){inkLine(g,P2('M-28 -80 q8 5 16 0 M12 -80 q8 5 16 0'),4);inkLine(g,P2('M-14 -34 Q0 -28 14 -34'),4);}else{const w=n>3?1:.55;for(const q of[-1,1]){g.fillStyle=INKC;g.beginPath();g.ellipse(q*20,-82,13*w+3,17*w+3,0,0,7);g.fill();g.fillStyle='#fff6df';g.beginPath();g.arc(q*20+s*3,-80,3.4,0,7);g.fill();}const m=P2(`M-40 -50 Q0 ${-22} 40 -50 Q${34} ${-46+w*34} 0 ${-24+w*22} Q-34 ${-46+w*34} -40 -50 Z`);I3(g,m,'#3d0a1e',{lw:4,s:0,hi:0});g.save();g.clip(m);g.fillStyle='#fff1d2';for(let i=-5;i<6;i++){g.fill(rrP(i*8-3.4,-52,7,20+w*4,2));}inkLine(g,P2('M-38 -34 Q0 -14 38 -34'),2);g.restore();}
  g.restore();I3(g,P2('M60 -60 Q96 -40 74 0 L52 -10 Z'),'#4a3f57',{lw:5,s:8});I3(g,P2('M36 -26 h38 q-2 26 -19 26 q-17 0 -19 -26 z'),'#fff1d2',{lw:4.5,s:8});inkLine(g,P2('M74 -20 q14 2 2 16'),4);}
HOOK.draw.back.push((g,I)=>{if(!V||G.mode==='demo')return;const n=tving&&+tving||fjerde(V.st);if(!n)return;const s=V.st.mseed&1?1:-1;g.translate(700+s*[0,322,300,262,226][n]+I.cam.x*.12-84,[0,560,555,560,590][n]);const k=[0,.78,.95,1.2,1.62][n];g.scale(k,k);gaest(g,I.T,n,-s);});
// kaffen kigger
HOOK.draw.over.push((g,I)=>{const a=har('kaffe'),W0=WORLDS[V.st.world];if(!a||(W0&&W0.noLiquid))return;const c=V.st.coffee,t=spiller(),R=lrand(a.s);for(let i=0;i<6;i++){const x=230+i*188+R()*50,d=R()*1.2,o=ease(clamp((a.t-d)*2.2,0,1))*ease(clamp((a.d-a.t)*3,0,1))*((a.t*1.3+i)%2.6<.12?.08:1)*(1-(a.flugt||0)*3.4),y=c+12+Math.sin(I.T*1.6+i)*5,q=30+R()*14,dx=t.x-x,l=Math.hypot(dx,t.y-y)||1;if(o<=.02)continue;patch(g,ellP(x,y+4,q*2.5,q*.95),'rgba(20,8,16,.5)',INKC,2.4);for(const s of[-1,1])oje(g,x+s*q*1.02,y,q*.82,q*.78*o,dx/l,(t.y-y)/l,'#e8a32a',.3,5);}});

// ---------- forgrund, skærmkoordinater ----------
let vig={k:'',c:null};
function vignet(g,I){const lv=Math.floor((I.mad-28)/9);if(lv<1)return;const t=0,h=I.vh-I.area.b,k=lv+'/'+I.vw+'/'+Math.round(h/8);if(vig.k!==k){const c=document.createElement('canvas'),q=c.getContext('2d'),H=Math.max(50,h);c.width=I.vw;c.height=H;const R=lrand(lv*13+5),dp=Math.min(I.vw,H)*.02*lv;for(const[u,al]of[[1.7,.14],[1,.26],[.45,.55]]){const p=new Path2D();p.rect(-5,-5,I.vw+10,H+10);const n=46,pt=[];for(let i=0;i<n;i++){const a=i/n*6.2832,ca=Math.cos(a),sa=Math.sin(a),e=dp*u*(.5+R()*1.1)*(1+Math.abs(ca*sa)*2.6)*(sa>-.15?.16:sa>-.55?.5:1);pt.push([I.vw/2+Math.sign(ca)*Math.pow(Math.abs(ca),.36)*(I.vw/2-e),H/2+Math.sign(sa)*Math.pow(Math.abs(sa),.36)*(H/2-e)]);}p.addPath(blobP(pt));q.fillStyle='rgba(24,6,30,'+al+')';q.fill(p,'evenodd');}vig={k,c};}
  g.drawImage(vig.c,0,t);}
// kasse i skærmkoordinater: er den mindst 60 px fra begge potter?
const fri=(I,x0,y0,x1,y1)=>V.st.pl.every(p=>{if(p.hp<=0)return true;const f=mid(),z=I.cam.z,x=(p.x-I.cam.x)*z+f.x,y=(p.y-24-I.cam.y)*z+f.y,r=30*z,dx=Math.max(x0-x,0,x-x1),dy=Math.max(y0-y,0,y-y1);return Math.hypot(dx,dy)-r>=60;});
function haand(g,s,k,c){ // fingre ind fra kanten; origo på kanten, ind = +x
  for(let i=0;i<4;i++){const y=(i-1.5)*17,l=(44+[4,14,10,-6][i])*k,b=Math.sin(s*3+i*1.4)*3;I3(g,P2(`M-30 ${y-7} L${l*.5} ${y-8+b*.4} Q${l*.62} ${y-11+b} ${l} ${y-3+b*2} Q${l+5} ${y+3+b*2} ${l-3} ${y+6+b*2} L${l*.5} ${y+7+b*.6} L-30 ${y+7} Z`),c,{lw:3,s:5,hi:1.5});I3(g,P2(`M${l-14} ${y-4+b*1.8} L${l+9} ${y+2+b*2} L${l-12} ${y+3+b*1.8} Z`),'#3a2a2c',{lw:2,s:0,hi:0});inkLine(g,P2(`M${l*.5-3} ${y-5} q3 4 0 8`),1.8);}
  I3(g,P2(`M-30 34 Q4 30 ${26*k} 50 q-4 14 -20 9 L-30 52 Z`),c,{lw:3,s:4});}
function fjaes(g,k,T,op){ // radius ca. 200
  const b=i=>calm?0:boil(T*1.6,i,4);
  if(k===0){ // Bedstemor, uden tænder
    I3(g,P2('M-150 60 C-214 -40 -180 -200 -60 -206 C-70 -260 70 -260 60 -206 C180 -200 214 -40 150 60 Z'),'#c9c6bd',{lw:8,s:26,hi:6});inkLine(g,P2('M-52 -204 Q0 -180 52 -204 M-150 -120 Q-120 -170 -70 -186 M150 -120 Q120 -170 70 -186 M-40 -236 Q0 -214 40 -236'),5);
    I3(g,P2('M-138 -60 C-144 -160 -70 -176 0 -176 C70 -176 144 -160 138 -60 C140 60 120 220 0 226 C-120 220 -140 60 -138 -60 Z'),'#e6b292',{lw:8,s:36,hi:7});
    inkLine(g,P2('M-80 -142 q80 -24 160 0 M-70 -124 q70 -18 140 0 M-122 30 q22 30 6 74 M122 30 q-22 30 -6 74 M-98 60 q10 34 -4 60 M98 60 q-10 34 4 60'),4);
    for(const s of[-1,1]){oje(g,s*60,-56,46+b(1),46+b(2),-s*.3+b(5)*.05,.2,'#7cc4d8',.14,6);const r=ellP(s*60,-56,58,56);inkLine(g,r,13);inkLine(g,r,7,GUL);}inkLine(g,P2('M-6 -62 h12'),12);inkLine(g,P2('M-6 -62 h12'),6,GUL);
    I3(g,P2('M-16 -30 Q-34 26 0 28 Q34 26 16 -30 Z'),'#d99478',{lw:6,s:10});const h=60+op*96,m=P2(`M-74 62 Q0 34 74 62 Q86 ${62+h} 0 ${66+h} Q-86 ${62+h} -74 62 Z`);I3(g,m,'#3d0a1e',{lw:7,s:0,hi:0});g.save();g.clip(m);I3(g,P2('M-80 40 Q0 96 80 40 L80 20 H-80 Z'),'#d9606a',{lw:5,s:8});I3(g,P2(`M-60 ${h+90} Q-50 ${h+16} 0 ${h+30} Q50 ${h+16} 60 ${h+90} Z`),'#d9606a',{lw:5,s:12});g.restore();}
  else if(k===1){ // porcelænsdukken
    I3(g,P2('M-180 210 C-230 -20 -190 -220 0 -224 C190 -220 230 -20 180 210 L120 190 L90 224 L40 196 L0 226 L-44 196 L-90 224 L-124 190 Z'),'#4b2a20',{lw:8,s:34,hi:6});
    const f=P2('M-132 -40 C-136 -150 -70 -176 0 -176 C70 -176 136 -150 132 -40 C130 90 70 176 0 180 C-70 176 -130 90 -132 -40 Z');I3(g,f,'#f4ead8',{lw:8,s:38,hi:8,dark:'#a99aa8'});inkLine(g,P2('M20 -174 L6 -128 L34 -104 L14 -78 M34 -104 L70 -112 M-120 10 L-84 22 L-72 60 M-84 22 L-60 6 M96 90 L60 104 L52 140'),4);
    for(const s of[-1,1]){g.fillStyle='#e59a90';g.beginPath();g.arc(s*82,40,26,0,7);g.fill();I3(g,ellP(s*56,-30,34,42+b(s)),'#1a0a14',{lw:6,s:0,hi:0});g.fillStyle='#fff6df';g.beginPath();g.arc(s*56+b(3)*.5,-26,5,0,7);g.fill();const l=70+Math.sin(T*3+s)*12;I3(g,P2(`M${s*56-14} 4 Q${s*56-7} ${l*.6} ${s*56-9} ${l} q9 14 18 0 Q${s*56+7} ${l*.6} ${s*56+14} 4 Z`),'#8a4b22',{lw:5,s:7});}
    I3(g,P2('M-9 20 q9 14 18 0 l-9 -16 z'),'#d8c8b8',{lw:4,s:0,hi:0});const w=26+op*62,h=op*62,m=P2(`M${-w} 84 Q0 ${72-op*10} ${w} 84 Q${w*.8} ${92+h} 0 ${98+h} Q${-w*.8} ${92+h} ${-w} 84 Z`);I3(g,m,'#8f1420',{lw:7,s:0,hi:0});g.save();g.clip(m);g.fillStyle='#fff1d2';for(let i=-6;i<7;i++){const q=P2(`M${i*13-6} 66 h12 l-6 ${26+op*14} z M${i*13} ${102+h} h12 l-6 ${-18-op*18} z`);g.fill(q);inkLine(g,q,2);}g.restore();}
  else{ // månegæsten: alt for mange øjne
    I3(g,P2('M-170 40 C-200 -150 -90 -210 0 -206 C100 -212 206 -140 168 40 C170 160 90 214 0 214 C-90 214 -166 160 -170 40 Z'),'#7d8f6a',{lw:8,s:46,hi:8});
    [[-86,-90,34],[-20,-128,24],[44,-100,38],[108,-50,24],[-120,-20,22],[-40,-46,46],[60,-16,30],[10,-76,16],[-94,38,18],[110,22,17]].forEach(([x,y,r],i)=>oje(g,x,y,r,r*((T*1.4+i*.7)%3<.16?.1:1),b(i)*.12,.3+b(i+9)*.1,[GUL,'#c8281e','#7cc4d8'][i%3],.26,5));
    const h=24+op*70,m=P2(`M-124 84 Q0 ${116} 124 78 Q${96} ${100+h} 0 ${124+h*.7} Q-96 ${104+h} -124 84 Z`);I3(g,m,'#3d0a1e',{lw:7,s:0,hi:0});g.save();g.clip(m);for(let i=-7;i<8;i++){I3(g,rrP(i*17-8,78,16,30+(i&1)*8,4),'#fff1d2',{lw:3,s:4,hi:0});I3(g,rrP(i*17-1,110+h*.72,16,40,4),'#fff1d2',{lw:3,s:4,hi:0});}g.restore();}}
function klip(g,I,s){const w=I.vw,h=I.vh,k=s%4,T=I.T;g.fillStyle=['#c8281e','#14080f','#e8dfc2','#14080f'][k];g.fillRect(0,0,w,h);g.translate(w/2,I.area.t+(h-I.area.t-I.area.b)/2);const z=Math.min(w,h)/390;g.scale(z,z);
  if(k===0){oje(g,0,0,190,170,0,0,'#7fae3a',.18,9);const v=new Path2D();for(let i=0;i<14;i++){const a=i*.449;v.moveTo(Math.cos(a)*180,Math.sin(a)*160);v.lineTo(Math.cos(a+.1)*140,Math.sin(a+.1)*124);v.lineTo(Math.cos(a-.04)*118,Math.sin(a-.04)*104);}inkLine(g,v,4,ROED);}
  if(k===1){g.save();g.translate(0,600);g.scale(2.7,2.7);gaest(g,0,4,1);g.restore();}
  if(k===2){g.fillStyle=INKC;g.textAlign='center';g.font='74px '+SHR;g.fillText(['Det er','Vi har','Du er','Smil'][(s>>3)%4],0,-34);g.fillText(['ikke te','talt jer','kagen','pænt'][(s>>3)%4],0,50);inkLine(g,P2('M-150 84 H150'),7);}
  if(k===3)fjaes(g,1+(s>>3)%2,T,1);}
HOOK.draw.screen.push((g,I)=>{if(!V||G.mode==='demo')return;const m=I.mad,t=I.area.t,h=I.vh-t-I.area.b,T=I.T;
  const tone={film:0,nul:0,tegning:0,vhs:.5,kaelder:.5}[V.st.world]??1;if(m>30&&tone>0){const f=clamp((m-30)/70,0,1)*tone;g.save();g.globalCompositeOperation='multiply';g.globalAlpha=f*.34;g.fillStyle='#c98fa6';g.fillRect(0,0,I.vw,I.vh);g.restore();g.save();g.globalAlpha=tone;vignet(g,I);g.restore();}
  for(const a of act){g.save();const fl=1-clamp((a.flugt||0)/.25,0,1);
    if(a.id==='haender'){const k=ease(clamp(a.t/1.1,0,1))*ease(clamp((a.d-a.t)/.4,0,1))*fl;for(const s of[0,1]){if(!(a.s&(4<<s))&&s)continue;{const y=t+h*(s?.36:.24);if(!fri(I,s?I.vw-85:0,y-45,s?I.vw:85,y+78))continue;}g.save();g.translate(s?I.vw:0,t+h*(s?.36:.24));g.scale(s?-1:1,1);g.translate(-70*(1-k),0);haand(g,T,1+.2*k,'#b9b59a');g.restore();}}
    if(a.id==='mange'){const n=5;for(let i=0;i<n*2;i++){const s=i%2,j=i>>1,yy=t+h*(.08+j*.185);if(!fri(I,s?I.vw-125:0,yy-80,s?I.vw:125,yy+120))continue;const k=ease(clamp((a.t-j*.13)/.9,0,1))*ease(clamp((a.d-a.t)/.3,0,1))*fl;g.save();g.translate(s?I.vw:0,t+h*(.08+j*.185));g.scale(s?-1:1,1);g.rotate(Math.sin(j*2+s)*.22);g.translate(-90*(1-k),0);haand(g,T*1.6+i,1.15+.45*k,['#b9b59a','#8fa3a8','#c99a86','#8c9a6a','#a88ca6'][j]);g.restore();}}
    if(a.id==='lysud'){const u=a.t,d=(u<.12?.75:u<.3?.1:u<.42&&!I.calm?.6:u<.6&&!I.calm?.15:u<2.35?.84:.84*(1-(u-2.35)/.35))*fl;g.fillStyle='rgba(10,4,18,'+d+')';g.fillRect(0,t-6,I.vw,h+12);if(u>.9&&u<2.3){const R=lrand(a.s);for(let i=0;i<8;i++){const x=R()*I.vw,y=t+(.08+R()*.55)*h,r=6+R()*9,o=clamp((u-.9-i*.11)*8,0,1)*((u*2+i)%1.7<.1?.05:1)*fl;for(const s of[-1,1])oje(g,x+s*r*1.15,y,r,r*o,.2*s,.4,[GUL,'#c8281e'][i%2],.34,2);}}
      for(const p of V.st.pl)if(p.hp>0){const f=mid(),x=(p.x-I.cam.x)*I.cam.z+f.x,y=(p.y-24-I.cam.y)*I.cam.z+f.y;g.save();g.beginPath();g.arc(x,y,30,0,7);g.strokeStyle='rgba(255,197,49,'+d+')';g.lineWidth=2.4;g.setLineDash([7,7]);g.stroke();g.restore();}}
    if(a.id==='brag'){const u=a.t;if(u<2.05){const f=ease(u/2.05)*fl;const r=Math.hypot(I.vw,h)*(.62-.34*f),p=new Path2D();p.rect(0,t-6,I.vw,h+12);p.arc(I.vw/2,t+h*.6,r,0,7);g.fillStyle='rgba(10,4,18,'+.7*f+')';g.fill(p,'evenodd');}
      else if(!a.flugt){const f=(u-2.05)/1.25,e=up(f*6,3),q=clamp((f-.72)/.28,0,1),z=Math.min(I.vw,h)/390;g.beginPath();g.rect(0,t-8,I.vw,h+16);g.clip();g.fillStyle='rgba(10,4,18,'+.72*(1-q)+')';g.fillRect(0,t-8,I.vw,h+16);g.translate(I.vw/2,t+h*.52+(1-e)*h*.8+q*q*h*1.1);g.scale(z*(.8+e*.18),z*(.8+e*.18));if(!I.calm)g.rotate(boil(T*2,3,.05));if(f<.4){g.save();g.rotate(.2);I3(g,starP(0,0,330,200,17,0,a.s),ROED,{lw:7,s:20,hi:0});g.restore();}fjaes(g,a.s%3,T,.55+.45*Math.sin(f*9)*(I.calm?0:1));}}
    if(a.id==='klip')klip(g,I,a.s);g.restore();}
});

// ---------- dødsscener ----------
HOOK.ev.push((e,v)=>{if(e.k!=='dead'||!G||G.mode==='demo')return;dod={i:e.i,x:e.x,y:Math.min(e.y,v.st.coffee),t:0,m:v.st.mseed,k:e.wet?4:(v.st.mseed+v.st.round*3+e.i)%4};snd.sfx('doed');});
const pille=(g,I,x,y,t,rot=0)=>{const z=1/I.cam.z;g.save();g.translate(x,y);g.scale(z,z);g.rotate(rot);g.font='900 18px '+FIG;const w=g.measureText(t).width+22,l=clamp((x-I.cam.x)*I.cam.z+I.vw/2,w/2+6,I.vw-w/2-6)-((x-I.cam.x)*I.cam.z+I.vw/2);g.translate(l,0);g.fillStyle='rgba(12,8,24,.6)';g.fill(rrP(-w/2+3,-13,w,32,5));const p=rrP(-w/2,-16,w,32,5);g.fillStyle=NAVY;g.fill(p);g.strokeStyle=PCREAM;g.lineWidth=2.4;g.stroke(p);g.fillStyle=PCREAM;g.textAlign='center';g.fillText(t,0,6);g.restore();};
function skaar(g,R){for(let i=0;i<9;i++){const x=(R()-.5)*78,r=6+R()*9,a=R()*6;I3(g,polyP([0,1,2].map(k=>[x+Math.cos(a+k*2.1)*r,-r*.4+Math.sin(a+k*2.1)*r*.7])),['#f4ead8','#d9c7b4','#fff6df'][i%3],{lw:3,s:3,hi:1});}}
HOOK.draw.front.push((g,I)=>{if(!dod||dod.k===4)return;const d=dod,u=d.t,p=V.st.pl[d.i],R=lrand(d.m+d.i);g.save();g.translate(d.x,Math.min(d.y,I.V.topAt(clamp(d.x,1,W-1)),V.st.coffee)+2);g.scale(1.5,1.5);const nm=p.name;
  if(d.k===0){ // dukken i dukken i dukken
    for(let n=0;n<4;n++){const t0=n*.48,sz=[1,.68,.44,.26][n],f=clamp((u-t0-.42)/.5,0,1);if(u<t0&&n)break;for(const s of[-1,1]){if(n===3&&s>0)break;g.save();if(n<3){g.translate(s*f*46*sz*2.1,-Math.sin(f*3.14)*46*sz);g.rotate(s*f*1.9);g.globalAlpha=1-clamp((u-t0-1.2)*2,0,1);g.beginPath();g.rect(s<0?-90:0,-110,90,140);g.clip();}g.scale(sz,sz);drawPot(g,p.pot,{ang:90,hp:.5-n*.1,side:d.i,t:I.T,mood:'o'});g.restore();}}}
  if(d.k===1){skaar(g,R);const f=up(u/.6,3)*(1-ease(clamp((u-1.75)/.3,0,1))),s=Math.sin(u*9)*.12;g.save();g.translate(0,-2);g.scale(1,f);g.rotate(s);const b='#f0e6c8';inkLine(g,P2('M0 -4 V-50'),12);inkLine(g,P2('M0 -4 V-50'),6,b);for(let i=0;i<4;i++){const y=-14-i*9,w=20+Math.sin(i*1.1)*5,q=P2(`M${-w} ${y+4} Q0 ${y-9} ${w} ${y+4}`);inkLine(g,q,8);inkLine(g,q,4.4,b);}
    I3(g,P2('M-21 -58 C-24 -88 24 -88 21 -58 L12 -50 H-12 Z'),b,{lw:4,s:9});g.fillStyle=INKC;for(const q of[-1,1]){g.beginPath();g.ellipse(q*8,-66,5,6.5,0,0,7);g.fill();}inkLine(g,P2('M-9 -54 H9 M-5 -57 V-51 M0 -57 V-51 M5 -57 V-51'),2);const a=P2(`M18 -40 Q44 ${-46+s*60} 34 ${-84+s*50}`);inkLine(g,a,7);inkLine(g,a,3.6,b);g.save();g.translate(34,-86+s*50);g.rotate(s*2);I3(g,P2('M-17 0 h34 l-7 -5 v-13 h-20 v13 z'),'#33213f',{lw:3.4,s:5});g.restore();inkLine(g,P2('M-18 -40 L-32 -24'),6);inkLine(g,P2('M-18 -40 L-32 -24'),3,b);g.restore();}
  if(d.k===2){ // støvsugeren
    const f=up(u/.5,3)*(1-ease(clamp((u-2)/.5,0,1))),y=-46-500*(1-f),su=clamp((u-.55)/1.2,0,1);for(let i=0;i<9;i++){const q=clamp(su*1.9-i*.1,0,1),x=(R()-.5)*78*(1-q),yy=-4+(y+8)*q,r=(6+R()*9)*(1-q*.6),a=R()*6+q*9;if(q<1)I3(g,polyP([0,1,2].map(k=>[x+Math.cos(a+k*2.1)*r,yy+Math.sin(a+k*2.1)*r*.7])),'#f4ead8',{lw:3,s:3,hi:1});}
    const sl=P2(`M0 ${y-40} C${20+Math.sin(u*16)*7} ${y-160} -30 ${y-260} 10 ${y-620}`);inkLine(g,sl,30);inkLine(g,sl,23,'#6f7a88');g.save();g.setLineDash([5,9]);g.lineCap='butt';g.strokeStyle='#3e4654';g.lineWidth=23;g.stroke(sl);g.restore();I3(g,P2(`M-13 ${y-44} h26 l5 26 h26 q8 14 6 26 h-100 q-2 -12 6 -26 h26 z`),ROED,{lw:4.5,s:12});if(su>0&&su<1&&!calm){const l=new Path2D();for(let i=0;i<6;i++){const q=(u*3+i/6)%1,x=(i-2.5)*20*(1-q*.6);l.moveTo(x,-2+(y+12)*q);l.lineTo(x*.9,-2+(y+12)*q-9);}inkLine(g,l,3,'rgba(255,246,223,.9)');}}
  if(d.k===3){ // hånden der lukker biksen
    skaar(g,R);const f=up((u-.25)/.5,3)*(1-ease(clamp((u-2.3)/.4,0,1)));I3(g,ellP(0,2,44,8),'#1a0a14',{lw:4,s:0,hi:0});g.save();g.beginPath();g.rect(-120,-260,240,262);g.clip();g.translate(0,118*(1-f));const a=P2('M-4 30 Q-14 -30 0 -66');inkLine(g,a,24);inkLine(g,a,18,'#b9b59a');g.translate(0,-70);for(let i=0;i<4;i++)I3(g,P2(`M${-14+i*8} 6 q-4 -24 ${-2+i*2} -30 q7 -2 7 6 l2 24 z`),'#b9b59a',{lw:3,s:4,hi:1});I3(g,P2('M-18 14 q-2 -18 10 -16 h18 q10 2 8 18 z'),'#b9b59a',{lw:3.4,s:6});g.rotate(Math.sin(u*6)*.08);inkLine(g,P2('M0 -26 L-34 -46 M0 -26 L34 -46'),3);I3(g,rrP(-48,-86,96,40,4),'#fff1d2',{lw:4,s:7});g.fillStyle=ROED;g.font='900 20px '+FIG;g.textAlign='center';g.fillText('LUKKET',0,-59);g.restore();}
  g.restore();const T1=[['„Nå.”',1.5],['Skål!',.8],['Rengøring!',.7],[nm+': tak for besøget',1]][d.k];if(u>T1[1]&&u<2.9)pille(g,I,d.x,Math.min(d.y,700)-(d.k===3?300:200),T1[0],-.04);});
HOOK.draw.over.push((g,I)=>{if(!dod||dod.k!==4)return;const u=dod.t,x=clamp(dod.x,60,W-60),y=V.st.coffee,f=up(u/.7,3)*(1-ease(clamp((u-2.2)/.5,0,1)));g.save();g.translate(x,y+14);g.beginPath();g.rect(-160,-330,320,336);g.clip();g.translate(0,190*(1-f));const a=P2('M0 60 Q-16 -30 0 -100');inkLine(g,a,34);inkLine(g,a,26,'#f4ead8');g.translate(0,-104);g.rotate(Math.sin(u*7)*.22);for(let i=0;i<4;i++)I3(g,P2(`M${-22+i*12} 6 q-5 -34 ${-3+i*3} -44 q10 -3 10 8 l3 36 z`),'#f4ead8',{lw:4,s:6});I3(g,P2('M-28 20 q-3 -26 14 -24 h28 q15 2 12 26 z'),'#f4ead8',{lw:4.6,s:9});I3(g,P2('M14 -10 Q66 -70 120 -30 Q100 20 60 22 Q40 10 14 -10 Z'),'#fff6df',{lw:4.6,s:12});g.restore();if(u>.8&&u<2.9)pille(g,I,x,y-250,'Glug. Farvel, '+V.st.pl[dod.i].name,.04);});
HOOK.gysTving=x=>{tving=x;};
}
