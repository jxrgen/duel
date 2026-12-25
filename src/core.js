// ===== KERNE: regler og fysik (ingen DOM - kan køre i node til balancetest) =====
const W=1400,H=800,CELL=2,GW=700,GH=400,GRAV=420,DT=1/60,COFFEE=748,VMAX=780;
const PI=3.141592653589793;
// egne sin/cos, så alle browsere regner præcis ens
function dsin(a){a%=2*PI;if(a>PI)a-=2*PI;if(a<-PI)a+=2*PI;if(a>PI/2)a=PI-a;if(a<-PI/2)a=-PI-a;const s=a*a;
  return a*(1-s/6*(1-s/20*(1-s/42*(1-s/72*(1-s/110)))));}
const dcos=a=>dsin(a+PI/2), rad=d=>d*PI/180, clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(ax,ay,bx,by)=>Math.sqrt((ax-bx)*(ax-bx)+(ay-by)*(ay-by));
function rnd(o){let t=(o.rng=(o.rng+0x6D2B79F5)|0);t=Math.imul(t^(t>>>15),1|t);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
const clone=o=>JSON.parse(JSON.stringify(o));

const POTS={
  kamille:{n:'Fru Kamille',d:'Limer sig selv: +3 porcelæn hver tur',sig:'skold'},
  earl:{n:'Baron von Earl',d:'Monokel: længere sigtelinje og +18 % skade',sig:'espresso'},
  kurt:{n:'Kobber-Kurt',d:'Tung og bulet: 113 porcelæn, bliver skubbet mindre, men går kortere',sig:'sukker'},
  matcha:{n:'Mester Matcha',d:'Støbejern: tager 10 % mindre skade, ingen faldskade, går 70 % længere',sig:'citron'},
  chai:{n:'Frøken Chai',d:'Ekstra krydret: 22 % større eksplosioner og +10 % skade',sig:'hvirvel'},
  tove:{n:'Termo-Tove',d:'Isoleret: første træffer i hver runde halveres',sig:'bolle'}
};
// c=pris, q=antal pr. køb
const WEAP={
  te:{n:'Sjat te',d:'Gratis og uendelig. Lunken, men ærlig.',dmg:28,r:38,wind:1},
  sukker:{n:'Sukkerknald',d:'Tung klods. Lille krater, stort av. Vinden rører den næsten ikke.',dmg:44,r:27,wind:.3,c:45,q:2},
  kage:{n:'Småkageregn',d:'Deler sig i fem småkager på toppen af buen.',dmg:11,r:27,wind:1,c:45,q:2},
  bolle:{n:'Flødebolle',d:'Hopper tre gange, før den går af.',dmg:40,r:54,wind:.8,c:45,q:2},
  skold:{n:'Skoldhed te',d:'Løber ned ad kagen og samler sig i hullerne - og hos modstanderen.',dmg:3.4,r:0,wind:1,c:50,q:2},
  citron:{n:'Citronskive',d:'Saver sig vej gennem kagen. Gemmesteder hjælper ikke.',dmg:42,r:40,wind:.5,c:45,q:2},
  espresso:{n:'Espresso',d:'Lynhurtig og næsten lige. Total ligeglad med vind.',dmg:45,r:27,wind:0,c:45,q:2},
  brev:{n:'Tebrev',d:'Målsøgende. Snoren styrer selv mod modstanderen på vej ned.',dmg:32,r:38,wind:1,c:65,q:1,
    fly(w,o){if(o.vy<=0&&o.age<=80)return;const e=w.st.pl[1-o.own],dx=e.x-o.x,dy=e.y-24-o.y,l=Math.sqrt(dx*dx+dy*dy)||1;o.vx+=dx/l*560*DT;o.vy+=dy/l*200*DT;o.vx*=.988;o.vy=Math.min(o.vy*.99,330);}},
  hvirvel:{n:'Omrøring',d:'Hvirvel, der suger alle til sig. Fin i nærheden af kaffe.',dmg:26,r:50,wind:1,c:45,q:1},
  skum:{n:'Flødeskum',d:'Sprøjter ny kage op. Byg en mur, eller begrav modstanderen.',dmg:0,r:58,wind:.8,c:25,q:2},
  bakke:{n:'Serveringsbakke',d:'Du flytter hen, hvor den lander, og får 12 porcelæn.',dmg:0,r:0,wind:.6,c:30,q:1},
  gebis:{n:'Bedstemors gebis',d:'Lander, klaprer hen til modstanderen og bider.',dmg:42,r:38,wind:1,c:65,q:1},
  laser:{n:'Laserprik',d:'Vælg et sted. Så kommer katten.',dmg:44,r:72,wind:0,c:85,q:1,target:1},
  kringle:{n:'Atomkringle',d:'Alt for meget smør. Hold afstand.',dmg:66,r:118,wind:.7,c:130,q:1}
};
const UPS={
  gods:{n:'Tykkere gods',d:'+12 porcelæn',max:3,c:[60,85,110]},
  kog:{n:'Kogepunkt',d:'+7 % skade',max:3,c:[60,85,110]},
  guld:{n:'Guldlim',d:'+3 porcelæn hver tur. Revnerne bliver til guld.',max:2,c:[65,95]},
  haette:{n:'Tehætte',d:'Strik, der opsuger 16 skade i hver runde',max:2,c:[60,90]},
  naese:{n:'Vindnæse',d:'Længere sigtelinje',max:2,c:[40,60]},
  filt:{n:'Filtfødder',d:'Gå 45 % længere, halv faldskade',max:2,c:[35,50]},
  sod:{n:'Sød tand',d:'+20 % sukker efter hver runde',max:2,c:[40,60]}
};
const MAPS=[{id:'lag',n:'Lagkagen'},{id:'othello',n:'Othellokagen'},{id:'krans',n:'Kransekagen'},{id:'droem',n:'Drømmekagen'},{id:'bruns',n:'Brunsvigeren'},{id:'taerte',n:'Jordbærtærten'}];

function smooth(t){return t*t*(3-2*t);}
function makeNoise(o){const v=[];for(let i=0;i<64;i++)v.push(rnd(o)*2-1);return(x)=>{const i=Math.floor(x),f=smooth(x-i);return v[(i%64+64)%64]*(1-f)+v[((i+1)%64+64)%64]*f;};}
const mapCache=new Map();
function genMap(id,seed){
  const key=id+seed;if(mapCache.has(key))return mapCache.get(key);
  const o={rng:seed|0},ns=makeNoise(o),na=makeNoise(o),top=new Float64Array(GW),extra=.3;
  for(let i=0;i<GW;i++){
    const x=i*CELL+1,u=Math.abs(x-700)/530;let y;
    if(u>=1){top[i]=9999;continue;}
    const step=(e,w)=>smooth(clamp((e-u)/w+.5,0,1));
    if(id==='lag')y=590-85*step(.74,.05)-95*step(.27,.05)+8*ns(u*9);
    else if(id==='othello')y=545+75*ns(u*4.2)+20*ns(u*11+9);
    else if(id==='krans'){const c=clamp(1-u/.36,0,1);y=575-(c>0?Math.floor(c*7+.999)/7*300:0)+14*ns(u*7);}
    else if(id==='droem')y=545-55*smooth(clamp(1-Math.abs(u-.27)/.13,0,1))+16*ns(u*8);
    else if(id==='bruns'){y=515+10*ns(u*7);for(const c of [0,.32,.8])y+=78*smooth(clamp(1.35-Math.abs(u-c)/.075,0,1));}
    else y=600-150*smooth(clamp((u-.70)/.18,0,1))-70*smooth(clamp(1-u/.16,0,1))+12*ns(u*8);
    y+=22*extra*3.3*.5*na(x/170);
    if(u>.95)y+=(u-.95)/.05*70*((u-.95)/.05);
    top[i]=y;
  }
  const mask=new Uint8Array(GW*GH);
  for(let i=0;i<GW;i++)for(let j=Math.max(0,Math.ceil(top[i]/CELL));j<GH;j++)mask[j*GW+i]=1;
  const off=225+Math.floor(rnd(o)*95),starts=[700-off,700+off],candles=[];
  for(let k=0;k<3;k++){const c=Math.floor(50+rnd(o)*430),h=34+Math.floor(rnd(o)*22),col=Math.floor(rnd(o)*4);
    for(const x of [700-c,700+c]){if(starts.some(s=>Math.abs(s-x)<85)||candles.some(q=>Math.abs(q.x-x)<44))continue;
      const y=top[Math.floor(x/CELL)];if(y>720)continue;candles.push({x,y,h,col});
      for(let i=Math.floor((x-5)/CELL);i<=Math.floor((x+5)/CELL);i++)for(let j=Math.floor((y-h)/CELL);j<(y+10)/CELL;j++)if(j>=0&&j<GH)mask[j*GW+i]=1;}}
  const m={id,top,mask,starts,candles};if(mapCache.size>5)mapCache.clear();mapCache.set(key,m);return m;
}
function stamp(mask,op){const [t,x,y,r]=op,v=t?2:0,i0=Math.max(0,Math.floor((x-r)/CELL)),i1=Math.min(GW-1,Math.ceil((x+r)/CELL));
  for(let j=Math.max(0,Math.floor((y-r)/CELL));j<=Math.min(GH-1,Math.ceil((y+r)/CELL));j++)for(let i=i0;i<=i1;i++){
    const dx=i*CELL+1-x,dy=j*CELL+1-y;if(dx*dx+dy*dy<=r*r){const q=j*GW+i;if(!v||!mask[q])mask[q]=v;}}}

function maxHp(p){return (p.pot==='kurt'?113:100)+12*(p.up.gods||0);}
function fuelOf(p){return Math.round(115*(p.pot==='matcha'?1.7:p.pot==='kurt'?.75:1)*(1+.45*(p.up.filt||0)));}
function newPlayer(name,pot){return{name,pot,sugar:0,up:{},inv:{kage:2,bolle:1,skum:1},x:0,y:0,hp:100,max:100,cosy:0,iso:0,dealt:0,total:0,gold:0,ang:60,pow:60,w:'te'};}
function newMatch(seed,a,b,need){
  const st={v:1,seed,rng:seed|0,round:0,score:[0,0],need,order:[],turn:0,who:0,wind:0,coffee:COFFEE,ops:[],crates:[],ev:null,world:'kage',wleft:0,wnext:3,wd:{},seen:[],mad:0,pl:[newPlayer(a.name,a.pot),newPlayer(b.name,b.pot)],phase:'play',ready:[null,null],win:-1};
  const pool=MAPS.map(m=>m.id);while(pool.length)st.order.push(pool.splice(Math.floor(rnd(st)*pool.length),1)[0]);
  st.who=rnd(st)<.5?0:1;startRound(st);return st;
}
function startRound(st){
  st.round++;st.map=st.order[(st.round-1)%st.order.length];st.mseed=Math.floor(rnd(st)*2e9);
  st.turn=0;st.coffee=COFFEE;st.ops=[];st.crates=[];st.ev=null;st.phase='play';st.ready=[null,null];st.win=-1;st.wind=Math.round(rnd(st)*12-6);st.world='kage';st.wleft=0;st.wd={};st.wnext=st.round===1?2+Math.floor(rnd(st)*2):st.round===2?1+Math.floor(rnd(st)*2):Math.floor(rnd(st)*2);st.mad=madOf(st);
  const m=genMap(st.map,st.mseed);
  st.pl.forEach((p,i)=>{p.max=p.hp=maxHp(p);p.cosy=16*(p.up.haette||0);p.iso=p.pot==='tove'?1:0;p.dealt=0;p.gold=0;p.fx={};p.x=m.starts[i];p.y=100;p.w='te';
    p.inv[POTS[p.pot].sig]=(p.inv[POTS[p.pot].sig]||0)+1;p.ang=i?120:60;p.pow=62;
    while(p.y<H&&!m.mask[Math.floor((p.y+1)/CELL)*GW+Math.floor((p.x-9)/CELL)]&&!m.mask[Math.floor((p.y+1)/CELL)*GW+Math.floor(p.x/CELL)]&&!m.mask[Math.floor((p.y+1)/CELL)*GW+Math.floor((p.x+9)/CELL)])p.y++;});
  {const q=st.pl[1-st.who];q.cosy+=12;} // den, der skyder sidst, får lidt ekstra strik
}
const madOf=st=>Math.min(100,(st.round-1)*22+st.turn*4+(st.world!=='kage'?8:0));
function price(p,id){if(WEAP[id])return WEAP[id].c;const u=UPS[id],l=p.up[id]||0;return l>=u.max?Infinity:u.c[l];}
function buy(p,id){const c=price(p,id);if(!(p.sugar>=c))return false;p.sugar-=c;if(WEAP[id])p.inv[id]=(p.inv[id]||0)+WEAP[id].q;else p.up[id]=(p.up[id]||0)+1;return true;}
function setReady(st,side,list){st.ready[side]=list;if(st.ready[0]&&st.ready[1]){for(const s of [0,1])for(const id of st.ready[s])if(WEAP[id]||UPS[id])buy(st.pl[s],id);startRound(st);return true;}return false;}

class World{
  constructor(st,live){this.st=clone(st);this.live=live;this.evs=[];this.map=genMap(st.map,st.mseed);this.mask=this.map.mask.slice();for(const o of st.ops)stamp(this.mask,o);
    this.pr=[];this.t=0;this.idle=0;this.phase='aim';this.done=false;for(const p of this.st.pl){p.vx=0;p.vy=0;p.air=false;}}
  rule(n,...a){const r=WORLDS[this.st.world];return r&&r.rules&&typeof r.rules[n]==='function'?r.rules[n](this,...a):undefined;}
  num(n,d){const r=WORLDS[this.st.world],v=r&&r.rules&&r.rules[n];return typeof v==='number'?v:d;}
  setFx(i,k,o){const p=this.st.pl[i];p.fx=p.fx||{};if(o)p.fx[k]=o;else delete p.fx[k];this.em('fx',{i,f:k,on:!!o});}
  say(x,y,t,c){this.em('say',{x,y,t,c});}
  sfx(n){this.em('sfx',{n});}
  em(k,d){if(this.live)this.evs.push(Object.assign({k},d));}
  solid(x,y){if(x<0||x>=W||y<0||y>=H)return false;return this.mask[Math.floor(y/CELL)*GW+Math.floor(x/CELL)]>0;}
  hit3(x,y){return this.solid(x-9,y)||this.solid(x,y)||this.solid(x+9,y);}
  topAt(x){for(let y=0;y<H;y+=2)if(this.solid(x,y))return y;return H;}
  op(t,x,y,r){const o=[t,Math.round(x),Math.round(y),Math.round(r)];this.st.ops.push(o);stamp(this.mask,o);this.em('op',{o});}
  mul(own){if(own<0)return 1;const p=this.st.pl[own];return(1+.07*(p.up.kog||0))*(p.pot==='earl'?1.18:p.pot==='chai'?1.1:1);}
  hurt(i,d,own){const p=this.st.pl[i];if(p.hp<=0||d<=0)return;if(own>=0)d*=this.mul(own);{const q=this.rule('hurt',i,d,own);if(q!==undefined)d=q;for(const k in p.fx||{})if(STATUS[k]&&STATUS[k].hurt){const z=STATUS[k].hurt(this,i,d,own);if(z!==undefined)d=z;}if(d<=0)return;}
    if(p.iso&&d>5){p.iso=0;d/=2;}if(p.pot==='matcha')d*=.9;d=Math.round(d);
    const a=Math.min(p.cosy,d);if(a){p.cosy-=a;d-=a;this.em('cosy',{i,d:a});}
    if(own<0&&(this.phase==='world'||this.phase==='late'))d=Math.min(d,p.hp-1); // hændelser og verdener må ikke slå ihjel direkte
    if(d<=0)return;const real=Math.min(p.hp,d);p.hp-=real;if(own>=0&&own!==i){const q=this.st.pl[own];q.dealt+=real;q.total+=real;}
    this.em('hurt',{i,d:real,x:p.x,y:p.y});if(p.hp<=0)this.em('dead',{i,x:p.x,y:p.y});}
  heal(i,d){const p=this.st.pl[i];const r=Math.min(d,p.max-p.hp);if(p.hp>0&&r>0){p.hp+=r;p.gold+=r;this.em('heal',{i,d:r});}}
  knock(i,vx,vy){const p=this.st.pl[i],m=p.pot==='kurt'?.6:1;p.vx=clamp(p.vx+vx*m,-210,210);p.vy=Math.max(p.vy+vy*m,-260);if(p.vy<0)p.air=true;}
  boom(x,y,r,dmg,own,kn=1,look='te'){
    if(own>=0&&this.st.pl[own].pot==='chai')r*=1.22;
    this.em('boom',{x,y,r,look});if(r>4)this.op(0,x,y,r*.86);
    this.st.pl.forEach((p,i)=>{if(p.hp<=0)return;const d=Math.max(0,dist(x,y,p.x,p.y-24)-22);if(d<r){const f=1-d/r;
      const dx=p.x-x,dy=p.y-24-y,l=Math.sqrt(dx*dx+dy*dy)||1;this.knock(i,dx/l*(45+80*f)*kn,(-80-60*f)*kn);this.hurt(i,dmg*(.3+.7*f),own);}});
    for(const c of this.st.crates.slice())if(dist(x,y,c.x,c.y-12)<r+14)this.take(c,own);}
  take(c,own){const s=this.st;s.crates.splice(s.crates.indexOf(c),1);if(own<0)return;const p=s.pl[own];let msg;
    if(c.g==='hp'){this.heal(own,20);msg='+20 porcelæn';}else if(c.g==='su'){p.sugar+=40;msg='+40 sukker';}else{p.inv[c.g]=(p.inv[c.g]||0)+1;msg='+1 '+WEAP[c.g].n;}
    this.em('crate',{x:c.x,y:c.y,msg,i:own});}
  walk(i,dir){const p=this.st.pl[i];if(p.air||p.hp<=0)return false;const nx=p.x+dir;let y=p.y,k=0;while(this.hit3(nx,y)&&k<5){y--;k++;}if(this.hit3(nx,y))return false;
    k=0;while(!this.hit3(nx,y+1)&&k<5){y++;k++;}p.x=nx;p.y=y;for(const c of this.st.crates.slice())if(Math.abs(c.x-p.x)<26&&Math.abs(c.y-p.y)<40)this.take(c,i);return true;}
  bodies(){let still=true;const s=this.st;s.pl.forEach((p,i)=>{
      if(p.sunk)return;for(const k in p.fx||{})if(STATUS[k]&&STATUS[k].body&&STATUS[k].body(this,i))return;
      if(p.vy>=0&&this.hit3(p.x,p.y+1)){if(p.air){p.air=false;if(p.vy>325&&p.pot!=='matcha'){this.em('thud',{i,x:p.x,y:p.y});this.hurt(i,(p.vy-325)*.1*(p.up.filt?.5:1),-1);}else if(p.vy>90)this.em('tap',{i,x:p.x,y:p.y});}
        p.vy=0;p.vx*=.7;if(Math.abs(p.vx)<8)p.vx=0;}else{p.air=true;p.vy+=GRAV*this.num('bg',this.num('g',1))*DT;p.vx*=.993;}
      if(p.air||p.vx){still=false;const n=Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))*DT/2)||1;
        for(let k=0;k<n;k++){const nx=p.x+p.vx*DT/n,sd=p.vx>0?15:-15;
          if(p.vx&&(this.solid(nx+sd,p.y-16)||this.solid(nx+sd,p.y-32))&&!this.solid(p.x,p.y-20))p.vx*=-.35;else p.x=nx;
          const dy=p.vy*DT/n;if(dy>0){if(this.hit3(p.x,p.y+dy)){let q=0;while(q++<6&&!this.hit3(p.x,p.y+.5))p.y+=.5;p.y=Math.floor(p.y)+(this.hit3(p.x,Math.floor(p.y)+1)?0:1);if(!this.hit3(p.x,p.y+1))p.vy=20;break;}p.y+=dy;}else if(dy<0){if(this.solid(p.x,p.y-46)&&!this.solid(p.x,p.y-20)){p.vy=0;break;}p.y+=dy;}}}
      if(p.y>s.coffee+16){p.sunk=true;this.em('splash',{x:p.x,y:s.coffee,big:1});if(p.hp>0){p.hp=0;const o=1-i;s.pl[o].dealt+=15;this.em('dead',{i,x:p.x,y:p.y,wet:1});}}
    });
    for(const c of s.crates.slice()){let n=0;while(!this.solid(c.x,c.y+1)&&n<5){c.y++;n++;}if(n)still=false;if(c.y>s.coffee+8)s.crates.splice(s.crates.indexOf(c),1);}
    return still;}
  muzzle(p,ang){return{x:p.x+dcos(rad(ang))*40,y:p.y-26-dsin(rad(ang))*40};}
  shot(i,k,ang,pow){const p=this.st.pl[i],m=this.muzzle(p,ang),v=pow/100*VMAX*(k==='espresso'?1.55:1);return{k,own:i,x:m.x,y:m.y,vx:dcos(rad(ang))*v,vy:-dsin(rad(ang))*v,age:0,b:0};}
  fall(o){const g=o.k==='espresso'?.45:o.slow||1;o.vy+=GRAV*g*this.num('g',1)*DT;const dr=this.num('drag',0);if(dr){o.vx*=1-dr*DT;o.vy*=1-dr*DT;}o.vx+=this.st.wind*7*this.num('wind',1)*(WEAP[o.k]?WEAP[o.k].wind:1)*DT;
    for(let i=0;i<2;i++){const f=this.st.pl[i].fx;for(const k in f)if(STATUS[k]&&STATUS[k].pull)STATUS[k].pull(this,i,o);}}  // STATUS.pull: bøjer skud (også sigtelinjen, o.probe)
  start(a){this.phase='act';this.idle=0;const p=this.st.pl[this.st.who];if(a.k==='none'||p.hp<=0)return;this.noise=0;p.ang=a.ang;p.pow=a.pow;p.w=a.k;
    if(a.k!=='te'){if(!(p.inv[a.k]>0))a.k='te';else if(--p.inv[a.k]===0){delete p.inv[a.k];p.w='te';}}
    if(a.k==='laser'){this.pr.push({k:'paw',own:this.st.who,x:clamp(a.tx,0,W)+Math.round(rnd(this.st)*20-10),y:0,age:0});this.em('laser',{x:a.tx});return;}
    if(WEAP[a.k].cast){this.em('cast',{i:this.st.who,k:a.k});WEAP[a.k].cast(this,this.st.who,a);return;}
    this.noise=a.pow;const o=this.shot(this.st.who,a.k,a.ang,a.pow);this.pr.push(o);this.em('fire',{i:this.st.who,k:a.k,pow:a.pow});this.rule('fire',o,a);}
  potHit(o,pad){for(let i=0;i<2;i++){const p=this.st.pl[i];if(p.hp<=0||(i===o.own&&o.age<20))continue;if(dist(o.x,o.y,p.x,p.y-24)<24+pad)return i;}return-1;}
  kill(o){o.dead=true;}
  stepPr(o){const s=this.st,w=WEAP[o.k];o.age++;if(PROJ[o.k]){PROJ[o.k].step(this,o);return;}
    switch(o.k){
      case'paw':if(o.age===1)o.y=Math.min(this.topAt(o.x),s.coffee);if(o.age===55){this.boom(o.x,o.y-4,WEAP.laser.r,WEAP.laser.dmg,o.own,1.5,'paw');}if(o.age>85)this.kill(o);return;
      case'spoon':if(o.age===70){const y=Math.min(this.topAt(o.x),s.coffee);this.op(0,o.x,y+14,60);this.em('scoop',{x:o.x,y});s.pl.forEach((p,i)=>{if(Math.abs(p.x-o.x)<62&&Math.abs(p.y-y)<90){this.hurt(i,14,-1);this.knock(i,(p.x<o.x?-1:1)*70,-230);}});}if(o.age>120)this.kill(o);return;
      case'sweep':if(o.age===45)s.pl.forEach((p,i)=>{if(p.hp>0){this.hurt(i,5,-1);this.knock(i,o.dir*190,-150);}});if(o.age===45)this.em('swipe',{dir:o.dir});if(o.age>90)this.kill(o);return;
      case'vort':s.pl.forEach((p)=>{const d=dist(o.x,o.y,p.x,p.y-24);if(d<250&&d>14&&p.hp>0){const m=p.pot==='kurt'?.5:1,f=(1-d/300)*m;p.vx+=(o.x-p.x)/d*17*f;p.vy+=(o.y-p.y+4)/d*12*f-7.6*f;p.air=true;p.vx=clamp(p.vx,-190,190);p.vy=clamp(p.vy,-170,260);}});
        if(o.age>62){this.kill(o);this.boom(o.x,o.y,WEAP.hvirvel.r,WEAP.hvirvel.dmg,o.own,.5,'vort');}return;
      case'drop':{if(o.age>150){this.kill(o);if(o.age%3===0)this.op(0,o.x,o.y+3,7);return;}
        for(let n=0;n<3;n++){if(!this.solid(o.x,o.y+2)){o.y+=2;o.go=0;}else if(!this.solid(o.x+o.dir*2,o.y+2)){o.x+=o.dir*2;o.y+=1;}else if(!this.solid(o.x+o.dir*2,o.y)){o.x+=o.dir*1.2;}else if(!this.solid(o.x+o.dir*2,o.y-3)&&o.go<14){o.x+=o.dir;o.y-=2;o.go++;}else{o.dir=-o.dir;break;}}
        const h=this.potHit(o,3);if(h>=0&&o.age>4){this.hurt(h,w?w.dmg:WEAP.skold.dmg,o.own);this.em('sizzle',{x:o.x,y:o.y});this.kill(o);}
        if(o.y>s.coffee){this.kill(o);}return;}
      case'teeth':{const e=s.pl[1-o.own];o.dir=e.x>o.x?1:-1;if(!this.solid(o.x,o.y+1)&&!this.solid(o.x+4,o.y+1)&&!this.solid(o.x-4,o.y+1)){o.vy=(o.vy||0)+GRAV*DT;let n=Math.max(1,Math.floor(o.vy*DT));while(n--&&!this.solid(o.x,o.y+1))o.y++;}
          else{o.vy=0;for(let n=0;n<2;n++){let k=0,y=o.y;while(this.solid(o.x+o.dir,y)&&k<9){y--;k++;}if(k<9){o.x+=o.dir;o.y=y;if(k===0&&!this.solid(o.x,o.y+1)&&this.solid(o.x,o.y+3))o.y+=2;}else o.stuck=(o.stuck||0)+1;}}
        if(o.age%9===0)this.em('chatter',{x:o.x,y:o.y});
        if(dist(o.x,o.y-8,e.x,e.y-20)<32||o.age>330||(o.stuck||0)>50){this.boom(o.x,o.y-6,WEAP.gebis.r,WEAP.gebis.dmg,o.own,1,'teeth');this.kill(o);}
        if(o.y>s.coffee){this.em('splash',{x:o.x,y:s.coffee});this.kill(o);}return;}
      case'drill':{for(let n=0;n<2;n++){o.x+=o.vx*DT/2;o.y+=o.vy*DT/2;o.run+=Math.sqrt(o.vx*o.vx+o.vy*o.vy)*DT/2;}
        if(o.age%3===0){this.op(0,o.x,o.y,15);this.em('crumb',{x:o.x,y:o.y});}
        if(this.potHit(o,10)>=0||o.run>210||o.y>s.coffee||(!this.solid(o.x+o.vx*.05,o.y+o.vy*.05)&&o.run>50)){this.boom(o.x,o.y,WEAP.citron.r,WEAP.citron.dmg,o.own,1,'citron');this.kill(o);}return;}
    }
    // almindelige kasteskyts
    this.fall(o);if(w&&w.fly)w.fly(this,o);this.rule('pro',o);if(o.dead)return;
    if(o.k==='kage'&&!o.kid&&((o.vy>0&&o.age>16)||o.age>150)){this.kill(o);this.em('split',{x:o.x,y:o.y});for(let i=-2;i<=2;i++)this.pr.push({k:'kage',kid:1,own:o.own,x:o.x,y:o.y,vx:o.vx+i*26,vy:o.vy-20+Math.abs(i)*8,age:o.age,b:i});return;}
    const sp=Math.sqrt(o.vx*o.vx+o.vy*o.vy)*DT,n=Math.max(1,Math.ceil(sp/4));
    for(let i=0;i<n;i++){const px=o.x,py=o.y;o.x+=o.vx*DT/n;o.y+=o.vy*DT/n;if(this.block(o))return;const h=this.potHit(o,5);
      if(h>=0||this.solid(o.x,o.y)){if(this.land(o,h,px,py))return;break;}}
    if(o.y>s.coffee+4||o.x<-500||o.x>W+500||o.age>1200){if(o.y>s.coffee)this.em('splash',{x:o.x,y:s.coffee});this.kill(o);}
  }
  // skjolde: STATUS[k].block(w,i,o) returnerer true, hvis skuddet er håndteret (fjernet, sendt retur ...)
  block(o){for(let i=0;i<2;i++){const p=this.st.pl[i];if(p.hp<=0||!p.fx||(i===o.own&&o.age<20&&!o.ret))continue;for(const k in p.fx)if(STATUS[k]&&STATUS[k].block&&STATUS[k].block(this,i,o))return true;}return false;}
  land(o,h,px,py){const w=WEAP[o.k]||{dmg:14,r:30};
    if(o.k==='bolle'&&h<0&&o.b<3&&o.age<420){o.b++;o.x=px;o.y=py;let nx=0,ny=0;for(let a=0;a<12;a++){const c=dcos(a*PI/6),d=dsin(a*PI/6);if(this.solid(px+c*8,py+d*8)){nx-=c;ny-=d;}}
      const l=Math.sqrt(nx*nx+ny*ny)||1;nx/=l;ny/=l;if(!nx&&!ny)ny=-1;const dot=o.vx*nx+o.vy*ny;if(dot<0){o.vx=(o.vx-1.62*dot*nx)*.86;o.vy=(o.vy-1.62*dot*ny)*.95;}o.x+=nx*2;o.y+=ny*2;this.em('boing',{x:o.x,y:o.y});return false;}
    this.kill(o);if(w.land){w.land(this,o,h,px,py);return true;}
    switch(o.k){
      case'skold':this.em('boom',{x:o.x,y:o.y,r:26,look:'skold'});for(let i=0;i<14;i++)this.pr.push({k:'drop',own:o.own,x:px+(i-6.5)*1.6,y:py-2-(i%4)*4,dir:i%2?1:-1,go:0,age:0});this.op(0,o.x,o.y,14);break;
      case'citron':{if(h>=0){this.boom(o.x,o.y,w.r,w.dmg,o.own,1,'citron');break;}const v=Math.sqrt(o.vx*o.vx+o.vy*o.vy)||1;this.pr.push({k:'drill',own:o.own,x:o.x,y:o.y,vx:o.vx/v*270,vy:o.vy/v*270,run:0,age:21});break;}
      case'hvirvel':this.em('vort',{x:px,y:py-14});this.pr.push({k:'vort',own:o.own,x:px,y:py-14,age:0});break;
      case'skum':this.op(1,o.x,o.y-8,w.r*.8);this.op(1,o.x-30,o.y+4,w.r*.5);this.op(1,o.x+30,o.y+4,w.r*.5);this.op(1,o.x+4,o.y-42,w.r*.42);this.em('cream',{x:o.x,y:o.y});break;
      case'bakke':{const p=this.st.pl[o.own];this.em('poof',{x:p.x,y:p.y});p.x=clamp(px,20,W-20);p.y=py;let k=0;while(this.hit3(p.x,p.y)&&k++<60)p.y--;p.air=true;p.vy=0;this.em('poof',{x:p.x,y:p.y});this.heal(o.own,12);break;}
      case'gebis':this.pr.push({k:'teeth',own:o.own,x:px,y:py,age:0});break;
      default:this.boom(o.x,o.y,w.r,w.dmg,o.own,o.k==='kringle'?1.5:o.k==='kage'?.45:1,o.k);
    }return true;}
  step(){if(this.done)return;this.t++;
    if(this.phase==='aim'){this.bodies();return;}
    for(const o of this.pr.slice())if(!o.dead)this.stepPr(o);this.pr=this.pr.filter(o=>!o.dead);
    if(this.rule('tick')===true)this.idle=0;const still=this.bodies();if(!this.pr.length&&still)this.idle++;else this.idle=0;
    if(this.t>4500)this.idle=99;
    if(this.idle<14)return;this.idle=0;
    const s=this.st,dead=s.pl.some(p=>p.hp<=0);
    if(this.phase==='act'){this.phase='world';if(!dead){this.rule('after');for(let i=0;i<2;i++)for(const k of Object.keys(s.pl[i].fx||{}))if(STATUS[k]&&STATUS[k].after&&s.pl[i].fx[k])STATUS[k].after(this,i);if(this.pr.length)return;}}
    if(this.phase==='world'){this.phase='late';if(!s.pl.some(p=>p.hp<=0)&&s.ev&&s.ev.in<=0){const e=s.ev;s.ev=null;this.em('event',{e});if(EVENTS[e.k]){EVENTS[e.k].run(this,e);return;}
        if(e.k==='ske')this.pr.push({k:'spoon',x:e.x,age:0});if(e.k==='pote')this.pr.push({k:'sweep',dir:e.dir,age:0});
        if(e.k==='baer')for(const x of e.xs)this.pr.push({k:'berry',own:-1,slow:.6,x,y:-60-Math.floor(rnd(s)*260),vx:0,vy:60,age:30,b:0});return;}}
    this.end();}
  end(){const s=this.st;this.done=true;this.pr=[];const a=s.pl[0].hp>0,b=s.pl[1].hp>0;
    for(const p of s.pl){delete p.vx;delete p.vy;delete p.air;delete p.sunk;p.x=Math.round(p.x*100)/100;p.y=Math.round(p.y*100)/100;}
    if(!a||!b){s.world='kage';s.wleft=0;s.win=a?0:b?1:-1;if(s.win>=0)s.score[s.win]++;s.ev=null;
      s.pl.forEach((p,i)=>{p.gain=Math.round((75+Math.min(130,p.dealt)*.55+(i===s.win?20:45))*(1+.2*(p.up.sod||0)));p.sugar+=p.gain;});
      s.phase=s.win>=0&&s.score[s.win]>=s.need?'over':'shop';s.ready=[null,null];if(s.win>=0)s.who=1-s.win;else s.who=1-s.who;return;}
    s.who=1-s.who;s.turn++;s.wind=clamp(Math.round(s.wind*.4+(rnd(s)*2-1)*9),-10,10);
    const p=s.pl[s.who],h=(p.pot==='kamille'?3:0)+3*(p.up.guld||0);if(h&&s.turn>1)this.heal(s.who,h);
    if(s.turn>=16)s.coffee-=20;
    for(const k of Object.keys(p.fx||{}))if(STATUS[k]&&STATUS[k].turn)STATUS[k].turn(this,s.who);
    if(s.pl.some(q=>q.hp<=0))for(const q of s.pl)q.hp=Math.max(1,q.hp); // status og verden må aldrig dræbe mellem ture
    this.shift();s.mad=madOf(s);
    const evs=Object.keys(EVENTS).filter(k=>(EVENTS[k].tier||0)*25<=s.mad);
    if(s.ev)s.ev.in--;else if(s.turn%4===2&&evs.length&&rnd(s)<.35+s.mad/160){const k=evs[Math.floor(rnd(s)*evs.length)];s.ev=Object.assign({k,in:1},EVENTS[k].make(this));}
    else if(s.turn%4===2){const r=rnd(s),lead=s.pl[0].hp>s.pl[1].hp?0:s.pl[1].hp>s.pl[0].hp?1:rnd(s)<.5?0:1;
      if(r<.36)s.ev={k:'ske',in:1,x:Math.round(s.pl[lead].x+rnd(s)*40-20)};else if(r<.66)s.ev={k:'pote',in:1,dir:rnd(s)<.5?-1:1};
      else{const xs=[];for(let i=0;i<4;i++){const q=Math.round(40+rnd(s)*440);xs.push(700-q,700+q);}s.ev={k:'baer',in:1,xs};}}
    if(s.turn%3===2&&s.crates.length<3){const x=Math.round(700+(rnd(s)*2-1)*450),y=this.topAt(x),r=rnd(s),ks=Object.keys(WEAP).filter(k=>k!=='te'&&k!=='kringle');
      if(y<s.coffee-20)s.crates.push({x,y:y-1,g:r<.3?'hp':r<.5?'su':ks[Math.floor(rnd(s)*ks.length)]});}
  }
}
// Virkelighedsbrud: skift af verden sker mellem ture og er en del af spiltilstanden, så begge spillere ser det samme
World.prototype.shift=function(){const s=this.st;if(s.world!=='kage'){if(--s.wleft>0)return;this.rule('leave');s.world='kage';s.wd={};s.wnext=s.turn+(s.round===1?2:s.round===2?1:rnd(s)<.5?0:1);if(s.wnext>s.turn)return;}
  if(s.turn<s.wnext)return;const ok=Object.keys(WORLDS).filter(k=>k!=='kage'&&(WORLDS[k].tier||0)<=s.round);let c=ok.filter(k=>!s.seen.includes(k));if(!c.length){s.seen=s.seen.slice(-2);c=ok.filter(k=>!s.seen.includes(k));}if(!c.length)return;
  this.toWorld(c[Math.floor(rnd(s)*c.length)]);};
World.prototype.toWorld=function(id){const s=this.st;s.seen.push(id);s.world=id;s.wleft=WORLDS[id].turns||4;s.wd={};this.rule('enter');};
function resolve(st,a){const w=new World(st);w.start(clone(a));let n=0;while(!w.done&&n++<6000)w.step();return w.st;}
function cleanState(w){const s=clone(w.st);for(const p of s.pl){delete p.vx;delete p.vy;delete p.air;delete p.sunk;}return s;}
// flyvning uden sideeffekter (sigtelinje og bot)
function flight(w,i,k,ang,pow,max,cb){const o=w.shot(i,k,ang,pow),e=w.st.pl[1-i];o.probe=1;let best=1e9;
  for(let n=0;n<max;n++){o.age++;w.fall(o);if(WEAP[k].fly)WEAP[k].fly(w,o);w.rule('pro',o);if(o.dead)break;
    const m=Math.max(1,Math.ceil(Math.sqrt(o.vx*o.vx+o.vy*o.vy)*DT/6));for(let j=0;j<m;j++){o.x+=o.vx*DT/m;o.y+=o.vy*DT/m;const h=w.potHit(o,5);if(h>=0||w.solid(o.x,o.y)||o.y>w.st.coffee)return{x:o.x,y:o.y,d:h===1-i?0:dist(o.x,o.y,e.x,e.y-20),n,hit:h};}
    if(cb)cb(o,n);if(o.x<-300||o.x>W+300)break;}
  return{x:o.x,y:o.y,d:9e3,n:max};}

// ===== BOT =====
function botThink(st,lvl,R=Math.random){
  const me=st.who,w=new World(st),p=w.st.pl[me],e=w.st.pl[1-me];let walked=0;
  const crate=w.st.crates.find(c=>Math.abs(c.x-p.x)<fuelOf(p)&&R()<.4+lvl*.2),dg=[];
  if(st.ev&&st.ev.k==='ske')dg.push({x:st.ev.x,r:75});for(const q of w.st.pl)for(const k in q.fx||{})if(STATUS[k]&&STATUS[k].flee){const z=STATUS[k].flee(q.fx[k]);if(z)dg.push(z);}
  const flee=lvl>0&&R()<.4+lvl*.3?dg.find(z=>Math.abs(z.x-p.x)<z.r):null;
  if(crate||flee||R()<.25){const dir=crate?Math.sign(crate.x-p.x)||1:flee?(p.x<flee.x?-1:1):R()<.5?-1:1,go=crate?Math.abs(crate.x-p.x)+6:flee?flee.r-Math.abs(flee.x-p.x)+8:R()*60;
    const bx=p.x;for(;walked<Math.min(go,fuelOf(p));walked++){const nx=p.x+dir;if(nx<205||nx>W-205||w.topAt(nx)>p.y+60||!w.walk(me,dir))break;}}
  const pre=cleanState(w),ks=['te'].concat(Object.keys(p.inv).filter(k=>p.inv[k]>0&&k!=='bakke'&&(k!=='skum')));
  const cand=[];
  const search=k=>{let b=[];const n=lvl===0?70:150;for(let q=0;q<n;q++){const a=p.x<e.x?20+R()*75:85+R()*75,pw=25+R()*75,f=flight(w,me,k==='bolle'||k==='gebis'?k:k,a,pw,360);b.push({k,ang:a,pow:pw,d:f.d});}
    b.sort((x,y)=>x.d-y.d);let c=b[0];for(let q=0;q<60&&c.d>4;q++){const a=c.ang+(R()-.5)*6,pw=clamp(c.pow+(R()-.5)*6,10,100),f=flight(w,me,k,a,pw,360);if(f.d<c.d)c={k,ang:a,pow:pw,d:f.d};}return c;};
  const pick=[];const pool=ks.slice();const base=pool.shift();pick.push(base);while(pool.length&&pick.length<(lvl===0?2:lvl===1?4:6))pick.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  for(const k of pick)cand.push(WEAP[k].target||WEAP[k].cast?{k,ang:p.ang,pow:p.pow,tx:Math.round(WEAP[k].tx?WEAP[k].tx(pre,me,R):e.x),d:0}:search(k));
  let best=null,bs=-1e9;for(const c of cand){const r=resolve(pre,c),q=r.pl;const sure=WEAP[c.k].cast||c.k==='laser'?1:[.4,.6,.85][lvl]; // kast rammer sjældent så godt i virkeligheden, som botten regner ud
    let s=((e.hp-q[1-me].hp)+(q[1-me].hp<=0?60:0))*sure-(p.hp-q[me].hp)*1.1-(q[me].hp<=0?120:0)-(WEAP[c.k].c||0)/WEAP[c.k==='te'?'kage':c.k].q*.05+(WEAP[c.k].bot?WEAP[c.k].bot(pre,me,r):0);if(s>bs){bs=s;best=c;}}
  const er=[7,3.2,1.1][lvl]*Math.max(.35,1-st.turn*.07);const g=()=>(R()+R()+R()-1.5)*1.3;
  const act={k:best.k,ang:Math.round((best.ang+g()*er)*10)/10,pow:Math.round(clamp(best.pow+g()*er,8,100)*10)/10};if(WEAP[best.k].target)act.tx=Math.round(best.tx+g()*er*6);
  return{pre,act};
}
function botShop(st,side,R=Math.random){const p=clone(st.pl[side]),out=[];let n=0;while(n++<30){const ids=Object.keys(UPS).filter(u=>u!=='naese'&&price(p,u)<=p.sugar).concat(Object.keys(WEAP).filter(k=>WEAP[k].c<=p.sugar&&!['skum','bakke'].includes(k)&&(p.inv[k]||0)<3));
    if(!ids.length)break;const ups=ids.filter(i=>UPS[i]),id=ups.length&&R()<.6?ups[Math.floor(R()*ups.length)]:ids[Math.floor(R()*ids.length)];buy(p,id);out.push(id);if(R()<.15)break;}return out;}
