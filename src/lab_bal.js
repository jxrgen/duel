// Balance for Våbenlaboratoriet.
//   node lab_bal.js maal <antal> <frø> <ud.json>   måler råt udbytte pr. skadespoint (til tilpasning af modellen i lab.js)
//   node lab_bal.js test <antal> [frø]             forventet værdi for lovlige designs hos svag/middel/dygtig skytte + almindelige våben
const c=require('./load.js'),{LAB,World,WEAP}=c;
function lr(s){let r=s|0;return()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^(r>>>15),1|r);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
const ER=[7,3.2,1.1],LV=['svag','middel','dygtig'];
// situationer: rigtige kampe, hvor to jævne botter har skudt nogle ture med te
function situations(n,sd){const out=[],R=lr(sd);for(let q=0;out.length<n&&q<n*4;q++){let st=c.newMatch(sd*977+q*7919+5,{name:'a',pot:'tove'},{name:'b',pot:'tove'},3);st.map=['lag','othello','krans','droem','bruns','taerte'][q%6];st.order=[st.map];st.round=0;st.demo=1;c.startRound(st);
    const T=Math.floor(R()*7);for(let t=0;t<T&&st.phase==='play';t++){for(const p of st.pl){p.inv={};p.hp=100;}const{pre,act}=c.botThink(st,1,R);st=c.resolve(pre,act);}
    if(st.phase!=='play')continue;for(const p of st.pl){p.hp=p.max=100;p.inv={};p.fx={};p.iso=0;p.cosy=0;}st.crates=[];st.ev=null;out.push(st);}return out;}
function aimFor(st,k,key,cache,R){if(cache[key])return cache[key];const w=new World(st),me=st.who,p=st.pl[me],e=st.pl[1-me];let b=null;const f=(a,pw)=>{const z=c.flight(w,me,k,a,pw,420);if(!b||z.d<b.d)b={a,pw,d:z.d};};
  const lo=k==='espresso'?5:20;for(let q=0;q<170;q++)f(p.x<e.x?lo+R()*(95-lo):85+R()*(95-lo),25+R()*75);for(let q=0;q<90&&b.d>3;q++)f(b.a+(R()-.5)*6,Math.max(10,Math.min(100,b.pw+(R()-.5)*6)));return cache[key]=b;}
function noise(n,sd){const R=lr(sd),g=()=>(R()+R()+R()-1.5)*1.3;return Array.from({length:n},()=>[g(),g()]);}
// ét skud; rå skade tælles uden loft, så målingen er lineær i skaden
function shot(st,k,a,pw){const w=new World(st),me=st.who,R=[0,0],F=[0,0];w.hurt=(i,d,own)=>{if(own<0)F[i]+=Math.min(d,20);else R[i]+=d;};w.heal=(i,d)=>{F[1-i]+=d*.9;};
  w.start({k,ang:a,pow:pw});let n=0;while(!w.done&&n++<3000){w.step();}w.st.pl.forEach((p,i)=>{if(p.hp<=0)F[i]+=45;});
  const f=w.st.pl[me].fx&&w.st.pl[me].fx.labsyre;if(f)w.st.pl.forEach((p,j)=>{if(Math.abs(p.x-f.x)<64&&Math.abs(p.y-f.y)<48)for(let t=0;t<=Math.min(1,f.t);t++)R[j]+=f.d*[.55,.35][t];}); // de næste tik kan man gå fra
  return[R[1-me]-R[me],F[1-me]-F[me],R[1-me]];}
module.exports={situations,aimFor,noise,shot,lr,ER};
const rc=(R,sp)=>{const i=(a,b)=>a+Math.floor(R()*(b-a+1)),o={n:'x',r:24+2*i(0,30),k:i(0,2),g:i(0,2),v:i(0,2)};if(R()<.55)o.r=[24,30,38,46,56,68,84][i(0,6)];const m=i(0,5);if(m===1)o.h=i(1,4);if(m===2)o.b=i(1,2);if(m===3)o.f=1;if(m===4){o.m=1;o.r=Math.min(44,o.r);}if(m!==4&&m!==2&&R()<.55)o.s=i(2,m===1||m===3?3:5);const z=R();if(z<.3)o.a=i(1,2);else if(z<.55)o.l=1;if(R()<.4)o.u=i(1,2);return o;};
if(require.main===module){const[,,cmd,N0,S0,out]=process.argv,N=+N0||300,sd=+S0||1,t0=Date.now();
  const org=LAB.derive;
  if(cmd==='maal'){const S=situations(+process.env.SIT||110,sd),caches=S.map(()=>({})),ns=noise(+process.env.NS||8,sd+9),R=lr(sd*31),rows=[];LAB.derive=q=>Object.assign(org(q),{d:100/q.s});
    for(let i=0;i<N&&Date.now()-t0<+(process.env.MS||90000);i++){const q=rc(R),x=Object.assign({n:'',m:0,b:0,h:0,f:0,s:1,a:0,l:0,u:0},q);let B=0,F=0;const lv=[0,0,0];S.forEach((st,j)=>{st.pl[st.who].lab=x;st.pl[st.who].inv.lab=9;const A=aimFor(st,'lab',[x.m,x.g,x.v].join(),caches[j],R),e=ER[1]*Math.max(.35,1-st.turn*.07);for(const[a,b]of ns){const z=shot(st,'lab',A.a+a*e,A.pw+b*e);B+=(z[0]+z[2]*.225*x.u)/100;F+=z[1];}});const n=S.length*ns.length;rows.push([x,B/n,F/n]);}
    require('fs').writeFileSync(out,JSON.stringify(rows));console.log(rows.length,'ms',Date.now()-t0);}
}
// ---- test: rigtig skade fra lab.js, alle tre skytter, side om side med de almindelige våben ----
if(require.main===module&&process.argv[2]==='test'){const N=+process.argv[3]||300,sd=+process.argv[4]||77,ms=+(process.env.MS||85000),t0=Date.now(),R=lr(sd*13),S=situations(+process.env.SIT||72,sd),ca=S.map(()=>({})),ns=noise(6,sd+3),rows=[],RC=lr((+process.env.CFG||sd)*13+1);
  const ev=(k,x,key)=>{const r=[0,0,0];const nn=[0,0,0];for(let l=0;l<3;l++)S.forEach((st,j)=>{if(l!==1&&j%3)return;nn[l]++;const p=st.pl[st.who];p.lab=x;p.inv={[k]:9};const A=aimFor(st,k,key,ca[j],R),e=ER[l]*Math.max(.35,1-st.turn*.07);for(const[a,b]of ns){const z=shot(st,k,A.a+a*e,A.pw+b*e);r[l]+=z[0]+z[1]+(x&&k==='lab'?z[2]*.225*x.u:0);}});return r.map((v,l)=>v/nn[l]/ns.length);};
  const W=['te','sukker','kage','bolle','citron','espresso','brev','gebis','kringle','gaas','skakt'].filter(k=>WEAP[k]).map(k=>[k,ev(k,null,k)]);
  for(const[k,v]of W)console.log(k.padEnd(9),v.map(q=>q.toFixed(1).padStart(6)).join(''),'pris/skud',(WEAP[k].c||0)/(WEAP[k].q||1));
  const ex=process.env.EX?JSON.parse(process.env.EX):[{r:24},{r:84},{r:24,s:5},{r:84,s:5},{m:1,r:24},{m:1,r:44},{m:1,r:44,a:2,u:2},{r:84,a:2,u:2,k:0},{r:84,h:4},{r:24,h:4},{r:84,b:2},{r:24,b:2,g:2},{f:1,r:84,s:3},{f:1,r:24},{r:84,l:1,u:2},{r:24,k:2,g:2},{r:84,k:2,g:0},{m:1,k:2,u:2,l:1,r:44}];
  for(let i=0;i<N&&Date.now()-t0<ms;i++){const x=LAB.clean(ex[i]||rc(RC));rows.push([x,ev('lab',x,'L'+[x.m,x.g,x.v]),LAB.total(x)]);}
  const me=rows.map(r=>r[1][1]),av=me.reduce((a,b)=>a+b)/me.length;for(let l=0;l<3;l++){const v=rows.map(r=>r[1][l]).sort((a,b)=>a-b),q=f=>v[Math.floor(f*(v.length-1))].toFixed(1);console.log(LV[l].padEnd(8),'min',q(0),'5%',q(.05),'median',q(.5),'95%',q(.95),'maks',q(1));}
  const dv=me.map(v=>v/av-1);console.log(rows.length,'designs; middel',av.toFixed(1),'afvigelse sd',(Math.sqrt(dv.reduce((a,b)=>a+b*b,0)/dv.length)*100).toFixed(1)+'%','min',(Math.min(...dv)*100).toFixed(0)+'%','maks',(Math.max(...dv)*100).toFixed(0)+'%','uden for 12 %:',dv.filter(d=>Math.abs(d)>.12).length,'skade',Math.min(...rows.map(r=>r[2])).toFixed(0)+'-'+Math.max(...rows.map(r=>r[2])).toFixed(0));
  const sh=x=>JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k,v])=>k!=='n'&&v!==LAB.P[k].d0)));
  rows.sort((a,b)=>b[1][1]-a[1][1]);for(const r of rows.slice(0,5).concat(rows.slice(-5)))console.log(r[1].map(v=>v.toFixed(1)).join(' '),'D',r[2].toFixed(0),sh(r[0]));
  rows.sort((a,b)=>b[1][2]-a[1][2]);console.log('bedst for dygtig');for(const r of rows.slice(0,4))console.log(r[1].map(v=>v.toFixed(1)).join(' '),'D',r[2].toFixed(0),sh(r[0]));rows.sort((a,b)=>b[1][0]-a[1][0]);console.log('bedst for svag');for(const r of rows.slice(0,4))console.log(r[1].map(v=>v.toFixed(1)).join(' '),'D',r[2].toFixed(0),sh(r[0]));
  if(process.argv[5])require('fs').writeFileSync(process.argv[5],JSON.stringify({w:W,rows:rows.map(r=>[sh(r[0]),r[1]])}));
  console.log('ms',Date.now()-t0);}
