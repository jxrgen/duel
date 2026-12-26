// node bal.js N lvlA lvlB [seed] [need] [kampe spillet]   (0 svag, 1 middel, 2 stærk). V=1 viser hvert våben.
const A=process.argv.slice(2).map(Number),N=A[0]||40,LV=[A[1]??1,A[2]??A[1]??1],SEED=A[3]||0,NEED=A[4]||3,META=A[5]??8;
const c=require('./load.js'),ks=Object.keys(c.POTS),t0=Date.now(),LIM=+process.env.LIM||95000;
const turns=[],byR={},rounds=[],start=[0,0],mw=[0,0],rw=[0,0],sug=[0,0],gain=[0,0],spent=[0,0],pn={},pw={},wc={},wd={},shifts=[],shR={},evR={},maps={},tick=[],own={},vis={},slow={},kind={};let dr=0,g=0,draws=0,mercy=0,evN=0,bad=[];
const val=p=>{let v=0;for(const k in p.up)for(let i=0;i<p.up[k];i++)v+=c.UPS[k].c[i];return v;};
for(;g<N&&Date.now()-t0<LIM;g++){
  // hver kamp spilles to gange med ombyttede sider, så niveau og side ikke blandes sammen
  const sw=g%2,h=g>>1,lv=sw?[LV[1],LV[0]]:LV,L=i=>sw?1-i:i,a=ks[h%6],b=ks[(h*5+Math.floor(h/6)+1)%6];
  let st=c.newMatch((h+SEED*1000)*7919+13,{name:'a',pot:a},{name:'b',pot:b},NEED,{n:META,vis}),guard=0,starter=st.who,n=0,lastEv=-9,lastSh=-9;
  while(st.phase!=='over'&&guard++<500){
    if(st.phase==='shop'){[0,1].forEach(i=>gain[L(i)]+=st.pl[i].gain);const s0=st.pl.map(p=>p.sugar),l=[c.botShop(st,0),c.botShop(st,1)];const q=c.clone(st.pl);l.forEach((x,i)=>{for(const k of x)if(k.slice(0,4)!=='lab:')c.buy(q[i],k);spent[L(i)]+=s0[i]-q[i].sugar;});
      c.setReady(st,0,l[0]);c.setReady(st,1,l[1]);starter=st.who;st.pl.forEach(p=>{if(p.mercy)mercy++;});continue;}
    const who=st.who,{pre,act}=c.botThink(st,lv[who]);if(pre.pl[who].up)own[act.k]=1;
    const w=new c.World(pre);w.start(c.clone(act));let k=0;while(!w.done&&k++<6000)w.step();const r=w.st;tick.push(k);(kind[pre.world!=='kage'?'verden':pre.ev&&pre.ev.in<=0?'hændelse':'kage']=kind[pre.world!=='kage'?'verden':pre.ev&&pre.ev.in<=0?'hændelse':'kage']||[]).push(k);(slow[act.k]=slow[act.k]||[]).push(k);
    wd[act.k]=(wd[act.k]||0)+(pre.pl[1-who].hp-Math.max(0,r.pl[1-who].hp))-(pre.pl[who].hp-Math.max(0,r.pl[who].hp));wc[act.k]=(wc[act.k]||0)+1;
    if(r.world!=='kage'&&st.world==='kage'){n++;shR[r.round]=(shR[r.round]||0)+1;lastSh=r.round*100+r.turn;if(st.ev)bad.push('skift+hændelse');}
    if(r.ev&&!st.ev){evN++;evR[r.round]=(evR[r.round]||0)+1;const q=r.round*100+r.turn;if(q-lastEv<5||q-lastSh<2)bad.push('hændelse for tæt');lastEv=q;}
    if(r.phase!=='play'){turns.push(r.turn+1);(byR[r.round]=byR[r.round]||[]).push(r.turn+1);(maps[r.map]=maps[r.map]||[]).push(r.turn+1);if(r.win<0)dr++;else{start[r.win===starter?0:1]++;rw[L(r.win)]++;}}
    st=r;}
  rounds.push(st.round);shifts.push(n);if(st.phase!=='over'){draws++;continue;}mw[L(st.win)]++;if(a!==b)[a,b].forEach((p,i)=>{pn[p]=(pn[p]||0)+1;if(i===st.win)pw[p]=(pw[p]||0)+1;});for(const k in st.vis)vis[k]=st.vis[k];
}
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>(sum(a)/(a.length||1)).toFixed(1),pc=(a,b)=>b?Math.round(a/b*100)+'%':'-',p95=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*.95)];
console.log(`${g} kampe, niveau A=${LV[0]} B=${LV[1]}, ${((Date.now()-t0)/1000).toFixed(0)} sek`);
console.log('A vinder kampe',pc(mw[0],sum(mw)),'runder',pc(rw[0],sum(rw)),'| starter vinder',pc(start[0],sum(start)),'| uafgjorte runder',dr);
console.log('indtægt A/B pr. runde',(gain[0]/turns.length).toFixed(0),(gain[1]/turns.length).toFixed(0),'| brugt A/B pr. kamp',(spent[0]/g).toFixed(0),(spent[1]/g).toFixed(0),'forskel',pc(Math.abs(spent[0]-spent[1]),Math.max(...spent)),'| medlidenhed pr. kamp',(mercy/g).toFixed(1));
console.log('ture/runde',avg(turns),'(5-95 %:',turns.slice().sort((x,y)=>x-y)[Math.floor(turns.length*.05)]+'-'+p95(turns)+')','pr. runde',Object.keys(byR).map(k=>k+':'+avg(byR[k])).join(' '),'| runder/kamp',avg(rounds));
console.log('verdensskift/kamp',avg(shifts),'pr. runde',Object.keys(byR).map(k=>k+':'+((shR[k]||0)/byR[k].length).toFixed(2)).join(' '),'| hændelser pr. runde',Object.keys(byR).map(k=>k+':'+((evR[k]||0)/byR[k].length).toFixed(2)).join(' '),bad.length?'FEJL '+bad.length+' '+bad[0]:'');
console.log('sekunder pr. tur (0,7 fart): snit',(sum(tick)/tick.length/42).toFixed(1),'95 %',(p95(tick)/42).toFixed(1),Object.keys(kind).map(k=>k+' '+(avg(kind[k])/42).toFixed(1)+'/'+(p95(kind[k])/42).toFixed(1)).join(' '));
console.log('våben brugt',Object.keys(wc).length,'af',Object.keys(c.WEAP).length,'| aldrig:',Object.keys(c.WEAP).filter(k=>!wc[k]).join(' ')||'-');
console.log('kander',ks.map(k=>k+' '+pc(pw[k]||0,pn[k])).join(', '));
if(process.env.V)for(const k of Object.keys(wc).sort((x,y)=>wd[y]/wc[y]-wd[x]/wc[x]))console.log(k.padEnd(9),(wd[k]/wc[k]).toFixed(1).padStart(6),String(wc[k]).padStart(5),(avg(slow[k])/42).toFixed(1)+' s','max',(Math.max(...slow[k])/42).toFixed(1));
