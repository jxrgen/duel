p='/home/claude/te/ui.js';s=open(p).read()
def r(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
# --- input på banen
r("aim.tx=clamp(toWorld(e.clientX,e.clientY).x,130,1270);drag={las:1};}else drag=","drag={las:1,x:e.clientX,y:e.clientY};}else drag=")
r("if(drag.las){aim.tx=","if(drag.las){if(!drag.on&&dist(drag.x,drag.y,e.clientX,e.clientY)<8)return;drag.on=true;aim.tx=")
r("if(l>10&&!drag.on){drag.on=true;if(window.HELP)HELP.popOff();}","if(l>10&&!drag.on){drag.on=true;if(window.HELP)HELP.tipOff();}")
r("const up=e=>{const q=tap;tap=null;","const up=e=>{const q=tap;tap=null;if(q&&drag&&drag.las&&aim&&e.type==='pointerup')aim.tx=clamp(toWorld(e.clientX,e.clientY).x,130,1270);")
# --- knapper, der holdes nede
cut("function hold(id,on,off)","\nhold('mL'","function hold(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button)return;held.fin=e.shiftKey;try{b.setPointerCapture(e.pointerId);}catch(q){}on();});for(const x of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(x,off);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();on();setTimeout(off,90);}});}")
cut("const nud=(k,d)=>","$('fire').onclick","""// ét tryk = 1 trin (Shift: 0,5). Holdes knap eller tast nede, går det jævnt og efterhånden hurtigere
const nud=(k,d)=>{if(!aim)return;const q=k==='a'?'ang':'pow',f=held.fin?.5:1,v=held.fin?Math.round(aim[q]*2)/2:Math.round(aim[q]);aim[q]=clamp(v+d*f,k==='a'?-25:5,k==='a'?205:100);knobs();};
const press=(k,d)=>{if(ui!=='aim')return;nud(k,d);held[k]=d;held[k+'t']=-.28;},release=(k,d)=>{if(d!==undefined&&held[k]!==d)return;if(held[k]&&aim){const q=k==='a'?'ang':'pow';aim[q]=Math.round(aim[q]*2)/2;held[k]=0;knobs();}held[k]=0;};
for(const[id,k,d]of[['aM','a',1],['aP','a',-1],['kM','k',-1],['kP','k',1]]){hold(id,()=>press(k,d),()=>release(k));$(id).dataset.tip={aM:'Drej tuden mod venstre.',aP:'Drej tuden mod højre.',kM:'Mindre kraft: skuddet når kortere.',kP:'Mere kraft: skuddet når længere.'}[id]+' Hold nede for at gå hurtigere. Shift giver halve trin.';}
$('sA').dataset.tip='Vinkel: hvor stejlt tuden peger. 90° er lige op.';$('sK').dataset.tip='Kraft: hvor hårdt der skydes, fra 5 til 100.';
""")
# --- pause
cut("$('bMenu').onclick","\nconst KEY=","""$('bMenu').onclick=()=>{const net=G&&G.mode==='net',s=sheet('Pause'),b=(t,on,cls,tip)=>el('button',{text:t,on,cls:cls||'',tip});snd.click();
  s.append(b('Fortsæt',closeSheet,'red','Tilbage til kagen.'),el('div',{},HELP.box()),labBtn('pause'),
    el('div',{cls:'seg'},b(mute?'Slå lyd til':'Slå lyd fra',e=>{mute=!mute;store.set('mute',mute);closeSheet();},'',mute?'Der er helt stille nu.':'Gør det hele tavst. Det betyder ikke, at der ikke er noget.'),b('Hjælp',()=>help(),'gold','Styring, våben og alt det, du har mødt.')),
    vw<700?el('div',{cls:'seg'},b(overview?'Normalt udsnit':'Se hele banen',()=>{manual=null;zoomSelf=false;overview=!overview;closeSheet();},'','Du kan også knibe med to fingre på banen.'),net?b('Råb noget',()=>$('bSay').onclick(),'','Modstanderen hører det med det samme.'):null):null,
    b('Til forsiden (kampen gemmes)',goHome,'','Kampen bliver, hvor den er. Den venter.'));};""")
# --- tastatur
cut("const KEY=","document.addEventListener('visibilitychange'","""// ---------- tastatur ----------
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
  for(const b of l){if(b===a)continue;const z=b.getBoundingClientRect(),m=h?(d>0?z.left-q.right:q.left-z.right):(d>0?z.top-q.bottom:q.top-z.bottom),gap=h?Math.max(0,z.top-q.bottom,q.top-z.bottom):Math.max(0,z.left-q.right,q.left-z.right),off=h?Math.abs(z.top+z.height/2-q.top-q.height/2):Math.abs(z.left+z.width/2-q.left-q.width/2);if(m<-6)continue;const c=Math.max(0,m)+gap*4+off*.3;if(c<bc){bc=c;best=b;}}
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
""")
r("document.addEventListener('visibilitychange',()=>{if(!document.hidden)","document.addEventListener('visibilitychange',()=>{held={};if(!document.hidden)")
# --- ark
r("function sheet(title,esc=true){sheetEsc=esc;held={};","function sheet(title,esc=true){sheetEsc=esc;held={};if(window.HELP)HELP.tipOff();if(viaKey)setTimeout(()=>{const s=$('sheet'),f=focusables(s);if(!s.hidden&&!labOpen()&&f.length&&!s.contains(document.activeElement))(s.querySelector('input:not([type=checkbox]),.li [aria-pressed=true]')||f.find(b=>!b.matches('.q1'))||f[0]).focus({preventScroll:true});},0);")
r("'aria-label':'Hjælp',on:()=>help(t)}","'aria-label':'Hjælp',tip:'Slå det op i hjælpen.',on:()=>help(t)}")
r("function closeSheet(){","""// ---------- Våbenlaboratoriet (lab.js). Findes det ikke, er der ingen knapper ----------
const hasLab=()=>typeof LAB!=='undefined'&&typeof LAB.open==='function',labOpen=()=>typeof LAB!=='undefined'&&!!(typeof LAB.isOpen==='function'?LAB.isOpen():LAB.isOpen||document.querySelector('#lab:not([hidden])'));
const wName=(k,p)=>k==='lab'&&p&&p.lab&&p.lab.n?p.lab.n:WEAP[k].n;
function saveMe(cfg){me.lab=cfg;store.set('mig',Object.assign({},store.get('mig')||{name:'',pot:me.pot},{lab:cfg}));}
function labBtn(where,o={}){if(!hasLab())return null;const c=el('canvas',{width:104,height:104}),st=o.st||(G&&G.mode!=='demo'?G.st:null),side=o.side??(G&&G.mode==='net'&&link?link.s.side:G&&G.mode==='hot'&&st?st.who:0),cfg=o.cfg||(st&&st.pl[side].lab)||me.lab;ammo(c,'lab');
  const sub={pause:'Ændringen gælder fra næste runde.',shop:o.on?'Dit nye våben er lagt i kurven.':'Byg dit våben om. Det koster ikke sukker.',hjem:'Byg dit eget våben af syre, strøm og dårlige idéer.'}[where]||'Byg dit eget våben.';
  return el('button',{cls:'lab',tip:'Laboratoriet i kælderen. Byg dit våben, og byg det om, så tit du vil. Mere af det ene giver mindre af det andet.',on(){snd.click();LAB.open({where,st,side,cfg,done(q){if(!q)return;if(o.done)o.done(q);else{if(!(G&&G.mode==='hot'&&side===1))saveMe(q);if(st&&G){G.labNext=G.labNext||{};G.labNext[side]=q;save();}}if(where==='pause')$('bMenu').onclick();}});}},c,el('b',{text:'Våbenlaboratoriet'}),el('small',{text:sub}));}
function closeSheet(){""")
r("return[c,el('span',{},el('b',{text:w.n}),","return[c,el('span',{},el('b',{text:w.n},),")
r("Holder hele kampen.","Holder hele kampen.")
r("cls:'it','aria-pressed':String(k===aim.w),on(){","cls:'it',tip:wepTip(k),'aria-pressed':String(k===aim.w),on(){")
r("...item(k,WEAP[k],el('span',{cls:k==='te'","...item(k,k==='lab'?Object.assign({},WEAP.lab,{n:wName(k,p)}):WEAP[k],el('span',{cls:k==='te'")
r("Køb flere i konditoriet mellem runderne, eller hent gaverne på kagen.","Du kan købe flere mellem runderne eller hente kasserne på kagen.")
r("$('wep').onclick=weaponSheet;","$('wep').onclick=weaponSheet;")
r("b.querySelector('span').textContent=w.n;}","}b.querySelector('span').textContent=wName(aim.w,p);")
# --- butik
cut("let shopCat='ups';","\nfunction ready(side,cart)","""let shopCat='ups';
const lockOf=(st,k,side)=>typeof nextUnlock==='function'?nextUnlock(st,k,side):null,lockTxt=n=>!n?'Låst':n.m?`Efter ${n.m} kampe`:'Runde '+n.lv;
const isFree=(st,k)=>typeof avail!=='function'||avail(st,k);
function shop(side){const st=G.st,cart=[],s=sheet(null,false),fresh=(typeof unlocks==='function'?unlocks(st):[]).filter(k=>k!=='lab'&&(WEAP[k]||UPS[k]));shopCat=fresh.length?'nyt':'ups';
  const lx=()=>cart.findIndex(c=>c.startsWith('lab:'));if(G.labNext&&G.labNext[side])cart.push('lab:'+JSON.stringify(G.labNext[side]));
  const draw=top=>{const sc=$('sheet').scrollTop,fo=focusables($('sheet')).indexOf(document.activeElement),p=clone(st.pl[side]);for(const c of cart)if(!c.startsWith('lab:'))buy(p,c);s.replaceChildren();
    const w=st.win,res=w<0?'Uafgjort':G.mode==='hot'?st.pl[w].name+' vandt':w===side?'Runden er din':'Du er i skår',o=st.pl[1-side],L=lx();
    s.append(el('div',{cls:'top'},el('h2',{text:res}),qBtn('vaaben')),
      el('div',{cls:'duo',tip:'I får næsten det samme, uanset hvem der rammer bedst. Taberen får en anelse mere.'},...[side,1-side].map(i=>el('div',{style:'--c:'+SIDE[i]},st.pl[i].name+' · '+st.score[i]+' af '+st.need,el('b',{text:(i===side?p.sugar:st.pl[i].sugar)+' sukker'}),'fik '+(st.pl[i].gain||0)))),
      st.round+1>=((typeof LAB!=='undefined'&&LAB.FROM)||1)?labBtn('shop',{st,side,on:L>=0,cfg:L>=0?JSON.parse(cart[L].slice(4)):null,done(q){const j=lx();if(j>=0)cart.splice(j,1);cart.push('lab:'+JSON.stringify(q));if(!(G.mode==='hot'&&side===1))saveMe(q);draw();}}):null,
      el('div',{cls:'stick'},el('div',{cls:'top'},el('h3',{text:'Butikken'}),el('span',{cls:'sug',tip:'Det, du har at handle for. Resten gemmes til næste gang.',text:p.sugar+' sukker'})),chips([...(fresh.length?[['nyt','Nyt']]:[]),['ups','Opgraderinger'],...CATS.filter(c=>Object.keys(WEAP).some(k=>k!=='te'&&k!=='lab'&&catOf(k)===c[0]))],shopCat,c=>{shopCat=c;draw(1);})));
    const all=shopCat==='nyt'?fresh:shopCat==='ups'?Object.keys(UPS):Object.keys(WEAP).filter(k=>k!=='te'&&k!=='lab'&&catOf(k)===shopCat),rank=k=>!isFree(st,k)?2:fresh.includes(k)?0:1,lv=k=>{const q=lockOf(st,k);return q?(q.m?100+q.m:q.lv):0;},l=el('div',{cls:'li'});
    if(shopCat==='ups')s.append(el('p',{text:'En opgradering holder hele kampen.'}));if(shopCat==='nyt')s.append(el('p',{text:'Låst op til denne runde.'}));
    for(const k of all.slice().sort((a,b)=>rank(a)-rank(b)||lv(a)-lv(b))){const D=WEAP[k]||UPS[k],up=!WEAP[k];
      if(rank(k)===2){const n=lockOf(st,k),hem=n&&n.m,it=item(k,hem?{n:'Ukendt',d:'Den findes ikke endnu.'}:D,el('span',{cls:'q',text:lockTxt(n)}));if(it[1].querySelector('.bars'))it[1].querySelector('.bars').remove();l.append(el('div',{cls:'it laas',tip:n&&n.m?`Dukker op, når du har spillet ${n.m} kampe. Du har spillet ${st.meta||0}.`:`${D.n} kan købes fra runde ${n?n.lv:'?'}.`},...it));continue;}
      const c=price(p,k),stop=!(c<Infinity),nl=up?lockOf(Object.assign({},st,{pl:st.pl.map((q,i)=>i===side?p:q)}),k,side):null,have=up?'Trin '+(p.up[k]||0)+' af '+D.max:(p.inv[k]?'Du har '+p.inv[k]:''),n=up?1:typeof qty==='function'?qty(p,k):D.q;
      const b=el('button',{'aria-label':stop?'Kan ikke købes nu':'Køb '+D.n+' for '+c+' sukker',on(){cart.push(k);snd.coin();draw();}},...(stop?[nl?lockTxt(nl):'Fuldt']:[n>1?'Køb '+n:'Køb',el('b',{text:c})]));b.disabled=stop||p.sugar<c;
      const it=item(k,D,b);if(fresh.includes(k))it[1].firstChild.prepend(el('span',{cls:'nyt',text:'Ny'}));if(have)it[1].append(el('small',{text:have,cls:'own'}));
      l.append(el('div',{cls:'it',tip:D.d+(stop?(nl?` Næste trin kan købes fra runde ${nl.lv}.`:up?' Du har det hele.':' Du kan ikke bære flere af dem.'):p.sugar<c?` Du mangler ${c-p.sugar} sukker.`:` Koster ${c} sukker.`)},...it));}
    s.append(l);
    const un=el('button',{cls:'s',text:'Fortryd',tip:'Læg det sidste tilbage på hylden.',on(){const q=cart.pop();if(q&&q.startsWith('lab:')&&G.labNext)delete G.labNext[side];draw();}});un.disabled=!cart.length;
    s.append(el('div',{cls:'foot'},un,el('button',{cls:'red',tip:'Luk butikken. Derefter kan du ikke fortryde.',text:'Klar til runde '+(st.round+1),on(){if(G.labNext)delete G.labNext[side];ready(side,cart);}})));$('sheet').scrollTop=top?Math.min(sc,s.querySelector('.stick').offsetTop-12):sc;
    if(viaKey&&fo>=0){const f=focusables($('sheet'));(f[Math.min(fo,f.length-1)]||f[0]).focus({preventScroll:true});}};draw();}""")
r("function shopFlow(){ui='shop';","function shopFlow(){ui='shop';")
r("text:'Venter på at '+o.name+' handler færdig ...'","text:'Venter på, at '+o.name+' bliver færdig.'")
r("' skænker sejrsteen!':'Skår bringer lykke'","' er den eneste hele':'Fejet op og glemt'")
# --- opsætning
r("'Vælg din tepotte'","'Vælg din tepotte'")
r("En duel på en kage. Vælg en tepotte, så går det løs.","Nogen vil have dig i skår. Vælg en tepotte, og sæt dig til bords.")
r("d.append(el('button',{'aria-pressed':String(k===sel),","d.append(el('button',{tip:POTS[k].d+'. Får '+WEAP[POTS[k].sig].n+' i hver runde.','aria-pressed':String(k===sel),")
r("'Starter hver runde med '+WEAP[POTS[k].sig].n.toLowerCase()","'Får hver runde: '+WEAP[POTS[k].sig].n")
r("el('small',{style:'font-weight:700',","el('small',{style:'font-weight:800',")
r("[[2,'2 runder'],[3,'3 runder'],[4,'4 runder']],need,v=>need=v)","[[2,'2 runder'],[3,'3 runder'],[4,'4 runder']],need,v=>need=v,'Den, der først vinder så mange runder, vinder kampen. De sære steder dukker først op i runde 3.')")
r("[[0,'Lunken'],[1,'Varm'],[2,'Kogende']],lvl,v=>lvl=v)","[[0,'Lunken'],[1,'Varm'],[2,'Kogende']],lvl,v=>lvl=v,'Hvor godt computeren sigter.')")
r("function seg(opts,val,cb){const d=el('div',{cls:'seg'});","function seg(opts,val,cb,tip){const d=el('div',{cls:'seg'});if(tip)d.dataset.tip=tip;")
r("placeholder:'Skriv et navn',autocomplete:'off'","placeholder:'Skriv et navn',autocomplete:'off',tip:'Det navn, der står på dig. Højst 14 tegn.'")
cut("function second(need){","\nfunction begin()","""function second(need){let pot=me.pot==='earl'?'chai':'earl',lab=store.get('lab2');const s=sheet('Spiller 2: vælg tepotte'),[box,inp]=nameBox('Navn',"");
  const lb=()=>labBtn('hjem',{st:null,side:1,cfg:lab,done(q){lab=q;store.set('lab2',q);}});
  s.append(box,potPick(pot,k=>pot=k),lb()||'',el('div',{cls:'foot'},el('button',{cls:'red',text:'Start',on(){G={mode:'hot',need,st:newMatch(seed(),me,{name:cleanName(inp.value,POTS[pot].n.split(' ').pop()),pot,lab},need,metaNow())};begin();}})));}""")
r("botThink","botThink",s.count("botThink"))
r("function homeBtn(){","function homeBtn(){$('hLab').hidden=!hasLab();$('hHelp').parentNode.style.gridTemplateColumns=hasLab()?'':'1fr';if(!$('hBox').firstChild)$('hBox').append(HELP.box());")
r("$('hNet').onclick=","$('hLab').onclick=()=>{snd.click();LAB.open({where:'hjem',st:null,side:0,cfg:me.lab,done(q){if(q)saveMe(q);}});};$('hNet').onclick=")
r("text:me.name+' udfordrer dig til duel på en kage'","text:me.name+' vil have dig i skår'")
r("Modstanderen åbner linket i sin browser og er med. Intet login, ingen installation.","Den, der åbner linket, bliver din modstander. Intet login, ingen installation.")
r("labNext","labNext",s.count("labNext"))
r("me={lab:me.lab,name:cleanName","me={lab:me.lab,name:cleanName")
open(p,'w').write(s)
