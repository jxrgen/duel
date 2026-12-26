// Regeltest uden browser: node test/ens.js [antal ture=40] [frø=1] [meta=50]
// Spiller tilfældige ture med alle våben, verdener og hændelser og tjekker: samme resultat hver gang (bit for bit), med og uden visning;
// ingen Math.random/sin/Date i regler; ingen dør uden for skud; ture < 4500 ticks; højst ~25 ops; intet NaN; tilstanden overlever JSON.
const path=require('path'),c=require(path.join(process.env.TE||path.join(__dirname,'..'),'load.js'));
const N=+process.argv[2]||40,SEED=+process.argv[3]||1,META=+(process.argv[4]??50),WD=process.env.VERDEN;
const R={rng:SEED},r=()=>c.rnd(R),pick=a=>a[Math.floor(r()*a.length)];
const fejl={},husk=(k,t)=>{const f=fejl[k]=fejl[k]||{n:0,eks:t};f.n++;};
// forbudte funktioner i regler
let vagt=null;for(const f of ['random','sin','cos','tan','atan','atan2','pow','exp','log','hypot']){const g=Math[f];Math[f]=function(...a){if(vagt){const l=(new Error().stack.split('\n')[2]||'').trim().slice(0,90);husk('FORBUDT Math.'+f,vagt+' '+l);}return g.apply(this,a);};}
const dn=Date.now;Date.now=function(){if(vagt)husk('FORBUDT Date.now',vagt);return dn();};
function forskel(a,b,p=''){if(typeof a!=='object'||typeof b!=='object'||!a||!b)return a===b?null:p+': '+JSON.stringify(a)+' / '+JSON.stringify(b);for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=forskel(a[k],b[k],p+'.'+k);if(d)return d;}return null;}
function nan(o,p=''){if(typeof o==='number')return Number.isFinite(o)?null:p;if(o===undefined)return null;if(o&&typeof o==='object')for(const k in o){const q=nan(o[k],p+'.'+k);if(q)return q;}return null;}
function koer(st,act,live){const w=new c.World(st,live),t0=dn();w.start(c.clone(act));let n=0,doed=null;while(!w.done&&n++<6000){const f=w.phase,for_=w.st.pl.map(p=>p.hp);w.step();if(live)w.evs=[];w.st.pl.forEach((p,i)=>{if(p.hp<=0&&for_[i]>0&&f!=='act'&&!doed)doed=[f,i,p.y>w.st.coffee?'druknet':'direkte'];});}
  return{st:w.st,n,ms:dn()-t0,doed,done:w.done};}
// tilfældigt (også ulovligt) laboratoriedesign; reglerne skal gøre det lovligt
const L=c.LAB;function lab(){const q={n:pick(['<b>x','Æble!','',null,'a'.repeat(50)])};for(const k of L.KEYS)if(r()<.5)q[k]=pick([-5,0,1,2,3,4,5,40,84,999,NaN,'9',null,1e9]);let d;try{d=L.clean(q,META);}catch(e){husk('LAB.clean fejler',JSON.stringify(q)+' '+e);return L.PRE[0];}
  if(JSON.stringify(L.clean(d,META))!==JSON.stringify(d))husk('LAB.clean IKKE STABIL',JSON.stringify(d));if(!(L.total(d)>=L.FLOOR))husk('LAB under mindste skade',JSON.stringify(d)+' '+L.total(d));if(!(L.total(d)<200))husk('LAB over 200 skade',JSON.stringify(d)+' '+L.total(d));return d;}
const ids=Object.keys(c.WORLDS).filter(k=>k!=='kage'),ws=Object.keys(c.WEAP),es=Object.keys(c.EVENTS).concat(['ske','pote','baer']);
let wi=Math.floor(r()*ids.length),ki=Math.floor(r()*ws.length),ei=Math.floor(r()*es.length);
const set={v:new Set,k:new Set,e:new Set};let maksN=0,maksOps=0,sumOps=0,maksMs=0,st=null,kampe=0,runder=0;const T0=dn();
function ny(){kampe++;const ks=Object.keys(c.POTS),vis={};for(const w of ids)vis[w]=Math.floor(r()*7);const pl=n=>({name:n,pot:pick(ks)});st=c.newMatch(Math.floor(r()*2e9),pl('a'),pl('b'),9,{n:META,vis});st.round=4;}
ny();
for(let t=0;t<N;t++){
  if(st.phase==='over')ny();
  if(st.phase==='shop'){runder++;const l=[0,1].map(i=>c.botShop(st,i,r).concat(L&&r()<.6?['lab:'+JSON.stringify(lab())]:[],r()<.2?['lab:{øv','findesikke','lab:null']:[])),a=c.clone(st),b=c.clone(st);c.setReady(a,0,l[0]);c.setReady(a,1,l[1]);c.setReady(b,1,l[1]);c.setReady(b,0,l[0]);const d=forskel(a,b);if(d)husk('BUTIK: rækkefølge ændrer tilstand',d);st=a;}
  // verden, hændelse og våben gennemgås på skift
  let id=WD||ids[wi++%ids.length];if(st.world!==id){const w=new c.World(st);vagt='enter '+id;if(st.world!=='kage')w.rule('leave');w.toWorld(id);vagt=null;st=c.cleanState(w);st.wleft=3;}
  const e=es[ei++%es.length];if(c.EVENTS[e]){const w=new c.World(st);vagt='make '+e;const q=c.EVENTS[e].make(w);vagt=null;st=c.cleanState(w);st.ev=Object.assign({k:e,in:0},q);}else st.ev=Object.assign({k:e,in:0},e==='ske'?{x:st.pl[0].x}:e==='pote'?{dir:1}:{xs:[400,700,1000]});
  const k=L&&r()<.15?'lab':ws[ki++%ws.length];if(L)st.pl[st.who].lab=lab();st.pl[st.who].inv[k]=(st.pl[st.who].inv[k]||0)+1;for(const p of st.pl)if(p.hp<35)p.hp=60;
  const ret=st.pl[st.who].x<st.pl[1-st.who].x,act={k,ang:Math.round((ret?25+r()*65:90+r()*65)*10)/10,pow:Math.round((35+r()*60)*10)/10};if(c.WEAP[k].target)act.tx=Math.round(200+r()*1000);
  const hvor=`tur${t} ${id} b${(st.vis||{})[id]} ${k}${k==='lab'?JSON.stringify(st.pl[st.who].lab):''} ev:${e} v${act.ang} s${act.pow}`;set.v.add(id);set.k.add(k);set.e.add(e);const ops0=st.ops.length,json=JSON.stringify(st);
  try{vagt=hvor;const a=koer(st,act,false);vagt=null;const b=koer(JSON.parse(json),act,true);
    // samme tur igen efter at andre verdener har kørt (afslører tilstand gemt uden for st)
    const x=koer(JSON.parse(json),act,false);
    if(JSON.stringify(st)!==json)husk('INDDATA ændret af simulationen',hvor);
    for(const[q,n]of[[b,'med visning'],[x,'gentaget']]){const d=forskel(a.st,q.st);if(d)husk('IKKE ENS ('+n+')',hvor+' '+d);}
    const j=forskel(a.st,JSON.parse(JSON.stringify(a.st)));if(j&&!/undefined/.test(j))husk('TÅLER IKKE JSON',hvor+' '+j);const q=nan(a.st);if(q)husk('NaN/uendelig i tilstand',hvor+' '+q);
    if(a.doed)husk('DØR UDEN FOR SKUD ('+a.doed[2]+', '+a.doed[0]+')',hvor+' spiller '+a.doed[1]);if(!a.done||a.n>=4500)husk('FOR LANG TUR',hvor+' '+a.n);
    if(a.st.phase!=='play'&&!a.st.pl.some(p=>p.hp<=0))husk('RUNDE SLUT UDEN DØD',hvor);if(a.st.phase==='play'&&a.st.pl.some(p=>!(p.hp>0)))husk('DØD SPILLER VED TURSTART',hvor);
    if(a.n>900)husk('lang tur (>900 ticks = 21 s ved fart 0,7)',hvor+' '+a.n);const o=a.st.ops.length-ops0;sumOps+=Math.max(0,o);if(o>40)husk('mange ops i én tur (>40)',hvor+' '+o);
    maksN=Math.max(maksN,a.n);maksOps=Math.max(maksOps,o);maksMs=Math.max(maksMs,a.ms);st=a.st;
  }catch(err){vagt=null;husk('UNDTAGELSE',hvor+' '+(err.stack||err).toString().split('\n').slice(0,3).join(' | '));ny();}
}
console.log(`${N} ture, ${kampe} kampe, ${runder} butikker, ${dn()-T0} ms. verdener ${set.v.size}/${ids.length}, våben ${set.k.size}/${ws.length}, hændelser ${set.e.size}/${es.length}`);
console.log(`længste tur ${maksN} ticks (${(maksN/42).toFixed(0)} s på skærmen), ops pr. tur snit ${(sumOps/N).toFixed(1)} maks ${maksOps}, tungeste regning ${maksMs} ms`);
const F=Object.entries(fejl);if(!F.length)console.log('ALT OK');for(const[k,f]of F.sort((a,b)=>b[1].n-a[1].n))console.log(`${f.n} x ${k}\n     fx ${f.eks}`);
process.exit(F.some(([k])=>k===k.toUpperCase()||/^(IKKE|DØ|FOR|UND|NaN|BUTIK|INDD|TÅL|RUN)/.test(k))?1:0);
