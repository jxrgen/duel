// ===== LYD: baggrundsstemning pr. verden, gyserlyde og hændelseslyde. Alt syntetiseret, alt egenkomponeret =====
{
const R=Math.random,bus=new WeakMap();
// fælles udgang: kompressor + lav master
function out(c){let b=bus.get(c);if(!b){const k=c.createDynamicsCompressor(),m=c.createGain(),am=c.createGain();k.threshold.value=-20;k.knee.value=14;k.ratio.value=6;k.attack.value=.004;k.release.value=.22;m.gain.value=.62;am.gain.value=1;am.connect(k);m.connect(k);k.connect(c.destination);b={fx:m,amb:am,k};bus.set(c,b);}return b;}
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
  daase(L,t,n,v){const f=mid(n)*L.skew(n);L.ton({f,t,d:1.5,v:v*.8});L.ton({f:f*4.02,t,d:.35,v:v*.22});L.ton({f:f*6.1,t,d:.12,v:v*.12});},
  klaver(L,t,n,v,d=1.1){for(const e of[-9,8])L.ton({f:mid(n)*L.skew(n),t,d,v:v*.5,type:'triangle',det:e,lp:2600,lp2:500,a:.003});L.sus({f:2400,t,d:.025,v:v*.35});},
  harm(L,t,n,v,d){for(const e of[-11,0,12])L.ton({f:mid(n)*L.skew(n),t,d,v:v*.3,type:'sawtooth',det:e,lp:1500,a:.09,hold:.7,vib:5,vr:5.4});},
  firk(L,t,n,v,d=.13){L.ton({f:mid(n)*L.skew(n),t,d,v,type:'square',lp:3600,a:.002,hold:.6});},
  klokke(L,t,n,v){const f=mid(n)*L.skew(n);[[1,1,3.6],[2.01,.5,2.6],[2.76,.4,1.8],[5.4,.2,.8],[.5,.5,4]].forEach(q=>L.ton({f:f*q[0],t,d:q[2],v:v*q[1]*.55,a:.003}));},
  glas(L,t,n,v,d=3.4){const f=mid(n)*L.skew(n);L.ton({f,t,d,v:v*.8,a:d*.4,vib:7,vr:4.2,pan:R()*1.4-.7});L.ton({f:f*2.003,t,d,v:v*.2,a:d*.5,vib:9,vr:5,pan:R()*1.4-.7});}
};
// ---------- stemninger. Hver returnerer pump(til): planlægger alt frem til tiden "til" ----------
// L.t0 = start, L.mad 0-1, L.dron(...) = vedvarende lyd, der stoppes sammen med laget
const seq=(L,step,fn)=>{let t=L.t0+.12,i=0;return til=>{while(t<til){if(t>L.now()-.05)fn(t+R()*.03*L.mad*(1+L.mad),i);t+=typeof step==='function'?step(i):step*(1+L.mad*.18*Math.sin(i*.41));i++;}};};
const _=null;
AMB.kage=L=>{const A=[76,_,79,_,81,79,76,_,74,_,72,74,76,_,_,_,69,_,72,_,76,74,72,_,71,_,67,71,72,_,_,_],B=[_,76,77,_,81,_,79,76,74,_,77,76,71,_,_,68,69,_,76,_,75,76,75,_,71,74,72,_,69,_,_,_],bas=[45,_,52,_,48,_,52,_,43,_,50,_,41,_,40,_];
  return seq(L,.27,(t,i)=>{const p=Math.floor(i/64)%3,q=i%64;if(p===2&&q>40&&L.mad<.5)return;const n=(q<32?A:B)[q%32];if(n&&R()>.04+L.mad*.14)INS.daase(L,t,n+(R()<L.mad*.14?(R()<.5?1:-1):0),.075);if(q%2===0&&bas[(q/2)%16])INS.daase(L,t,bas[(q/2)%16]+12,.05);if(R()<.02+L.mad*.03)L.sus({f:3400,t,d:.02,v:.05,q:4});});};
AMB.film=L=>{L.dron({n:1,f:4200,q:.4,ft:'highpass',v:.006});const M=[72,75,79,_,80,79,75,72,71,74,79,_,77,74,71,67,72,75,79,84,82,80,79,_,77,80,75,79,74,_,72,_],ch=[[48,60,63],[44,60,63],[43,59,65],[43,55,62],[48,60,63],[41,60,65],[43,59,62],[48,55,63]];
  return seq(L,.2,(t,i)=>{const q=i%64,n=M[q%32];if(n&&!(q>31&&q%4===3))INS.klaver(L,t,n+(R()<L.mad*.16?1:0),.06,.5);const c=ch[Math.floor(q/4)%8];if(q%4===0)INS.klaver(L,t,c[0],.065,.5);if(q%4===2){INS.klaver(L,t,c[1],.035,.22);INS.klaver(L,t,c[2],.035,.22);}if(R()<.12)L.sus({f:1800+R()*4000,t,d:.012,v:.05,q:2});});};
AMB.pirat=L=>{L.dron({n:1,f:420,q:.5,ft:'lowpass',v:.035,lfo:.11,ld:.02});const M=[[62,3],[65,1],[69,2],[67,1],[65,1],[64,3],[60,1],[64,4],[62,2],[65,2],[70,3],[69,1],[67,2],[64,2],[62,4]],U=.29;let k=0;
  return seq(L,()=>{const d=M[(k++)%M.length][1]*U*(1+L.mad*.12);return d;},(t,i)=>{const[n,l]=M[i%M.length];INS.harm(L,t,n+(R()<L.mad*.12?-1:0),.05,l*U*.96);if(i%2===0){INS.harm(L,t,i%8<4?50:48,.035,U*.8);}if(R()<.13)L.ton({f:170+R()*90,f2:120+R()*180,t,d:.5+R()*.5,v:.05,type:'sawtooth',lp:900,ft:'bandpass',q:9,a:.1,vib:90,vr:13});});};
AMB.kontor=L=>{for(const[f,v]of[[100,.02],[200,.012],[400,.006],[1200,.0022]])L.dron({f:f*(1+L.mad*.01),type:'sawtooth',lp:f*3,v,lfo:.31,ld:v*.25});
  return seq(L,1.9,(t,i)=>{const m=i%9;if(m===2||m===3)for(let k=0;k<11;k++)L.sus({f:1400+(k%3)*500,t:t+k*.15,d:.1,v:.045,q:3});if(m===3)L.sus({f:700,f2:300,t:t+1.65,d:.35,v:.05,q:1});if(m===6)for(const o of[0,.4])L.ton({f:mid(76)*L.skew(1),t:t+o,d:.32,v:.022,type:'triangle',hold:.7,vib:60,vr:19});if(R()<.4)for(let k=0;k<4+R()*6;k++)L.sus({f:2600+R()*900,t:t+k*.11+R()*.05,d:.018,v:.045,q:3});if(R()<L.mad*.5)L.ton({f:300,f2:180,t:t+.6,d:1.1,v:.02,type:'sawtooth',lp:700,ft:'bandpass',q:5,a:.3,vib:40,vr:3});});};
AMB.arkade=L=>{const M=[57,69,60,72,64,76,60,72,55,67,59,71,62,74,59,71,53,65,57,69,60,72,57,69,52,64,56,68,59,71,64,76],S=[_,_,81,_,79,_,76,_,_,_,74,76,_,79,_,_,_,_,77,_,76,_,72,_,71,_,68,_,71,_,_,_];
  return seq(L,.125,(t,i)=>{const q=i%32;INS.firk(L,t,M[q]+(R()<L.mad*.1?6:0),.017);if(S[q]&&Math.floor(i/64)%2)INS.firk(L,t,S[q],.022,.2);if(q%4===0)L.ton({f:mid(M[q&~7]-12),t,d:.2,v:.055,type:'triangle'});if(q%8===4)L.sus({f:5000,t,d:.06,v:.03,ft:'highpass'});});};
AMB.kaelder=L=>{L.dron({f:55,type:'sawtooth',lp:260,v:.05,lfo:.07,ld:.018});L.dron({f:82.8+L.mad*3,type:'sawtooth',lp:300,v:.032,lfo:.11,ld:.012});L.dron({n:1,f:240,q:1.4,v:.03,lfo:.05,ld:.018});
  return seq(L,()=>.7+R()*1.5,(t,i)=>{const f=900+R()*1100,p=R()*1.6-.8;for(let k=0;k<3;k++)L.ton({f:f*(1+k*.01),f2:f*1.5,t:t+k*.17,d:.09,v:.05/(1+k*1.6),pan:p*(1-k*.6)});if(R()<.1+L.mad*.12)L.hvisk(t+.4,.03);if(R()<.08)L.ton({f:98,f2:92,t,d:2.6,v:.05,type:'triangle',a:1});if(i%11===10)for(const q of[0,.18])L.ton({f:95,f2:45,t:t+q,d:.3,v:.12});});};
AMB.hav=L=>{L.dron({n:1,f:300,q:.6,ft:'lowpass',v:.07,lfo:.09,ld:.035});L.dron({f:73,type:'triangle',lp:400,v:.05,lfo:.06,ld:.02});
  return seq(L,()=>.35+R()*.9,(t,i)=>{for(let k=0,n=1+R()*4;k<n;k++){const f=180+R()*420;L.ton({f,f2:f*2.4,t:t+k*.08,d:.09+R()*.07,v:.045,a:.02,pan:R()-.5});}if(i%13===7){const f=170*(1+R()*.3);L.ton({f,f2:f*1.7,t,d:1.7,v:.055,a:.6,vib:30,vr:3,type:'triangle'});L.ton({f:f*1.7,f2:f*.8,t:t+1.6,d:2,v:.045,a:.2,vib:30+L.mad*60,vr:3.4,type:'triangle'});}});};
AMB.mave=L=>{L.dron({n:1,f:180,q:.8,ft:'lowpass',v:.06,lfo:.13,ld:.03});
  return seq(L,()=>1.05-L.mad*.4,(t,i)=>{for(const[d,v,f]of[[0,.2,78],[.24,.14,66]]){L.ton({f,f2:36,t:t+d,d:.22,v});L.ton({f:f*3,f2:80,t:t+d,d:.09,v:v*.35,type:'triangle'});}if(R()<.3){const f=130+R()*120;L.ton({f,f2:f*(.5+R()),t:t+.5,d:.5+R()*.5,v:.055,type:'sawtooth',lp:480,ft:'bandpass',q:4,vib:220,vr:9+R()*8,a:.1});}if(R()<.14)L.sus({f:300,f2:1100,t:t+.4,d:.35,v:.05,q:4});});};
AMB.vhs=L=>{const b=L.dron({f:100,type:'sawtooth',lp:420,v:.028});L.dron({f:50,type:'triangle',v:.05});L.dron({n:1,f:5200,q:.5,ft:'highpass',v:.008,lfo:.6,ld:.004});const ch=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]];
  return seq(L,2.6,(t,i)=>{for(const n of ch[i%4])for(const e of[-8,7])L.ton({f:mid(n)*L.skew(n),t,d:3,v:.016,type:'triangle',a:.5,det:e,vib:14+L.mad*46,vr:.7});if(R()<.2+L.mad*.2)L.sus({f:900,f2:4200,t:t+R(),d:.16,v:.035,q:.8});});};
AMB.knogle=L=>{L.dron({n:1,f:520,q:2.4,v:.018,lfo:.08,ld:.012});const M=[57,_,64,60,_,63,_,_,56,_,63,59,_,57,_,_];return seq(L,.86,(t,i)=>{const n=M[i%16];if(n)INS.klokke(L,t,n+(R()<L.mad*.12?1:0),.055);if(i%4===3||R()<L.mad*.2)for(let k=0;k<3+R()*4;k++){const f=700+R()*900;L.ton({f,f2:f*.8,t:t+k*.075,d:.05,v:.045,type:'triangle',lp:f,ft:'bandpass',q:6,pan:R()-.5});}});};
AMB.tegning=L=>{L.dron({n:1,f:2600,q:.7,v:.0025});return seq(L,()=>.5+R()*1.1,(t,i)=>{let x=t;const f=1500+R()*1300;for(let k=0,n=2+R()*6;k<n;k++){const d=.07+R()*.13;L.sus({f:f*(k%2?1.25:1),f2:f*(k%2?.9:1.35),t:x,d,v:.05,a:d*.4,q:1.6});x+=d*1.05;}if(i%5===2)INS.daase(L,t,[72,74,76,79,81][Math.floor(R()*5)],.035);if(R()<.07+L.mad*.1){L.ton({f:2300,f2:3100,t,d:.35,v:.012,type:'sawtooth',lp:3500,a:.05,vib:80,vr:37});}});};
AMB.spejl=L=>{const M=[69,76,74,81,77,72,79,71];return seq(L,1.7,(t,i)=>{const n=M[i%8],m=M[7-i%8];INS.glas(L,t,n,.036);INS.glas(L,t+.55,m-12,.03);if(L.mad>.3)L.ton({f:mid(n)*1.0+7*L.mad,t,d:3,v:.012,a:1.4});if(R()<.18)INS.klokke(L,t+.8,n+12,.012);});};
AMB.nul=L=>{L.dron({f:41,type:'triangle',v:.022,lfo:.05,ld:.012});L.dron({f:3520,v:.0011,lfo:.07,ld:.0009});return seq(L,()=>5+R()*5,(t,i)=>{if(i%3===1)L.hvisk(t,.022);else if(i%3===2)INS.daase(L,t,76+(R()<.5?0:1),.02);else L.ton({f:60,f2:38,t,d:1.8,v:.06,a:.02});});};

function hvisk(c,to,t,v,n=0){let x=t;const p=R()*1.6-.8;for(let k=0,m=n||4+R()*6;k<m;k++){const d=.06+R()*.14,f=[700,1150,1800,2600,3400][Math.floor(R()*5)];sus(c,{f,f2:f*(.8+R()*.5),t:x,d,v:v*(.5+R()*.6),a:d*.35,q:5,to,pan:p});if(R()<.4)sus(c,{f:5600,t:x,d:d*.6,v:v*.35,a:d*.2,q:1.5,to,pan:p});x+=d*(1+R()*.5);}return x-t;}
// styrke pr. verden, så ingen af dem trænger sig på
const LV={kage:.42,film:.62,pirat:.8,kontor:.8,arkade:.62,kaelder:.42,hav:.42,mave:.55,vhs:.4,knogle:.8,tegning:1.9,spejl:1,nul:.6};
class Lag{
  constructor(c,id,mad,lvl=1){this.c=c;this.id=id;this.mad=mad;this.t0=c.currentTime;this.g=c.createGain();this.g.gain.setValueAtTime(.0001,this.t0);this.g.gain.linearRampToValueAtTime(lvl*(LV[id]||.6),this.t0+2.2);this.g.connect(out(c).amb);this.d=[];this.drift=R()*9;this.pump=(AMB[id]||AMB.kage)(this);}
  now(){return this.c.currentTime;}
  skew(n){const m=this.mad;return Math.pow(2,((R()-.5)*m*m*95+Math.sin(this.now()*.21+this.drift)*m*38+(n%5-2)*m*13)/1200);} // falskere og falskere
  ton(o){o.to=this.g;ton(this.c,o);}sus(o){o.to=this.g;sus(this.c,o);}hvisk(t,v){hvisk(this.c,this.g,t,v);}
  dron(o){const c=this.c,g=c.createGain(),f=c.createBiquadFilter();g.gain.value=o.v;f.type=o.ft||(o.n?'bandpass':'lowpass');f.Q.value=o.q||.7;f.frequency.value=o.n?o.f:(o.lp||8000);let s;if(o.n){s=c.createBufferSource();s.buffer=nb(c);s.loop=true;}else{s=c.createOscillator();s.type=o.type||'sine';s.frequency.value=o.f;}s.connect(f).connect(g).connect(this.g);s.start();this.d.push([s,f,g]);if(o.lfo){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.lfo;lg.gain.value=o.ld;l.connect(lg).connect(g.gain);l.start();this.d.push([l,lg]);}}
  stop(sec){const t=this.now();this.dead=t+sec+.1;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(0,t,sec/4);for(const q of this.d)q[0].stop(t+sec);}
  free(){for(const q of this.d)for(const x of q)try{x.disconnect();}catch(e){}this.g.disconnect();}
}
// ---------- motor ----------
let lag=null,old=[],duck=0,uro=12;
const c0=()=>typeof ac!=='undefined'&&ac&&ac.state==='running'?ac:null;
const stopAll=s=>{if(lag){lag.stop(s);old.push(lag);lag=null;}};
HOOK.frame.push(dt=>{const c=c0();if(!c)return;for(const l of old)if(c.currentTime>l.dead)l.free();old=old.filter(l=>c.currentTime<=l.dead);
  const on=!mute&&G&&V&&G.mode!=='demo'&&ui!=='home';if(!on){stopAll(.5);return;}
  const id=AMB[V.st.world]?V.st.world:'kage',m=clamp((V.st.mad||0)/100,0,1);if(!lag||lag.id!==id){stopAll(1.6);lag=new Lag(c,id,m);}
  lag.mad+=(m-lag.mad)*Math.min(1,dt);if(duck>0){duck-=dt;if(duck<=0)out(c).amb.gain.setTargetAtTime(1,c.currentTime,.7);}
  lag.pump(c.currentTime+.4);
  // ved højt vanvid blander noget andet sig
  if(m>.4&&duck<=0&&(uro-=dt*(m>.75?1.8:1))<0){uro=14+R()*22;const t=c.currentTime+.05,to=out(c).amb,q=R();if(q<.45)hvisk(c,to,t,.05);else if(q<.7){for(let k=0;k<3;k++)ton(c,{f:120-k*4,f2:60,t:t+k*.55,d:.16,v:.12,to});}else{const f=mid(44+Math.floor(R()*5));for(const k of[1,1.059,1.498])ton(c,{f:f*k,t,d:4,v:.03,a:1.8,type:'sawtooth',lp:500,vib:12,vr:3,to});}}});
HOOK.ev.push(e=>{if(e.k==='event')HOOK.duck&&HOOK.duck(2.2,.35);});
// stilhed: baggrunden dykker i s sekunder
HOOK.duck=(s,lvl=0)=>{const c=c0();if(!c)return;duck=Math.max(duck,s);const g=out(c).amb.gain,t=c.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(lvl,t,.05);};
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(typeof ac==='undefined'||!ac)return;if(document.hidden){if(lag){lag.stop(.05);old.push(lag);lag=null;}if(ac.state==='running')ac.suspend();}else ac.resume();});

// ---------- lydeffekter ----------
const fx=(n,f)=>{SFX[n]=({ac:c})=>{const to=out(c).fx,t=c.currentTime+.01;f({c,t,T:o=>ton(c,{...o,t:t+(o.t||0),to}),S:o=>sus(c,{...o,t:t+(o.t||0),to}),H:(q,v,n)=>hvisk(c,to,t+q,v,n)});};};
fx('shift',({T,S})=>{for(let i=0;i<16;i++)S({t:i*.021+R()*.012,d:.05,v:.2+i*.012,f:900+i*210+R()*500,q:1.3});S({t:.02,d:.42,v:.3,a:.3,f:500,f2:7000,ft:'highpass',q:.6});S({t:.3,d:.55,v:.42,a:.5,f:200,f2:3200,q:1.6});T({t:.3,d:.56,v:.22,a:.5,f:60,f2:640,type:'sawtooth',lp:300,lp2:2600});
  T({t:.88,d:1.3,v:.75,f:120,f2:26,a:.004});S({t:.88,d:.75,v:.6,f:2600,f2:70,ft:'lowpass',q:.5});for(const f of[97,103.5,146,155,311])T({t:.88,d:1.7,v:.085,f,f2:f*.94,type:'sawtooth',lp:1900,lp2:160});for(let i=0;i<7;i++)T({t:1+i*.07+R()*.05,d:.3,v:.05,f:1800+R()*3600,f2:1100});});
fx('gys_lille',({T})=>{for(const f of[1244,1318,1397])T({f,f2:f*1.02,d:1.5,v:.045,a:.5,type:'sawtooth',lp:2600,vib:16,vr:7});T({f:62,f2:48,d:1.6,v:.3,a:.3,type:'triangle'});});
fx('gys_stort',({T,S})=>{S({d:.5,v:.6,f:3800,f2:120,ft:'lowpass',q:.4});T({d:1.5,v:.8,f:104,f2:28});for(const f of[466,494,523,740,784,1109])T({f,f2:f*.86,d:1.15,v:.1,type:'sawtooth',lp:4200,lp2:600,vib:35,vr:11,a:.008});S({t:.02,d:.9,v:.18,f:2200,f2:1500,q:7});});
fx('gys_klip',({T,S})=>{S({d:.16,v:.45,f:3000,ft:'highpass',q:.5});for(const f of[233,247,1480])T({f,d:.17,v:.13,type:'square',lp:4000});T({t:.0,d:.5,v:.45,f:80,f2:34});});
fx('gys_skridt',({T,S})=>{for(let i=0;i<6;i++){T({t:i*.62,d:.18,v:.42-(Math.abs(2.5-i)*.08),f:88,f2:44});T({t:i*.62,d:.06,v:.1,f:260,f2:140,type:'triangle'});S({t:i*.62+.05,d:.2,v:.06,f:500,f2:250,q:2});}});
fx('gys_hvisk',({H})=>{H(0,.75,10);H(.9,.6,7);});
fx('gys_negle',({S,T})=>{for(let i=0;i<4;i++)S({t:i*.13,d:.05,v:.7,f:2400+i*160,q:7});S({t:.8,d:1.1,v:.4,a:.3,f:2500,f2:3500,q:16});T({t:.8,d:1.1,v:.03,a:.3,f:2600,f2:3300,type:'sawtooth',lp:4200,vib:70,vr:31});});
fx('gys_sug',({S,T})=>{S({d:2,v:.3,a:1.9,f:260,f2:2600,q:2});T({d:2,v:.12,a:1.9,f:180,f2:720,type:'sawtooth',lp:1800});});
fx('gys_kaffe',({T})=>{for(let i=0;i<9;i++){const f=150+R()*170;T({t:i*.13+R()*.05,d:.13,v:.16,f,f2:f*2.2,a:.03});}T({t:.4,d:1.8,v:.2,a:.6,f:70,f2:62,type:'sawtooth',lp:300,vib:25,vr:5});});
fx('gys_lys_ud',({T,S})=>{for(const t of[0,.2,.55])S({t,d:.07,v:.25,f:2200,q:3});T({t:.55,d:1.1,v:.28,f:210,f2:32,type:'sawtooth',lp:800,lp2:80});});
fx('doed',({T,S})=>{[[0,57],[.34,56],[.68,55],[1.02,54]].forEach(([t,n],i)=>{for(const e of[-12,12])T({t,d:i===3?1.3:.32,v:.14,f:mid(n),type:'sawtooth',lp:900,det:e,a:.03,hold:.6,vib:i===3?50:6,vr:5});});});
fx('lys_vaagn',({T,S,H})=>{S({d:.5,v:.4,a:.3,f:500,f2:4000,q:1});for(let i=0;i<4;i++)T({t:.25+i*.11,d:.3,v:.13,f:520+i*95,f2:480+i*110,type:'square',lp:2200,vib:30,vr:9});H(.7,.16,5);});
fx('voks',({T,S})=>{T({d:.3,v:.55,f:210,f2:44});S({d:.24,v:.4,f:1800,f2:220,ft:'lowpass',q:.5});S({t:.04,d:.5,v:.08,f:3600,f2:1500,q:1});});
fx('bus',({T,S})=>{for(const f of[311,370])for(const t of[0,.42])T({t,d:t?.75:.28,v:.13,f,type:'sawtooth',lp:2000,hold:.8});T({d:3.2,v:.32,a:1.3,f:52,f2:78,type:'sawtooth',lp:420,vib:30,vr:15});S({t:.2,d:2.9,v:.14,a:1.2,f:600,f2:300,q:.6});});
fx('bus_ram',({T,S})=>{T({d:.35,v:.6,f:150,f2:38});S({d:.3,v:.4,f:1300,f2:200,ft:'lowpass'});});
fx('begravelse',({T})=>{[[0,45,.5],[.62,45,.42],[1.02,45,.18],[1.24,45,.6],[1.9,48,.5],[2.4,47,.18],[2.6,47,.4],[3.05,44,.18],[3.25,45,.9]].forEach(([t,n,d])=>{for(const k of[0,7,15])T({t,d:d+.1,v:.1,f:mid(n+k),type:'sawtooth',lp:800,a:.04,hold:.6});});for(let i=0;i<4;i++)T({t:i*.95,d:.3,v:.3,f:80,f2:45});});
fx('spade',({T,S})=>{for(const t of[0,.13]){S({t,d:.22,v:.4,f:900,f2:300,q:1});T({t,d:.2,v:.3,f:170,f2:60});}T({t:.02,d:.6,v:.05,f:2100,f2:2050});});
fx('sug',({S,T})=>{S({t:.6,d:1.7,v:.45,a:1.2,f:300,f2:1700,q:1.4});T({t:.6,d:1.7,v:.1,a:1.2,f:90,f2:260,type:'sawtooth',lp:700});for(let i=0;i<4;i++)T({t:i*.14,d:.12,v:.1,f:mid(60+[0,4,7,12][i]),type:'triangle'});});
fx('bid',({S,T})=>{T({d:.4,v:.7,f:160,f2:30});for(let i=0;i<9;i++)S({t:i*.035,d:.09,v:.4-i*.03,f:600+R()*2400,q:1.5});T({t:.68,d:.55,v:.2,f:105,f2:58,type:'sawtooth',lp:480,vib:160,vr:24});});
fx('oje',({S,T})=>{S({d:.6,v:.3,a:.3,f:350,f2:1300,q:5});S({t:.15,d:.4,v:.2,f:900,f2:300,q:6});T({t:.2,d:1,v:.2,a:.7,f:110,f2:220,type:'sawtooth',lp:900,vib:20,vr:6});});
fx('straale',({S,T})=>{for(const f of[180,184,363])T({d:.7,v:.18,f,f2:f*.6,type:'sawtooth',lp:3400,lp2:500,vib:70,vr:28});S({d:.6,v:.25,f:4200,f2:900,q:1});});
fx('klapper',({T})=>{for(let i=0;i<22;i++)T({t:i*.055+R()*.03,d:.035,v:.16,f:1500+R()*900,f2:1000,type:'square',lp:3000});});
fx('klap',({T,S})=>{T({d:.06,v:.4,f:1400,f2:700,type:'square',lp:2600});S({d:.05,v:.2,f:1900,q:2});});
fx('taxa',({T,S})=>{for(const t of[0,.2])T({t,d:.13,v:.13,f:440,type:'square',lp:1900,hold:.8}),T({t,d:.13,v:.1,f:554,type:'square',lp:1900,hold:.8});S({t:.45,d:.5,v:.16,f:1500,f2:900,q:14});T({t:.45,d:.5,v:.06,f:1250,f2:820,type:'sawtooth',lp:2600});T({t:.2,d:1.4,v:.2,a:.4,f:70,f2:120,type:'sawtooth',lp:500});});
fx('doer',({T,S})=>{T({d:.13,v:.4,f:130,f2:60});S({d:.09,v:.3,f:900,q:1.2});S({t:.09,d:.04,v:.15,f:2600,q:3});});
fx('elevator',({T})=>{T({d:1,v:.13,f:1175});T({t:.16,d:1.1,v:.12,f:932});[60,64,67,71,69,67,64,62].forEach((n,i)=>T({t:.6+i*.21,d:.24,v:.075,f:mid(n+(i%3===2?.35:0)),type:'triangle'}));T({t:.6,d:1.6,v:.09,f:98,f2:104,type:'sawtooth',lp:300,a:.3});});
fx('ding',({T})=>{T({d:1.1,v:.18,f:1318});T({d:.7,v:.06,f:3520});});
fx('tapet',({S,T})=>{for(let i=0;i<12;i++)S({t:i*.05,d:.08,v:.24,f:700+R()*1800,q:1.5});T({t:.2,d:1.4,v:.13,a:.6,f:150,f2:330,type:'sawtooth',lp:900,vib:60,vr:8});});
fx('tag',({S,T})=>{S({d:.12,v:.35,f:1100,f2:500,q:2});T({d:.6,v:.16,f:300,f2:700,type:'triangle',vib:40,vr:12});});
// prøvekrog til tests
HOOK.lydtest={out,Lag,SFX};
}
