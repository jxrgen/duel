// ===== HJÆLP: rundtur i første kamp, hjælpekort, regel- og varselsbjælke, infobobler og opslagsværk =====
window.HELP=(()=>{
const auto=()=>!navigator.webdriver||!!window.__HELP; // automatiske skærmbilleder skal ikke dækkes af kort
const PG={peb:P2('M-5 16L-7 5Q-12 1 -14 -3Q-13 -7 -8 -4L-5 -1V-14Q-5 -17 -2 -17Q1 -17 1 -14V-5Q4 -8 6 -4Q9 -7 11 -3Q14 -5 14 0V7Q14 12 11 16Z')};
// ---------- små tegninger (samme mål som drawAmmo: ca. -16..16) ----------
const GL={
  haand(g){ink(g,PG.peb,'#ffe2c4',{lw:2.4,s:5,hi:1});inkLine(g,P2('M1 -5V3M6 -4V3M11 -2V4'),1.8);},
  traek(g){inkLine(g,P2('M9 -9L-6 5'),6);inkLine(g,P2('M9 -9L-6 5'),3,'#ffc531');ink(g,ellP(9,-9,4),'#ffc531',{lw:2,s:2,hi:0});g.translate(-5,8);g.scale(.52,.52);GL.haand(g);},
  sigte(g){for(let i=0;i<6;i++)ink(g,ellP(-13+i*5,9-Math.sin(i*.55)*17,3.1-i*.25),'#fff',{lw:1.8,s:0,hi:0});},
  knap(g){ink(g,rrP(-14,-7,13,14,2),'#ffc531',{lw:2.4,s:3});ink(g,rrP(2,-7,13,14,2),'#ffc531',{lw:2.4,s:3});inkLine(g,P2('M-10.500 0h6M5.500 0h6M8.500 -3v6'),2.4);},
  vind(g){for(const d of['M-14 -7H6Q13 -8 11 -13Q8 -16 5 -12','M-14 0H12','M-14 7H4Q11 8 9 13Q6 16 3 12'])inkLine(g,P2(d),6);for(const d of['M-14 -7H6Q13 -8 11 -13Q8 -16 5 -12','M-14 0H12','M-14 7H4Q11 8 9 13Q6 16 3 12'])inkLine(g,P2(d),3,'#a9e4ff');},
  gaa(g){ink(g,P2('M-15 0L-5 -10V-4H5V-10L15 0L5 10V4H-5V10Z'),'#ffc531',{lw:2.4,s:4});},
  gave(g){ink(g,rrP(-13,-7,26,20,2),'#fff4d9',{lw:2.4,s:6});ink(g,rrP(-3,-7,6,20,0),'#cc2424',{lw:1.6,s:2,hi:0});ink(g,P2('M0 -7Q-12 -16 -9 -7ZM0 -7Q12 -16 9 -7Z'),'#cc2424',{lw:2.2,s:2});},
  kaffe(g){ink(g,P2('M-16 -2Q-10 -9 -5 -3T5 -3T16 -3V15H-16Z'),'#6b3518',{lw:2.4,s:5,light:'#b5713a'});inkLine(g,P2('M0 -6V-15M-4 -11L0 -16L4 -11'),3,'#ff5a3c');},
  varsel(g){ink(g,P2('M0 -15L16 13H-16Z'),'#ffc531',{lw:2.6,s:6});ink(g,P2('M-2.500 -6H2.500L1.500 4H-1.500Z'),'#120c1c',{lw:1,s:0,hi:0});g.fillStyle='#120c1c';ell(g,0,8.5,2.2,2.2);g.fill();},
  zoom(g){inkLine(g,P2('M4 4L14 14'),7);inkLine(g,P2('M4 4L14 14'),3,'#ffc531');ink(g,ellP(-3,-3,10),'#a9e4ff',{lw:2.6,s:5});inkLine(g,P2('M-7 -3H1M-3 -7V1'),2.4);},
  potte(g){g.translate(-1,14);g.scale(.52,.52);drawPot(g,'chai',{ang:40,t:1});},
  pokal(g){ink(g,P2('M-9 -14H9V-5Q8 4 0 4Q-8 4 -9 -5Z'),'#ffc531',{lw:2.4,s:6});ink(g,P2('M-3 4H3V9H8V14H-8V9H-3Z'),'#ffc531',{lw:2.4,s:4});},
  link(g){ink(g,rrP(-14,-12,28,20,3),'#fff4d9',{lw:2.4,s:5});inkLine(g,P2('M-14 -10L0 1L14 -10'),2.4);},
  sky(g){ink(g,P2('M-11 9Q-17 7 -14 1Q-13 -4 -8 -3Q-6 -12 2 -10Q9 -9 9 -3Q16 -3 14 4Q13 9 8 9Z'),'#dfeaf5',{lw:2.4,s:5});},
  verden(g){ink(g,ellP(0,0,14),'#5c78c9',{lw:2.4,s:8});ink(g,P2('M3 -14L-3 -5L4 -1L-4 6L1 14L-2 14L-9 6L-1 0L-8 -5L-1 -14Z'),'#120c1c',{lw:1,s:0,hi:0});},
  maerke(g){ink(g,starP(0,0,15,8,7,.2,3),'#c9a2ff',{lw:2.4,s:5});},
  ske(g){g.rotate(.5);ink(g,P2('M-2 -15H2L2.500 1Q9 4 7 10Q4 16 0 16Q-4 16 -7 10Q-9 4 -2.500 1Z'),'#cfd8de',{lw:2.2,s:4});},
  pote(g){ink(g,P2('M-9 -16H9V2Q14 13 5 15H-5Q-14 13 -9 2Z'),'#34283f',{lw:2.2,s:6});for(const x of[-6,0,6])ink(g,P2(`M${x-2} 11L${x} 18L${x+2} 11Z`),'#fff4d9',{lw:1.4,s:0,hi:0});},
  baer(g){drawAmmo(g,'berry');}
};
const pic=(f,cls)=>{const c=el('canvas',{width:138,height:138}),q=c.getContext('2d');q.translate(69,69);q.scale(3.7,3.7);try{f(q);}catch(e){}return c;};
const wepPic=k=>{const c=el('canvas',{width:138,height:138});try{ammo(c,k);}catch(e){}return c;};
// ---------- tekster til det, der ligger i kernen ----------
const BE={ske:{n:'Bedstemors ske',d:'Skeen tager et stykke af kagen. Gå væk fra den lyse stribe.',help:'Skeen går altid efter den, der fører. Den graver et stort hul og giver 14 skade til dem, der står der.'},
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

// ---------- kort ----------
let card=null,shown=0,turnKey='';
const C=$('card');
function place(){const t=tut&&!card,low=vh<700&&!(t&&ti===TUT.length-1),n=vw>=900?$('hud'):t&&!low?$('side'):$('hud').firstElementChild;C.style.top=n.getBoundingClientRect().bottom+(t&&!low?12:18)+'px';}
function show(o){card=o;popOff();C.className='';C.replaceChildren(o.pic||'',el('h3',{text:o.t}),el('p',{text:o.x}),el('span',{cls:'ny',text:o.tag||'Nyt'}),el('div',{cls:'bn'},o.tab?el('button',{text:'Læs mere',on(){const t=o.tab;hide();open(t);}}):null,el('button',{cls:'gold s',text:'Forstået',on(){snd.click();hide();}})));C.hidden=false;C.style.animation='none';void C.offsetWidth;C.style.animation='';place();}
function hide(){card=null;C.hidden=true;C.replaceChildren();}
const wCard=(k,tag)=>({k:'w:'+k,auto:!tag,tag,t:WORLDS[k].n,x:short(WORLDS[k].help||WORLDS[k].d),pic:pic(WORLDS[k].icon||GL.verden),tab:'verdener'});
const eCard=(k,tag)=>{const e=evI(k);return{k:'e:'+k,auto:!tag,tag:tag||'Varsel',t:'Noget er på vej',x:e.d+' '+when(),pic:evPic(k)};};
const vCard=k=>{const w=WEAP[k];return{k:'v:'+k,auto:1,tag:'Nyt våben',t:w.n,x:dot(w.d)+(w.aim?' '+dot(w.aim):w.target?' Tryk på banen, hvor det skal ramme.':w.cast?' Skal ikke sigtes: tryk bare på den store knap.':''),pic:wepPic(k),tab:'vaaben'};};
const sCard=(k,p)=>{const s=stI(k);return{k:'s:'+k,auto:1,tag:p.name,t:s.n,x:short(s.d||s.help)||'Tryk på potten for at se, hvad der virker på den lige nu.',pic:stPic(k),tab:'potter'};};
const MISC={gave:()=>({k:'m:gave',auto:1,t:'En gave på banen',x:'Gå hen til den, eller ram den med et skud. Tryk på den for at se, hvad der er i.',pic:pic(GL.gave)}),
  kaffe:()=>({k:'m:kaffe',auto:1,tag:'Pas på',t:'Kaffen stiger',x:'Fra nu af stiger den hver tur. Den, der ryger i, har tabt runden. Søg op ad kagen.',pic:pic(GL.kaffe)})};
function when(){const e=V&&V.st.ev;return!e?'':e.in>0?'Det sker efter modstanderens næste skud.':'Det sker lige efter dette skud.';}
function pickCard(){const s=V.st,p=s.pl[s.who];
  if(aim&&aim.w!=='te'&&!kort['v:'+aim.w])return vCard(aim.w);
  if(shown>=2)return null;
  if(s.world!=='kage'&&!kort['w:'+s.world])return wCard(s.world);
  if(s.ev&&!kort['e:'+s.ev.k])return eCard(s.ev.k);
  if(s.turn>=16&&!kort['m:kaffe'])return MISC.kaffe();
  for(const q of[p,s.pl[1-s.who]])for(const k in q.fx||{})if(stI(k).n&&!kort['s:'+k])return sCard(k,q);
  if(s.crates.length&&!kort['m:gave'])return MISC.gave();
  return null;}

// ---------- rundtur ----------
const TUT=[
  {id:'sigt',t:'Træk for at sigte',x:'Sæt fingeren på banen, og træk bagud som i en slangebøsse. Langt træk = hårdt skud.',ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'fin',t:'Ret til',x:'De hvide prikker viser starten på skuddet. Ret til med de gule taster.',peg:['#sts'],ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'vind',t:'Vinden skubber',x:'Pilen viser hvorhen, tallet hvor meget. Den skifter hver tur.',peg:['#wind'],b:'Videre'},
  {id:'gaa',t:'Gå et stykke',x:'Hold en pil nede. Den røde streg viser, hvor langt du kan gå endnu.',peg:['#mL','#mR'],ok:b=>Math.abs(V.st.pl[V.st.who].x-b.x)>5},
  {id:'vaab',t:'Vælg våben',x:'Tryk her, og vælg noget andet end te. Hvert våben kan noget særligt.',peg:['#wep'],ok:b=>aim.w!==b.w||b.set},
  {id:'fyr',t:'Skyd!',x:'Tryk på den store knap, når du er klar.',peg:['#fire'],skip:()=>tut.fired},
  {id:'potte',t:'Se på potterne',x:'Tryk på en potte. Så ser du, hvad den kan, og hvad der virker på den.',ok:b=>b.pot},
  {id:'slut',t:'Det var det',x:'Er du i tvivl, så tryk på det gule ? når som helst.',peg:['#bHelp'],b:'Spil!'}];
let tut=null,ti=-1,base={},pegged=[];
const unpeg=()=>{for(const e of pegged)e.classList.remove('peg');pegged=[];};
function tutStart(){hide();store.set('rundtur',0);tut={i:0};ti=-1;}
function tutEnd(){document.body.classList.remove('tutor');tut=null;ti=-1;store.set('rundtur','slut');store.set('set',1);unpeg();if(!card){C.hidden=true;C.className='';}}
function tutNext(){tut.i++;store.set('rundtur',tut.i);snd.coin();if(tut.i>=TUT.length)tutEnd();}
function tutTick(){const on=ui==='aim'&&aim&&!trans&&$('sheet').hidden&&$('codex').hidden;
  if(!on){if(ti>=0&&TUT[ti].id==='fyr'&&ui==='anim'){tut.i++;store.set('rundtur',tut.i);}if(ui==='anim')tut.fired=1;if(ti===4&&!$('sheet').hidden)base.set=1;else ti=-1;if(!card)C.hidden=true;unpeg();return;}
  const s=TUT[tut.i];if(!s){tutEnd();return;}if(s.skip&&s.skip()){tut.i++;return;}
  if(ti!==tut.i||C.hidden){if(ti!==tut.i){const p=V.st.pl[V.st.who];base={ang:aim.ang,pow:aim.pow,x:p.x,w:aim.w};}ti=tut.i;unpeg();popOff();
    C.className='tut';C.replaceChildren(el('h3',{text:s.t}),el('p',{text:s.x}),el('span',{cls:'ny',text:'Trin '+(ti+1)+' af '+TUT.length}),el('div',{cls:'bn'},ti<TUT.length-1?el('button',{text:'Spring over',on(){snd.click();tutEnd();}}):null,s.b?el('button',{cls:'gold s',text:s.b,on:tutNext}):null));C.hidden=false;document.body.classList.add('tutor');strip();areas();place();
    for(const q of s.peg||[]){const e=$(q.slice(1));e.classList.add('peg');pegged.push(e);}}
  if(s.ok&&s.ok(base))tutNext();}
// den tegnede hånd, der viser trækket
HOOK.draw.screen.push((g,I)=>{if(!tut||ti!==0||C.hidden||(drag&&drag.on))return;const s=V.st,p=s.pl[s.who],d=s.pl[1-s.who].x>p.x?1:-1,top=Math.max(area.t,C.getBoundingClientRect().bottom),x=vw/2+d*55,y=top+Math.max(50,(vh-area.b-top)*.42),u=T%2.8,f=calm?1:clamp((u-.5)/1.1,0,1),e=f*f*(3-2*f),L=Math.min(1,(vh-area.b-top)/190),hx=x-d*115*e*L,hy=y+80*e*L;
  g.globalAlpha=calm?1:clamp(Math.min(u/.25,(2.8-u)/.35),0,1);g.lineCap='round';if(e>0){g.strokeStyle=INKC;g.lineWidth=11;g.beginPath();g.moveTo(x,y);g.lineTo(hx,hy);g.stroke();g.strokeStyle='#ffc531';g.lineWidth=6;g.stroke();
    const a=Math.atan2(y-hy,x-hx);g.save();g.translate(x,y);g.rotate(a);ink(g,P2('M16 -6H52V-16L78 0L52 16V6H16Z'),'#5ee88f',{lw:3,s:6});g.restore();}
  ink(g,ellP(x,y,10),'#ffc531',{lw:3,s:4});g.translate(hx+8,hy+28);g.scale(2.1,2.1);g.rotate(-.15);GL.haand(g);});

// ---------- infoboble ----------
let pop=null;const Q=$('pop');Q.onclick=()=>popOff();
function popOff(){if(pop){pop=null;Q.hidden=true;Q.replaceChildren();}}
function popShow(id,wx,wy,...kids){Q.replaceChildren(...kids.filter(Boolean));Q.hidden=false;pop={id,t:T,ui};const m=mid(),sx=(wx-cam.x)*cam.z+m.x,sy=(wy-cam.y)*cam.z+m.y,w=Q.offsetWidth,h=Q.offsetHeight,x=clamp(sx-w/2,8,vw-w-8);let y=sy-h-20,ned=y<8;if(ned)y=Math.min(sy+34,vh-h-8);Q.className=ned?'ned':'';Q.style.left=x+'px';Q.style.top=y+'px';Q.style.setProperty('--px',clamp(sx-x,22,w-22)+'px');snd.click();}
const li=(a,b)=>el('li',{},a?el('b',{text:a+': '}):'',b);
function potInfo(i){const s=V.st,p=s.pl[i],P=POTS[p.pot],L=[li('',P.d+'.')];
  if(p.cosy>0)L.push(li('Strik','tager de næste '+Math.round(p.cosy)+' skade'));
  if(p.iso)L.push(li('Isoleret','næste træffer halveres'));
  for(const k in p.fx||{})if(stI(k).n)L.push(li(stI(k).n+(p.fx[k]&&p.fx[k].t>0?' ('+p.fx[k].t+(p.fx[k].t>1?' ture)':' tur)'):''),stI(k).d||'virker lige nu.'));
  const u=Object.keys(p.up||{}).filter(k=>p.up[k]&&UPS[k]);if(u.length)L.push(li('Opgraderet',u.map(k=>UPS[k].n.toLowerCase()+(p.up[k]>1?' ×'+p.up[k]:'')).join(', ')));
  popShow('p'+i,p.x,p.y-62,el('h3',{text:p.name}),el('span',{text:(p.name===P.n?'':P.n+'. ')+Math.max(0,p.hp)+' af '+p.max+' porcelæn'}),el('div',{cls:'bar'},el('i',{style:`width:${100*Math.max(0,p.hp)/p.max}%;background:${SIDE[i]}`})),el('ul',{},...L));
  if(tut)base.pot=1;}
const KAT=['Katten. Den er ikke din ven.','Katten har set noget bag dig.','Katten tæller. Du ved ikke hvad.','Den blinker aldrig, når du kigger.','Katten har spist den forrige spiller.'];
function tap(x,y){if(!V||!G||G.mode==='demo'||trans)return;const was=pop&&pop.id;popOff();const w=toWorld(x,y),s=V.st,r=Math.max(38,30/cam.z),go=(id,f)=>{if(was!==id)f();return true;};
  let best=-1,bd=1e9;s.pl.forEach((p,i)=>{const d=dist(w.x,w.y,p.x,p.y-24);if(d<r&&d<bd&&!p.broken){bd=d;best=i;}});if(best>=0)return go('p'+best,()=>potInfo(best));
  const c=s.crates.find(c=>dist(w.x,w.y,c.x,c.y-14)<r);if(c)return go('c'+c.x,()=>{const W=WEAP[c.g];popShow('c'+c.x,c.x,c.y-34,el('h3',{text:W?W.n:c.g==='hp'?'Lim':'Sukker'}),el('span',{text:W?W.d:c.g==='hp'?'Giver 20 porcelæn.':'40 sukker at handle for.'}),el('b',{text:'Gå hen til gaven, eller ram den.'}));});
  if(s.ev){const e=s.ev,xs=e.xs||(e.x!==undefined?[e.x]:[]),hx=xs.find(q=>Math.abs((q.x??q)-w.x)<Math.max(e.k==='ske'?60:24,18/cam.z));if(hx!==undefined)return go('ev',()=>popShow('ev',w.x,w.y,el('h3',{text:'Varsel'}),el('span',{text:evI(e.k).d+' '+when()})));}
  const wd=WORLDS[s.world]||{};
  if(w.y>s.coffee&&!wd.noLiquid)return go('kaffe',()=>popShow('kaffe',w.x,s.coffee,el('h3',{text:'Hold dig oppe'}),el('span',{text:'Falder du herned, er runden tabt. Fra tur 16 stiger det.'})));
  if(!wd.noCat&&!V.solid(w.x,w.y)&&dist(w.x,w.y,574+cam.x*.18,270)<125)return go('kat',()=>popShow('kat',w.x,w.y-20,el('span',{text:KAT[Math.floor(Math.random()*KAT.length)]})));
}

// ---------- fast bjælke: regel nu + varsel med nedtælling ----------
let sk='';
function strip(){const s=V.st,wd=WORLDS[s.world]||WORLDS.kage,R=$('rule'),A=$('warn'),live=s.phase==='play'&&G.mode!=='demo';let t='',b='';
  if(live){if(s.world!=='kage'){b=wd.n;t=wd.now?wd.now(s):dot(wd.d);}else if(s.turn>=16){b='Kaffen stiger';t='hver tur. Søg op ad kagen.';}else if(s.turn>=13){b='Kaffen';t=`begynder at stige om ${16-s.turn} skud.`;}}
  const e=live?s.ev:null,key=[b,t,s.wleft,e&&e.k,e&&e.in].join('|');if(key===sk)return;sk=key;
  R.hidden=!b;if(b){R.firstChild.replaceChildren(el('b',{text:b}),' '+t);const em=R.lastChild;if(s.world!=='kage'&&s.wleft>0)em.replaceChildren('i',el('b',{text:s.wleft}),'skud');else em.textContent='?';}$('strip').className=b&&e?'to':'';
  A.hidden=!e;if(e){A.className=e.in>0?'':'nu';const c=A.querySelector('canvas'),q=c.getContext('2d'),p=evPic(e.k);q.clearRect(0,0,132,132);q.drawImage(p,0,0,132,132);A.querySelector('.tx').textContent=evI(e.k).d;A.querySelector('.cd').replaceChildren('om',el('b',{text:e.in>0?e.in+1:1}),'skud');}}
$('rule').onclick=()=>{snd.click();if(tut)return;const w=V.st.world;show(w!=='kage'?wCard(w,'Regel nu'):Object.assign(MISC.kaffe(),{auto:0}));};
$('warn').onclick=()=>{snd.click();if(!tut)show(eCard(V.st.ev.k,'Varsel'));};

// ---------- opslagsværk ----------
const TABS=[['styring','Styring'],['vaaben','Våben'],['verdener','Verdener'],['haendelser','Hændelser'],['potter','Potter'],['online','Online']];
let tab='styring',cat='alle';const X=$('codex');
const row=(p,t,x,...m)=>el('div',{cls:'it'},p,el('span',{},el('b',{text:t}),el('small',{text:x}),...m));
const list=(...a)=>el('div',{cls:'li'},...a);
function pics(ks,pre,I,sil){const n=ks.filter(k=>moedt[pre+k]).length;return[el('p',{text:`Du har mødt ${n} af ${ks.length}. Resten må du selv løbe ind i.`}),list(...ks.slice().sort((a,b)=>!!moedt[pre+b]-!!moedt[pre+a]).map((k,i)=>{const w=I(k);
  if(!moedt[pre+k]){const c=el('canvas',{width:320,height:180});sil(c.getContext('2d'),i);return el('div',{cls:'it foto uk'},c,el('span',{},el('b',{text:'???'})));}
  const f=foto(pre+k);let im;if(f)im=el('img',{src:f,alt:''});else{im=el('canvas',{width:320,height:180});const q=im.getContext('2d');q.fillStyle='#0c1328';q.fillRect(0,0,320,180);q.translate(160,90);q.scale(4,4);try{(w.icon||(pre==='w:'?GL.verden:GL[k]||GL.varsel))(q,1);}catch(e){}}
  return el('div',{cls:'it foto'},im,el('span',{},el('b',{text:w.n}),el('small',{text:w.help||w.d})));}))];}
const silBg=(g,c)=>{g.fillStyle='#22356a';g.fillRect(0,0,320,180);g.fillStyle='#05060d';g.strokeStyle='#05060d';};
const silW=(g,i)=>{silBg(g);const R=lrand(i*31+7);g.beginPath();g.moveTo(0,180);let y=130;for(let x=0;x<=320;x+=20){y=clamp(y+(R()-.5)*52,72,158);g.lineTo(x,y);}g.lineTo(320,180);g.fill();for(let k=0;k<3;k++){const x=40+R()*240,h=40+R()*70,w=14+R()*34;g.beginPath();g.ellipse(x,150-h*.4,w,h,(R()-.5)*.6,0,7);g.fill();}};
const silE=(g,i)=>{silBg(g);const R=lrand(i*53+3);g.beginPath();for(let a=0;a<18;a++){const t=a/18*6.283,r=(a%2?38:64)*(.75+R()*.6);g.lineTo(160+Math.cos(t)*r*1.3,96+Math.sin(t)*r);}g.fill();};
const PAGE={
  styring:()=>[list(row(pic(GL.traek),'Sigt','Træk hen over banen, bagud og ned, som en slangebøsse. Langt træk = hårdt skud.'),row(pic(GL.knap),'Finjustér','Tryk på de gule taster ved Vinkel og Kraft. Hold nede for at gå hurtigt.'),row(pic(GL.gaa),'Gå','Hold ◀ eller ▶ før du skyder. Den røde streg viser, hvor langt du kan nå.'),
      row(pic(GL.vind),'Vind','Pilen øverst viser retning og styrke. Skifter hver tur.'),row(pic(GL.potte),'Se nærmere','Tryk kort på en potte, en gave eller et varsel. Så får du at vide, hvad det er.'),row(pic(GL.zoom),'Zoom','Knib med to fingre, brug musehjulet eller tryk på luppen.'),
      row(pic(GL.kaffe),'Kaffe','Falder du i, er runden tabt. Fra tur 16 stiger den.'),row(pic(GL.gave),'Gaver','Gå hen til dem, eller ram dem.'),row(pic(GL.pokal),'Vind','Skyd den anden i skår. Skade giver sukker, som du handler for mellem runderne.'),row(pic(GL.verden),'Når alt skifter','Virkeligheden går i stykker undervejs. Den nye regel står øverst, indtil det er ovre.')),
    el('h3',{text:'Tastatur'}),el('p',{text:'Piletaster sigter. A og D går. Q og E skifter våben. Mellemrum skyder.'}),
    el('h3',{text:'Hjælpen'}),
    el('button',{text:'Tag rundturen igen',cls:'gold',on(){close();store.del('rundtur');if(G&&G.mode!=='demo'){closeSheetIf();tutStart();}else setup('bot');}}),
    el('button',{text:off?'Hjælpekort er slået fra. Slå til':'Slå hjælpekort fra',on(){off=!off;store.set('kortfra',off);if(off&&card)hide();render();}}),
    el('button',{text:'Vis alle hjælpekort forfra',on(e){kort={};store.set('kort',kort);off=false;store.set('kortfra',false);render();toastBtn('Kortene kommer igen');}})],
  vaaben:()=>{const ks=Object.keys(WEAP),cs=CATS.filter(c=>ks.some(k=>catOf(k)===c[0]));return[chips([['alle','Alle'],...cs],cat,c=>{cat=c;render();}),list(...ks.filter(k=>cat==='alle'||catOf(k)===cat).map(k=>{const w=WEAP[k];return row(wepPic(k),w.n,w.help||w.d,bars(k),el('span',{cls:'tag',text:k==='te'?'Gratis':w.c+' sukker for '+w.q}));}))];},
  verdener:()=>{const ks=Object.keys(WORLDS).filter(k=>k!=='kage');return ks.length?pics(ks,'w:',k=>WORLDS[k],silW):[el('p',{text:'Der er kun kagen. Indtil videre.'})];},
  haendelser:()=>[el('p',{text:'Kommer altid med et varsel. Den røde bjælke tæller ned.'}),...pics([...new Set([...Object.keys(BE),...Object.keys(EVENTS)])],'e:',evI,silE)],
  potter:()=>{const S=Object.keys(STATUS).filter(k=>STATUS[k].n);return[list(...Object.keys(POTS).map(k=>row(pic(g=>{g.translate(0,13);g.scale(.45,.45);drawPot(g,k,{ang:38,t:1});}),POTS[k].n,POTS[k].d+'.',el('span',{cls:'tag',text:'Får hver runde: '+WEAP[POTS[k].sig].n})))),
    ...(S.length?[el('h3',{text:'Det kan ramme en potte'}),list(...S.map(k=>row(stPic(k),stI(k).n,stI(k).d||stI(k).help||'Ses på potten, så længe det virker.')))]:[]),
    el('h3',{text:'Opgraderinger'}),list(...Object.keys(UPS).map(k=>{const c=el('canvas',{width:138,height:138});upIcon(c,k);return row(c,UPS[k].n,UPS[k].d+'.',el('span',{cls:'tag',text:UPS[k].max+' trin, fra '+UPS[k].c[0]+' sukker'}));}))];},
  online:()=>[list(row(pic(GL.link),'Inviter','Tryk på Inviter en modstander, og send linket. Den anden åbner det i sin browser. Ingen installation, intet login.'),row(pic(GL.sky),'Tag jer god tid','Kampen gemmes på begge telefoner. Luk bare, og fortsæt senere fra samme link.'),row(pic(GL.varsel),'Ingen forbindelse?','Spillet prøver selv igen. Et skud, du har affyret, går ikke tabt.'),row(pic(GL.maerke),'To pladser','Et link gælder til to. Vil I skifte modstander, så lav et nyt.')),
    G&&G.mode==='net'&&link?el('p',{text:!link.online()?'Lige nu: ingen forbindelse. Prøver igen.':link.peerOn()?'Lige nu: I er begge ved bordet.':'Lige nu: modstanderen er væk. Kampen venter.'}):'']};
function toastBtn(t){const b=X.querySelector('.foot button');if(b){b.textContent=t;setTimeout(()=>{if(b.isConnected)b.textContent='Luk';},1600);}}
function closeSheetIf(){if(sheetEsc&&!$('sheet').hidden)closeSheet();}
function render(top){const y=X.scrollTop;const i=el('div',{cls:'in'},el('div',{cls:'stick'},el('div',{cls:'top'},el('h2',{text:'Hjælp'}),el('button',{cls:'q1',text:'✕','aria-label':'Luk hjælp',on:close})),el('div',{cls:'tabs',role:'tablist'},...TABS.map(([k,t])=>el('button',{role:'tab','aria-selected':String(k===tab),text:t,on(){tab=k;snd.click();render(1);}})))),...PAGE[tab](),el('div',{cls:'foot'},el('button',{cls:'gold',text:'Luk',on:close})));X.replaceChildren(i);X.scrollTop=top?0:y;}
function open(t){held={};popOff();if(t)tab=t;X.hidden=false;render(1);}
function close(){X.hidden=true;X.replaceChildren();}

// ---------- puls ----------
let acc=0,wT=0,evT=0,evK='';
HOOK.ev.push(e=>{if(e.k==='event'&&G&&G.mode!=='demo'){meet('e:'+e.e.k);evK=e.e.k;evT=1;}});
HOOK.frame.push(dt=>{
  if(!G||!V)return;const play=G.mode!=='demo'&&$('home').hidden;
  if(!play){if(card||tut||!C.hidden){hide();unpeg();tut=null;ti=-1;document.body.classList.remove('tutor');C.className='';}popOff();home(dt);return;}
  if(evT>0&&(evT-=dt)<=0)snap('e:'+evK);
  if(V.st.world!=='kage'&&!trans){meet('w:'+V.st.world);wT+=dt;if(wT>2.5&&wT<9)snap('w:'+V.st.world);}else wT=0;
  if(V.st.ev)meet('e:'+V.st.ev.k);
  if(pop&&(T-pop.t>9||pop.ui!==ui))popOff();
  if((acc+=dt)<.1)return;acc=0;strip();
  const tk=V.st.mseed+'/'+V.st.turn;if(tk!==turnKey){turnKey=tk;shown=0;}
  if(tut&&!C.hidden&&ti>=0)place();
  if(!tut&&auto()&&ui==='aim'){const r=store.get('rundtur');if(r!=='slut'){tut={i:+r||0};ti=-1;}}
  if(tut){if(card)hide();tutTick();return;}
  if(card){if(card.auto&&ui!=='aim')hide();return;}
  if(ui==='aim'&&!off&&auto()&&!trans&&!drag&&$('sheet').hidden&&X.hidden){const c=pickCard();if(c){kort[c.k]=1;store.set('kort',kort);if(c.k[0]!=='v')shown++;show(c);}}
});

// ---------- forsiden: virkeligheden slår revner ----------
const ORD=['mave','kiste','krypt','skuffe','kælder','drøm'],GYS=['To tepotter. Én kage. Virkeligheden holder ikke.','Den, der sidst rørte katten, er væk.','Kagen husker dig.','Spil roligt. Det gør den bag dig også.','Reglerne gælder. Indtil de ikke gør.','Der er ingen kælder. Gå ikke derned.'];
let hT=0,hn=0,hw='',gl=0;
function home(dt){hT+=dt;const u=hT%7;const w=u>4.4&&u<6.1?ORD[hn%ORD.length]:'tepotte';if(w!==hw){hw=w;for(const b of document.querySelectorAll('.ti b'))b.textContent=w;if(w==='tepotte'){hn++;$('gys').textContent=GYS[hn%GYS.length];}}gl=!calm&&u>4.35&&u<4.85?1:0;}
HOOK.draw.screen.push(g=>{if(!gl||$('home').hidden)return;const R=lrand(hn*97+Math.floor(hT*6)),W0=cv.width;g.setTransform(1,0,0,1,0,0);for(let i=0;i<7;i++){const y=R()*cv.height,h=(12+R()*70)*dpr,d=(R()-.5)*120*dpr;g.drawImage(cv,0,y,W0,h,d,y,W0,h);if(i%3===0){g.globalCompositeOperation='difference';g.fillStyle='#ffe';g.fillRect(0,y,W0,h*.6);g.globalCompositeOperation='source-over';}}});

return{open,close,tap,popOff,show,tour:tutStart,reset(){kort={};store.set('kort',kort);},meet,get tut(){return tut;},get card(){return card;}};
})();
