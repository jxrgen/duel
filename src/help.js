// ===== HJÆLP: forklaring når man peger i 1 sekund, rundtur i første kamp, regel- og varselslinje, opslagsværk =====
window.HELP=(()=>{
const auto=()=>!navigator.webdriver||!!window.__HELP; // automatiske skærmbilleder skal ikke dækkes af kort
const MUS=matchMedia('(hover:hover) and (pointer:fine)').matches;
const PG={peb:P2('M-5 16L-7 5Q-12 1 -14 -3Q-13 -7 -8 -4L-5 -1V-14Q-5 -17 -2 -17Q1 -17 1 -14V-5Q4 -8 6 -4Q9 -7 11 -3Q14 -5 14 0V7Q14 12 11 16Z')};
// ---------- små tegninger (samme mål som drawAmmo: ca. -16..16) ----------
const GL={
  haand(g){ink(g,PG.peb,'#d8cdb0',{lw:2.4,s:5,hi:1});inkLine(g,P2('M1 -5V3M6 -4V3M11 -2V4'),1.8);},
  traek(g){inkLine(g,P2('M9 -9L-6 5'),6);inkLine(g,P2('M9 -9L-6 5'),3,'#d3b04c');ink(g,ellP(9,-9,4),'#d3b04c',{lw:2,s:2,hi:0});g.translate(-5,8);g.scale(.52,.52);GL.haand(g);},
  sigte(g){for(let i=0;i<6;i++)ink(g,ellP(-13+i*5,9-Math.sin(i*.55)*17,3.1-i*.25),'#fff',{lw:1.8,s:0,hi:0});},
  knap(g){ink(g,rrP(-14,-7,13,14,2),'#d3b04c',{lw:2.4,s:3});ink(g,rrP(2,-7,13,14,2),'#d3b04c',{lw:2.4,s:3});inkLine(g,P2('M-10.500 0h6M5.500 0h6M8.500 -3v6'),2.4);},
  vind(g){for(const d of['M-14 -7H6Q13 -8 11 -13Q8 -16 5 -12','M-14 0H12','M-14 7H4Q11 8 9 13Q6 16 3 12'])inkLine(g,P2(d),6);for(const d of['M-14 -7H6Q13 -8 11 -13Q8 -16 5 -12','M-14 0H12','M-14 7H4Q11 8 9 13Q6 16 3 12'])inkLine(g,P2(d),3,'#9fb3b4');},
  gaa(g){ink(g,P2('M-15 0L-5 -10V-4H5V-10L15 0L5 10V4H-5V10Z'),'#d3b04c',{lw:2.4,s:4});},
  gave(g){ink(g,rrP(-13,-7,26,20,2),'#d8cdb0',{lw:2.4,s:6});ink(g,rrP(-3,-7,6,20,0),'#7d1d17',{lw:1.6,s:2,hi:0});ink(g,P2('M0 -7Q-12 -16 -9 -7ZM0 -7Q12 -16 9 -7Z'),'#7d1d17',{lw:2.2,s:2});},
  kaffe(g){ink(g,P2('M-16 -2Q-10 -9 -5 -3T5 -3T16 -3V15H-16Z'),'#6b3518',{lw:2.4,s:5,light:'#b5713a'});inkLine(g,P2('M0 -6V-15M-4 -11L0 -16L4 -11'),3,'#b5482a');},
  varsel(g){ink(g,P2('M0 -15L16 13H-16Z'),'#d3b04c',{lw:2.6,s:6});ink(g,P2('M-2.500 -6H2.500L1.500 4H-1.500Z'),'#120c1c',{lw:1,s:0,hi:0});g.fillStyle='#120c1c';ell(g,0,8.5,2.2,2.2);g.fill();},
  zoom(g){inkLine(g,P2('M4 4L14 14'),7);inkLine(g,P2('M4 4L14 14'),3,'#d3b04c');ink(g,ellP(-3,-3,10),'#9fb3b4',{lw:2.6,s:5});inkLine(g,P2('M-7 -3H1M-3 -7V1'),2.4);},
  potte(g){g.translate(-1,14);g.scale(.52,.52);drawPot(g,'chai',{ang:40,t:1});},
  pokal(g){ink(g,P2('M-9 -14H9V-5Q8 4 0 4Q-8 4 -9 -5Z'),'#d3b04c',{lw:2.4,s:6});ink(g,P2('M-3 4H3V9H8V14H-8V9H-3Z'),'#d3b04c',{lw:2.4,s:4});},
  link(g){ink(g,rrP(-14,-12,28,20,3),'#d8cdb0',{lw:2.4,s:5});inkLine(g,P2('M-14 -10L0 1L14 -10'),2.4);},
  sky(g){ink(g,P2('M-11 9Q-17 7 -14 1Q-13 -4 -8 -3Q-6 -12 2 -10Q9 -9 9 -3Q16 -3 14 4Q13 9 8 9Z'),'#dfeaf5',{lw:2.4,s:5});},
  verden(g){ink(g,ellP(0,0,14),'#4b5f6b',{lw:2.4,s:8});ink(g,P2('M3 -14L-3 -5L4 -1L-4 6L1 14L-2 14L-9 6L-1 0L-8 -5L-1 -14Z'),'#120c1c',{lw:1,s:0,hi:0});},
  maerke(g){ink(g,starP(0,0,15,8,7,.2,3),'#8f7d8e',{lw:2.4,s:5});},
  ske(g){g.rotate(.5);ink(g,P2('M-2 -15H2L2.500 1Q9 4 7 10Q4 16 0 16Q-4 16 -7 10Q-9 4 -2.500 1Z'),'#cfd8de',{lw:2.2,s:4});},
  pote(g){ink(g,P2('M-9 -16H9V2Q14 13 5 15H-5Q-14 13 -9 2Z'),'#34283f',{lw:2.2,s:6});for(const x of[-6,0,6])ink(g,P2(`M${x-2} 11L${x} 18L${x+2} 11Z`),'#d8cdb0',{lw:1.4,s:0,hi:0});},
  baer(g){drawAmmo(g,'berry');}
};
const pic=(f,cls)=>{const c=el('canvas',{width:138,height:138}),q=c.getContext('2d');q.translate(69,69);q.scale(3.7,3.7);try{f(q);}catch(e){}return c;};
const wepPic=k=>{const c=el('canvas',{width:138,height:138});try{ammo(c,k);}catch(e){}return c;};
// ---------- tekster til det, der ligger i kernen ----------
const BE={ske:{n:'Skeen',d:'Skeen tager et stykke af kagen. Gå væk fra den lyse stribe.',help:'Skeen går altid efter den, der fører. Den graver et stort hul og giver 14 skade til dem, der står der.'},
  pote:{n:'Katten rydder bordet',d:'Katten fejer begge potter til side. Stå ikke ved kanten.',help:'Begge potter får et ordentligt skub og 5 skade. Farligt, hvis du står tæt på kaffen.'},
  baer:{n:'Jordbærregn',d:'Jordbær på vej ned. Undgå de røde striber.',help:'Bærrene falder i de røde striber og sprænger små huller.'}};
const evI=k=>EVENTS[k]||BE[k]||{n:k,d:''};
const evPic=k=>pic(g=>{const e=EVENTS[k];if(e&&e.icon)e.icon(g,1);else(GL[k]||GL.varsel)(g);});
const stI=k=>{const s=STATUS[k]||{},w=WEAP[k]||{};return{n:s.n,d:s.d||w.d||'',help:s.help||w.help,icon:s.icon||w.icon};}; // status uden egen tekst låner våbnets
const stPic=k=>pic(g=>{const s=stI(k);if(s.icon)s.icon(g,1);else GL.maerke(g);});
const dot=t=>t?(/[.!?…]$/.test(t)?t:t+'.'):'';
// kortene må højst fylde et par sætninger; resten står i opslagsværket
const short=(t,n=150)=>{const a=String(t||'').match(/[^.!?]+[.!?]+(\s|$)|.+$/g)||[];let r=a[0]||'';for(const q of a.slice(1)){if(r.length+q.length>n)break;r+=q;}return r.trim();};
// ---------- hukommelse ----------
let kort=store.get('kort')||{},moedt=store.get('moedt')||{},off=!!store.get('kortfra');
const meet=k=>{if(!moedt[k]){moedt[k]=1;store.set('moedt',moedt);}};
const foto=k=>store.get('foto.'+k);
function snap(k){if(foto(k)||!V)return;try{const c=document.createElement('canvas');c.width=320;c.height=180;const w=cv.width,y0=area.t*dpr,h=Math.max(60,cv.height-(area.t+area.b)*dpr),z=Math.max(320/w,180/h),sw=320/z,sh=180/z;c.getContext('2d').drawImage(cv,(w-sw)/2,y0+(h-sh)*.7,sw,sh,0,0,320,180);store.set('foto.'+k,c.toDataURL('image/jpeg',.6));}catch(e){}}

// ---------- hjælpebokse til og fra: ét flueben, tre steder ----------
function setOff(v){off=!!v;store.set('kortfra',off);for(const i of document.querySelectorAll('.tj.hb input'))i.checked=!off;if(off){if(card)hide();if(tut)tutEnd();}}
function box(){const i=el('input',{type:'checkbox'});i.checked=!off;i.onchange=()=>{snd.click();setOff(!i.checked);};return el('label',{cls:'tj hb',tip:'Uden flueben kommer der aldrig en boks af sig selv. Du kan stadig pege på alting og få det forklaret.'},i,el('span',{text:'Vis hjælpebokse'}));}
// ---------- kort: kun rundturen og ét kort, første gang en verden eller hændelse sker ----------
let card=null,shown=0,turnKey='';
const C=$('card');
function place(){C.style.top=$('hud').getBoundingClientRect().bottom+6+'px';}
const flere=()=>el('button',{text:'Vis ikke flere',tip:'Slår alle hjælpebokse fra. Kan slås til igen i menuen.',on(){snd.click();setOff(true);}});
function show(o){card=o;tipOff();C.className='';C.replaceChildren(o.pic||'',el('h3',{text:o.t}),el('p',{text:o.x}),el('div',{cls:'bn'},flere(),el('button',{cls:'gold',text:'Forstået',on(){snd.click();hide();}})));C.hidden=false;place();}
function hide(){card=null;C.hidden=true;C.replaceChildren();}
const wCard=k=>({k:'w:'+k,t:WORLDS[k].n,x:short(WORLDS[k].help||WORLDS[k].d),pic:pic(WORLDS[k].icon||GL.verden)});
const eCard=k=>({k:'e:'+k,t:'Noget er på vej',x:evI(k).d+' '+when(),pic:evPic(k)});
function when(){const e=V&&V.st.ev;return!e?'':e.in>0?'Det sker efter modstanderens næste skud.':'Det sker lige efter dette skud.';}
function pickCard(){const s=V.st;if(shown)return null;
  if(s.world!=='kage'&&!kort['w:'+s.world])return wCard(s.world);
  if(s.ev&&!kort['e:'+s.ev.k])return eCard(s.ev.k);
  return null;}

// ---------- rundtur ----------
const TUT=[
  {id:'sigt',t:'Sigt',x:'Træk bagud på banen som i en slangebøsse. Langt træk giver et hårdt skud.',ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'fin',t:'Ret til',x:MUS?'Brug piletasterne: ← → er vinkel, ↑ ↓ er kraft. Shift giver halve trin.':'Ret til med de lyse taster. Hold dem nede for at gå hurtigere.',peg:['#sts'],ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'vind',t:'Vinden',x:'Pilen viser hvorhen, tallet hvor meget. Den skifter hver tur.',peg:['#wind'],b:'Videre'},
  {id:'gaa',t:'Gå',x:(MUS?'Hold A eller D nede.':'Hold en pil nede.')+' Den røde streg viser, hvor langt du kan nå.',peg:['#mL','#mR'],ok:b=>Math.abs(V.st.pl[V.st.who].x-b.x)>5},
  {id:'vaab',t:'Skift våben',x:'Vælg noget andet end te'+(MUS?' (Q og E skifter).':'.'),peg:['#wep'],ok:b=>aim.w!==b.w||b.set},
  {id:'fyr',t:'Skyd',x:(MUS?'Mellemrum eller den':'Den')+' røde knap. Der er ingen vej tilbage.',peg:['#fire'],skip:()=>tut.fired},
  {id:'peg',t:'Hvad er det?',x:(MUS?'Hold musen stille på':'Hold fingeren stille på')+' hvad som helst i 1 sekund. Så får du det forklaret. Prøv en potte.',ok:b=>b.pot,b:'Færdig'}];
let tut=null,ti=-1,base={},pegged=[];
const unpeg=()=>{for(const e of pegged)e.classList.remove('peg');pegged=[];};
function tutStart(){hide();store.set('rundtur',0);tut={i:0};ti=-1;}
function tutEnd(){tut=null;ti=-1;store.set('rundtur','slut');store.set('set',1);unpeg();if(!card){C.hidden=true;C.className='';}}
function tutNext(){tut.i++;store.set('rundtur',tut.i);snd.coin();if(tut.i>=TUT.length)tutEnd();}
function tutTick(){const on=ui==='aim'&&aim&&!trans&&$('sheet').hidden&&$('codex').hidden;
  if(!on){if(ti>=0&&TUT[ti].id==='fyr'&&ui==='anim'){tut.i++;store.set('rundtur',tut.i);}if(ui==='anim')tut.fired=1;if(ti===4&&!$('sheet').hidden)base.set=1;else ti=-1;if(!card)C.hidden=true;unpeg();return;}
  const s=TUT[tut.i];if(!s){tutEnd();return;}if(s.skip&&s.skip()){tut.i++;return;}
  if(ti!==tut.i||C.hidden){if(ti!==tut.i){const p=V.st.pl[V.st.who];base={ang:aim.ang,pow:aim.pow,x:p.x,w:aim.w};}ti=tut.i;unpeg();tipOff();
    C.className='tut';C.replaceChildren(el('h3',{text:s.t}),el('span',{cls:'ny',text:(ti+1)+' af '+TUT.length}),el('p',{text:s.x}),el('div',{cls:'bn'},flere(),ti<TUT.length-1?el('button',{text:'Spring over',tip:'Afslut rundturen. Du kan tage den igen fra hjælpen.',on(){snd.click();tutEnd();}}):null,s.b?el('button',{cls:'gold',text:s.b,on:tutNext}):null));C.hidden=false;strip();place();
    for(const q of s.peg||[]){const e=$(q.slice(1));e.classList.add('peg');pegged.push(e);}}
  if(s.ok&&s.ok(base))tutNext();}
// den tegnede hånd, der viser trækket
HOOK.draw.screen.push((g,I)=>{if(!tut||ti!==0||C.hidden||(drag&&drag.on))return;const s=V.st,p=s.pl[s.who],d=s.pl[1-s.who].x>p.x?1:-1,top=Math.max(area.t,C.getBoundingClientRect().bottom),x=vw/2+d*55,y=top+Math.max(50,(vh-area.b-top)*.42),u=T%3.4,f=calm?1:clamp((u-.5)/1.5,0,1),e=f*f*(3-2*f),L=Math.min(1,(vh-area.b-top)/190),hx=x-d*115*e*L,hy=y+80*e*L;
  g.globalAlpha=calm?1:clamp(Math.min(u/.3,(3.4-u)/.4),0,1);g.lineCap='round';if(e>0){g.strokeStyle=INKC;g.lineWidth=11;g.beginPath();g.moveTo(x,y);g.lineTo(hx,hy);g.stroke();g.strokeStyle='#d3b04c';g.lineWidth=6;g.stroke();
    const a=Math.atan2(y-hy,x-hx);g.save();g.translate(x,y);g.rotate(a);ink(g,P2('M16 -6H52V-16L78 0L52 16V6H16Z'),'#a9bf5a',{lw:3,s:6});g.restore();}
  ink(g,ellP(x,y,10),'#d3b04c',{lw:3,s:4});g.translate(hx+8,hy+28);g.scale(2.1,2.1);g.rotate(-.15);GL.haand(g);});

// ---------- forklaring: peg på noget (mus) eller hold fingeren på det (telefon) i 1 sekund ----------
// Knapper og HUD: data-tip="...". Banen: HOOK.tip.push((wx,wy,I)=>null|{t,x,r}) samt de indbyggede ting i tipAt.
HOOK.tip=HOOK.tip||[];const Z=$('tip'),VENT=1000;let tip=null,prev=null,wait=0,want=null,mx=-1,my=-1,lp=false;
function tipOff(){clearTimeout(wait);want=null;if(tip){prev={id:tip.id,at:performance.now()};tip=null;Z.hidden=true;Z.replaceChildren();}}
// lægger boksen over, under eller ved siden af det, den forklarer - aldrig ovenpå og aldrig uden for skærmen
function tipShow(id,q,kids,o={}){Z.replaceChildren(...kids.filter(Boolean));Z.hidden=false;Z.style.left=Z.style.top='0px';const w=Z.offsetWidth,h=Z.offsetHeight,m=6,g=o.touch?26:11;
  if(q.b-q.t>vh*.55||(q.r-q.l>vw*.6&&q.b-q.t>vh*.3))q={l:o.x-14,r:o.x+14,t:o.y-14,b:o.y+20};
  const cx=clamp(o.x!==undefined&&q.r-q.l>260?o.x:(q.l+q.r)/2,0,vw),X=clamp(cx-w/2,m,Math.max(m,vw-w-m)),Y=clamp((q.t+q.b)/2-h/2,m,Math.max(m,vh-h-m));
  const P=[[X,q.t-h-g],[X,q.b+11],[q.r+g,Y],[q.l-w-g,Y]],ok=P.find(([x,y])=>x>=m&&y>=m&&x+w<=vw-m+.5&&y+h<=vh-m+.5)||(q.t>vh-q.b?[X,m]:[X,vh-h-m]);
  Z.style.left=Math.round(ok[0])+'px';Z.style.top=Math.round(ok[1])+'px';tip={id,ui,world:V&&V.st.world,at:performance.now(),el:o.el,touch:o.touch};if(tut)base.any=1;}
const li=(a,b)=>el('li',{},a?el('b',{text:a+': '}):'',b);
function potKids(i){const s=V.st,p=s.pl[i],P=POTS[p.pot],L=[li('',P.d+'.')];
  if(p.cosy>0)L.push(li('Strik','tager de næste '+Math.round(p.cosy)+' skade'+(p.mercy&&p.mercy.s?' (hjælp til den, der er bagud)':'')));
  if(p.iso)L.push(li('Isoleret','næste træffer halveres'));
  for(const k in p.fx||{})if(stI(k).n)L.push(li(stI(k).n+(p.fx[k]&&p.fx[k].t>0?' ('+p.fx[k].t+(p.fx[k].t>1?' ture)':' tur)'):''),stI(k).d||'virker lige nu.'));
  const u=Object.keys(p.up||{}).filter(k=>p.up[k]&&UPS[k]);if(u.length)L.push(li('Opgraderet',u.map(k=>UPS[k].n.toLowerCase()+(p.up[k]>1?' ×'+p.up[k]:'')).join(', ')));
  return[el('h3',{text:p.name}),el('span',{text:(p.name===P.n?'':P.n+'. ')+Math.max(0,p.hp)+' af '+p.max+' porcelæn'}),el('div',{cls:'bar'},el('i',{style:`width:${100*Math.max(0,p.hp)/p.max}%;background:${SIDE[i]}`})),el('ul',{},...L)];}
const KAT=['Katten. Den er ikke din ven.','Den kigger på noget bag dig.','Den blinker aldrig, når du ser på den.','Den sad her også, før der var en kage.'],VAEG=['Væggen. Pletterne var ikke der i går.','Bag tapetet er der mere tapet.','Der er ingenting der. Kig væk.'];
const two=(t,x)=>[el('h3',{text:t}),x?el('span',{text:x}):null];
// hvad er der på banen lige her? alt=false: kun de ting, man ville trykke på
function tipAt(sx,sy,alt=true){if(!V||!G||trans)return null;const w=toWorld(sx,sy),s=V.st,z=cam.z,r=Math.max(34,26/z),m=mid(),S=(x,y)=>[(x-cam.x)*z+m.x,(y-cam.y)*z+m.y],R=(x,y,a,b=a)=>{const[q,k]=S(x,y);return{l:q-a*z,r:q+a*z,t:k-b*z,b:k+b*z};},pt={l:sx-12,r:sx+12,t:sy-12,b:sy+14},demo=G.mode==='demo',L=[];
  s.pl.forEach((p,i)=>{if(p.broken||(p.fx&&Object.keys(p.fx).some(k=>STATUS[k]&&STATUS[k].hide)))return;const d=Math.min(dist(w.x,w.y,p.x,p.y-24),dist(w.x,w.y,p.x,p.y-78-8/z)*1.3);if(d<r)L.push({r:d*.8,id:'p'+i,q:{...R(p.x,p.y-24,26,30),t:S(p.x,p.y-80)[1]-22},k:()=>demo?two(POTS[p.pot].n,POTS[p.pot].d+'.'):potKids(i),pot:1});});
  for(const c of s.crates){const d=dist(w.x,w.y,c.x,c.y-14);if(d<r)L.push({r:d*.8,id:'c'+c.x,q:R(c.x,c.y-15,20),k:()=>{const W=WEAP[c.g];return two('Kasse: '+(W?W.n:c.g==='hp'?'Lim':'Sukker'),(W?W.d:c.g==='hp'?'Giver 20 porcelæn.':'Lidt mere at handle for.')+' Gå hen til den, eller ram den.');}});}
  const I=info(0);for(const h of HOOK.tip){let t=null;try{t=h(w.x,w.y,I);}catch(e){}if(t&&(t.t||t.x))L.push({r:t.r??20,id:'h'+t.t+t.x,q:pt,k:()=>two(t.t||'',t.x)});}
  for(const o of V.pr){if(!isFinite(o.x)||!isFinite(o.y))continue;const d=dist(w.x,w.y,o.x,o.y);if(d<r)L.push({r:d,id:'o',q:R(o.x,o.y,16),k:()=>WEAP[o.k]?two(WEAP[o.k].n,WEAP[o.k].d):two('Noget på vej','Det er ikke til at stoppe nu.')});}
  if(L.length)return L.sort((a,b)=>a.r-b.r)[0];
  if(s.ev){const e=s.ev,xs=e.xs||(e.x!==undefined?[e.x]:[]),hx=xs.find(q=>Math.abs((q.x??q)-w.x)<Math.max(e.k==='ske'?60:24,14/z));if(hx!==undefined)return{id:'ev',q:pt,k:()=>two('Varsel: '+evI(e.k).n.replace(/!$/,''),evI(e.k).d+' '+when())};}
  const wd=WORLDS[s.world]||{},cat=!wd.noCat&&!V.solid(w.x,w.y)&&dist(w.x,w.y,574+cam.x*.18,300)<135,one=(l,n)=>l[Math.abs(Math.floor(s.mseed/7)+s.turn+(n||0))%l.length];
  if(w.y>s.coffee&&!wd.noLiquid)return{id:'kaffe',q:pt,k:()=>two(s.world==='kage'?'Kaffen':'Dybet','Falder du herned, er runden tabt. '+(s.turn>=16?'Det stiger for hver tur.':'Fra tur 16 stiger det.'))};
  if(cat)return{id:'kat',q:pt,k:()=>[el('span',{text:one(KAT)})]};
  if(!alt)return null;
  if(ui==='aim'&&aim&&!WEAP[aim.w].cast&&!WEAP[aim.w].target){const p=s.pl[s.who],a=rad(aim.ang),dx=w.x-p.x,dy=p.y-26-w.y,u=dx*dcos(a)+dy*dsin(a);if(u>30&&u<190&&Math.abs(dx*dsin(a)-dy*dcos(a))<22/z)return{id:'sig',q:pt,k:()=>two('Sigtelinje','Prikkerne viser begyndelsen af skuddet, med vind og det hele. Resten må du gætte.')};}
  if(V.solid(w.x,w.y))return{id:'jord',q:pt,k:()=>s.world==='kage'?two(MAPS.find(q=>q.id===s.map).n,'Alt, der rammes, forsvinder. Skyd jorden væk under den anden, eller gem dig bag den.'):two(wd.n,dot(wd.d))};
  return{id:'luft',q:pt,k:()=>s.world==='kage'?[el('span',{text:one(VAEG,Math.floor(w.x/200))})]:two(wd.n,'Du er ikke på kagen lige nu. '+(s.wleft>0?`Det er slut om ${s.wleft} skud.`:'Det går over.'))};}
function showAt(x,y,alt,touch){const t=tipAt(x,y,alt);if(!t)return false;tipShow(t.id,t.q,t.k(),{x,y,touch});if(t.pot&&tut)base.pot=1;return true;}
// kort tryk/klik på en ting på banen: samme forklaring med det samme. Trykker man igen, lukker den
function tap(x,y){if(!V||!G||G.mode==='demo'||trans)return;const t=tipAt(x,y,false);if(!t||(prev&&prev.id===t.id&&performance.now()-prev.at<700))return;snd.click();showAt(x,y,false,!MUS);}
// knapper uden egen data-tip slår op her på deres tekst
const KNAP={Alle:'Vis alt, du har.',Nyt:'Det, der blev låst op til denne runde.',Opgraderinger:'Ændringer på selve potten. De holder hele kampen.',Angreb:'Våben, der gør skade.','Søger selv':'Våben, der selv finder frem til den anden.',Beskyt:'Mure, skjolde og steder at være.',Heal:'Lim og anden førstehjælp.',Bizart:'Våben, ingen vil tage ansvaret for.',Tilbage:'Tilbage uden at ændre noget.',Luk:'Luk og gå tilbage.',Start:'Begynd kampen.','Videre til spiller 2':'Giv skærmen til den anden, som også skal vælge.','Lav invitation':'Lav et link, du kan sende.','Gå til bords':'Sæt dig. Kampen begynder med det samme.',Omkamp:'En kamp mere med de samme to.','Til forsiden':'Tilbage til begyndelsen.',Styring:'Sådan sigter, går og skyder du.',Våben:'Alle våben, du har adgang til.',Verdener:'De steder, du er havnet. Resten er mørke.','Hændelser':'Det, der sker af sig selv.',Potter:'Potterne, det der kan ramme dem, og opgraderinger.',Online:'Sådan spiller I på hver sin skærm.','Tag rundturen igen':'Syv korte trin i en rigtig kamp.','Kopiér link':'Læg linket klar, så du kan sætte det ind i en besked.','Del link':'Send linket med det samme.','To på én skærm':'I skiftes ved den samme skærm.'};
const rawTip=e=>e.dataset.tip||KNAP[e.textContent.trim()]||e.getAttribute('aria-label')||'',tipEl=e=>{for(let q=e;q&&q.closest;q=q.parentElement){q=q.closest('[data-tip],button');if(!q)return null;if(rawTip(q))return q;}return null;},tipTx=e=>{const t=rawTip(e);return MUS?t:t.replace(/ ?(Tast \S+|Shift giver halve trin\.|Musehjulet virker også\.)/g,'').trim();};
function elTip(e,x,y,touch){const t=tipTx(e);if(!t)return;const q=e.getBoundingClientRect();tipShow(e,{l:q.left,r:q.right,t:q.top,b:q.bottom},[el('span',{text:t})],{x,y,touch,el:e});}
function aimAt(x,y,touch){const e=document.elementFromPoint(x,y);if(!e)return;if(e===cv){if(!touch||!(drag&&drag.on))showAt(x,y,true,touch);}else{const t=tipEl(e);if(t)elTip(t,x,y,touch);}}
// mus: på banen skal den stå stille; på en knap er det nok at blive på knappen
addEventListener('pointermove',e=>{if(e.pointerType==='touch'){if(want&&dist(want.x,want.y,e.clientX,e.clientY)>10)tipOff();return;}if(e.buttons){tipOff();return;}
  const x=e.clientX,y=e.clientY,h=document.elementFromPoint(x,y),t=h===cv?cv:tipEl(h);mx=x;my=y;if(want&&want.e===t&&(t!==cv||dist(want.x,want.y,x,y)<7))return;
  tipOff();if(t){want={e:t,x,y};wait=setTimeout(()=>aimAt(mx,my),VENT);}},true);
document.addEventListener('mouseleave',()=>tipOff());addEventListener('blur',()=>tipOff());addEventListener('wheel',()=>tipOff(),{passive:true,capture:true});addEventListener('scroll',()=>tipOff(),true);
// finger: 1 sekund uden bevægelse. Derefter bliver trykket hverken til sigte eller klik. Taster, der skal holdes nede, er undtaget
addEventListener('pointerdown',e=>{tipOff();lp=false;if(e.pointerType==='mouse'||!e.isPrimary||(e.target.closest&&e.target.closest('.mv,.st button,input')))return;const x=e.clientX,y=e.clientY;want={x,y};wait=setTimeout(()=>{want=null;if(drag&&drag.on||pinch)return;aimAt(x,y,true);if(tip){lp=true;drag=null;tap0();}},VENT);},true);
const tap0=()=>{window.dispatchEvent(new Event('tipvist'));};
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType!=='mouse'&&!tip)tipOff();},true);
addEventListener('click',e=>{if(lp){lp=false;e.preventDefault();e.stopPropagation();}},true);
addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT'&&!(e.target.closest&&e.target.closest('.link')))e.preventDefault();});
addEventListener('focusin',e=>{if(!viaKey)return;const t=tipEl(e.target);tipOff();if(t)wait=setTimeout(()=>{if(document.activeElement===e.target){const q=t.getBoundingClientRect();elTip(t,(q.left+q.right)/2,(q.top+q.bottom)/2);}},VENT);});

// ---------- én tynd linje: regel nu + varsel med nedtælling. Peg eller tryk for hele teksten ----------
let sk='';
function strip(){const s=V.st,wd=WORLDS[s.world]||WORLDS.kage,R=$('rule'),A=$('warn'),live=s.phase==='play'&&G.mode!=='demo';let t='',b='',x='';
  if(live){if(s.world!=='kage'){b=wd.n;t=wd.now?wd.now(s):dot(wd.d);x=short(wd.help||wd.d,190)+(s.wleft>0?` Slut om ${s.wleft} skud.`:'');}else if(s.turn>=16){b='Kaffen stiger';t='Søg opad.';x='Kaffen stiger for hver tur. Den, der ryger i, har tabt runden. Søg op ad kagen.';}else if(s.turn>=13){b='Kaffen';t=`stiger om ${16-s.turn} skud`;x='Snart stiger kaffen for hver tur. Den, der ryger i, har tabt runden.';}}
  const e=live?s.ev:null,key=[b,t,s.wleft,e&&e.k,e&&e.in].join('|');if(key===sk)return;sk=key;const both=b&&e&&vw<700;
  R.hidden=!b;if(b){R.firstChild.replaceChildren(el('b',{text:b}),both?'':' '+t);R.lastChild.textContent=s.world!=='kage'&&s.wleft>0?s.wleft+' skud':'';TIP(R,x);}
  A.hidden=!e;if(e){const c=A.querySelector('canvas'),q=c.getContext('2d'),p=evPic(e.k),n=evI(e.k).n.replace(/!$/,'');q.clearRect(0,0,132,132);q.drawImage(p,0,0,132,132);A.querySelector('.tx').textContent=vw<700||b?n:evI(e.k).d;A.querySelector('.cd').textContent=e.in>0?'om '+(e.in+1):'nu';TIP(A,n+': '+evI(e.k).d+' '+when());}}
for(const k of['rule','warn'])$(k).onclick=e=>{snd.click();const b=$(k),q=b.getBoundingClientRect();elTip(b,(q.left+q.right)/2,q.bottom,false);};

// ---------- opslagsværk ----------
const TABS=[['styring','Styring'],['vaaben','Våben'],['verdener','Verdener'],['haendelser','Hændelser'],['potter','Potter'],['online','Online']];
let tab='styring',cat='alle';const X=$('codex');
const row=(p,t,x,...m)=>el('div',{cls:'it'},p,el('span',{},el('b',{text:t}),el('small',{text:x}),...m));
const list=(...a)=>el('div',{cls:'li'},...a);
function pics(ks,pre,I,sil){const n=ks.filter(k=>moedt[pre+k]).length;return[el('p',{text:`Du har mødt ${n} af ${ks.length}. Resten må du selv løbe ind i.`}),list(...ks.slice().sort((a,b)=>!!moedt[pre+b]-!!moedt[pre+a]).map((k,i)=>{const w=I(k);
  if(!moedt[pre+k]){const c=el('canvas',{width:320,height:180});sil(c.getContext('2d'),i);return el('div',{cls:'it foto uk',tip:'Det har du ikke mødt endnu. Det har måske mødt dig.'},c,el('span',{},el('b',{text:'???'})));}
  const f=foto(pre+k);let im;if(f)im=el('img',{src:f,alt:''});else{im=el('canvas',{width:320,height:180});const q=im.getContext('2d');q.fillStyle='#0c1328';q.fillRect(0,0,320,180);q.translate(160,90);q.scale(4,4);try{(w.icon||(pre==='w:'?GL.verden:GL[k]||GL.varsel))(q,1);}catch(e){}}
  return el('div',{cls:'it foto'},im,el('span',{},el('b',{text:w.n}),el('small',{text:w.help||w.d})));}))];}
const silBg=(g,c)=>{g.fillStyle='#22356a';g.fillRect(0,0,320,180);g.fillStyle='#05060d';g.strokeStyle='#05060d';};
const silW=(g,i)=>{silBg(g);const R=lrand(i*31+7);g.beginPath();g.moveTo(0,180);let y=130;for(let x=0;x<=320;x+=20){y=clamp(y+(R()-.5)*52,72,158);g.lineTo(x,y);}g.lineTo(320,180);g.fill();for(let k=0;k<3;k++){const x=40+R()*240,h=40+R()*70,w=14+R()*34;g.beginPath();g.ellipse(x,150-h*.4,w,h,(R()-.5)*.6,0,7);g.fill();}};
const silE=(g,i)=>{silBg(g);const R=lrand(i*53+3);g.beginPath();for(let a=0;a<18;a++){const t=a/18*6.283,r=(a%2?38:64)*(.75+R()*.6);g.lineTo(160+Math.cos(t)*r*1.3,96+Math.sin(t)*r);}g.fill();};
const PAGE={
  styring:()=>[...(MUS?[el('h3',{text:'Tastatur'}),el('div',{cls:'taster'},...[[['←','→'],'vinkel (hold nede for hurtigere)'],[['↑','↓'],'kraft'],[['Shift'],'sammen med pilene: halve trin'],[['A','D'],'gå'],[['Q','E'],'skift våben'],[['Mellemrum'],'skyd'],[['Z'],'zoom'],[['?'],'hjælp'],[['Esc'],'menu og tilbage']].flatMap(([k,t])=>[el('span',{},...k.map(q=>el('kbd',{cls:/[←→↑↓]/.test(q)?'p':'',text:q}))),el('span',{text:t})])),el('p',{text:'I menuer flytter piletasterne, og Enter vælger.'})]:[]),el('h3',{text:'Sådan holdes det lige'}),el('p',{text:'Begge får næsten lige meget sukker, uanset hvem der rammer bedst. Rammer du flere gange i træk, bliver modstanderen hærdet, og hvert træf gør 17 % mindre, indtil du skyder forbi. Den, der er bagud på porcelæn, slår hårdere. Den, der er bagud på runder, starter med ekstra strik. Efter tur 7 stiger al skade.'}),
    list(row(pic(GL.maerke),'Hvad er det?',(MUS?'Hold musen stille på':'Hold fingeren stille på')+' hvad som helst i 1 sekund. Så får du det forklaret.'),row(pic(GL.traek),'Sigt','Træk hen over banen, bagud og ned, som en slangebøsse. Langt træk giver et hårdt skud.'),row(pic(GL.knap),'Ret til','Tryk på de lyse taster ved Vinkel og Kraft. Hold dem nede for at gå hurtigere.'),row(pic(GL.gaa),'Gå','Hold ◀ eller ▶, før du skyder. Den røde streg viser, hvor langt du kan nå.'),
      row(pic(GL.vind),'Vind','Pilen øverst viser retning og styrke. Den skifter hver tur.'),row(pic(GL.zoom),'Zoom','Knib med to fingre, eller brug musehjulet.'),
      row(pic(GL.kaffe),'Kaffe','Falder du i, er runden tabt. Fra tur 16 stiger den.'),row(pic(GL.gave),'Kasser','Gå hen til dem, eller ram dem.'),row(pic(GL.pokal),'Vind','Skyd den anden i skår. Begge får sukker at handle for, næsten lige meget. Nye våben kan først købes i senere runder og efter flere kampe.'),row(pic(GL.verden),'Når alt skifter','Senere i kampen holder virkeligheden ikke. Den nye regel står øverst, indtil det er ovre.')),
    el('h3',{text:'Hjælpebokse'}),box(),
    el('button',{text:'Tag rundturen igen',cls:'gold',on(){close();store.del('rundtur');setOff(false);if(G&&G.mode!=='demo'){closeSheetIf();tutStart();}else setup('bot');}}),
    el('button',{text:'Vis korte forklaringer forfra',tip:'Kortene om verdener og hændelser kommer igen, én gang hver.',on(){kort={};store.set('kort',kort);setOff(false);toastBtn('De kommer igen');}})],
  vaaben:()=>{const ks=Object.keys(WEAP),cs=CATS.filter(c=>ks.some(k=>catOf(k)===c[0]));return[chips([['alle','Alle'],...cs],cat,c=>{cat=c;render();}),list(...ks.filter(k=>cat==='alle'||catOf(k)===cat).sort((a,b)=>(WEAP[a].m||0)-(WEAP[b].m||0)||(WEAP[a].lv||0)-(WEAP[b].lv||0)).map(k=>{const w=WEAP[k],n=metaNow().n;if((w.m||0)>n){const q=row(wepPic(k),'Ukendt',`Dukker op, når du har spillet ${w.m} kampe. Du har spillet ${n}.`);q.classList.add('laas');q.dataset.tip='Den findes ikke endnu.';return q;}return row(wepPic(k),w.n,w.help||w.d,bars(k),el('span',{cls:'tag',text:k==='te'?'Gratis':!w.c?'Koster ikke sukker':w.c+' sukker for '+(w.q||1)+(w.lv>1?', fra runde '+w.lv:'')}));}))];},
  verdener:()=>{const ks=Object.keys(WORLDS).filter(k=>k!=='kage');return ks.length?pics(ks,'w:',k=>WORLDS[k],silW):[el('p',{text:'Der er kun kagen. Indtil videre.'})];},
  haendelser:()=>[el('p',{text:'Kommer altid med et varsel. Den røde linje øverst tæller ned.'}),...pics([...new Set([...Object.keys(BE),...Object.keys(EVENTS)])],'e:',evI,silE)],
  potter:()=>{const S=Object.keys(STATUS).filter(k=>STATUS[k].n);return[list(...Object.keys(POTS).map(k=>row(pic(g=>{g.translate(0,13);g.scale(.45,.45);drawPot(g,k,{ang:38,t:1});}),POTS[k].n,POTS[k].d+'.',el('span',{cls:'tag',text:'Får hver runde: '+WEAP[POTS[k].sig].n})))),
    ...(S.length?[el('h3',{text:'Det kan ramme en potte'}),list(...S.map(k=>row(stPic(k),stI(k).n,stI(k).d||stI(k).help||'Ses på potten, så længe det virker.')))]:[]),
    el('h3',{text:'Opgraderinger'}),list(...Object.keys(UPS).map(k=>{const c=el('canvas',{width:138,height:138});upIcon(c,k);return row(c,UPS[k].n,UPS[k].d+'.',el('span',{cls:'tag',text:UPS[k].max+' trin, fra '+UPS[k].c[0]+' sukker'}));}))];},
  online:()=>[list(row(pic(GL.link),'Inviter','Tryk på Inviter en modstander, og send linket. Ingen installation, intet login.'),row(pic(GL.sky),'Tag jer god tid','Kampen gemmes på begge telefoner. Luk bare, og fortsæt senere fra samme link.'),row(pic(GL.varsel),'Ingen forbindelse?','Spillet prøver selv igen. Et skud, du har affyret, går ikke tabt.'),row(pic(GL.maerke),'To pladser','Et link gælder til to. Vil I skifte modstander, så lav et nyt.')),
    G&&G.mode==='net'&&link?el('p',{text:!link.online()?'Lige nu: ingen forbindelse. Prøver igen.':link.peerOn()?'Lige nu: I er begge ved bordet.':'Lige nu: modstanderen er væk. Kampen venter.'}):'']};
function toastBtn(t){const b=X.querySelector('.foot button');if(b){b.textContent=t;setTimeout(()=>{if(b.isConnected)b.textContent='Luk';},1600);}}
function closeSheetIf(){if(sheetEsc&&!$('sheet').hidden)closeSheet();}
function render(top){const y=X.scrollTop;const i=el('div',{cls:'in'},el('div',{cls:'stick'},el('div',{cls:'top'},el('h2',{text:'Hjælp'}),el('button',{cls:'q1',text:'✕','aria-label':'Luk hjælp',tip:'Luk hjælpen.',on:close})),el('div',{cls:'tabs',role:'tablist'},...TABS.map(([k,t])=>el('button',{role:'tab','aria-selected':String(k===tab),text:t,on(){tab=k;snd.click();render(1);}})))),...PAGE[tab](),el('div',{cls:'foot'},el('button',{cls:'gold',text:'Luk',on:close})));X.replaceChildren(i);X.scrollTop=top?0:y;}
function open(t){held={};tipOff();if(t)tab=t;X.hidden=false;render(1);}
function close(){X.hidden=true;X.replaceChildren();}

// ---------- puls ----------
let acc=0,wT=0,evT=0,evK='';
HOOK.ev.push(e=>{if(e.k==='event'&&G&&G.mode!=='demo'){meet('e:'+e.e.k);evK=e.e.k;evT=1;}});
HOOK.frame.push(dt=>{
  if(!G||!V)return;const play=G.mode!=='demo'&&$('home').hidden;
  if(!play){if(card||tut||!C.hidden){hide();unpeg();tut=null;ti=-1;C.className='';}tipTick();return;}
  if(evT>0&&(evT-=dt)<=0)snap('e:'+evK);
  if(V.st.world!=='kage'&&!trans){meet('w:'+V.st.world);wT+=dt;if(wT>2.5&&wT<9)snap('w:'+V.st.world);}else wT=0;
  if(V.st.ev)meet('e:'+V.st.ev.k);
  tipTick();
  if((acc+=dt)<.1)return;acc=0;strip();
  const tk=V.st.mseed+'/'+V.st.turn;if(tk!==turnKey){turnKey=tk;shown=0;}
  if(tut&&!C.hidden&&ti>=0)place();
  if(!tut&&!off&&auto()&&ui==='aim'){const r=store.get('rundtur');if(r!=='slut'){tut={i:+r||0};ti=-1;}}
  if(tut){if(card)hide();tutTick();return;}
  if(card){if(ui!=='aim')hide();return;}
  if(ui==='aim'&&!off&&auto()&&!trans&&!drag&&$('sheet').hidden&&X.hidden){const c=pickCard();if(c){kort[c.k]=1;store.set('kort',kort);shown++;show(c);}}
});

// forklaringen forsvinder, når det, den handler om, er væk eller skifter
function tipTick(){if(tip&&((tip.el?!tip.el.isConnected||!tip.el.offsetWidth:tip.ui!==ui||trans)||(tip.touch&&performance.now()-tip.at>9000)))tipOff();}

// ---------- forsiden: én stille linje ----------
const GYS=['To tepotter. Kun den ene bliver hel.','Den, der sad her før dig, er fejet op.','Der er dækket op til to.','Katten har set, hvordan det ender.','Kagen er fra dengang, de andre boede her.','Døren til kælderen plejer at være lukket.'];
$('gys').textContent=GYS[Math.floor(Math.random()*GYS.length)];

return{open,close,tap,popOff:tipOff,tipOff,tipAt,box,show,tour:tutStart,get off(){return off;},reset(){kort={};store.set('kort',kort);},meet,get tut(){return tut;},get card(){return card;}};
})();
$('hBox').append(HELP.box());
