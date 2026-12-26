// ===== LYD (v3): få lyde, dybe lyde, og meget stilhed. Alt syntetiseret, alt egenkomponeret =====
{
const R=Math.random,bus=new WeakMap();
// fælles udgang: kompressor + lav master
function out(c){let b=bus.get(c);if(!b){const k=c.createDynamicsCompressor(),m=c.createGain(),am=c.createGain();k.threshold.value=-20;k.knee.value=14;k.ratio.value=6;k.attack.value=.004;k.release.value=.22;m.gain.value=.5;am.gain.value=1;
  // rummet: en stor tom stue. Ekkoet er selvlavet støj, der dør ud
  const cv=c.createConvolver(),wet=c.createGain(),n=Math.floor(c.sampleRate*2.6),ir=c.createBuffer(2,n,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);let y=0;for(let i=0;i<n;i++){const f=i/n;y+=(R()*2-1-y)*(.5-.42*f);d[i]=y*Math.pow(1-f,3.2)*(i<c.sampleRate*.018?0:1);}}cv.buffer=ir;wet.gain.value=.5;cv.connect(wet).connect(k);m.connect(cv);am.connect(cv);
  am.connect(k);m.connect(k);k.connect(c.destination);b={fx:m,amb:am,k};bus.set(c,b);}return b;}
let nbuf=new WeakMap();
function nb(c){let b=nbuf.get(c);if(!b){b=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;nbuf.set(c,b);}return b;}
const lim=f=>Math.max(12,Math.min(16000,f));
// én tone. o: f,f2,t,d,v,a(ttack),type,lp,lp2,q,vib,vr,to,det,pan. Noderne kobles fra, når tonen er slut
function ton(c,o){const s=c.createOscillator(),g=c.createGain(),t=o.t,d=o.d,a=Math.min(o.a??.006,d*.7),all=[s,g];s.type=o.type||'sine';s.frequency.setValueAtTime(lim(o.f),t);if(o.f2)s.frequency.exponentialRampToValueAtTime(lim(o.f2),t+d);if(o.det)s.detune.value=o.det;
  let l=null;if(o.vib){l=c.createOscillator();const lg=c.createGain();l.frequency.value=o.vr||5;lg.gain.value=o.vib;l.connect(lg).connect(s.detune);l.start(t);l.stop(t+d+.05);all.push(l,lg);}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v),t+a);if(o.hold)g.gain.setValueAtTime(o.v,t+a+o.hold*(d-a));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  let n=s;if(o.lp){const f=c.createBiquadFilter();f.type=o.ft||'lowpass';f.Q.value=o.q||.7;f.frequency.setValueAtTime(lim(o.lp),t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(lim(o.lp2),t+d);n.connect(f);n=f;all.push(f);}
  n.connect(g);let e=g;if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.pan;g.connect(p);e=p;all.push(p);}e.connect(o.to);s.onended=()=>{for(const x of all)try{x.disconnect();}catch(e){}};s.start(t);s.stop(t+d+.05);return s;}
// støj gennem filter
function sus(c,o){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=o.t,d=o.d,a=Math.min(o.a??.004,d*.9),all=[s,f,g];s.buffer=nb(c);s.loop=true;f.type=o.ft||'bandpass';f.Q.value=o.q??1;f.frequency.setValueAtTime(lim(o.f),t);if(o.f2)f.frequency.exponentialRampToValueAtTime(lim(o.f2),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g);let e=g;if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.pan;g.connect(p);e=p;all.push(p);}e.connect(o.to);s.onended=()=>{for(const x of all)try{x.disconnect();}catch(e){}};s.start(t,R()*1.5);s.stop(t+d+.05);}
const mid=n=>440*Math.pow(2,(n-69)/12);

// ---------- instrumenter ----------
const INS={
  daase(L,t,n,v){const f=mid(n)*L.skew(n);L.ton({f,t,d:2.1,v:v*.8});L.ton({f:f*4.02,t,d:.3,v:v*.16});L.sus({f:2600,t,d:.012,v:v*.25,q:4});},
  klaver(L,t,n,v,d=2){for(const e of[-9,8])L.ton({f:mid(n)*L.skew(n),t,d,v:v*.5,type:'triangle',det:e,lp:1300,lp2:260,a:.006});},
  bue(L,t,n,v,d){for(const e of[-9,7])L.ton({f:mid(n)*L.skew(n),t,d,v:v*.5,type:'sawtooth',det:e,lp:620,a:d*.4,hold:.4,vib:7,vr:3.7});},
  klokke(L,t,n,v){const f=mid(n)*L.skew(n);[[1,1,4.6],[2.01,.4,3],[2.76,.3,2],[.5,.7,5]].forEach(q=>L.ton({f:f*q[0],t,d:q[2],v:v*q[1]*.5,a:.004}));},
  glas(L,t,n,v,d=5){const f=mid(n)*L.skew(n);L.ton({f,t,d,v,a:d*.45,vib:6,vr:3.1,pan:R()*1.2-.6});},
  bank(L,t,v,f=62){L.ton({f,f2:f*.55,t,d:.5,v,a:.012});}
};
// ---------- stemninger. Hver returnerer pump(til): planlægger alt frem til tiden "til" ----------
const seq=(L,step,fn)=>{let t=L.t0+1.4,i=0;return til=>{while(t<til){if(t>L.now()-.05)fn(t+R()*.03*L.mad*(1+L.mad),i);t+=typeof step==='function'?step(i):step;i++;}};};
const _=null;
// kagens spilledåse. L.slid 0..1 vokser med spillede kampe: den går langsommere, glemmer toner, går i stå og husker forkert
AMB.kage=L=>{L.dron({f:43.6,type:'triangle',lp:160,v:.05,lfo:.05,ld:.02});L.dron({n:1,f:210,q:.8,v:.02,lfo:.07,ld:.012});const A=[76,_,79,_,81,_,79,76,74,_,72,_,76,_,_,_,69,_,72,_,76,_,74,72,71,_,67,_,72,_,_,_],s=L.slid;let fald=0;
  return seq(L,i=>{const q=i%64;fald=Math.max(0,fald-1);return(.42+s*.12)*(1+(q>24&&q<32?s*(q-24)*.09:0))+(q===63?5+R()*6:q===31?1.6+s*3:0);},(t,i)=>{const q=i%64;if(q>=32&&(Math.floor(i/64)%2||s>.6&&q>44))return;let n=A[q%32];if(!n)return;if(R()<.03+s*.24)return;if(s>.25&&(q===12||q===28))n-=1;if(s>.55&&q%8===4)n+=R()<.4?6:0;if(s>.8&&q<6)n-=12;INS.daase(L,t,n,.06);if(q%16===0)INS.klaver(L,t,q%32?41:45,.05,4);});};
AMB.film=L=>{L.dron({n:1,f:2400,q:.4,v:.008});const M=[60,63,67,_,68,67,63,_,59,62,67,_,65,62,_,_];return seq(L,()=>.52+R()*.05,(t,i)=>{const q=i%32,n=M[q%16];if(q<16&&n)INS.klaver(L,t,n,.06,1.6);if(q%16===0)INS.klaver(L,t,q?36:43,.07,4);});};
AMB.pirat=L=>{L.dron({n:1,f:230,q:.5,ft:'lowpass',v:.06,lfo:.09,ld:.035});const M=[50,53,57,55,52,48,50];return seq(L,()=>3.4+R()*1.6,(t,i)=>{INS.bue(L,t,M[i%7],.05,3.2);if(R()<.4)L.ton({f:84+R()*30,f2:70,t:t+1,d:1.3,v:.06,type:'sawtooth',lp:420,ft:'bandpass',q:9,a:.5,vib:70,vr:9});});};
AMB.kontor=L=>{for(const[f,v]of[[100,.018],[200,.008],[50,.03]])L.dron({f:f*(1+L.mad*.01),type:'sawtooth',lp:f*2.4,v,lfo:.13,ld:v*.3});return seq(L,()=>6+R()*7,(t,i)=>{if(i%3===1)for(const o of[0,1.6])L.ton({f:392*L.skew(1),t:t+o,d:.9,v:.016,type:'triangle',hold:.7,vib:40,vr:14});else if(i%3===2)for(let k=0;k<5;k++)L.sus({f:900+R()*500,t:t+k*.24+R()*.1,d:.03,v:.05,q:3});else INS.bank(L,t,.09,54);});};
AMB.arkade=L=>{L.dron({f:55,type:'square',lp:180,v:.03,lfo:.08,ld:.012});const M=[45,_,52,_,48,_,51,_,45,_,44,_];return seq(L,.34,(t,i)=>{const q=i%48;if(q<12&&M[q])L.ton({f:mid(M[q]+12)*L.skew(3),t,d:.3,v:.03,type:'square',lp:900,a:.01});if(q===30)L.ton({f:mid(69),f2:mid(45),t,d:2.4,v:.014,type:'square',lp:1300});});};
AMB.kaelder=L=>{L.dron({f:41,type:'sawtooth',lp:140,v:.09,lfo:.05,ld:.03});L.dron({n:1,f:190,q:1.2,v:.03,lfo:.04,ld:.02});return seq(L,()=>3+R()*5,(t,i)=>{const p=R()*1.4-.7;if(i%4===3){for(const q of[0,.7])INS.bank(L,t+q,.12,70);}else{L.ton({f:640+R()*300,f2:520,t,d:.16,v:.035,pan:p});if(R()<.25)L.ton({f:92,f2:86,t:t+1,d:3.4,v:.05,type:'triangle',a:1.4});}if(R()<.08+L.mad*.1)L.hvisk(t+2,.025);});};
AMB.hav=L=>{L.dron({n:1,f:170,q:.6,ft:'lowpass',v:.11,lfo:.07,ld:.05});L.dron({f:49,type:'triangle',lp:200,v:.06,lfo:.05,ld:.03});return seq(L,()=>7+R()*8,(t,i)=>{const f=96*(1+R()*.25);L.ton({f,f2:f*1.5,t,d:3.4,v:.05,a:1.4,vib:22,vr:2,type:'triangle'});if(i%2)L.ton({f:f*1.5,f2:f*.7,t:t+3,d:3.6,v:.04,a:.6,vib:24,vr:2.2,type:'triangle'});});};
AMB.mave=L=>{L.dron({n:1,f:120,q:.8,ft:'lowpass',v:.08,lfo:.1,ld:.035});return seq(L,()=>1.7-L.mad*.4,(t,i)=>{L.ton({f:58,f2:33,t,d:.34,v:.17,a:.02});L.ton({f:50,f2:31,t:t+.34,d:.3,v:.1,a:.02});if(i%7===4)L.ton({f:88+R()*30,f2:58,t:t+.7,d:1.9,v:.05,type:'sawtooth',lp:240,ft:'bandpass',q:3,vib:60,vr:4,a:.7});});};
AMB.vhs=L=>{L.dron({f:50,type:'sawtooth',lp:150,v:.05});L.dron({n:1,f:4200,q:.5,ft:'highpass',v:.005,lfo:.3,ld:.003});const ch=[[45,52,60],[41,48,57],[38,45,53],[40,47,56]];return seq(L,6.4,(t,i)=>{for(const n of ch[i%4])L.ton({f:mid(n)*L.skew(n),t,d:6,v:.022,type:'triangle',a:2,det:-6,vib:16+L.mad*40,vr:.5,lp:700});});};
AMB.knogle=L=>{L.dron({n:1,f:330,q:2.2,v:.02,lfo:.05,ld:.014});const M=[57,52,56,45];return seq(L,()=>5+R()*3,(t,i)=>{INS.klokke(L,t,M[i%4],.07);if(R()<.4)for(let k=0;k<3;k++)L.sus({f:620+R()*300,t:t+2.4+k*.32,d:.05,v:.05,q:7});});};
AMB.tegning=L=>{L.dron({n:1,f:900,q:.7,v:.003});return seq(L,()=>2.4+R()*3.6,(t,i)=>{let x=t;const f=800+R()*600;for(let k=0,n=2+R()*4;k<n;k++){const d=.16+R()*.24;L.sus({f:f*(k%2?1.2:1),f2:f*(k%2?.9:1.3),t:x,d,v:.045,a:d*.4,q:1.6});x+=d*1.1;}});};
AMB.spejl=L=>{const M=[57,64,62,69,65,60];return seq(L,4.6,(t,i)=>{INS.glas(L,t,M[i%6]+12,.022,6);INS.glas(L,t+2.3,M[5-i%6],.03,6);});};
AMB.nul=L=>{L.dron({f:36,type:'triangle',v:.05,lfo:.04,ld:.03});return seq(L,()=>11+R()*10,(t,i)=>{if(i%3===1)L.hvisk(t,.018);else if(i%3===2)INS.daase(L,t,76,.014);else INS.bank(L,t,.07,48);});};

function hvisk(c,to,t,v,n=0){let x=t;const p=R()*1.6-.8;for(let k=0,m=n||4+R()*6;k<m;k++){const d=.06+R()*.14,f=[700,1150,1800,2600,3400][Math.floor(R()*5)];sus(c,{f,f2:f*(.8+R()*.5),t:x,d,v:v*(.5+R()*.6),a:d*.35,q:5,to,pan:p});if(R()<.4)sus(c,{f:5600,t:x,d:d*.6,v:v*.35,a:d*.2,q:1.5,to,pan:p});x+=d*(1+R()*.5);}return x-t;}
// styrke pr. verden, så ingen af dem trænger sig på
const LV={kage:.42,film:.5,pirat:.6,kontor:.6,arkade:.5,kaelder:.42,hav:.42,mave:.5,vhs:.45,knogle:.55,tegning:.9,spejl:.8,nul:.6};
class Lag{
  constructor(c,id,mad,lvl=1,slid=0){this.c=c;this.id=id;this.mad=mad;this.slid=slid;this.t0=c.currentTime;this.g=c.createGain();this.g.gain.setValueAtTime(.0001,this.t0);this.g.gain.linearRampToValueAtTime(lvl*(LV[id]||.6),this.t0+4);this.g.connect(out(c).amb);this.d=[];this.drift=R()*9;this.pump=(AMB[id]||AMB.kage)(this);}
  now(){return this.c.currentTime;}
  skew(n){const m=Math.min(1,this.mad*.7+this.slid*.5);return Math.pow(2,((R()-.5)*m*m*95+Math.sin(this.now()*.21+this.drift)*m*38+(n%5-2)*m*13)/1200);} // falskere og falskere
  ton(o){o.to=this.g;ton(this.c,o);}sus(o){o.to=this.g;sus(this.c,o);}hvisk(t,v){hvisk(this.c,this.g,t,v);}
  dron(o){const c=this.c,g=c.createGain(),f=c.createBiquadFilter();g.gain.value=o.v;f.type=o.ft||(o.n?'bandpass':'lowpass');f.Q.value=o.q||.7;f.frequency.value=o.n?o.f:(o.lp||8000);let s;if(o.n){s=c.createBufferSource();s.buffer=nb(c);s.loop=true;}else{s=c.createOscillator();s.type=o.type||'sine';s.frequency.value=o.f;}s.connect(f).connect(g).connect(this.g);s.start();this.d.push([s,f,g]);if(o.lfo){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.lfo;lg.gain.value=o.ld;l.connect(lg).connect(g.gain);l.start();this.d.push([l,lg]);}}
  stop(sec){const t=this.now();this.dead=t+sec+.1;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,sec/4);for(const q of this.d)q[0].stop(t+sec);}
  free(){for(const q of this.d)for(const x of q)try{x.disconnect();}catch(e){}this.g.disconnect();}
}
// ---------- motor ----------
let lag=null,old=[],duck=0,duckL=0,niv=1;
const c0=()=>typeof ac!=='undefined'&&ac&&ac.state==='running'?ac:null;
const stopAll=s=>{if(lag){lag.stop(s);old.push(lag);lag=null;}};
HOOK.frame.push(dt=>{const c=c0();if(!c)return;for(const l of old)if(c.currentTime>l.dead)l.free();old=old.filter(l=>c.currentTime<=l.dead);
  const on=!mute&&G&&V&&G.mode!=='demo'&&!V.st.demo&&ui!=='home';if(!on){stopAll(.5);return;}
  const id=AMB[V.st.world]?V.st.world:'kage',m=clamp((V.st.mad||0)/100,0,1);if(!lag||lag.id!==id){stopAll(2);lag=new Lag(c,id,m,1,clamp((V.st.meta||0)/24,0,1));}
  lag.mad+=(m-lag.mad)*Math.min(1,dt);if(duck>0)duck-=dt;
  // baggrunden holder vejret, mens et skud er i luften
  const mål=duck>0?duckL:ui==='anim'?.3:1;if(mål!==niv){niv=mål;const g=out(c).amb.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(niv,t,niv<1?.12:1.1);}
  lag.pump(c.currentTime+.4);});
HOOK.ev.push(e=>{if(e.k==='event')HOOK.duck(3,.2);});
// stilhed: baggrunden dykker i s sekunder
HOOK.duck=(s,lvl=0)=>{duck=s<.2?0:Math.max(duck,s);duckL=lvl;};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(typeof ac==='undefined'||!ac)return;if(document.hidden){if(lag){lag.stop(.05);old.push(lag);lag=null;}if(ac.state==='running')ac.suspend();}else ac.resume();});

// ---------- lydeffekter: dybe, tørre, få ----------
const fx=(n,f)=>{SFX[n]=({ac:c})=>{const to=out(c).fx,t=c.currentTime+.01;f({T:o=>ton(c,{...o,t:t+(o.t||0),to}),S:o=>sus(c,{...o,t:t+(o.t||0),to}),H:(q,v,n)=>hvisk(c,to,t+q,v,n)});};};
// (telefonens højttaler kan ikke det dybeste, så der er lidt overtone med)
const bump=(T,t,v,f=70,d=.7)=>{T({t,d,v,f,f2:f*.5,a:.01});T({t,d:d*.5,v:v*.3,f:f*2.7,f2:f*1.5,a:.008,type:'triangle'});};
const brum=(T,t,d,v,f)=>{for(const k of[2,3.02])T({t,d,v:v/k*2,a:d*.45,f:f*k,f2:f*k*.97,type:'sawtooth',lp:f*9,vib:8,vr:2.1});};
const knirk=(T,t,d,v,f)=>T({t,d,v,a:d*.3,f,f2:f*1.35,type:'sawtooth',lp:f*5,ft:'bandpass',q:8,vib:120,vr:17});
fx('shift',({T,S})=>{S({d:1.9,v:.3,a:1.7,f:120,f2:900,ft:'lowpass',q:.6});T({d:1.9,v:.2,a:1.7,f:44,f2:88,type:'sawtooth',lp:200});bump(T,2,.75,64,2.4);for(const f of[73.4,77.8,110])T({t:2,d:3,v:.07,f,f2:f*.97,type:'sawtooth',lp:700,lp2:110,a:.02});S({t:2,d:1.6,v:.22,f:700,f2:80,ft:'lowpass',q:.5});});
// gys
fx('gys_optakt',({T,S})=>{brum(T,0,2.6,.04,44);T({d:2.6,v:.26,a:2.1,f:38,f2:46,type:'triangle'});for(const f of[55,58.3])T({d:2.4,v:.05,a:2,f,type:'sawtooth',lp:260});S({d:2.2,v:.05,a:1.9,f:300,f2:700,q:2});});
fx('gys_oejeblik',({T})=>{bump(T,0,.42,52,1.8);for(const f of[233,247,349])T({d:3.6,v:.022,a:1.6,f,f2:f*.985,type:'sawtooth',lp:900,vib:9,vr:2.6});});
fx('gys_dyb',({T,S})=>{T({d:3.4,v:.4,a:1.2,f:47,f2:36,type:'triangle'});S({d:3,v:.12,a:1.2,f:240,f2:90,ft:'lowpass'});knirk(T,1.3,1.2,.14,82);brum(T,0,3.2,.05,47);});
fx('gys_rum',({T})=>{brum(T,0,4,.045,49);T({d:4,v:.2,a:1.6,f:49,f2:46,type:'triangle'});});
fx('gys_lille',({T})=>{T({d:2.2,v:.16,a:.7,f:58,f2:54,type:'triangle'});});
fx('gys_stort',({T,S})=>{bump(T,0,.6,60,2.2);S({d:1.2,v:.16,f:900,f2:120,ft:'lowpass'});});
fx('gys_klip',({T})=>bump(T,0,.3,60,.6));
fx('gys_skridt',({T,S})=>{for(let i=0;i<4;i++){bump(T,i*1.02,.34-i*.04,72,.35);S({t:i*1.02+.03,d:.16,v:.05,f:420,f2:200,q:2});}});
fx('gys_hvisk',({H})=>{H(0,.9,8);});
fx('gys_negle',({S})=>{for(let i=0;i<4;i++)S({t:.35+i*.46,d:.05,v:.95,f:900+i*60,q:5});});
fx('gys_doer',({T,S})=>{knirk(T,1.4,2,.3,96);knirk(T,2.7,.9,.2,118);S({t:5.4,d:.12,v:.2,f:380,q:1.5});bump(T,5.4,.24,84,.4);});
fx('gys_ur',({S,T})=>{for(let i=0;i<6;i++){S({t:i,d:.035,v:.95,f:i%2?760:900,q:6});}bump(T,6,.14,66,1);});
fx('gys_sug',({S})=>{S({d:2,v:.14,a:1.8,f:180,f2:700,q:1.6});});
fx('gys_kaffe',({T})=>{T({d:2.4,v:.24,a:.9,f:52,f2:44,type:'triangle'});});
fx('gys_lys_ud',({T,S})=>{S({d:.05,v:.3,f:700,q:3});T({d:1.7,v:.3,f:98,f2:30,type:'triangle'});});
fx('gys_knas',({S,T})=>{brum(T,0,3,.04,44);for(let i=0;i<7;i++)S({t:.3+i*.19+R()*.09,d:.05,v:.2,f:300+R()*500,q:3});T({d:3,v:.26,a:1.3,f:44,f2:39,type:'triangle'});});
fx('gys_pres',({T,S})=>{S({d:3.2,v:.13,a:1.8,f:200,f2:420,q:1.4});knirk(T,.6,2.2,.24,84);});
fx('doed',({T,S})=>{T({t:.5,d:3.6,v:.34,a:.6,f:55,f2:41,type:'triangle'});for(const f of[110,116.5])T({t:.6,d:3.4,v:.055,a:1,f,f2:f*.94,type:'sawtooth',lp:520,vib:10,vr:2.4});S({t:.7,d:.09,v:.1,f:1900,q:6});});
// hændelser
fx('lys_vaagn',({S,T,H})=>{S({d:1.3,v:.2,a:1,f:240,f2:1100,q:.8});T({d:2.2,v:.28,a:.9,f:46,f2:52,type:'triangle'});knirk(T,.8,.9,.07,72);H(1.1,.08,4);});
fx('voks',({T,S})=>{bump(T,0,.55,88,.7);S({d:.3,v:.26,f:700,f2:140,ft:'lowpass'});});
fx('bus',({T,S})=>{T({d:4.4,v:.42,a:1.9,f:41,f2:49,type:'sawtooth',lp:190,vib:20,vr:9});S({t:.3,d:4,v:.12,a:1.7,f:260,f2:170,q:.6});for(const f of[138,146])T({t:.2,d:1.8,v:.07,a:.2,f,type:'sawtooth',lp:620,hold:.6});knirk(T,2.4,1.1,.05,140);});
fx('bus_ram',({T,S})=>{bump(T,0,.7,76,.9);S({d:.3,v:.3,f:520,f2:110,ft:'lowpass'});});
fx('begravelse',({T})=>{[[0,41,1.3],[1.45,41,1.1],[2.7,44,.6],[3.4,40,2]].forEach(([t,n,d])=>{for(const k of[0,7])T({t,d,v:.1,f:mid(n+k),type:'sawtooth',lp:420,a:.16,hold:.5});});for(let i=0;i<4;i++)bump(T,i*1.4,.28,60,.5);});
fx('spade',({T,S})=>{S({d:.4,v:.3,f:420,f2:190,q:1});bump(T,.06,.42,74,.6);S({t:.6,d:.5,v:.12,f:300,f2:150,ft:'lowpass'});});
fx('sug',({S,T})=>{S({t:.9,d:2.2,v:.3,a:1.5,f:150,f2:620,q:1.1});T({d:3,v:.26,a:1.6,f:40,f2:58,type:'triangle'});knirk(T,.4,1,.06,70);});
fx('bid',({S,T})=>{bump(T,0,.7,66,1.1);for(let i=0;i<4;i++)S({t:i*.06,d:.1,v:.26-i*.05,f:340+R()*600,q:1.6});});
fx('oje',({S,T})=>{S({d:1,v:.2,a:.6,f:190,f2:460,q:3});T({t:.2,d:2,v:.24,a:1.5,f:48,f2:62,type:'triangle'});});
fx('straale',({T})=>{bump(T,0,.5,58,1.4);for(const f of[196,207.6])T({d:1.4,v:.07,f,f2:f*.9,type:'sawtooth',lp:900,lp2:200,a:.03});});
fx('klapper',({S})=>{for(let i=0;i<9;i++)S({t:i*.21+R()*.08,d:.04,v:.8,f:760+R()*340,q:5});});
fx('klap',({S,T})=>{S({d:.05,v:.7,f:640,q:4});bump(T,0,.16,96,.2);});
fx('ryk',({S,T})=>{bump(T,0,.42,62,.6);S({d:.16,v:.16,f:420,f2:240,q:2});});
fx('taxa',({T,S})=>{T({d:3.4,v:.32,a:.8,f:44,f2:51,type:'sawtooth',lp:210,vib:16,vr:7});S({d:3,v:.07,a:.9,f:210,q:.7});});
fx('doer',({T,S})=>{bump(T,0,.42,84,.45);S({d:.09,v:.2,f:380,q:1.4});});
fx('elevator',({T,S})=>{T({d:3.2,v:.18,a:.8,f:58,f2:61,type:'sawtooth',lp:210,vib:12,vr:6});for(let i=0;i<4;i++)S({t:.2+i*.4,d:.06,v:.18,f:500+i*40,q:4});knirk(T,1.1,.9,.05,110);});
fx('ding',({T})=>{T({d:2.8,v:.1,f:523,a:.004});T({d:1.6,v:.04,f:1388});});
fx('tapet',({S,T})=>{for(let i=0;i<5;i++)S({t:i*.28+R()*.06,d:.24,v:.17,a:.05,f:420+R()*600,f2:300,q:1.2});T({d:2.6,v:.26,a:1.2,f:46,f2:54,type:'triangle'});});
fx('tag',({S,T})=>{S({d:.2,v:.24,f:420,f2:220,q:1.6});bump(T,0,.24,80,.5);});
fx('blind',({T,S})=>{brum(T,0,3.6,.05,42);T({d:3.6,v:.34,a:1.4,f:42,f2:37,type:'triangle'});for(let i=0;i<3;i++)S({t:.5+i*.75,d:.5,v:.12,a:.32,f:i%2?300:420,f2:i%2?230:520,q:1.2});});
fx('ekko',({T,S})=>{T({d:3,v:.26,a:1,f:49,type:'triangle'});for(const t of[0,.9])S({t,d:.05,v:.2,f:1000,q:7});});
// prøvekrog til tests
HOOK.lydtest={out,Lag,SFX};
}
