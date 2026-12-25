const SEED=+process.argv[4]||0;const c=require('./load.js');const N=+process.argv[2]||60,lv=+process.argv[3]??1;
const W2={};let turns=[],first=[0,0],pw={},pn={},dr=0,wd={},wc={},maps={},end={};const t0=Date.now();const ks=Object.keys(c.POTS);
for(let g=0;g<N;g++){const a=ks[g%6],b=ks[(g*5+Math.floor(g/6)+1)%6];let st=c.newMatch((g+SEED*1000)*7919+13,{name:'a',pot:a},{name:'b',pot:b},3);let guard=0;let starter=st.who;
 while(st.phase!=='over'&&guard++<400){if(st.phase==='shop'){const s0=st.score.slice();c.setReady(st,0,c.botShop(st,0));c.setReady(st,1,c.botShop(st,1));starter=st.who;continue;}
  const who=st.who,{pre,act}=c.botThink(st,lv);const r=c.resolve(pre,act);const d=pre.pl[1-who].hp-Math.max(0,r.pl[1-who].hp)-(0);wd[act.k]=(wd[act.k]||0)+d-(pre.pl[who].hp-r.pl[who].hp);wc[act.k]=(wc[act.k]||0)+1;
  W2[r.world]=(W2[r.world]||0)+1;if(r.phase!=='play'){turns.push(r.turn+1);maps[r.map]=(maps[r.map]||[]);maps[r.map].push(r.turn+1);if(r.win<0)dr++;else first[r.win===starter?0:1]++;}
  st=r;}
 if(a!==b){const w=st.win;[a,b].forEach((p,i)=>{pn[p]=(pn[p]||0)+1;if(i===w)pw[p]=(pw[p]||0)+1;});}
}
const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log('ms',Date.now()-t0,'ture/runde',avg(turns),'max',Math.max(...turns),'starter vinder',first,'uafgjort',dr);
for(const m in maps)console.log(m,avg(maps[m]));for(const k of ks)console.log(k,((pw[k]||0)/pn[k]*100).toFixed(0)+'%',pn[k]);
for(const k in wc)console.log(k.padEnd(9),(wd[k]/wc[k]).toFixed(1),wc[k]);

console.log('ture pr. verden',JSON.stringify(W2));
