p='/home/claude/te/help.js';s=open('/home/claude/te/v2/help.js').read()
def r(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
r("// ===== HJÆLP: rundtur i første kamp, hjælpekort, regel- og varselsbjælke, infobobler og opslagsværk =====","// ===== HJÆLP: forklaring når man peger i 1 sekund, rundtur i første kamp, regel- og varselslinje, opslagsværk =====")
r("// automatiske skærmbilleder skal ikke dækkes af kort","// automatiske skærmbilleder skal ikke dækkes af kort\nconst MUS=matchMedia('(hover:hover) and (pointer:fine)').matches;")
for a,b in[("'#ffc531'","'#d3b04c'"),("'#ffe2c4'","'#d8cdb0'"),("'#fff4d9'","'#d8cdb0'"),("'#cc2424'","'#7d1d17'"),("'#5ee88f'","'#a9bf5a'"),("'#a9e4ff'","'#9fb3b4'"),("'#c9a2ff'","'#8f7d8e'"),("'#5c78c9'","'#4b5f6b'"),("'#ff5a3c'","'#b5482a'")]:s=s.replace(a,b)
r("n:'Bedstemors ske',d:'Skeen tager et stykke af kagen. Gå væk fra den lyse stribe.'","n:'Skeen',d:'Skeen tager et stykke af kagen. Gå væk fra den lyse stribe.'")
# ---- kort
cut("// ---------- kort ----------","// ---------- rundtur ----------","""// ---------- hjælpebokse til og fra: ét flueben, tre steder ----------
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

""")
# ---- rundtur
cut("const TUT=[","let tut=null","""const TUT=[
  {id:'sigt',t:'Sigt',x:'Træk bagud på banen som i en slangebøsse. Langt træk giver et hårdt skud.',ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'fin',t:'Ret til',x:MUS?'Brug piletasterne: ← → er vinkel, ↑ ↓ er kraft. Shift giver halve trin.':'Ret til med de lyse taster. Hold dem nede for at gå hurtigere.',peg:['#sts'],ok:b=>!drag&&(aim.ang!==b.ang||aim.pow!==b.pow)},
  {id:'vind',t:'Vinden',x:'Pilen viser hvorhen, tallet hvor meget. Den skifter hver tur.',peg:['#wind'],b:'Videre'},
  {id:'gaa',t:'Gå',x:(MUS?'Hold A eller D nede.':'Hold en pil nede.')+' Den røde streg viser, hvor langt du kan nå.',peg:['#mL','#mR'],ok:b=>Math.abs(V.st.pl[V.st.who].x-b.x)>5},
  {id:'vaab',t:'Skift våben',x:'Vælg noget andet end te'+(MUS?' (Q og E skifter).':'.'),peg:['#wep'],ok:b=>aim.w!==b.w||b.set},
  {id:'fyr',t:'Skyd',x:(MUS?'Mellemrum eller den':'Den')+' røde knap. Der er ingen vej tilbage.',peg:['#fire'],skip:()=>tut.fired},
  {id:'peg',t:'Hvad er det?',x:(MUS?'Hold musen stille på':'Hold fingeren stille på')+' hvad som helst i 1 sekund. Så får du det forklaret. Prøv en potte.',ok:b=>b.pot,b:'Færdig'}];
""")
r("unpeg();popOff();\n    C.className='tut';","unpeg();tipOff();\n    C.className='tut';")
r("el('span',{cls:'ny',text:'Trin '+(ti+1)+' af '+TUT.length}),el('div',{cls:'bn'},ti<TUT.length-1?el('button',{text:'Spring over',on(){snd.click();tutEnd();}}):null,s.b?el('button',{cls:'gold s',text:s.b,on:tutNext}):null));","el('span',{cls:'ny',text:(ti+1)+' af '+TUT.length}),el('div',{cls:'bn'},flere(),ti<TUT.length-1?el('button',{text:'Spring over',tip:'Afslut rundturen. Du kan tage den igen fra hjælpen.',on(){snd.click();tutEnd();}}):null,s.b?el('button',{cls:'gold',text:s.b,on:tutNext}):null));")
r("document.body.classList.add('tutor');strip();areas();place();","strip();place();")
s=s.replace("document.body.classList.remove('tutor');","")
r("u=T%2.8,f=calm?1:clamp((u-.5)/1.1,0,1)","u=T%3.4,f=calm?1:clamp((u-.5)/1.5,0,1)");r("Math.min(u/.25,(2.8-u)/.35)","Math.min(u/.3,(3.4-u)/.4)")
# ---- forklaringer
cut("// ---------- infoboble","// ---------- fast bjælke","""// ---------- forklaring: peg på noget (mus) eller hold fingeren på det (telefon) i 1 sekund ----------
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
const tipEl=e=>e&&e.closest?e.closest('[data-tip],button[aria-label]'):null,tipTx=e=>e.dataset.tip||e.getAttribute('aria-label');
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

""")
# ---- linjen
cut("// ---------- fast bjælke","// ---------- opslagsværk","""// ---------- én tynd linje: regel nu + varsel med nedtælling. Peg eller tryk for hele teksten ----------
let sk='';
function strip(){const s=V.st,wd=WORLDS[s.world]||WORLDS.kage,R=$('rule'),A=$('warn'),live=s.phase==='play'&&G.mode!=='demo';let t='',b='',x='';
  if(live){if(s.world!=='kage'){b=wd.n;t=wd.now?wd.now(s):dot(wd.d);x=short(wd.help||wd.d,190)+(s.wleft>0?` Slut om ${s.wleft} skud.`:'');}else if(s.turn>=16){b='Kaffen stiger';t='Søg opad.';x='Kaffen stiger for hver tur. Den, der ryger i, har tabt runden. Søg op ad kagen.';}else if(s.turn>=13){b='Kaffen';t=`stiger om ${16-s.turn} skud`;x='Snart stiger kaffen for hver tur. Den, der ryger i, har tabt runden.';}}
  const e=live?s.ev:null,key=[b,t,s.wleft,e&&e.k,e&&e.in].join('|');if(key===sk)return;sk=key;const both=b&&e&&vw<700;
  R.hidden=!b;if(b){R.firstChild.replaceChildren(el('b',{text:b}),both?'':' '+t);R.lastChild.textContent=s.world!=='kage'&&s.wleft>0?s.wleft+' skud':'';TIP(R,x);}
  A.hidden=!e;if(e){const c=A.querySelector('canvas'),q=c.getContext('2d'),p=evPic(e.k),n=evI(e.k).n.replace(/!$/,'');q.clearRect(0,0,132,132);q.drawImage(p,0,0,132,132);A.querySelector('.tx').textContent=vw<700||b?n:evI(e.k).d;A.querySelector('.cd').textContent=e.in>0?'om '+(e.in+1):'nu';TIP(A,n+': '+evI(e.k).d+' '+when());}}
for(const k of['rule','warn'])$(k).onclick=e=>{snd.click();const b=$(k),q=b.getBoundingClientRect();elTip(b,(q.left+q.right)/2,q.bottom,false);};

""")
# ---- sider
r("el('div',{cls:'it foto uk'},c,","el('div',{cls:'it foto uk',tip:'Det har du ikke mødt endnu. Det har måske mødt dig.'},c,")
cut("  styring:()=>[","  vaaben:","""  styring:()=>[...(MUS?[el('h3',{text:'Tastatur'}),el('div',{cls:'taster'},...[[['←','→'],'vinkel (hold nede for hurtigere)'],[['↑','↓'],'kraft'],[['Shift'],'sammen med pilene: halve trin'],[['A','D'],'gå'],[['Q','E'],'skift våben'],[['Mellemrum'],'skyd'],[['Z'],'zoom'],[['?'],'hjælp'],[['Esc'],'menu og tilbage']].flatMap(([k,t])=>[el('span',{},...k.map(q=>el('kbd',{text:q}))),el('span',{text:t})])),el('p',{text:'I menuer flytter piletasterne, og Enter vælger.'})]:[]),
    list(row(pic(GL.maerke),'Hvad er det?',(MUS?'Hold musen stille på':'Hold fingeren stille på')+' hvad som helst i 1 sekund. Så får du det forklaret.'),row(pic(GL.traek),'Sigt','Træk hen over banen, bagud og ned, som en slangebøsse. Langt træk giver et hårdt skud.'),row(pic(GL.knap),'Ret til','Tryk på de lyse taster ved Vinkel og Kraft. Hold dem nede for at gå hurtigere.'),row(pic(GL.gaa),'Gå','Hold ◀ eller ▶, før du skyder. Den røde streg viser, hvor langt du kan nå.'),
      row(pic(GL.vind),'Vind','Pilen øverst viser retning og styrke. Den skifter hver tur.'),row(pic(GL.zoom),'Zoom','Knib med to fingre, eller brug musehjulet.'),
      row(pic(GL.kaffe),'Kaffe','Falder du i, er runden tabt. Fra tur 16 stiger den.'),row(pic(GL.gave),'Kasser','Gå hen til dem, eller ram dem.'),row(pic(GL.pokal),'Vind','Skyd den anden i skår. Begge får sukker at handle for, næsten lige meget. Nye våben kan først købes i senere runder og efter flere kampe.'),row(pic(GL.verden),'Når alt skifter','Senere i kampen holder virkeligheden ikke. Den nye regel står øverst, indtil det er ovre.')),
    el('h3',{text:'Hjælpebokse'}),box(),
    el('button',{text:'Tag rundturen igen',cls:'gold',on(){close();store.del('rundtur');setOff(false);if(G&&G.mode!=='demo'){closeSheetIf();tutStart();}else setup('bot');}}),
    el('button',{text:'Vis korte forklaringer forfra',tip:'Kortene om verdener og hændelser kommer igen, én gang hver.',on(){kort={};store.set('kort',kort);setOff(false);toastBtn('De kommer igen');}})],
""")
r("list(...ks.filter(k=>cat==='alle'||catOf(k)===cat).map(k=>{const w=WEAP[k];return row(wepPic(k),w.n,w.help||w.d,bars(k),el('span',{cls:'tag',text:k==='te'?'Gratis':w.c+' sukker for '+w.q}));}))","list(...ks.filter(k=>cat==='alle'||catOf(k)===cat).sort((a,b)=>(WEAP[a].m||0)-(WEAP[b].m||0)||(WEAP[a].lv||0)-(WEAP[b].lv||0)).map(k=>{const w=WEAP[k],n=metaNow().n;if((w.m||0)>n){const q=row(wepPic(k),'Ukendt',`Dukker op, når du har spillet ${w.m} kampe. Du har spillet ${n}.`);q.classList.add('laas');q.dataset.tip='Den findes ikke endnu.';return q;}return row(wepPic(k),w.n,w.help||w.d,bars(k),el('span',{cls:'tag',text:k==='te'?'Gratis':!w.c?'Koster ikke sukker':w.c+' sukker for '+(w.q||1)+(w.lv>1?', fra runde '+w.lv:'')}));}))")
r("'Der er kun kagen. Indtil videre.'","'Der er kun kagen. Indtil videre.'")
r("Den røde bjælke tæller ned.","Den røde linje øverst tæller ned.")
r("'aria-label':'Luk hjælp',on:close","'aria-label':'Luk hjælp',tip:'Luk hjælpen.',on:close")
r("function open(t){held={};popOff();","function open(t){held={};tipOff();")
r("Tryk på Inviter en modstander, og send linket. Den anden åbner det i sin browser. Ingen installation, intet login.","Tryk på Inviter en modstander, og send linket. Ingen installation, intet login.")
# ---- puls
r("document.body.classList","document.body.classList",s.count("document.body.classList"))
r("unpeg();tut=null;ti=-1;C.className='';}popOff();home(dt);return;}","unpeg();tut=null;ti=-1;C.className='';}tipTick();return;}")
r("if(pop&&(T-pop.t>9||pop.ui!==ui))popOff();","tipTick();")
r("if(!tut&&auto()&&ui==='aim')","if(!tut&&!off&&auto()&&ui==='aim')")
r("if(card){if(card.auto&&ui!=='aim')hide();return;}","if(card){if(ui!=='aim')hide();return;}")
r("if(c.k[0]!=='v')shown++;show(c);","shown++;show(c);")
i=s.index("// ---------- forsiden:");j=s.index("return{open,close",i)
s=s[:i]+"""// forklaringen forsvinder, når det, den handler om, er væk eller skifter
function tipTick(){if(tip&&((tip.el?!tip.el.isConnected||!tip.el.offsetWidth:tip.ui!==ui||trans)||(tip.touch&&performance.now()-tip.at>9000)))tipOff();}

// ---------- forsiden: én stille linje ----------
const GYS=['To tepotter. Kun den ene bliver hel.','Den, der sad her før dig, er fejet op.','Der er dækket op til to.','Katten har set, hvordan det ender.','Kagen er fra dengang, de andre boede her.','Døren til kælderen plejer at være lukket.'];
$('gys').textContent=GYS[Math.floor(Math.random()*GYS.length)];

"""+s[j:]
r("return{open,close,tap,popOff,show,tour:tutStart,","return{open,close,tap,popOff:tipOff,tipOff,tipAt,box,show,tour:tutStart,get off(){return off;},")
open(p,'w').write(s)
# ui: aflys tryk/sigte ved langt tryk, gem labNext
p='/home/claude/te/ui.js';s=open(p).read()
r("cv.addEventListener('wheel'","addEventListener('tipvist',()=>{tap=null;drag=null;pinch=null;});\ncv.addEventListener('wheel'")
r("st:G.st,again:G.again,joined:G.joined,","st:G.st,again:G.again,joined:G.joined,labNext:G.labNext,")
r("store.set('solo',{mode:G.mode,","store.set('solo',{labNext:G.labNext,mode:G.mode,")
r("G={mode:o.mode,","G={labNext:o.labNext,mode:o.mode,");r("st:r.st,again:r.again}","st:r.st,again:r.again,labNext:r.labNext}")
open(p,'w').write(s)
