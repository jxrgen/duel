// ===== SKÆRM, STYRING OG SPILFORLØB =====
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k){try{return JSON.parse(localStorage.getItem('tepotte.'+k));}catch(e){return null;}},set(k,v){try{localStorage.setItem('tepotte.'+k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem('tepotte.'+k);}catch(e){}}};
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a==='on')e.onclick=p[a];else if(a==='text')e.textContent=p[a];else if(a==='cls')e.className=p[a];else e.setAttribute(a==='tip'?'data-tip':a,p[a]);}e.append(...k.filter(x=>x!=null));return e;};
const seed=()=>Math.floor(Math.random()*2e9)+1;
const DEMO=()=>!!G&&G.mode==='demo',TIP=(e,t)=>{if(e.dataset.tip!==t)e.dataset.tip=t;}; // TIP: forklaringen, når man peger i 1 sekund
let trans=null,ctlH=0,textQ=[];let G=null,V=null,cake=null,anims=[],cur=null,ui='home',aim=null,fuel=0,wx=null,held={},T=0,overview=false,manual=null,parts=[],texts=[],bubbles=[],shake=0,flash=0,cat={x:0,y:0,wide:0},ghost=[],link=null,botWait=0,eventFx=null,paused=false;
const SAY=['Skål.','Jeg kan se din revne','Stå stille','Det var et uheld','Du lyder hul','Kig bag dig'];

// ---------- lyd ----------
let ac=null,mute=!!store.get('mute');
const snd=(()=>{const on=()=>{if(mute||!G||G.mode==='demo')return null;if(!ac)return null;return ac;};
  const tone=(f,f2,d,v,type='sine',del=0)=>{const a=on();if(!a)return;const o=a.createOscillator(),q=a.createGain(),t=a.currentTime+del;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(0.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.008);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q).connect(a.destination);o.start(t);o.stop(t+d+.02);};
  const noise=(d,v,f,f2,del=0,type='lowpass')=>{const a=on();if(!a)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),fl=a.createBiquadFilter(),q=a.createGain(),t=a.currentTime+del;s.buffer=b;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(Math.max(40,f2),t+d);q.gain.value=v;s.connect(fl).connect(q).connect(a.destination);s.start(t);};
  return{click(){tone(900,700,.05,.08,'triangle');},fire(p){noise(.25,.3,700+p*14,300);tone(230+p*3,90,.22,.22,'triangle');},boom(r){noise(.35+r/160,.55,1500,60);tone(130,34,.35+r/220,.5);},
    clink(){for(const f of[2100,3180,4730])tone(f*(.95+Math.random()*.1),f*.98,.28,.07);},shatter(){for(let i=0;i<14;i++)tone(1500+Math.random()*4500,1200,.2,.07,'sine',i*.035);noise(.5,.3,6000,1500,0,'highpass');},
    splash(){noise(.9,.34,600,110);tone(140,50,.5,.16);},boing(){noise(.12,.3,420,120);tone(95,60,.16,.2,'sine');},chat(){noise(.025,.3,3200,1500);},meow(){tone(150,92,1.3,.1,'sawtooth');noise(1.2,.12,500,160,.1);},
    turn(){tone(784,784,.13,.12,'triangle');tone(1175,1175,.22,.12,'triangle',.12);},coin(){tone(420,380,.06,.09,'square');noise(.05,.12,2600,1400);},win(){[196,233,185,147].forEach((f,i)=>tone(f,f*.985,1.1,.1,'triangle',i*.42));},sizz(){noise(.12,.14,7000,3000,0,'highpass');},slurp(){tone(200,900,.35,.12,'sawtooth');noise(.4,.18,500,2500);},say(){tone(190,150,.12,.12,'triangle');},sfx(n){const a=on();if(a&&SFX[n])SFX[n]({tone,noise,ac:a,t:a.currentTime});},on};})();
addEventListener('pointerdown',()=>{try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}},true);

// ---------- lærred og kamera ----------
let vw=0,vh=0,dpr=1;const cam={x:700,y:450,z:.5,tx:700,ty:450,tz:.5};
function size(){dpr=Math.min(2.5,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*dpr;cv.height=vh*dpr;tile={};ctlH=0;}
let tile={};addEventListener('resize',size);size();
let area={t:0,b:0,l:0};
function areas(){const cr=$('card'),ease=(k,v,f)=>{area[k]=Math.abs(v-area[k])<1||!area[k]?v:area[k]+(v-area[k])*f;};ease('l',vh<520&&!cr.hidden&&$('home').hidden?cr.offsetWidth+14:0,.16);
  if(!$('home').hidden){area.t=vh<520?0:$('home').firstChild.offsetHeight*.9;area.b=vh<520?0:$('home').lastChild.offsetHeight+10;return;}
  const h=$('hud'),hh=h.hidden?0:h.offsetHeight;ease('t',hh?hh+2:0,.14);if(areas.v!==hh){areas.v=hh;document.documentElement.style.setProperty('--hh',hh+'px');}
  // bunden beholder sin højde, også mens man venter, så banen ikke hopper ved hvert skud
  if(!$('ctl').hidden)ctlH=$('ctl').offsetHeight;area.b=hh?ctlH||(vw<700&&vh>520?106:56):0;}
function frameBox(x0,x1,y0,y1,min=.16,max=1.25){const aw=vw-area.l,ah=Math.max(120,vh-area.t-area.b),z=clamp(Math.min(aw/(x1-x0),ah/(y1-y0)),min,max);cam.tz=z;cam.tx=(x0+x1)/2;cam.ty=(y0+y1)/2;const half=ah/2/z;if(cam.ty+half>815)cam.ty=815-half;}
function camera(dt){if(!V)return;areas();const a=V.st.pl[0],b=V.st.pl[1];
  if(manual&&V.phase==='aim'){cam.tx=manual.x;cam.ty=manual.y;cam.tz=manual.z;}
  else{let x0=Math.min(a.x,b.x)-100,x1=Math.max(a.x,b.x)+100,y0=Math.min(a.y,b.y)-230,y1=800;
    if(G&&G.mode==='demo'){x0=Math.min(x0,330);x1=Math.max(x1,1070);y0=260;}
    if(overview){x0=120;x1=1280;y0=120;}
    for(const o of V.pr){if(o.k==='drop'||o.k==='berry'||o.k==='sweep'||!isFinite(o.x)||!isFinite(o.y))continue;if(o.k==='paw'||o.k==='spoon'){x0=Math.min(x0,o.x-90);x1=Math.max(x1,o.x+90);y0=Math.min(y0,150);continue;}x0=Math.min(x0,o.x-70);x1=Math.max(x1,o.x+70);y0=Math.min(y0,Math.max(o.y-90,-800));}
    frameBox(clamp(x0,-420,W),clamp(x1,0,W+420),y0,y1);
    if(V.phase==='aim'&&ui==='aim'&&zoomSelf){const p=V.st.pl[V.st.who];frameBox(p.x-190,p.x+190,p.y-230,p.y+90);}}
  const k=1-Math.pow(.0025,dt);cam.x+=(cam.tx-cam.x)*k;cam.y+=(cam.ty-cam.y)*k;cam.z+=(cam.tz-cam.z)*k;}
let zoomSelf=false;
const mid=()=>({x:area.l+(vw-area.l)/2,y:area.t+(vh-area.t-area.b)/2});
const toWorld=(sx,sy)=>{const m=mid();return{x:(sx-m.x)/cam.z+cam.x,y:(sy-m.y)/cam.z+cam.y};};

// ---------- effekter ----------
function puff(x,y,n,col,sp,o={}){for(let i=0;i<n&&parts.length<500;i++){const a=Math.random()*6.28,v=sp*(.3+Math.random()*.7);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),r:(o.r||4)*(.5+Math.random()),c:Array.isArray(col)?col[i%col.length]:col,t:0,l:(o.l||.8)*(.6+Math.random()*.6),g:o.g??420,sh:o.sh,a:Math.random()*6,va:(Math.random()-.5)*14});}}
const TL=2.3; // sekunder en tekst bliver stående
function word(x,y,t,c,s=26,sum){if(sum){const q=texts.concat(textQ).find(q=>q.k===sum.k&&q.l<TL-.6);if(q){q.n+=sum.n;q.t=sum.f(q.n);q.s=Math.max(q.s,s);q.l=Math.min(q.l,.7);return;}}
  const o={x,y,t,c,s,l:0,k:sum&&sum.k,n:sum?sum.n:0};if(texts.length<2)texts.push(o);else if(sum)textQ.unshift(o);else if(!textQ.length)textQ.push(o);textQ.length=Math.min(2,textQ.length);}
const nameOf=i=>V.st.pl[i].name;
function fx(e){const p=palOf(V.st);for(const h of HOOK.ev)h(e,V);const we=WORLDS[V.st.world].onEvent;if(we)we(e,V);
  switch(e.k){
    case'say':word(e.x,e.y,e.t,e.c||'#fff',30);break;case'sfx':snd.sfx(e.n);break;case'toast':toast(e.t,e.big);break;case'shake':shake=Math.max(shake,e.n);break;case'puff':puff(e.x,e.y,e.n,e.col,e.sp,e.o||{});break;
    case'op':cake.op(e.o);break;
    case'fire':{const q=V.st.pl[e.i],m=V.muzzle(q,q.ang);puff(m.x,m.y,12,'#fff',90,{g:-60,r:6,l:.6});q.lid=1;q.sq=1;snd.fire(e.pow);break;}
    case'boom':{shake=Math.max(shake,e.r*.08);parts.push({ring:e.r,x:e.x,y:e.y,t:0,l:.38,c:e.look==='kringle'?'#ffe07a':'#fff'});const c={te:['#c4702b','#ffd9a0'],skold:['#ff8a3c','#fff'],citron:['#ffd42e','#fff7c2'],sukker:['#fff'],berry:['#e01a3c'],vort:['#fff','#c4702b']}[e.look]||['#fff3dc',p.ice];puff(e.x,e.y,12+e.r*.3,c,60+e.r*3,{r:3+e.r*.05});puff(e.x,e.y,10+e.r*.25,p.lay.map(l=>l[0]),70+e.r*3,{r:4,up:60});puff(e.x,e.y,6,'rgba(255,255,255,.7)',40,{g:-40,r:e.r*.22,l:1});snd.boom(e.r);if(e.look==='kringle')flash=1;if(e.look==='teeth')word(e.x,e.y-40,'Nap','#e9e0c8',30);break;}
    case'hurt':{word(e.x,e.y-88,'−'+e.d,'#f4ead0',27+Math.min(16,e.d*.35),{k:'h'+e.i,n:e.d,f:n=>'−'+n});puff(e.x,e.y-24,6+e.d*.3,['#fff',INK],170,{sh:1,r:3});const q=V.st.pl[e.i];q.ouch=.9;snd.clink();break;}
    case'cosy':word(V.st.pl[e.i].x+(e.i?-70:70),V.st.pl[e.i].y-40,'strik −'+e.d,SIDE[e.i],19,{k:'c'+e.i,n:e.d,f:n=>'strik −'+n});break;
    case'heal':word(V.st.pl[e.i].x,V.st.pl[e.i].y-88,'+'+e.d,'#e6cf86',26,{k:'g'+e.i,n:e.d,f:n=>'+'+n});puff(V.st.pl[e.i].x,V.st.pl[e.i].y-24,8,'#ffc531',70,{g:-80,r:3});break;
    case'dead':{const q=V.st.pl[e.i];q.broken=true;snd.shatter();puff(e.x,e.y-24,34,{kamille:['#fdfaf2','#2b57c4'],earl:['#a3172f','#ffc531'],kurt:['#d9793c'],matcha:['#38463f'],chai:['#1ab5b0','#ffcf33'],tove:['#cfd6da','#d1123f']}[q.pot],330,{sh:1,r:8,l:1.7,up:120});puff(e.x,e.y-24,30,['#c4702b','#ffd9a0'],210,{up:60});ghost.push({x:e.x,y:e.y-30,t:0});shake=8;toast(e.wet?nameOf(e.i)+' er væk i kaffen':nameOf(e.i)+' gik i stykker',1);break;}
    case'splash':puff(e.x,e.y,e.big?36:12,['#4a2413','#8a4b22'],e.big?230:130,{up:130,r:5});snd.splash();break;
    case'thud':shake=6;snd.clink();break;case'tap':puff(e.x,e.y,4,'#fff',50,{r:3});break;
    case'crumb':puff(e.x,e.y,4,['#ffd42e',...p.lay.map(l=>l[0])],140,{r:3});snd.sizz();break;case'sizzle':puff(e.x,e.y,3,'#fff',50,{g:-120,r:5,l:.5});snd.sizz();break;
    case'split':puff(e.x,e.y,12,'#dba04f',130,{r:3});snd.clink();break;case'boing':snd.boing();puff(e.x,e.y,4,'#4a2219',70,{r:3});break;case'chatter':snd.chat();break;
    case'cream':puff(e.x,e.y,22,'#fff',170,{r:5});snd.slurp();break;case'vort':snd.slurp();break;case'poof':puff(e.x,e.y-20,18,'#fff',110,{g:-20,r:7,l:.6});snd.boing();break;
    case'laser':cat.wide=2;snd.meow();break;case'scoop':shake=9;snd.boom(50);puff(e.x,e.y,26,p.lay.map(l=>l[0]),240,{up:120});break;
    case'swipe':snd.boom(40);shake=6;break;case'crate':word(e.x,e.y-34,e.msg,'#ffe07a',24);puff(e.x,e.y-10,14,['#ffc531','#fff'],160,{r:3});snd.coin();break;
    case'event':{if(EVENTS[e.e.k]){toast(EVENTS[e.e.k].n,1);break;}const t={ske:'Bedstemor tager et stykke!',pote:'Katten rydder bordet!',baer:'Jordbærregn!'}[e.e.k];toast(t,1);if(e.e.k==='pote'){cat.wide=2;snd.meow();}break;}
  }}
// én besked ad gangen. Store beskeder venter på hinanden; små viger for store
let toastN=null,toastQ=null;
function toast(t,big){if(!G||G.mode==='demo'||!t||(trans&&!big))return;const now=performance.now();if(toastN){if(toastN.big){if(big)toastQ=t;return;}if(!big&&now-toastN.at<900)return;}
  const d=el('div',{text:t,cls:big?'big':''});clearTimeout(toastN&&toastN.to);$('msg').replaceChildren(d);toastN={big,at:now,to:setTimeout(()=>{d.remove();toastN=null;if(toastQ){const q=toastQ;toastQ=null;toast(q,1);}},big?2900:2200)};}

// ---------- tegning af verden ----------
function wall(I){if(typeof drawWall==='function'){g.save();drawWall(g,I);g.restore();return;}const p=palOf(V.st),k=p.wall+p.mot;if(!tile[k]){const c=document.createElement('canvas');c.width=c.height=120*dpr;const q=c.getContext('2d');q.scale(dpr,dpr);q.fillStyle=p.wall;q.fillRect(0,0,120,120);q.fillStyle=p.mot;q.fillRect(0,0,30,120);q.fillRect(60,0,30,120);q.strokeStyle=p.mot;q.lineWidth=5;q.fillStyle=p.mot;for(const[x,y]of[[45,30],[105,90]]){for(let i=0;i<6;i++){ell(q,x+Math.cos(i*1.047)*8,y+Math.sin(i*1.047)*8,4,4);q.fill();}q.beginPath();q.moveTo(x,y+12);q.quadraticCurveTo(x+7,y+24,x,y+36);q.stroke();}q.strokeStyle=p.wall;tile[k]=q.createPattern(c,'repeat');}
  g.save();const ox=-cam.x*cam.z*.25%120,oy=-cam.y*cam.z*.25%120;g.translate(ox,oy);g.scale(1/dpr,1/dpr);g.fillStyle=tile[k];g.fillRect(-130*dpr,-130*dpr,(vw+260)*dpr,(vh+260)*dpr);g.restore();}
function drawCat(dt){const p=palOf(V.st);let fx2=null;const o=V.pr.find(q=>q.y!==undefined&&q.k!=='paw');if(o)fx2=o;else if(aim&&ui==='aim'){fx2=V.st.pl[V.st.who];}
  const hx=700,hy=270,t=T;const tx=fx2?clamp((fx2.x-hx)/420,-1,1):Math.sin(t*.3)*.5,ty=fx2?clamp((fx2.y-hy)/330,-1,1):.4;cat.x+=(tx-cat.x)*Math.min(1,dt*6);cat.y+=(ty-cat.y)*Math.min(1,dt*6);cat.wide=Math.max(0,cat.wide-dt);const soon=V.st.ev&&V.st.ev.k==='pote';
  g.save();g.translate(cam.x*.18+700*-.18,0);g.fillStyle='#1b1020';g.strokeStyle=p.mot;
  // hale
  g.lineWidth=44;g.lineCap='round';g.strokeStyle='#1b1020';g.beginPath();g.moveTo(860,690);g.bezierCurveTo(1090,660,1040+Math.sin(t*1.3)*40,470,1130+Math.sin(t*1.3)*50,400);g.stroke();
  g.beginPath();g.moveTo(500,800);g.bezierCurveTo(490,520,580,380,700,380);g.bezierCurveTo(820,380,910,520,900,800);g.fill();
  const tw=Math.sin(t*2.1)>.96?-6:0;g.beginPath();g.moveTo(578,250);g.lineTo(572+tw,122);g.quadraticCurveTo(600,122,652,176);g.quadraticCurveTo(700,164,748,176);g.quadraticCurveTo(800,122,828,122);g.lineTo(822,250);g.bezierCurveTo(836,350,770,392,700,392);g.bezierCurveTo(630,392,564,350,578,250);g.fill();
  g.fillStyle='#54304f';g.beginPath();g.moveTo(592,196);g.lineTo(588+tw,144);g.lineTo(630,182);g.fill();g.beginPath();g.moveTo(808,196);g.lineTo(812,144);g.lineTo(770,182);g.fill();
  const bl=(t%5.3)<.14;for(const s of[-1,1]){const x=700+s*52,y=272;if(bl){g.strokeStyle='#ffd42e';g.lineWidth=5;g.beginPath();g.moveTo(x-24,y);g.lineTo(x+24,y);g.stroke();continue;}g.fillStyle='#ffd42e';ell(g,x,y,30,26);g.fill();g.fillStyle='#1b1020';const wd=cat.wide>0||soon?19:8;ell(g,x+cat.x*13,y+cat.y*8,wd,21);g.fill();g.fillStyle='#fff';ell(g,x+cat.x*13-5,y+cat.y*8-9,4,4);g.fill();}
  g.fillStyle='#ff8fb0';g.beginPath();g.moveTo(688,318);g.lineTo(712,318);g.lineTo(700,331);g.fill();g.strokeStyle='#7a5a78';g.lineWidth=4;g.beginPath();g.arc(686,332,14,.1,2.6);g.stroke();g.beginPath();g.arc(714,332,14,.55,3.05);g.stroke();g.lineWidth=2.5;for(const s of[-1,1])for(let i=-1;i<2;i++){g.beginPath();g.moveTo(700+s*62,328+i*9);g.lineTo(700+s*142,322+i*20);g.stroke();}
  g.restore();}
function coffee(front){const lq=Object.assign({a:'#6b3518',b:'rgba(58,24,10,.72)',c:'#33160a',line:'#b5713a'},palOf(V.st).liq||{});const y=V.shownCoffee=(V.shownCoffee??V.st.coffee)+(V.st.coffee-(V.shownCoffee??V.st.coffee))*.04,a=toWorld(-20,0).x,b=toWorld(vw+20,0).x,bot=toWorld(0,vh+20).y;g.beginPath();g.moveTo(a,bot);for(let x=a;x<=b+16;x+=16)g.lineTo(x,y+Math.sin(x*.022+A*(front?.9:-.6))*3+(front?0:-9));g.lineTo(b+16,bot);g.closePath();if(front){const q=g.createLinearGradient(0,y,0,y+46);q.addColorStop(0,lq.b);q.addColorStop(1,lq.c);g.fillStyle=q;}else g.fillStyle=lq.a;g.fill();if(front){g.strokeStyle=lq.line;g.lineWidth=4;g.beginPath();for(let x=a;x<=b+16;x+=16)g.lineTo(x,y+Math.sin(x*.022+A*.9)*3);g.stroke();}}
function draw(dt){
  g.setTransform(dpr,0,0,dpr,0,0);if(!V){g.fillStyle=INK;g.fillRect(0,0,vw,vh);return;}
  const wd=WORLDS[V.st.world]||WORLDS.kage,I=info(dt),lay=n=>{for(const f of HOOK.draw[n]){g.save();f(g,I);g.restore();}},wv=n=>{if(wd[n]){g.save();wd[n](g,I);g.restore();}};
  if(wd.wall)wv('wall');else wall(I);lay('wall');g.save();const m=mid();g.translate(m.x,m.y);if(shake>.3&&!calm&&!DEMO())g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
  wv('back');lay('back');if(!wd.noCat){if(typeof CAT!=='undefined')CAT.draw(g,I);else drawCat(dt);}wv('mid');if(!wd.noLiquid)coffee(false);
  g.drawImage(cake.c,0,0,W,H);const s=V.st;
  if(!wd.noFlame)for(const c of cake.m.candles)if(V.solid(c.x,c.y-c.h+3))drawFlame(g,c.x,c.y-c.h,T);
  lay('mid');
  // varsler
  if(s.ev&&EVENTS[s.ev.k]&&EVENTS[s.ev.k].warn){g.save();EVENTS[s.ev.k].warn(g,s.ev,I);g.restore();}
  if(s.ev){const a=.5+.14*Math.sin(T*2.2),h=toWorld(0,0).y;if(s.ev.k==='ske'){g.fillStyle='rgba(255,255,255,'+a*.55+')';g.fillRect(s.ev.x-58,h,116,V.topAt(s.ev.x)-h+30);}if(s.ev.k==='baer'){g.fillStyle='rgba(255,40,80,'+a*.5+')';for(const x of s.ev.xs)g.fillRect(x-7,h,14,Math.min(V.topAt(x),s.coffee)-h);}}
  for(const c of s.crates){g.save();g.translate(c.x,c.y-15);spr(g,'kasse'+c.g,0,0,56,52,q=>{castShadow(q,2,15,34,16);const b=rough([[-17,-14],[16,-15],[18,14],[-16,15]],7,.8);ink(q,b,'#6e543b',{lw:2.6,s:7,hi:1});hatch(q,b,'rgba(20,12,8,.7)',4,1.1,[-20,-18,40,36]);inkLine(q,P2('M-17 -5L17 -6M-16 6L18 5'),1.4);ink(q,rough([[-11,-10],[10,-11],[11,9],[-10,10]],3,.8),'#d8cdb0',{lw:1.6,s:0,hi:0});q.save();q.scale(.62,.62);drawAmmo(q,c.g,0);q.restore();inkLine(q,P2('M-1 -16C2 -6 -3 4 1 16'),1.2,'#3b2413');});g.restore();}
  s.pl.forEach((p,i)=>{if(p.broken||(p.hp<=0&&V.phase==='aim'))return;p.lid=Math.max(0,(p.lid||0)-dt*1.6);p.sq=Math.max(0,(p.sq||0)-dt*5);p.ouch=Math.max(0,(p.ouch||0)-dt);const mine=ui==='aim'&&i===s.who;
    if(p.dx===undefined){p.dx=p.x;p.dy=p.y;}p.dx=p.x;p.dy=p.y;
    if(['kaelder','hav','vhs'].includes(s.world)){const q=g.createRadialGradient(p.x,p.y-26,8,p.x,p.y-26,62);q.addColorStop(0,'rgba(226,214,180,.42)');q.addColorStop(1,'rgba(226,214,180,0)');g.fillStyle=q;ell(g,p.x,p.y-26,62,62);g.fill();}g.save();g.translate(p.x,p.y+1);g.scale(1.3,1.3);if(p.hop)g.translate(0,-Math.abs(Math.sin(T*14))*5);const po={p,i,ang:p.sa=p.sa===undefined?p.ang:p.sa+angd(p.ang,p.sa)*Math.min(1,dt*14),hp:p.hp/p.max,gold:p.gold,cosy:p.cosy,side:i,t:T+i*1.3,mood:p.ouch>0?'o':'n',lid:p.lid,sq:p.sq,mad:mine,tilt:p.air?clamp((p.vx||0)*.002,-.5,.5):0};for(const k in p.fx||{})if(STATUS[k]&&STATUS[k].under){g.save();STATUS[k].under(g,p,i,I);g.restore();}if(!(p.fx&&Object.keys(p.fx).some(k=>STATUS[k]&&STATUS[k].hide))){if(wd.pot)wd.pot(g,p.pot,po,I);else drawPot(g,p.pot,po);}for(const k in p.fx||{})if(STATUS[k]&&STATUS[k].draw){g.save();STATUS[k].draw(g,p,i,I);g.restore();}g.restore();
    // navn og porcelæn
    if(G.mode!=='demo'&&!wd.noName){const z=1/cam.z,lf=Math.max(0,...Object.keys(p.fx||{}).map(k=>p.fx[k]&&STATUS[k]&&STATUS[k].lift||0)),y=p.y-86-5*z-lf;g.save();g.translate(p.x,y);g.scale(z,z);g.font='700 17px Barlow,sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle='rgba(16,13,12,.92)';g.lineWidth=4.5;g.strokeText(p.name,0,1);g.fillStyle=SIDE[i];g.fillText(p.name,0,1);if(i===s.who&&V.phase==='aim'){g.fillStyle='#e9dcb4';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(-6,-29);g.lineTo(7,-30);g.lineTo(1,-17);g.closePath();g.stroke();g.fill();}g.restore();}});
  if(ui==='aim'&&aim&&!WEAP[aim.w].cast){const p=s.pl[s.who];if(WEAP[aim.w].target){const x=aim.tx,y=Math.min(V.topAt(x),s.coffee);g.strokeStyle='rgba(255,23,68,.6)';g.lineWidth=2/cam.z;g.beginPath();g.moveTo(p.x,p.y-30);g.lineTo(x,y);g.stroke();g.fillStyle='#ff1744';ell(g,x,y,9,9);g.fill();g.fillStyle='#fff';ell(g,x,y,3.5,3.5);g.fill();}
    else{const n=16+(p.pot==='earl'?12:0)+11*(p.up.naese||0),pt=[];flight(V,s.who,aim.w,aim.ang,aim.pow,n*2,(o,q)=>{if(q>5&&q%4===1)pt.push([o.x,o.y]);});pt.forEach((q,k)=>{const r=(4.4-k*.09)/Math.sqrt(cam.z);g.fillStyle=INK;ell(g,q[0],q[1],r+1.6/cam.z,r+1.6/cam.z);g.fill();g.fillStyle='#fff';ell(g,q[0],q[1],r,r);g.fill();});}}
  for(const o of V.pr){if(WEAP[o.k]&&isFinite(o.x)&&!['laser','skold'].includes(o.k)){g.fillStyle='rgba(222,212,182,.3)';ell(g,o.x,o.y,o.k==='kringle'?34:21,o.k==='kringle'?34:21);g.fill();g.fillStyle='rgba(222,212,182,.34)';ell(g,o.x,o.y,o.k==='kringle'?27:15,o.k==='kringle'?27:15);g.fill();}if(PROJ[o.k]){if(PROJ[o.k].draw){g.save();PROJ[o.k].draw(g,o,I);g.restore();}continue;}switch(o.k){case'paw':{const f=o.age<55?Math.pow(o.age/55,5):1-Math.max(0,o.age-66)/20;g.fillStyle='#ff1744';if(o.age<55){ell(g,o.x,o.y,8,8);g.fill();}drawPaw(g,o.x,o.y-(1-f)*760+6,1300);break;}
      case'spoon':{const y=V.map.top[clamp(Math.floor(o.x/2),0,GW-1)],gy=o.gy??=Math.min(V.topAt(o.x),s.coffee),f=o.age<70?Math.pow(o.age/70,3):1-Math.max(0,(o.age-78)/42);drawSpoon(g,o.x,gy+52-(1-f)*900);break;}
      case'sweep':{const f=clamp((o.age-18)/50,0,1);drawPaw(g,o.dir>0?200+f*1000:1200-f*1000,660-Math.sin(f*3.14)*60,1300,o.dir*(.5-f));break;}
      case'vort':g.save();g.translate(o.x,o.y);g.globalAlpha=.85;for(let i=0;i<3;i++){g.strokeStyle=i%2?'#fff':'#c4702b';g.lineWidth=5;g.beginPath();for(let a=0;a<9;a+=.3)g.lineTo(Math.cos(a+i*2.1-T*12)*a*(9+Math.sin(T*9)),Math.sin(a+i*2.1-T*12)*a*6);g.stroke();}g.restore();break;
      case'drop':g.fillStyle='#ff9a4a';ell(g,o.x,o.y-3,4.6,5.6);g.fill();g.fillStyle='#ffe2b8';ell(g,o.x-1,o.y-5,1.6,2);g.fill();if(Math.random()<.06)puff(o.x,o.y-6,1,'rgba(255,255,255,.6)',20,{g:-90,r:6,l:.6});break;
      default:g.save();g.translate(o.x,o.y-(o.k==='teeth'?9:0));const sc=o.k==='kringle'?1.8:o.kid?.75:1.15;g.scale(sc,sc);if(!['brev','bakke','teeth','skum','hvirvel'].includes(o.k))g.rotate(o.k==='te'||o.k==='berry'?Math.atan2(o.vy,o.vx)-Math.PI/2*(o.k==='te'?-1:1):o.age*.14*(o.vx>0?1:-1));if(o.k==='teeth'&&o.dir)g.scale(o.dir,1);if(!(wd.ammo&&wd.ammo(g,o,I)))drawAmmo(g,o.k,T);g.restore();if(!paused&&o.age%3===0)parts.push({x:o.x,y:o.y,vx:0,vy:0,r:3.4,c:'rgba(255,255,255,.55)',t:0,l:.5,g:-10,a:0,va:0});}}
  for(const q of parts){if(q.ring){const f=q.t/q.l;g.globalAlpha=1-f;g.fillStyle=q.c;ell(g,q.x,q.y,q.ring*(.5+f*.7),q.ring*(.5+f*.7));g.fill();g.globalAlpha=1;continue;}const f=1-q.t/q.l;g.fillStyle=q.c;if(q.sh){g.save();g.translate(q.x,q.y);g.rotate(q.a);g.beginPath();g.moveTo(-q.r,-q.r*.6);g.lineTo(q.r,0);g.lineTo(-q.r*.2,q.r);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=1.2;g.stroke();g.restore();}else{ell(g,q.x,q.y,q.r*f+.5,q.r*f+.5);g.fill();}}
  for(const q of ghost){g.save();g.globalAlpha=clamp(1.1-q.t/3.6,0,.8);g.translate(q.x+Math.sin(q.t*.9)*7,q.y-q.t*26);g.scale(1,1+q.t*.16);g.fillStyle='#cfc6ae';g.beginPath();g.moveTo(-14,20);g.bezierCurveTo(-20,-6,-13,-34,2,-34);g.bezierCurveTo(16,-33,17,-8,12,21);g.lineTo(6,12);g.lineTo(2,24);g.lineTo(-5,13);g.closePath();g.fill();g.fillStyle='#0d0a09';ell(g,-5,-17,2.6,5);g.fill();ell(g,6,-18,2.2,4);g.fill();ell(g,1,-3,2.8,6.5);g.fill();g.restore();}
  wv('front');lay('front');if(!wd.noLiquid)coffee(true);wv('over');lay('over');
  for(const q of texts){const z=1/cam.z,f=clamp(q.l/.25,0,1);g.save();g.translate(q.x,q.y-(10+q.l*14)*z);g.scale(z,z);g.globalAlpha=Math.min(f,clamp((TL-q.l)*2.2,0,1));g.font=/\d/.test(q.t)?'700 '+Math.round(q.s*1.18)+'px Barlow,sans-serif':q.s+'px Shrikhand,serif';g.textAlign='center';{const w=g.measureText(q.t).width/2+8,sx=mid().x+(q.x-cam.x)*cam.z,d=w*2>vw?vw/2-sx:clamp(sx,w,vw-w)-sx;g.translate(d,0);}g.lineWidth=6;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(q.t,0,0);g.fillStyle=q.c;g.fillText(q.t,0,0);g.restore();}
  for(const q of bubbles){const p=s.pl[q.i],z=1/cam.z;g.save();g.translate(p.x,p.y-86-34*z);g.scale(z,z);g.font='700 19px Barlow,sans-serif';const w=g.measureText(q.t).width+22;const mx=clamp(0,-(p.x-toWorld(0,0).x)*cam.z+w/2+6,(toWorld(vw,0).x-p.x)*cam.z-w/2-6);g.translate(mx,0);g.fillStyle='#e9e0c8';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(-w/2,-41);g.lineTo(w/2+2,-43);g.lineTo(w/2,-8);g.lineTo(6,-9);g.lineTo(0,2);g.lineTo(-4,-9);g.lineTo(-w/2-2,-8);g.closePath();g.fill();g.stroke();g.fillStyle=INK;g.textAlign='center';g.fillText(q.t,0,-19);g.restore();}
  g.restore();
  wv('screen');lay('screen');if(trans)drawTrans(I);
  // træk-indikator
  if(drag&&drag.on){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=9;g.beginPath();g.moveTo(drag.x,drag.y);g.lineTo(drag.cx,drag.cy);g.stroke();g.strokeStyle='#d8cdb0';g.lineWidth=4;g.stroke();g.fillStyle='#d8cdb0';ell(g,drag.x,drag.y,8,8);g.fill();}
  if(flash>0){g.fillStyle='rgba(255,246,228,'+flash*.45+')';g.fillRect(0,0,vw,vh);flash-=dt*1.1;}
}
// tempo: alt på skærmen går langsommere end virkeligheden, og stemningsbevægelser (A) står stille, mens et skud er i luften
const PACE={sim:.7,T:.62,part:.72,trans:4.7};let A=0,busyF=0;
const visitOf=st=>st.vis&&st.vis[st.world]||1;
// show(i,n): er ekstra-ting nr. i af n med på dette besøg? 1. og 2. besøg viser én, senere to - og skiftende
const showOf=st=>(i,n)=>{const v=visitOf(st);return i===(v-1)%n||(v>2&&i===(v*2+1)%n);};
const info=dt=>({A,busy:ui==='anim'||!!trans,visit:visitOf(V.st),show:showOf(V.st),V,st:V.st,T,dt,cam,vw,vh,dpr,mad:V.st.mad||0,area,toWorld,G,ui,aim,calm,cat});
// overgang mellem virkeligheder: gammelt billede flænses, ny titel smækkes op. WORLDS[id].trans(g,f,I,snap) kan overtage (f=0..1 af de første 0,9 s)
function startTrans(from,to){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);trans={from,to,t:0,snap:c};for(const h of HOOK.world)h(from,to);snd.sfx('shift');document.body.dataset.world=to;}
const REVNE=(()=>{const R=lrand(91),a=[];for(let i=0;i<=18;i++)a.push([i/18,.5+(R()-.5)*.11]);return a;})();
function drawTrans(I){const w=WORLDS[trans.to],f=clamp(trans.t/1.6,0,1);
  if(f<1){g.save();if(w.trans)w.trans(g,f,I,trans.snap);else{const e=f*f*(3-2*f);for(const s of[-1,1]){g.save();const d=calm?0:e*vh*.3*s;g.translate(0,d);g.beginPath();for(const[x,y]of REVNE)g.lineTo(x*vw,y*vh);g.lineTo(vw,s<0?-vh:vh*2);g.lineTo(0,s<0?-vh:vh*2);g.closePath();g.globalAlpha=calm?1-e:clamp((1-f)*2.4,0,1);g.save();g.clip();g.drawImage(trans.snap,0,0,vw,vh);g.fillStyle='rgba(10,7,6,'+e*.7+')';g.fillRect(0,-vh,vw,vh*3);g.restore();g.beginPath();for(const[x,y]of REVNE)g.lineTo(x*vw,y*vh);g.strokeStyle=INKC;g.lineWidth=2+f*5;g.stroke();g.restore();}}g.restore();}
  if(!G||G.mode==='demo')return;const q=Math.min(clamp((trans.t-.9)/.5,0,1),clamp((PACE.trans-trans.t)/.45,0,1));if(q<=0)return;
  g.save();g.globalAlpha=q;g.textAlign='center';const cx=vw/2,cy=area.t+(vh-area.t-area.b)*.4,wm=Math.min(vw-44,560);let z=Math.min(50,vw*.115);const F=n=>g.font=n+'px Shrikhand,serif';F(z);while(g.measureText(w.n).width>wm&&z>24)F(z-=2);
  g.font='600 19px Figtree,sans-serif';const L=[];let l='';for(const t of w.d.split(' ')){if(g.measureText(l+' '+t).width>wm){L.push(l);l=t;}else l=l?l+' '+t:t;}L.push(l);
  const h=z+L.length*25+42,y=cy-h/2;g.fillStyle='rgba(14,11,10,.93)';g.beginPath();g.moveTo(-4,y+5);REVNE.forEach(([x,k])=>g.lineTo(x*vw,y+(k-.5)*50));g.lineTo(vw+4,y+h);REVNE.slice().reverse().forEach(([x,k])=>g.lineTo(x*vw,y+h+(k-.5)*60));g.closePath();g.fill();
  F(z);g.fillStyle='#e9e0c8';g.fillText(w.n,cx,y+z+4);g.fillStyle='#8a3b1e';g.fillRect(cx-34,y+z+15,68,2.5);g.font='600 19px Figtree,sans-serif';g.fillStyle='#e9e0c8';L.forEach((t,i)=>g.fillText(t,cx,y+z+41+i*25));g.restore();}
const angd=(a,b)=>{let d=(a-b)%360;if(d>180)d-=360;if(d<-180)d+=360;return d;};
function particles(dt){dt*=PACE.part;for(const q of parts){q.t+=dt;if(q.ring)continue;q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.va*dt;}parts=parts.filter(q=>q.t<q.l);for(const q of texts)q.l+=dt/PACE.part;texts=texts.filter(q=>q.l<TL);while(texts.length<2&&textQ.length)texts.push(textQ.shift());for(const q of ghost)q.t+=dt;ghost=ghost.filter(q=>q.t<4);for(const q of bubbles)q.l-=dt;bubbles=bubbles.filter(q=>q.l>0);shake*=Math.pow(.02,dt);}

// ---------- spilforløb ----------
function setWorld(st){const old=V;if(old&&old.st.world!==st.world&&T>0)startTrans(old.st.world,st.world);document.body.dataset.world=st.world;document.body.dataset.mad=st.demo?0:st.mad>=98?4:st.mad>=82?3:0;V=new World(st,true);if(old)V.shownCoffee=old.shownCoffee;if(!cake||cake.key!==Cake.keyOf(st)||cake.n!==st.ops.length){cake=new Cake(st);}
  if(old&&old.st.mseed===st.mseed)V.st.pl.forEach((p,i)=>{p.sa=old.st.pl[i].sa;p.ouch=old.st.pl[i].ouch;});else{parts=[];ghost=[];texts=[];textQ=[];if(old)V.shownCoffee=undefined;}}
const mine=w=>G&&(G.mode==='hot'||(G.mode==='bot'&&w===0)||(G.mode==='net'&&link&&w===link.s.side));
function save(){if(!G)return;if(G.mode==='net'){const s=link.s;store.set('rum',{code:s.code,side:s.side,cid:s.cid,pcid:s.pcid,sent:s.sent,got:s.got,out:s.out,name:s.name,pname:s.pname,pot:G.pot,need:G.need,st:G.st,again:G.again,joined:G.joined,labNext:G.labNext,at:Date.now()});}else if(G.mode!=='demo')store.set('solo',{labNext:G.labNext,mode:G.mode,lvl:G.lvl,need:G.need,st:G.st});}
function commit(pre,act){const res=resolve(pre,act);G.st=res;save();if(G.mode==='net')link.push({t:'turn',pre,act,res});anims.push({pre:null,p:pre,act,res});ui='anim';aim=null;controls();}
function next(){ // kaldes, når intet bevæger sig
  if(anims.length){const a=anims.shift();ui='anim';flowClose();zoomSelf=false;manual=null;
    if(!V||V.st.mseed!==a.p.mseed||a.p.turn!==V.st.turn)setWorld(a.p);
    const w=a.p.pl[a.p.who],q=V.st.pl[a.p.who];cur={a,t:0,x0:q.x,y0:q.y,remote:!!a.remote};
    controls();return;}
  setWorld(G.st);hud();
  if(G.st.phase==='play')beginTurn();else if(G.st.phase==='shop')shopFlow();else endScreen();}
function beginTurn(){const s=G.st,p=s.pl[s.who];metaSave(s);flowClose();fuel=fuelOf(p);
  if(mine(s.who)){ui='aim';aim={ang:p.ang,pow:p.pow,w:p.w&&(p.w==='te'||p.inv[p.w]>0)?p.w:'te',tx:s.pl[1-s.who].x};zoomSelf=false;if(s.turn===0){toast(MAPS.find(m=>m.id===s.map).n+'. Runde '+s.round,1);}
    if(s.turn>0)toast(G.mode==='hot'?p.name+' skyder':'Din tur');snd.turn();if(G.mode==='net'&&document.hidden)document.title='Din tur! Storm i en tepotte';if(navigator.vibrate&&G.mode==='net'&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(60);}catch(e){}
    for(const h of HOOK.turn)h(s,p);
    if(s.turn===16)toast('Kaffen stiger',1);}
  else{ui='wait';if(s.turn===0)toast(MAPS.find(m=>m.id===s.map).n+'. Runde '+s.round,1);botWait=G.mode==='demo'?4:1.2;}
  controls();}
function controls(){const on=ui==='aim',idle=!on&&G&&G.mode!=='demo'&&(ui==='anim'||ui==='wait')&&V;$('ctl').hidden=!on&&!idle;$('ctl').classList.toggle('off',!on);$('ctl').inert=!on;const w=$('wait');w.hidden=true;$('hud').hidden=$('side').hidden=ui==='home'||ui==='lobby'||!G||G.mode==='demo';document.body.classList.toggle('net',!!G&&G.mode==='net');$('bSay').hidden=!(G&&G.mode==='net');for(const f of HOOK.ui)f(ui);
  if(G&&G.mode!=='demo'&&(ui==='wait'||ui==='anim')){w.hidden=false;waitText();}
  if(on)knobs();}
function waitText(){const w=$('wait');if(w.hidden||!G)return;const s=V?V.st:G.st,p=s.pl[s.who];let t=ui==='anim'?(cur&&cur.a.act.k!=='none'?cur.a.p.pl[cur.a.p.who].name+': '+(WEAP[cur.a.act.k]?wName(cur.a.act.k,cur.a.p.pl[cur.a.p.who]):WEAP.te.n):' '):p.name+' sigter ...';if(G.mode==='net'&&ui==='wait'){if(!link.online())t='Ingen forbindelse. Prøver igen ...';else if(!link.peerOn())t='Venter på '+p.name+'. Kampen er gemt, så I kan fortsætte når som helst.';}if(w.textContent!==t)w.textContent=t;w.hidden=!t.trim();TIP(w,'Her står, hvem der er i gang, og hvad der flyver. Du kan ikke gøre noget lige nu. Kun vente.');}
function hud(){if(!V)return;const s=V.st;s.pl.forEach((p,i)=>{const e=$('p'+i),hp=Math.max(0,p.hp);e.classList.toggle('on',s.who===i&&s.phase==='play');e.querySelector('.nm').textContent=p.name;e.querySelector('.hp').textContent=hp;const b=e.querySelector('.bar i');b.style.width=100*hp/p.max+'%';b.style.background=SIDE[i];const q=e.querySelector('.pips');if(q.dataset.v!==s.score[i]+'/'+s.need){q.dataset.v=s.score[i]+'/'+s.need;q.replaceChildren(...Array.from({length:s.need},(_,k)=>el('i',{cls:k<s.score[i]?'w':''})));}
    TIP(e,`${p.name} har ${hp} af ${p.max} porcelæn tilbage. Ved 0 er runden tabt.`+(p.cosy>0?` Strikken tager de næste ${Math.round(p.cosy)} skade.`:''));TIP(q,`Vundne runder: ${s.score[i]}. Den første, der når ${s.need}, vinder kampen.`);});
  const w=Math.abs(s.wind),l=w*2.2+6,d=s.wind<0?-1:1;$('wind').querySelector('b').textContent=w;$('wind').querySelector('path').setAttribute('d',s.wind?`M${33-d*l} 8H${33+d*l}M${33+d*(l-7)} 2L${33+d*l} 8L${33+d*(l-7)} 14`:'M29 8h8');
  TIP($('wind'),w?`Vind ${w} mod ${d<0?'venstre':'højre'}. Den skubber lette skud den vej og skifter hver tur. Tunge våben mærker den mindre.`:'Vindstille. Det plejer ikke at vare ved.');}
function ammo(c,k){const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.translate(c.width/2,c.height/2);q.scale(c.width/36,c.height/36);drawAmmo(q,k);}
const half=v=>String(Math.round(v*2)/2).replace('.',','),shownAng=a=>half(a>90?180-a:a);
const wepTip=k=>{const w=WEAP[k];return w.d+(w.aim?' '+w.aim:w.target?' Tryk på banen, hvor det skal ramme.':w.cast?' Skal ikke sigtes.':'')+(k==='te'?'':` Du har ${V&&V.st.pl[V.st.who].inv[k]||0}.`);};
function knobs(){const p=V.st.pl[V.st.who];if(!aim)return;const w=WEAP[aim.w],b=$('wep');if(b.dataset.k!==aim.w){b.dataset.k=aim.w;ammo(b.querySelector('canvas'),aim.w);}b.querySelector('span').textContent=wName(aim.w,p);b.querySelector('b').className=aim.w==='te'?'inf':'';b.querySelector('b').textContent=aim.w==='te'?'∞':'×'+p.inv[aim.w];
  $('sts').className=w.target||w.cast?'no':'';$('sts').dataset.t=w.aim||(w.target?'Tryk på banen, hvor det skal ramme':'Skal ikke sigtes. Tryk bare på den store knap.');$('aV').textContent=shownAng(aim.ang)+'°';$('kV').textContent=half(aim.pow);{const F=$('fire'),t=(w.btn||(w.target?'Kald på katten':'Skænk')).replace(/!$/,'');F.firstChild.textContent=t;F.classList.toggle('lg',t.length>9);TIP(F,w.cast?'Brug '+w.n+' nu. Så er det den andens tur.':'Affyr '+w.n+'. Der er ingen vej tilbage.');}TIP(b,'Dit våben: '+w.n+'. '+wepTip(aim.w)+' Tryk for at vælge et andet.');
  {const t=Math.round(fuel),m=` Der er kræfter til ${t} skridt endnu i denne tur.`;TIP($('mL'),'Gå til venstre. Hold nede.'+m);TIP($('mR'),'Gå til højre. Hold nede.'+m);}
  const f=100*fuel/fuelOf(p)+'%';$('mL').querySelector('i').style.width=$('mR').querySelector('i').style.width=f;}
function fire(){if(ui!=='aim'||!aim)return;const p=V.st.pl[V.st.who];if(p.air)return;const act={k:aim.w,ang:aim.ang,pow:aim.pow};if(WEAP[aim.w].target)act.tx=Math.round(aim.tx);const pre=cleanState(V);commit(pre,act);cur=null;next();}
function idleTick(dt){
  if(ui==='aim'&&aim){const p=V.st.pl[V.st.who];p.hop=false;
    if(p.hp<=0){commit(cleanState(V),{k:'none'});next();return;}
    const d=held.L?-1:held.R?1:0;if(d&&fuel>0&&!p.air){walkAcc+=dt*105;while(walkAcc>=1&&fuel>0){walkAcc--;if(!V.walk(V.st.who,d))break;fuel--;p.hop=true;if(p.air)break;}knobs();}
    for(const[k,q,a,b]of[['a','ang',-25,205],['k','pow',5,100]])if(held[k]){const t=held[k+'t']=(held[k+'t']||0)+dt;if(t>0)aim[q]=clamp(aim[q]+held[k]*dt*(held.fin?3:t<.7?10:t<1.6?26:52),a,b);}
    p.ang=aim.ang;if(held.a||held.k)knobs();
    if(G.mode==='net'&&T-(G.lastAim||0)>.35){const k=[Math.round(aim.ang),Math.round(p.x),aim.w].join();if(k!==G.aimKey){G.aimKey=k;G.lastAim=T;link.blip({t:'aim',a:Math.round(aim.ang),x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10});}}}
  else if(ui==='wait'&&(G.mode==='bot'||G.mode==='demo')){botWait-=dt;if(botWait<=0){const{pre,act}=botThink(G.st,G.mode==='demo'?1:G.lvl);const res=resolve(pre,act);G.st=res;save();anims.push({p:pre,act,res,remote:1});next();}}}
let walkAcc=0;
function animTick(dt){if(!cur){next();return;}const a=cur.a;cur.t+=dt;
  if(cur.stage!==1){ // gå hen og sigt
    const q=V.st.pl[a.p.who],to=a.p.pl[a.p.who];if(cur.remote){const D=Math.abs(to.x-cur.x0),w=D<2?0:Math.min(1.3,D/90),f=w?clamp(cur.t/w,0,1):1;if(f<1){const x=cur.x0+(to.x-cur.x0)*f;q.x=x;let y=q.y;for(let k=0;k<9&&V.hit3(x,y);k++)y--;for(let k=0;k<9&&!V.hit3(x,y+1);k++)y++;q.y=y;q.hop=true;q.vy=0;return;}q.hop=false;if(a.act.ang!==undefined)q.ang=a.act.ang;if(cur.t<w+1.05)return;}
    const sh=V.shownCoffee,sa=V.st.pl.map(p=>p.sa);setWorld(a.p);V.shownCoffee=sh;V.st.pl.forEach((p,i)=>p.sa=sa[i]);V.start(clone(a.act));cur.stage=1;acc=0;return;}
  if(V.done){if((cur.after=(cur.after||0)+dt)>(a.res.phase==='play'?.35:2.1)){cur=null;next();}return;}
  acc+=dt*PACE.sim*(DEMO()?.62:1);let n=0;while(acc>=DT&&n++<5){acc-=DT;V.step();for(const e of V.evs)fx(e);V.evs=[];if(V.done)break;}hud();}
let acc=0,last=0,wA=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(document.hidden)return;T+=dt*PACE.T;busyF+=((ui==='anim'||trans?1:0)-busyF)*Math.min(1,dt*3);A+=dt*PACE.T*(1-busyF*.9);SCENE.tick(dt);for(const h of HOOK.frame)h(dt);
  if(trans){trans.t+=dt;if(trans.t>PACE.trans)trans=null;else if(V&&G){particles(dt);camera(dt);draw(dt);return;}}
  if(G&&V){if(ui==='anim')animTick(dt);else{wA+=dt;let n=0;while(wA>=DT&&n++<4){wA-=DT;if(V&&V.phase==='aim'&&(ui==='aim'))V.step();}if(V.evs.length){for(const e of V.evs)fx(e);V.evs=[];hud();if(ui==='aim')knobs();}idleTick(dt);}}
  particles(dt);camera(dt);draw(dt);}

// ---------- input ----------
let drag=null;const pts=new Map();let pinch=null,tap=null;
cv.addEventListener('pointerdown',e=>{if(trans&&trans.t>1)trans.t=9;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(q){}tap=pts.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;if(pts.size===2){drag=null;const[a,b]=[...pts.values()];pinch={d:dist(a.x,a.y,b.x,b.y),z:cam.z,w:toWorld((a.x+b.x)/2,(a.y+b.y)/2)};return;}
  if(ui==='aim'&&aim){if(WEAP[aim.w].target){drag={las:1,x:e.clientX,y:e.clientY};}else drag={x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,on:false};}});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size===2){const[a,b]=[...pts.values()],m=mid(),z=clamp(pinch.z*dist(a.x,a.y,b.x,b.y)/pinch.d,.18,2),sx=(a.x+b.x)/2,sy=(a.y+b.y)/2;manual={z,x:pinch.w.x-(sx-m.x)/z,y:pinch.w.y-(sy-m.y)/z};cam.x=manual.x;cam.y=manual.y;cam.z=z;return;}
  if(!drag||!aim)return;if(drag.las){if(!drag.on&&dist(drag.x,drag.y,e.clientX,e.clientY)<8)return;drag.on=true;aim.tx=clamp(toWorld(e.clientX,e.clientY).x,130,1270);return;}
  drag.cx=e.clientX;drag.cy=e.clientY;const dx=drag.x-drag.cx,dy=drag.y-drag.cy,l=Math.sqrt(dx*dx+dy*dy);if(l>10&&!drag.on){drag.on=true;if(window.HELP)HELP.tipOff();}if(!drag.on)return;let a=Math.atan2(-dy,dx)*180/Math.PI;if(a<-90)a+=360;aim.ang=clamp(Math.round(a*2)/2,-25,205);aim.pow=clamp(Math.round(l/Math.min(300,Math.min(vw,vh)*.5)*100),5,100);knobs();});
const up=e=>{const q=tap;tap=null;if(q&&drag&&drag.las&&aim&&e.type==='pointerup')aim.tx=clamp(toWorld(e.clientX,e.clientY).x,130,1270);if(q&&e.type==='pointerup'&&window.HELP&&dist(q.x,q.y,e.clientX,e.clientY)<9&&performance.now()-q.t<600&&!(drag&&(drag.on||drag.las)))HELP.tap(q.x,q.y);pts.delete(e.pointerId);if(pts.size<2)pinch=null;drag=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('tipvist',()=>{tap=null;drag=null;pinch=null;});
cv.addEventListener('wheel',e=>{e.preventDefault();if(ui!=='aim')return;const z=clamp(cam.z*Math.exp(-e.deltaY*.0012),.18,2),w=toWorld(e.clientX,e.clientY),m=mid();manual={z,x:w.x-(e.clientX-m.x)/z,y:w.y-(e.clientY-m.y)/z};},{passive:false});
function hold(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button)return;held.fin=e.shiftKey;try{b.setPointerCapture(e.pointerId);}catch(q){}on();});for(const x of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(x,off);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();on();setTimeout(off,90);}});}
hold('mL',()=>held.L=1,()=>held.L=0);hold('mR',()=>held.R=1,()=>held.R=0);
// ét tryk = 1 trin (Shift: 0,5). Holdes knap eller tast nede, går det jævnt og efterhånden hurtigere
const nud=(k,d)=>{if(!aim)return;const q=k==='a'?'ang':'pow',f=held.fin?.5:1,v=held.fin?Math.round(aim[q]*2)/2:Math.round(aim[q]);aim[q]=clamp(v+d*f,k==='a'?-25:5,k==='a'?205:100);knobs();};
const press=(k,d)=>{if(ui!=='aim')return;nud(k,d);held[k]=d;held[k+'t']=-.28;},release=(k,d)=>{if(d!==undefined&&held[k]!==d)return;if(held[k]&&aim){const q=k==='a'?'ang':'pow';aim[q]=Math.round(aim[q]*2)/2;held[k]=0;knobs();}held[k]=0;};
for(const[id,k,d]of[['aM','a',1],['aP','a',-1],['kM','k',-1],['kP','k',1]]){hold(id,()=>press(k,d),()=>release(k));$(id).dataset.tip={aM:'Drej tuden mod venstre.',aP:'Drej tuden mod højre.',kM:'Mindre kraft: skuddet når kortere.',kP:'Mere kraft: skuddet når længere.'}[id]+' Hold nede for at gå hurtigere. Shift giver halve trin.';}
$('sA').dataset.tip='Vinkel: hvor stejlt tuden peger. 90° er lige op.';$('sK').dataset.tip='Kraft: hvor hårdt der skydes, fra 5 til 100.';
$('fire').onclick=fire;$('wep').onclick=weaponSheet;$('bZoom').onclick=()=>{snd.click();if(manual){manual=null;zoomSelf=false;overview=false;}else if(!overview&&!zoomSelf)overview=true;else if(overview){overview=false;zoomSelf=true;}else zoomSelf=false;};
$('bSay').onclick=()=>{const s=sheet('Råb over bordet');s.append(...SAY.map((t,i)=>el('button',{text:t,on(){closeSheet();const w=link.s.side;bubbles=bubbles.filter(b=>b.i!==w);bubbles.push({i:w,t,l:3.4});snd.say();link.blip({t:'say',i});}})),el('button',{text:'Luk',on:closeSheet}));};
$('bMenu').onclick=()=>{const net=G&&G.mode==='net',s=sheet('Pause'),b=(t,on,cls,tip)=>el('button',{text:t,on,cls:cls||'',tip});snd.click();
  s.append(b('Fortsæt',closeSheet,'red','Tilbage til kagen.'),el('div',{},HELP.box()),labBtn('pause')||'',
    el('div',{cls:'seg'},b(mute?'Slå lyd til':'Slå lyd fra',e=>{mute=!mute;store.set('mute',mute);closeSheet();},'',mute?'Der er helt stille nu.':'Gør det hele tavst. Det betyder ikke, at der ikke er noget.'),b('Hjælp',()=>help(),'gold','Styring, våben og alt det, du har mødt.')),
    vw<700?el('div',{cls:'seg'},b(overview?'Normalt udsnit':'Se hele banen',()=>{manual=null;zoomSelf=false;overview=!overview;closeSheet();},'','Du kan også knibe med to fingre på banen.'),net?b('Råb noget',()=>$('bSay').onclick(),'','Modstanderen hører det med det samme.'):null):'',
    b('Til forsiden (kampen gemmes)',goHome,'','Kampen bliver, hvor den er. Den venter.'));};
// ---------- tastatur ----------
// viaKey: sidste handling kom fra tastaturet (så følger fokus med i menuer). tabbed: fokus er flyttet med vilje med Tab, så mellemrum trykker på knappen
const KEY={ArrowLeft:['a',1],ArrowRight:['a',-1],ArrowUp:['k',1],ArrowDown:['k',-1]};let viaKey=false,tabbed=false;
addEventListener('pointerdown',()=>{viaKey=tabbed=false;},true);
// efter et museklik skal mellemrum skyde, ikke trykke på knappen igen
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ctl button,#hud button');if(b&&!tabbed)b.blur();},true);
const focusables=r=>[...r.querySelectorAll('button:not(:disabled),input')].filter(e=>e.offsetWidth);
function navKeys(root,e){const a=document.activeElement,l=focusables(root),inn=root.contains(a)&&l.includes(a),txt=a.tagName==='INPUT'&&a.type!=='checkbox';
  if(e.key==='Enter'&&txt){const b=root.querySelector('.foot .red')||root.querySelector('.red');if(b){e.preventDefault();b.click();}return;}
  if(e.key==='Enter'&&a.type==='checkbox'){a.click();return;}
  if(!KEY[e.key]||(txt&&/Left|Right/.test(e.key)))return;e.preventDefault();if(!inn){(root.querySelector('[aria-pressed=true]')||l[0]||a).focus();return;}
  const q=a.getBoundingClientRect(),h=/Left|Right/.test(e.key),d=/Right|Down/.test(e.key)?1:-1;let best=null,bc=1e9;
  for(const b of l){if(b===a)continue;const z=b.getBoundingClientRect(),m=h?(d>0?z.left-q.right:q.left-z.right):(d>0?z.top-q.bottom:q.top-z.bottom),gap=h?Math.max(0,z.top-q.bottom,q.top-z.bottom):Math.max(0,z.left-q.right,q.left-z.right),off=h?Math.abs(z.top+z.height/2-q.top-q.height/2):Math.abs(z.left+z.width/2-q.left-q.width/2);if(m<-6)continue;const st=x=>x.closest('.foot,.stick'),c=Math.max(0,m)+gap*4+off*.04+(!h&&st(b)&&st(b)!==st(a)?4000:0);if(c<bc){bc=c;best=b;}}
  if(best){best.focus();best.scrollIntoView({block:'center',behavior:'auto'});}}
const cycle=d=>{const p=V.st.pl[V.st.who],l=Object.keys(WEAP).filter(k=>k==='te'||p.inv[k]>0);aim.w=l[(l.indexOf(aim.w)+d+l.length)%l.length];if(WEAP[aim.w].target)aim.tx=V.st.pl[1-V.st.who].x;snd.click();knobs();};
addEventListener('keydown',e=>{held.fin=e.shiftKey;if(e.key==='Tab'){viaKey=tabbed=true;return;}if(e.ctrlKey||e.metaKey||e.altKey||labOpen())return;
  const k=e.key.length===1?e.key.toLowerCase():e.key,txt=e.target.tagName==='INPUT'&&e.target.type!=='checkbox',stop=()=>{e.preventDefault();e.stopPropagation();};viaKey=true;if(window.HELP)HELP.tipOff();
  if(!$('codex').hidden){if(k==='Escape'){stop();HELP.close();}else navKeys($('codex'),e);return;}
  if(k==='?'&&!txt){stop();help();return;}
  if(!$('sheet').hidden){if(k==='Escape'){if(sheetEsc){stop();closeSheet();}}else navKeys($('sheet'),e);return;}
  if(!$('home').hidden){navKeys($('home'),e);return;}
  if(!G||$('hud').hidden)return;
  if(k==='Escape'){stop();$('bMenu').click();return;}if(k==='z'){$('bZoom').click();return;}
  if(tabbed&&(k===' '||k==='Enter')&&e.target.tagName==='BUTTON')return;
  if(k===' '||k==='Enter'){stop();if(!e.repeat)fire();return;}
  if(ui!=='aim')return;const m=KEY[k];
  if(m){stop();if(!e.repeat)press(m[0],m[1]);}else if(k==='a'){held.L=1;held.R=0;}else if(k==='d'){held.R=1;held.L=0;}else if((k==='q'||k==='e')&&!e.repeat)cycle(k==='e'?1:-1);},true);
addEventListener('keyup',e=>{held.fin=e.shiftKey;const m=KEY[e.key];if(m)release(m[0],m[1]);if(/^a$/i.test(e.key))held.L=0;if(/^d$/i.test(e.key))held.R=0;},true);
addEventListener('blur',()=>{held={};});
document.addEventListener('visibilitychange',()=>{held={};if(!document.hidden)document.title='Storm i en tepotte';});

// ---------- ark ----------
let sheetEsc=true;
function sheet(title,esc=true){sheetEsc=esc;held={};if(window.HELP)HELP.tipOff();if(viaKey)setTimeout(()=>{const s=$('sheet'),f=focusables(s);if(!s.hidden&&!labOpen()&&f.length&&!s.contains(document.activeElement))(s.querySelector('input:not([type=checkbox]),.li [aria-pressed=true]')||f.find(b=>!b.matches('.q1'))||f[0]).focus({preventScroll:true});},0);const s=$('sheet'),i=el('div',{cls:'in'});s.replaceChildren(i);s.hidden=false;s.scrollTop=0;if(title)i.append(el('div',{cls:'top'},el('h2',{text:title}),qBtn()));return i;}
const qBtn=t=>el('button',{cls:'q1 gold',text:'?','aria-label':'Hjælp',tip:'Slå det op i hjælpen.',on:()=>help(t)});
const flowClose=()=>{if(G.mode!=='demo'&&!sheetEsc)closeSheet();};
// ---------- Våbenlaboratoriet (lab.js). Findes det ikke, er der ingen knapper ----------
const hasLab=()=>typeof LAB!=='undefined'&&typeof LAB.open==='function',labOpen=()=>typeof LAB!=='undefined'&&!!(typeof LAB.isOpen==='function'?LAB.isOpen():LAB.isOpen||document.querySelector('#lab:not([hidden])'));
const wName=(k,p)=>k==='lab'&&p&&p.lab&&p.lab.n?p.lab.n:WEAP[k].n;
function saveMe(cfg){me.lab=cfg;store.set('mig',Object.assign({},store.get('mig')||{name:'',pot:me.pot},{lab:cfg}));}
function labBtn(where,o={}){if(!hasLab())return null;const c=el('canvas',{width:104,height:104}),st=o.st||(G&&G.mode!=='demo'?G.st:null),side=o.side??(G&&G.mode==='net'&&link?link.s.side:G&&G.mode==='hot'&&st?st.who:0),cfg=o.cfg||(st&&st.pl[side].lab)||me.lab;ammo(c,'lab');
  const sub={pause:'Ændringen gælder fra næste runde.',shop:o.on?'Dit nye våben er lagt i kurven.':'Byg dit våben om. Det koster ikke sukker.',hjem:'Byg dit eget våben af syre, strøm og dårlige idéer.'}[where]||'Byg dit eget våben.';
  return el('button',{cls:'lab',tip:'Laboratoriet i kælderen. Byg dit våben, og byg det om, så tit du vil. Mere af det ene giver mindre af det andet.',on(){snd.click();LAB.open({where,st,side,cfg,done(q){if(!q)return;if(o.done)o.done(q);else{if(!(G&&G.mode==='hot'&&side===1))saveMe(q);if(st&&G){G.labNext=G.labNext||{};G.labNext[side]=q;save();}}if(where==='pause')$('bMenu').onclick();}});}},c,el('b',{text:'Våbenlaboratoriet'}),el('small',{text:sub}));}
function closeSheet(){$('sheet').hidden=true;$('sheet').replaceChildren();}
// kategorier: WEAP[k].cat hvis sat, ellers udledt
const CATS=[['angreb','Angreb'],['soeg','Søger selv'],['beskyt','Beskyt'],['heal','Heal'],['bizart','Bizart']];
const catOf=k=>{const w=WEAP[k],c=(w.cat||'').toLowerCase();if(/^(angr|att|off)/.test(c))return'angreb';if(/^(s[øo]|hom|maal|mål)/.test(c))return'soeg';if(/^(besk|skj|shield|def|for)/.test(c))return'beskyt';if(/^(hea|hel|rep)/.test(c))return'heal';if(c)return'bizart';
  if(['brev','gebis'].includes(k))return'soeg';if(['hvirvel','laser','kringle'].includes(k)||w.target)return'bizart';if(k==='skum'||k==='bakke')return'beskyt';return w.dmg>0?'angreb':w.cast?'beskyt':'bizart';};
// samlet skade, når alt rammer (nogle våben har flere små dele). WEAP[k].tot kan overtage
const totDmg=k=>WEAP[k].tot??({kage:48,skold:41}[k]||WEAP[k].dmg||0);
function bars(k){const w=WEAP[k],d=totDmg(k),r=w.r||0,b=(t,v,c)=>[el('span',{text:t}),el('i',{style:`--v:${clamp(v,6,100)}%;--c:${c}`})];if(!d&&!r)return null;return el('span',{cls:'bars'},...(d?b('Skade',d/70*100,'#ff5a3c'):[]),...(r?b('Radius',r/118*100,'#ffc531'):[]));}
function item(k,w,right){const c=el('canvas',{width:138,height:138}),W=!!WEAP[k];if(W)ammo(c,k);else upIcon(c,k);return[c,el('span',{},el('b',{text:w.n},),el('small',{text:w.d}),W?bars(k):null),right];}
function chips(list,val,cb){return el('div',{cls:'chips'},...list.map(([v,t])=>el('button',{text:t,'aria-pressed':String(v===val),on(){snd.click();cb(v);}})));}
function upIcon(c,k){const q=c.getContext('2d');q.translate(69,69);q.scale(3.8,3.8);const I=(p,f,o)=>ink(q,typeof p==='string'?P2(p):p,f,Object.assign({lw:2.2,s:4,hi:1},o)),L=(d,w,f)=>inkLine(q,P2(d),w||1.4,f),B='#d8cdb0',R='#8a3b1e';
  if(k==='gods'){I('M-1 -14L12 -9Q12 7 0 15Q-12 8 -12 -9Z',B,{s:6});L('M2 -13L-2 -4L4 1L0 7L3 13',1.5);L('M-2 -4L-9 -1',1);}
  else if(k==='kog'){I('M1 -15Q12 -1 9 7Q4 16 -5 13Q-13 8 -8 -3Q-6 -1 -5 1Q-5 -8 1 -15Z',R,{s:5});I('M1 0Q6 6 2 11Q-4 12 -4 6Q-3 7 -2 7Q-2 3 1 0Z','#d3a04c',{lw:1.2,s:0,hi:0});}
  else if(k==='guld'){I('M-8 -4L8 -5L9 13L-7 14Z','#a8873a',{s:5});I('M-4 -4L-2 -14L2 -14L4 -5Z',B,{lw:1.8,s:2});L('M-5 2H5M-4 6H3',1.4);}
  else if(k==='haette'){I('M-13 11Q-14 -12 0 -13Q14 -12 13 10Q0 14 -13 11Z','#7a5a55',{s:6});L('M-11 0Q0 4 11 -1M-12 6Q0 10 12 5M-8 -7Q0 -4 8 -8',1.2);L('M-3 -10L-2 9M4 -11L5 8',1);I(ellP(0,-13,3),B,{lw:1.6,s:1});}
  else if(k==='naese'){L('M0 15V-3',4.4);L('M0 14V-3',1.8,'#7b7466');I('M-14 -5L3 -9L4 -13L14 -6L5 0L4 -4L-13 -1Z',R,{s:3});}
  else if(k==='filt'){for(const x of[-7,7])I(`M${x-4} 11Q${x-6} -2 ${x-1} -11Q${x+4} -13 ${x+5} -4Q${x+6} 5 ${x+3} 12Z`,'#4d5b45',{s:3});L('M-9 -5L-5 -4M5 -5L9 -4',1.2);}
  else{I('M-14 -5L0 -11L14 -5L0 1Z','#6e543b',{s:0});I('M-14 -5L0 1V14L-13 8Z','#6e543b',{s:0});I('M14 -5L0 1V14L13 8Z','#4a3524',{s:0,hi:0});L('M-14 1L0 7L14 1',1.2);I('M-4 -9L3 -14L8 -9L4 -6Z',B,{lw:1.4,s:0,hi:0});}}
let wepCat='alle';
function weaponSheet(){if(ui!=='aim')return;snd.click();const p=V.st.pl[V.st.who],s=sheet(null),own=Object.keys(WEAP).filter(k=>k==='te'||p.inv[k]>0),cats=CATS.filter(c=>own.some(k=>catOf(k)===c[0]));if(!cats.some(c=>c[0]===wepCat))wepCat='alle';
  const draw=()=>{s.replaceChildren(el('div',{cls:'stick'},el('div',{cls:'top'},el('h2',{text:'Vælg våben'}),qBtn('vaaben')),own.length>4?chips([['alle','Alle'],...cats],wepCat,c=>{wepCat=c;draw();$('sheet').scrollTop=0;}):null));
    for(const[c,t]of cats){if(wepCat!=='alle'&&wepCat!==c)continue;const l=el('div',{cls:'li'});for(const k of own)if(catOf(k)===c)l.append(el('button',{cls:'it',tip:WEAP[k].help||wepTip(k),'aria-pressed':String(k===aim.w),on(){aim.w=k;if(WEAP[k].target)aim.tx=V.st.pl[1-V.st.who].x;closeSheet();knobs();snd.click();}},...item(k,k==='lab'?Object.assign({},WEAP.lab,{n:wName(k,p)}):WEAP[k],el('span',{cls:k==='te'?'q inf':'q',text:k==='te'?'∞':'×'+p.inv[k]}))));if(wepCat==='alle')s.append(el('h3',{text:t}));s.append(l);}
    s.append(el('p',{text:'Du kan købe flere mellem runderne eller hente kasserne på kagen.'}),el('div',{cls:'foot'},el('button',{text:'Tilbage',on:closeSheet})));};draw();}
function shopFlow(){ui='shop';controls();const st=G.st;
  if(G.mode==='demo'){setReady(st,0,botShop(st,0));setReady(st,1,botShop(st,1));next();return;}
  if(G.mode==='bot'){if(st.ready[0]){setReady(st,1,botShop(st,1));save();next();}else shop(0);}
  else if(G.mode==='hot'){if(!st.ready[0])shop(0);else shop(1);}
  else{if(!st.ready[link.s.side])shop(link.s.side);else waitShop();}}
function waitShop(){const o=G.st.pl[1-link.s.side],s=sheet('Du er klar',false);s.append(el('p',{id:'ws',text:'Venter på, at '+o.name+' bliver færdig.'}),el('button',{text:'Til forsiden (kampen gemmes)',on:goHome}));}
let shopCat='ups';
const lockOf=(st,k,side)=>typeof nextUnlock==='function'?nextUnlock(st,k,side):null,lockTxt=n=>!n?'Låst':n.m?`Efter ${n.m} kampe`:'Runde '+n.lv;
const isFree=(st,k)=>typeof avail!=='function'||avail(st,k);
function shop(side){const st=G.st,cart=[],s=sheet(null,false),fresh=(typeof unlocks==='function'?unlocks(st):[]).filter(k=>k!=='lab'&&(WEAP[k]||UPS[k]));shopCat=fresh.length?'nyt':'ups';
  const lx=()=>cart.findIndex(c=>c.startsWith('lab:'));if(G.labNext&&G.labNext[side])cart.push('lab:'+JSON.stringify(G.labNext[side]));
  const draw=top=>{const sc=$('sheet').scrollTop,fo=focusables($('sheet')).indexOf(document.activeElement),p=clone(st.pl[side]);for(const c of cart)if(!c.startsWith('lab:'))buy(p,c);s.replaceChildren();
    const w=st.win,res=w<0?'Uafgjort':G.mode==='hot'?st.pl[w].name+' vandt':w===side?'Runden er din':'Du er i skår',o=st.pl[1-side],L=lx();
    s.append(el('div',{cls:'top'},el('h2',{text:res}),qBtn('vaaben')),
      el('div',{cls:'duo',tip:'I får næsten det samme, uanset hvem der rammer bedst. Taberen får en anelse mere.'},...[side,1-side].map(i=>el('div',{style:'--c:'+SIDE[i]},st.pl[i].name+' · '+st.score[i]+' af '+st.need,el('b',{text:(i===side?p.sugar:st.pl[i].sugar)+' sukker'}),'fik '+(st.pl[i].gain||0)))),
      st.round+1>=((typeof LAB!=='undefined'&&LAB.FROM)||1)?labBtn('shop',{st,side,on:L>=0,cfg:L>=0?JSON.parse(cart[L].slice(4)):null,done(q){const j=lx();if(j>=0)cart.splice(j,1);cart.push('lab:'+JSON.stringify(q));if(!(G.mode==='hot'&&side===1))saveMe(q);draw();}})||'':'',
      el('div',{cls:'stick'},el('div',{cls:'top'},el('h3',{text:'Butikken'}),el('span',{cls:'sug',tip:'Det, du har at handle for. Resten gemmes til næste gang.',text:p.sugar+' sukker'})),chips([...(fresh.length?[['nyt','Nyt']]:[]),['ups','Opgraderinger'],...CATS.filter(c=>Object.keys(WEAP).some(k=>k!=='te'&&k!=='lab'&&catOf(k)===c[0]))],shopCat,c=>{shopCat=c;draw(1);})));
    const all=shopCat==='nyt'?fresh:shopCat==='ups'?Object.keys(UPS):Object.keys(WEAP).filter(k=>k!=='te'&&k!=='lab'&&catOf(k)===shopCat),rank=k=>!isFree(st,k)?2:fresh.includes(k)?0:1,lv=k=>{const q=lockOf(st,k);return q?(q.m?100+q.m:q.lv):0;},l=el('div',{cls:'li'});
    if(shopCat==='ups')s.append(el('p',{text:'En opgradering holder hele kampen.'}));if(shopCat==='nyt')s.append(el('p',{text:'Låst op til denne runde.'}));
    for(const k of all.slice().sort((a,b)=>rank(a)-rank(b)||lv(a)-lv(b))){const D=WEAP[k]||UPS[k],up=!WEAP[k];
      if(rank(k)===2){const n=lockOf(st,k),hem=n&&n.m,it=item(k,hem?{n:'Ukendt',d:'Den findes ikke endnu.'}:D,el('span',{cls:'q',text:lockTxt(n)}));if(it[1].querySelector('.bars'))it[1].querySelector('.bars').remove();l.append(el('div',{cls:'it laas',tip:n&&n.m?`Dukker op, når du har spillet ${n.m} kampe. Du har spillet ${st.meta||0}.`:`${D.n} kan købes fra runde ${n?n.lv:'?'}.`},...it));continue;}
      const c=price(p,k),stop=!(c<Infinity),nl=up?lockOf(Object.assign({},st,{pl:st.pl.map((q,i)=>i===side?p:q)}),k,side):null,have=up?'Trin '+(p.up[k]||0)+' af '+D.max:(p.inv[k]?'Du har '+p.inv[k]:''),n=up?1:typeof qty==='function'?qty(p,k):D.q;
      const b=el('button',{'aria-label':stop?'Kan ikke købes nu':'Køb '+D.n+' for '+c+' sukker',on(){cart.push(k);snd.coin();draw();}},...(stop?[nl?lockTxt(nl):'Fuldt']:[n>1?'Køb '+n:'Køb',el('b',{text:c})]));b.disabled=stop||p.sugar<c;
      const it=item(k,D,b);if(fresh.includes(k))it[1].firstChild.prepend(el('span',{cls:'nyt',text:'Ny'}));if(have)it[1].append(el('small',{text:have,cls:'own'}));
      l.append(el('div',{cls:'it',tip:(D.help||D.d)+(stop?(nl?` Næste trin kan købes fra runde ${nl.lv}.`:up?' Du har det hele.':' Du kan ikke bære flere af dem.'):p.sugar<c?` Du mangler ${c-p.sugar} sukker.`:` Koster ${c} sukker.`)},...it));}
    s.append(l);
    const un=el('button',{cls:'s',text:'Fortryd',tip:'Læg det sidste tilbage på hylden.',on(){const q=cart.pop();if(q&&q.startsWith('lab:')&&G.labNext)delete G.labNext[side];draw();}});un.disabled=!cart.length;
    s.append(el('div',{cls:'foot'},un,el('button',{cls:'red',tip:'Luk butikken. Derefter kan du ikke fortryde.',text:'Klar til runde '+(st.round+1),on(){if(G.labNext)delete G.labNext[side];ready(side,cart);}})));$('sheet').scrollTop=top?Math.min(sc,s.querySelector('.stick').offsetTop-12):sc;
    if(viaKey&&fo>=0){const f=focusables($('sheet'));(f[Math.min(fo,f.length-1)]||f[0]).focus({preventScroll:true});}};draw();}
function ready(side,cart){setReady(G.st,side,cart);save();closeSheet();if(G.mode==='net')link.push({t:'shop',side,list:cart});next();}
function endScreen(){ui='over';controls();if(G.mode==='demo'){demo();return;}const st=G.st,w=st.win,me=G.mode==='hot'||w===(G.mode==='net'?link.s.side:0);if(!G.sung){G.sung=1;snd.win();metaSave(st,1);}
  const c=el('canvas',{width:540,height:360,style:'width:270px;height:180px;margin:auto'}),q=c.getContext('2d');q.translate(240,310);q.scale(4.6,4.6);drawPot(q,st.pl[w].pot,{ang:40,hp:1,gold:st.pl[w].gold,cosy:16*(st.pl[w].up.haette||0),side:w,t:1});
  const s=sheet(me?st.pl[w].name+' er den eneste hele':'Fejet op og glemt',false);s.append(c,el('p',{style:'text-align:center;font-size:22px',text:`${st.pl[0].name} ${st.score[0]} - ${st.score[1]} ${st.pl[1].name}`}),el('p',{style:'text-align:center',text:`Skade i alt: ${st.pl[0].name} ${st.pl[0].total}, ${st.pl[1].name} ${st.pl[1].total}`}),
    el('button',{cls:'red',id:'again',text:'Omkamp',on(){if(G.mode!=='net'){G.st=newMatch(seed(),st.pl[0],st.pl[1],st.need,metaNow({n:(st.meta||0)+1,vis:st.vis}));G.sung=0;save();closeSheet();next();}else{again(link.s.side);link.push({t:'again',side:link.s.side});}}}),el('button',{text:'Til forsiden',on(){if(G.mode==='net')store.del('rum');else store.del('solo');goHome();}}));if(G.mode==='net')againText();}
function againText(){const b=$('again');if(!b||!G.again)return;const me=link.s.side;b.disabled=!!G.again[me];b.textContent=G.again[me]?'Venter på modstanderen ...':G.again[1-me]?'Modstanderen vil have omkamp!':'Omkamp';}
function again(side){G.again=G.again||[0,0];G.again[side]=1;save();againText();if(G.again[0]&&G.again[1]&&link.s.side===0){const st=G.st;startNet(newMatch(seed(),st.pl[0],st.pl[1],st.need,metaNow({n:(st.meta||0)+1,vis:st.vis})));}}

// ---------- opsætning ----------
let me=store.get('mig')||{name:'',pot:'kamille'};
// langtidshukommelse: antal færdige kampe og besøg pr. verden. Online bruges den højeste af de to spilleres, så begge ser det samme
function metaNow(o){const m=store.get('meta')||{n:0,vis:{}},r={n:m.n||0,vis:Object.assign({},m.vis)};if(o&&typeof o==='object'){r.n=Math.min(9999,Math.max(r.n,+o.n||0));for(const k in o.vis||{})if(WORLDS[k])r.vis[k]=Math.max(r.vis[k]||0,Math.min(99,+o.vis[k]||0));}return r;}
function metaSave(st,end){if(!G||G.mode==='demo')return;const m=metaNow();for(const k in st.vis||{})m.vis[k]=Math.max(m.vis[k]||0,st.vis[k]);if(end)m.n++;store.set('meta',m);}
function potPick(sel,cb){const d=el('div',{cls:'pots'});for(const k in POTS){const c=el('canvas',{width:300,height:230}),q=c.getContext('2d');q.translate(142,196);q.scale(3.1,3.1);drawPot(q,k,{ang:38,t:1});d.append(el('button',{tip:POTS[k].d+'. Får '+WEAP[POTS[k].sig].n+' i hver runde.','aria-pressed':String(k===sel),on(){for(const b of d.children)b.setAttribute('aria-pressed','false');this.setAttribute('aria-pressed','true');cb(k);snd.click();}},c,el('b',{text:POTS[k].n}),el('small',{text:POTS[k].d}),el('small',{style:'font-weight:800',text:'Får hver runde: '+WEAP[POTS[k].sig].n})));}return d;}
function seg(opts,val,cb,tip){const d=el('div',{cls:'seg'});if(tip)d.dataset.tip=tip;for(const[v,t]of opts)d.append(el('button',{text:t,'aria-pressed':String(v===val),on(){for(const b of d.children)b.setAttribute('aria-pressed','false');this.setAttribute('aria-pressed','true');cb(v);}}));return d;}
const cleanName=(v,d)=>(v||'').trim().slice(0,14)||d;
function nameBox(label,val){const i=el('input',{maxlength:14,placeholder:'Skriv et navn',autocomplete:'off',tip:'Det navn, der står på dig. Højst 14 tegn.'});i.value=val;return[el('label',{},label,i),i];}
function setup(mode){snd.click();let need=3,lvl=store.get('lvl')??1;const s=sheet(mode==='join'?'Du er udfordret!':'Vælg din tepotte',mode!=='join'),[lab,inp]=nameBox('Dit navn',me.name);let pot=me.pot;
  if(mode==='join')s.append(el('p',{text:'Nogen vil have dig i skår. Vælg en tepotte, og sæt dig til bords.'}));
  s.append(lab,potPick(pot,k=>pot=k));if(mode==='bot')s.append(el('h3',{text:'Modstander'}),seg([[0,'Lunken'],[1,'Varm'],[2,'Kogende']],lvl,v=>lvl=v,'Hvor godt computeren sigter.'));
  if(mode!=='join')s.append(el('h3',{text:'Først til'}),seg([[2,'2 runder'],[3,'3 runder'],[4,'4 runder']],need,v=>need=v,'Den, der først vinder så mange runder, vinder kampen. De sære steder dukker først op i runde 3.'));
  const go=()=>{me={lab:me.lab,name:cleanName(inp.value,POTS[pot].n.split(' ').pop()),pot};store.set('mig',{lab:me.lab,name:inp.value.trim(),pot});
    if(mode==='bot'){store.set('lvl',lvl);const o=Object.keys(POTS).filter(k=>k!==pot),b=o[Math.floor(Math.random()*o.length)];G={mode:'bot',lvl,need,st:newMatch(seed(),me,{name:POTS[b].n.split(' ').pop(),pot:b},need,metaNow())};begin();}
    if(mode==='hot')second(need);if(mode==='net')host(need);if(mode==='join')join();};
  s.append(el('div',{cls:'foot'},mode==='join'?null:el('button',{cls:'s',text:'Tilbage',on:closeSheet}),el('button',{cls:'red',text:{bot:'Start',hot:'Videre til spiller 2',net:'Lav invitation',join:'Gå til bords'}[mode],on:go})));}
function second(need){let pot=me.pot==='earl'?'chai':'earl',lab=store.get('lab2');const s=sheet('Spiller 2: vælg tepotte'),[box,inp]=nameBox('Navn',"");
  const lb=()=>labBtn('hjem',{st:null,side:1,cfg:lab,done(q){lab=q;store.set('lab2',q);}});
  s.append(box,potPick(pot,k=>pot=k),lb()||'',el('div',{cls:'foot'},el('button',{cls:'red',text:'Start',on(){G={mode:'hot',need,st:newMatch(seed(),me,{name:cleanName(inp.value,POTS[pot].n.split(' ').pop()),pot,lab},need,metaNow())};begin();}})));}
function begin(){anims=[];cur=null;$('home').hidden=true;V=null;closeSheet();save();next();}
function help(tab){if(window.HELP)HELP.open(typeof tab==='string'?tab:undefined);}

// ---------- online ----------
const base=()=>location.href.split('#')[0].split('?')[0];
const canNet=()=>!!(window.crypto&&crypto.subtle)&&/^https?:$/.test(location.protocol)&&window.top===window;
const cbs={save:()=>save(),state(){waitText();if(link&&$('ls')){$('ls').textContent=link.online()?(G.st?'':G.mode==='net'&&link.s.side===1?'Venter på at '+(link.s.pname||'værten')+' er ved bordet. Bed vedkommende åbne spillet.':'Venter på at modstanderen åbner linket ...'):'Forbinder ...';}},
  full(){if(link)link.close();link=null;store.del('rum');demo();controls();const s=sheet('Bordet er optaget',false);s.append(el('p',{text:'Der er allerede to tepotter i den her kamp. Bed om et nyt link, eller start din egen.'}),el('button',{cls:'red',text:'Til forsiden',on:goHome}));},
  takeover(){if(G.st){link.push({t:'start',st:G.st});}},
  blip(d){if(!G||!V||!d)return;if(d.t==='say'&&SAY[d.i]){const w=1-link.s.side;bubbles=bubbles.filter(b=>b.i!==w);bubbles.push({i:w,t:SAY[d.i],l:3.4});snd.say();}
    if(d.t==='aim'&&ui==='wait'&&V.st.who!==link.s.side){const p=V.st.pl[V.st.who];p.ang=+d.a||0;if(Math.abs(d.x-p.x)<300){p.x=+d.x;p.y=+d.y;}}},
  msg(d){try{
    if(d.t==='join'&&link.s.side===0){if(!G.st){const pot=POTS[d.pot]?d.pot:'earl';startNet(newMatch(seed(),{name:G.name,pot:G.pot,lab:me.lab},{name:cleanName(String(d.name),'Gæst'),pot,lab:d.lab},G.need,metaNow(d.meta)));}else link.push({t:'start',st:G.st});}
    else if(d.t==='start'){G.st=d.st;G.again=[0,0];G.sung=0;anims=[];cur=null;$('home').hidden=true;closeSheet();ui='idle';next();}
    else if(d.t==='turn'){G.st=d.res;anims.push({p:d.pre,act:d.act,res:d.res,remote:1});if(ui==='wait'||ui==='idle')next();}
    else if(d.t==='shop'){setReady(G.st,d.side,d.list);if(ui==='shop'&&G.st.phase==='play'){closeSheet();next();}}
    else if(d.t==='again'){again(d.side);}
  }catch(e){console.error(e);}}};
function startNet(st){G.st=st;G.again=[0,0];G.sung=0;anims=[];cur=null;save();link.push({t:'start',st});$('home').hidden=true;closeSheet();next();}
const newId=()=>newCode();
function noNet(){const s=sheet('Online kræver spillets egen adresse');s.append(el('p',{text:'Her kan spillet ikke åbne en forbindelse til en modstander. Når siden ligger på sin egen webadresse, virker invitationer med det samme. Indtil da kan I spille to på én skærm.'}),el('button',{cls:'red',text:'To på én skærm',on:()=>setup('hot')}),el('button',{text:'Tilbage',on:closeSheet}));}
function host(need){const s={code:newCode(),side:0,cid:newId(),pcid:null,sent:0,got:0,out:[],name:me.name};G={mode:'net',need,name:me.name,pot:me.pot,st:null};history.replaceState(null,'','#'+s.code);link=new Link(s,cbs);save();lobby();}
function lobby(){ui='lobby';const url=base()+'#'+link.s.code,s=sheet('Send invitationen',false);const cp=el('button',{text:'Kopiér link',async on(){try{await navigator.clipboard.writeText(url);cp.textContent='Kopieret';}catch(e){const r=document.createRange();r.selectNodeContents(ln);getSelection().removeAllRanges();getSelection().addRange(r);cp.textContent='Markeret - kopiér selv';}}}),ln=el('div',{cls:'link',text:url});
  s.append(el('p',{text:'Den, der åbner linket, bliver din modstander. Intet login, ingen installation.'}),ln);if(navigator.share)s.append(el('button',{cls:'red',text:'Del link',on(){navigator.share({title:'Storm i en tepotte',text:me.name+' vil have dig i skår',url}).catch(()=>{});}}));else cp.className='red';
  s.append(cp,el('p',{id:'ls',text:'Forbinder ...'}),el('p',{style:'font-weight:500',text:'Kampen starter af sig selv, når modstanderen har valgt tepotte.'}),el('button',{text:'Tilbage til forsiden',on(){store.del('rum');goHome();}}));cbs.state();}
function join(){const code=location.hash.slice(1),s={code,side:1,cid:newId(),pcid:null,sent:0,got:0,out:[],name:me.name};G={mode:'net',st:null,name:me.name,pot:me.pot};link=new Link(s,cbs);link.push({t:'join',name:me.name,pot:me.pot,lab:me.lab,meta:metaNow()});waitHost();}
function waitHost(){ui='lobby';const s=sheet('Vandet koger',false);s.append(el('p',{id:'ls',text:'Forbinder ...'}),el('button',{text:'Til forsiden',on:goHome}));cbs.state();}
function resume(r){const s={code:r.code,side:r.side,cid:r.cid,pcid:r.pcid,sent:r.sent,got:r.got,out:r.out||[],name:r.name,pname:r.pname};if(location.hash.slice(1)!==r.code)history.replaceState(null,'','#'+r.code);G={mode:'net',need:r.need,name:r.name,pot:r.pot,st:r.st,again:r.again,labNext:r.labNext};link=new Link(s,cbs);anims=[];cur=null;$('home').hidden=true;V=null;if(r.st){closeSheet();next();}else{demoWorld();r.side?waitHost():lobby();}}
function demoWorld(){setWorld(newMatch(seed(),{name:'',pot:'kamille'},{name:'',pot:'earl'},3,{demo:1}));}
function demo(){document.body.dataset.world='kage';const k=Object.keys(POTS),a=k.splice(Math.floor(Math.random()*k.length),1)[0],b=k[Math.floor(Math.random()*k.length)];G={mode:'demo',st:newMatch(seed(),{name:'',pot:a},{name:'',pot:b},3,{demo:1})};anims=[];cur=null;ui='wait';next();}
function goHome(){if(link){link.close();link=null;}if(location.hash)history.replaceState(null,'',base());closeSheet();$('home').hidden=false;$('msg').replaceChildren();demo();homeBtn();controls();}
function homeBtn(){$('hLab').hidden=!hasLab();$('hHelp').parentNode.style.gridTemplateColumns=hasLab()?'':'1fr';const r=store.get('rum'),o=store.get('solo'),b=$('hRes');b.hidden=!(r||(o&&o.st&&o.st.phase!=='over'));if(r&&canNet()){b.textContent=r.st?'Fortsæt mod '+r.st.pl[1-r.side].name:'Åbn din invitation igen';b.onclick=()=>resume(r);}else if(o&&o.st&&o.st.phase!=='over'){b.textContent='Fortsæt kampen ('+o.st.score.join('-')+')';b.onclick=()=>{G={labNext:o.labNext,mode:o.mode,lvl:o.lvl,need:o.need,st:o.st};begin();};}else b.hidden=true;}
$('hLab').onclick=()=>{snd.click();LAB.open({where:'hjem',st:null,side:0,cfg:me.lab,done(q){if(q)saveMe(q);}});};$('hNet').onclick=()=>canNet()?setup('net'):noNet();$('hBot').onclick=()=>setup('bot');$('hHot').onclick=()=>setup('hot');$('hHelp').onclick=$('bHelp').onclick=()=>{snd.click();help();};
function boot(){const h=location.hash.slice(1),r=store.get('rum');homeBtn();requestAnimationFrame(loop);
  if(/^[a-z2-9]{14}$/.test(h)&&canNet()){if(r&&r.code===h){resume(r);return;}demo();controls();setup('join');return;}demo();controls();}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(/^[a-z2-9]{14}$/.test(h)&&!(link&&link.s.code===h))location.reload();});
boot();
