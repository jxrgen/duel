// ===== TOLV VÅBEN FRA KÆLDEREN =====
// Regler er deterministiske (rnd(w.st), dsin/dcos). Tegning ligger nederst og rører aldrig st.
{
const E=i=>1-i,PO=(w,i)=>w.st.pl[i];
const has=(p,k)=>p.fx&&p.fx[k];
// skade mellem ture: må aldrig slå ihjel
function drain(w,i,d,own){const p=PO(w,i),r=Math.min(Math.round(d),p.hp-1);if(p.hp<=0||r<=0)return 0;p.hp-=r;if(own>=0&&own!==i){const q=PO(w,own);q.dealt+=r;q.total+=r;}w.em('hurt',{i,d:r,x:p.x,y:p.y});return r;}
const ground=(w,x,y)=>{y=Math.floor(y);let n=0;while(n++<400&&w.solid(x,y))y--;while(n++<800&&y<H&&!w.solid(x,y+1))y++;return y;};
const near=(w,x,y)=>{const a=PO(w,0),b=PO(w,1),da=dist(x,y,a.x,a.y-24),db=dist(x,y,b.x,b.y-24);return da<=db?[0,da]:[1,db];};
const say=(w,x,y,t,c)=>w.say(x+(x<700?1:-1)*Math.min(120,t.length*8),y,t,c);
const goodTop=(w,x)=>{const y=w.topAt(x);return y<w.st.coffee-26&&y>60;};

// ---------- 1 paraply ----------
Object.assign(WEAP,{
 paraply:{n:'Den vrangvillige paraply',btn:'Slå op',lv:4,d:'Skjold. Sender det næste skud ovenfra retur til afsenderen.',help:'Fundet i en grøft, stadig knyttet hånd om skaftet. Holder, til den er brugt, dog højst to af modstanderens ture. Tager kun direkte træffere oppefra. Modtræk: ram jorden ved siden af, sav, send elevatoren, eller skyd noget billigt først.',dmg:0,r:0,wind:0,c:45,q:2,
  cast(w,i){w.setFx(i,'paraply',{t:2,n:1});w.sfx('paraply');say(w,PO(w,i).x,PO(w,i).y-120,'VRANG','#d8cdb0');w.pr.push({k:'vent',x:PO(w,i).x,y:PO(w,i).y-40,n:34,age:0});},
  bot:(st,me,r)=>has(st.pl[me],'paraply')?-60:15},
 dukke:{n:'Forbandet dukke',btn:'Stik nålen i',lv:3,m:4,d:'I to ture tager modstanderen 40 % af al skade, DU får.',help:'Dukken deler al skade på dig: du tager 60 %, modstanderen 40 %. Også hvis du selv springer dig i luften, falder eller bliver bidt af katten. Modtræk: vent den ud, eller brug din tur på at hele.',dmg:0,r:0,wind:0,c:50,q:2,
  cast(w,i){w.setFx(i,'dukke',{t:2});w.sfx('dukke');say(w,PO(w,i).x,PO(w,i).y-120,'NU DELER VI','#c98f86');w.pr.push({k:'vent',x:PO(w,i).x,y:PO(w,i).y-60,n:46,age:0});},
  bot:(st,me)=>has(st.pl[me],'dukke')?-60:15},
 muld:{n:'Grav dig ned',btn:'Grav',target:1,lv:2,m:2,d:'Peg på et sted. Du ligger under kagen til næste tur, får 10 porcelæn og kommer op dér.',help:'Potten er under jorden i modstanderens tur og dukker op, hvor du pegede (højst 330 skridt væk). Står modstanderen oven på, får han en overraskelse. Det skræller også igler af. Modtræk: citronskive, elevator og atomkringle når helt derned.',dmg:18,r:62,wind:0,c:40,q:1,
  cast(w,i,a){const p=PO(w,i),t=clamp(Math.round(a.tx===undefined?p.x:a.tx),Math.max(190,Math.round(p.x)-330),Math.min(1210,Math.round(p.x)+330));let x=Math.round(p.x);for(let q=0;q<=90;q++){const c=Math.round(t+(p.x-t)*q/90);if(goodTop(w,c)){x=c;break;}}
    w.setFx(i,'igle',null);w.pr.push({k:'grave',own:i,x:p.x,y:p.y,x0:p.x,y0:p.y,tx:x,age:0});w.sfx('grav');},
  tx:(st,me,R)=>st.pl[me].x+(R()*2-1)*300,
  bot(st,me,r){const p=st.pl[me];return has(p,'muld')?-50:9+(has(p,'igle')?12:0)+(st.ev?4:0);}},
 grav:{n:'Din egen begravelse',btn:'Lad dig begrave',lv:3,m:7,d:'Du får 30 porcelæn. Om to ture rækker noget op af graven.',help:'Kort tale, ingen gæster: 30 porcelæn, og igler falder af. Men graven bliver stående, og efter modstanderens anden tur griber en hånd den potte, der står nærmest (14 skade). Gå væk fra den - eller lok modstanderen derhen.',dmg:0,r:0,wind:0,c:38,q:1,
  cast(w,i){const p=PO(w,i);w.setFx(i,'igle',null);w.setFx(i,'grav',{x:Math.round(p.x+(p.x<PO(w,E(i)).x?-46:46)),y:Math.round(p.y),t:2});w.pr.push({k:'praest',own:i,x:p.x,y:p.y,age:0});w.sfx('klokke');},
  bot:(st,me)=>has(st.pl[me],'grav')?-30:-3+(has(st.pl[me],'igle')?12:0)},
 pagt:{n:'Pagt med kreditoren',btn:'Skriv under',lv:5,m:16,d:'Få 32 porcelæn nu. Betal 18 om tre ture - eller lad modstanderen betale.',help:'Kreditoren står bag dig og tæller. Når du at gøre 45 skade på modstanderen, før tiden er gået, opsøger han ham i stedet (16 skade). Ellers tager han 18 porcelæn fra dig.',dmg:0,r:0,wind:0,c:55,q:1,
  cast(w,i){const p=PO(w,i);w.setFx(i,'pagt',{t:3,b:p.dealt});w.pr.push({k:'pagt',own:i,x:p.x,y:p.y-60,age:0});w.sfx('pagt');},
  bot:(st,me)=>has(st.pl[me],'pagt')?-60:-9},
 bier:{n:'Bier, der hører alt',btn:'Hæng boet op',lv:4,m:7,d:'I tre ture: skyder nogen med kraft over 55, bliver de stukket.',help:'Boet hænger midt imellem jer i tre ture. Bierne stikker (15 skade) enhver, der skyder med mere end 55 i kraft - også dig, men modstanderen har to af de tre ture. Hvisk: skyd blødt, gå tættere på, eller brug noget uden kraft.',dmg:15,r:0,wind:0,c:55,q:2,
  cast(w,i){const a=PO(w,0),b=PO(w,1),x=Math.round((a.x+b.x)/2),y=Math.round(Math.min(w.topAt(x),a.y,b.y)-150);for(const j of[0,1])w.setFx(j,'bier',null);w.setFx(i,'bier',{x,y:Math.max(60,y),t:4});w.sfx('bi');say(w,x,Math.max(60,y)-60,'STILLE','#ffc531');w.pr.push({k:'vent',x,y:Math.max(60,y),n:60,age:0});},
  bot:(st,me)=>st.pl.some(p=>has(p,'bier'))?-60:12},
 dommer:{n:'Den blinde dommer',btn:'Kald på ham',lv:4,m:11,d:'Den med MEST porcelæn dømmes. Jo større forspring, jo hårdere dom.',help:'Ingen har set hans øjne, kun hammeren. Dommen er 12 skade plus halvdelen af forskellen i porcelæn (højst 40). Fører du selv, rammer den dig. Står I lige, dømmes den, der kaldte.',dmg:40,r:0,wind:0,c:55,q:1,
  cast(w,i){const a=PO(w,0),b=PO(w,1);w.pr.push({k:'dommer',own:i,x:clamp((a.x+b.x)/2,300,1100),y:Math.min(w.topAt((a.x+b.x)/2),w.st.coffee),g:-1,age:0});w.sfx('ret');}},
 // ---------- kasteskyts ----------
 gaas:{n:'Den plukkede gås',lv:3,m:4,d:'Målsøgende. Bider - og kommer hjem med et af modstanderens våben.',help:'Hun er plukket, men ikke død. På vej ned leder hun selv efter modstanderen, hvis han er inden for 240 skridt. Bider hun, tager hun et tilfældigt våben med tilbage til dig.',dmg:30,r:36,wind:.7,c:65,q:1,up:1,
  fly(w,o){if(!o.on){if(o.vy<0&&o.age<110)return;const e=PO(w,E(o.own));if(Math.abs(e.x-o.x)>240)return;o.on=1;if(!o.probe){w.sfx('gaas');say(w,o.x,o.y-30,'HUN HAR SET DIG','#fff');}}
    const e=PO(w,E(o.own)),dx=e.x-o.x,dy=e.y-24-o.y,l=Math.sqrt(dx*dx+dy*dy)||1;o.vx=(o.vx+dx/l*900*DT)*.965;o.vy=(o.vy+dy/l*620*DT-GRAV*.55*DT)*.975;},
  land(w,o,h){const e=E(o.own),p=PO(w,e);w.boom(o.x,o.y,WEAP.gaas.r,WEAP.gaas.dmg,o.own,1,'gaas');if(p.hp>0&&dist(o.x,o.y,p.x,p.y-24)<64){const ks=Object.keys(p.inv).filter(k=>p.inv[k]>0&&WEAP[k]);if(ks.length){const k=ks[Math.floor(rnd(w.st)*ks.length)];if(--p.inv[k]<=0)delete p.inv[k];const q=PO(w,o.own);q.inv[k]=(q.inv[k]||0)+1;say(w,o.x,o.y-90,'Taget: '+WEAP[k].n,'#ffc531');}w.pr.push({k:'gaasvaek',own:o.own,x:o.x,y:o.y-20,age:0});}w.sfx('gaas');},
  bot(st,me,r){const n=p=>Object.values(p.inv).reduce((a,b)=>a+b,0);return n(r.pl[E(me)])<n(st.pl[E(me)])?10:0;}},
 igle:{n:'Porcelænsigle',lv:5,m:11,d:'Bider sig fast: flytter 8 porcelæn over til dig i hver af hans tre næste ture.',help:'Ram modstanderen, eller tæt på (60 skridt). Iglen suger i starten af hver af værtens tre næste ture. Rammer du dig selv, suger den den anden vej. Modtræk: grav dig ned, eller hold din egen begravelse.',dmg:9,r:26,wind:.8,c:60,q:1,
  land(w,o){w.boom(o.x,o.y,WEAP.igle.r,WEAP.igle.dmg,o.own,.3,'igle');const[j,d]=near(w,o.x,o.y);if(d<84&&PO(w,j).hp>0&&!has(PO(w,j),'muld')){w.setFx(j,'igle',{t:3});w.sfx('igle');say(w,PO(w,j).x,PO(w,j).y-120,'DEN SIDDER FAST','#b9a3b0');}else say(w,o.x,o.y-30,'Den fandt ingen','#b9a3b0');},
  bot(st,me,r){const a=has(r.pl[E(me)],'igle'),b=has(r.pl[me],'igle');return(a&&!has(st.pl[E(me)],'igle')?28:0)-(b&&!has(st.pl[me],'igle')?28:0);}},
 tlf:{n:'Opkald fra kælderen',lv:4,m:2,d:'Lander og ringer. Efter modstanderens tur er der en, der tager den. Stor eksplosion.',help:'Telefonen springer først, når modstanderen har haft sin tur. Han kan gå sin vej - det kan du også. Den falder med, hvis kagen graves væk under den.',dmg:52,r:92,wind:.6,c:55,q:2,
  land(w,o,h,px,py){const y=h>=0?PO(w,h).y:py;w.setFx(o.own,'tlf',{x:Math.round(px),y:Math.round(y)});w.sfx('ring');say(w,px,y-60,'DET RINGER','#fff');w.pr.push({k:'vent',x:px,y:y-20,n:40,age:0});},
  bot(st,me,r){const f=has(r.pl[me],'tlf');if(!f||r.phase!=='play')return 0;const a=r.pl[E(me)],b=r.pl[me],v=p=>{const d=Math.abs(p.x-f.x);return d<20?21:d<60?14:d<95?5:0;};return v(a)-v(b)*1.3;}},
 hul:{n:'Det åbne hul',lv:5,m:16,d:'Et hul i luften, der bøjer alle skud, sluger dem og giver dem tilbage et andet sted.',help:'Hullet bliver i to af dine ture. Alt, hvad der flyver forbi inden for 230 skridt, bliver suget til. Skud, det sluger, falder ned et helt andet sted. Potter tæt på mister 11 porcelæn efter hver tur. Sigtelinjen viser, hvordan det bøjer.',dmg:20,r:44,wind:.5,c:60,q:1,
  land(w,o,h,px,py){w.boom(o.x,o.y,WEAP.hul.r,WEAP.hul.dmg,o.own,.4,'hul');const y=Math.round(Math.max(60,py-95));for(const j of[0,1])w.setFx(j,'hul',null);w.setFx(o.own,'hul',{x:Math.round(px),y,t:2,n:1});w.sfx('hul');w.pr.push({k:'vent',x:px,y,n:40,age:0});},
  bot(st,me,r){const f=has(r.pl[me],'hul');if(!f)return 0;const v=p=>dist(p.x,p.y-24,f.x,f.y)<125?15:0;return 3+v(r.pl[E(me)])-v(r.pl[me])*1.2;}},
 skakt:{n:'Elevator til kælderen',lv:4,m:4,d:'Borer en skakt lige ned. Den, der står dér, kører med. Nederst går dørene op.',help:'Elevatoren rammer dem, der gemmer sig: under en paraply, bag en mur eller nede i kagen. Skakten er dyb, og det er svært at skyde op af den. Men potten på kanten slipper fri.',dmg:35,r:56,wind:.4,c:55,q:2,
  land(w,o,h,px,py){const x=h>=0?PO(w,h).x*.85+px*.15:px,y=h>=0?PO(w,h).y:py;w.pr.push({k:'elev',own:o.own,x:Math.round(x),y:Math.round(y),y1:Math.min(Math.round(y)+130,w.st.coffee-88),n:0,age:0});w.sfx('ding');}}
});

// medlidenhed: fortæl det én gang i starten af runden
HOOK.turn.push((st,p)=>{const i=st.pl.indexOf(p);if(st.turn>1||!p||!p.mercy||typeof toast!=='function')return;toast(p.name+': Medlidenhed, '+p.mercy.s+' strik'+(p.mercy.g&&WEAP[p.mercy.g]?' og '+WEAP[p.mercy.g].n:''));});
// ---------- forløb ----------
PROJ.vent={step(w,o){if(o.age>o.n)w.kill(o);}};
PROJ.grave={step(w,o){const p=PO(w,o.own);if(o.age===1){w.em('puff',{x:p.x,y:p.y,n:12,col:['#5a4231','#8d7a5a'],sp:210,o:{up:120,r:6}});w.op(0,p.x,p.y+2,15);}
  if(o.age===24){const top=ground(w,o.tx,w.topAt(o.tx));p.x=o.tx;p.y=Math.min(top+96,w.st.coffee-10);p.vx=p.vy=0;p.air=false;w.setFx(o.own,'muld',{s:top});w.heal(o.own,10);}
  if(o.age>24&&o.age%8===0)w.em('puff',{x:o.x,y:o.y,n:3,col:['#5a4231','#8d7a5a'],sp:80,o:{up:50,r:4}});
  o.x=o.x0+(o.tx-o.x0)*Math.min(1,o.age/50);o.y=ground(w,o.x,w.topAt(o.x));if(o.age>62)w.kill(o);}};
PROJ.praest={step(w,o){if(o.age===55){w.heal(o.own,30);say(w,o.x,o.y-110,'HVIL','#fff');}if(o.age>95)w.kill(o);}};
PROJ.pagt={step(w,o){if(o.age===50){w.heal(o.own,32);w.sfx('latter');say(w,o.x,o.y-60,'UNDERSKREVET','#d0603a');}if(o.age>80)w.kill(o);}};
PROJ.regning={step(w,o){const p=PO(w,o.v);o.x=p.x;o.y=p.y-60;if(o.age>50)w.kill(o);}};
PROJ.dommer={step(w,o){const a=PO(w,0),b=PO(w,1);if(o.age===50){o.g=a.hp>b.hp?0:b.hp>a.hp?1:o.own;o.gx=PO(w,o.g).x;say(w,o.x,o.y-270,'SKYLDIG','#ffc531');w.sfx('ret');}
  if(o.g>=0){o.gx=PO(w,o.g).x;o.gy=PO(w,o.g).y;}
  if(o.age===92){const d=Math.min(40,12+Math.abs(a.hp-b.hp)*.5);w.em('boom',{x:o.gx,y:o.gy-40,r:44,look:'dom'});w.em('shake',{n:7});w.sfx('hammer');const p=PO(w,o.g);if(has(p,'muld'))say(w,o.gx,o.gy-150,'Ikke til stede','#fff');else{w.hurt(o.g,d,o.g===o.own?-1:o.own);w.knock(o.g,0,-90);}w.op(0,o.gx,o.gy+6,16);}
  if(o.age>135)w.kill(o);}};
PROJ.gaasvaek={step(w,o){const p=PO(w,o.own);o.x+=(p.x-o.x)*.045;o.y+=(p.y-150-o.y)*.03-1.6;if(o.age>65)w.kill(o);}};
PROJ.opkald={step(w,o){if(o.age===2)w.sfx('ring');if(o.age===48){w.sfx('roest');say(w,o.x,o.y-90,['DET ER TIL DIG','JEG STÅR I KØKKENET','DU HAR ALLEREDE TAGET DEN','JEG RINGER INDEFRA','HVEM ER DET, DER TRÆKKER VEJRET?'][Math.floor(rnd(w.st)*5)],'#d0603a');}
  if(o.age>=96){w.kill(o);w.boom(o.x,o.y-10,WEAP.tlf.r,WEAP.tlf.dmg,o.own,1.1,'tlf');}}};
PROJ.elev={step(w,o){if(!o.st){if(o.age%5===1){w.op(0,o.x,o.y+4,23);o.n++;w.em('puff',{x:o.x,y:o.y+14,n:2,col:['#6d706b','#8d7a5a'],sp:120,o:{up:60,r:3}});w.sfx('elev');}o.y+=2.6;if(o.y>=o.y1||o.n>13){o.st=o.age;w.sfx('ding');say(w,o.x,o.y-70,'NED','#ffc531');}}
  else{if(o.age===o.st+34)w.em('elevop',{x:o.x,y:o.y});if(o.age>=o.st+62){w.kill(o);w.boom(o.x,o.y-14,WEAP.skakt.r,WEAP.skakt.dmg,o.own,.55,'elev');}}}};
PROJ.bistik={step(w,o){const p=PO(w,o.v),f=Math.min(1,o.age/58);o.x=o.x0+(p.x-o.x0)*f;o.y=o.y0+(p.y-40-o.y0)*f-40*f*(1-f)*4*.4;if(o.age%14===1)w.sfx('bi');if(o.age===62){say(w,p.x,p.y-120,'DE HØRTE DIG','#ffc531');w.hurt(o.v,WEAP.bier.dmg,o.v===o.own?-1:o.own);}if(o.age>95)w.kill(o);}};
PROJ.haand={step(w,o){if(o.age===2)w.sfx('klokke');if(o.age===46){const[j,d]=near(w,o.x,o.y-24);if(d<118&&!has(PO(w,j),'muld')){o.v=j;say(w,PO(w,j).x,PO(w,j).y-120,'KOM NED TIL MIG','#a9ad86');w.hurt(j,14,j===o.own?-1:o.own);w.knock(j,(o.x-PO(w,j).x)*1.2,-60);}else say(w,o.x,o.y-90,'Den venter','#a9ad86');}if(o.age>95)w.kill(o);}};

// ---------- tilstande ----------
const tick=(w,i,k)=>{const f=PO(w,i).fx[k];if(--f.t<=0){w.setFx(i,k,null);return true;}return false;};
STATUS.paraply={n:'Vrang paraply',d:'Det næste skud, der rammer dig ovenfra, ryger retur. Fra siden, nedefra og ved stænk er du ubeskyttet.',turn(w,i){tick(w,i,'paraply');},block(w,i,o){if(o.own===i||PROJ[o.k]||(o.ret||0)>3)return false;const p=PO(w,i),cx=p.x,cy=p.y-34,d=dist(o.x,o.y,cx,cy);if(d>54||o.y>p.y-26)return false;
  const f=p.fx.paraply;f.n-=o.kid?.34:1;const l=d||1,s=.88+rnd(w.st)*.16;o.vx=-o.vx*s;o.vy=-Math.abs(o.vy)*s;o.x=cx+(o.x-cx)/l*58;o.y=cy+(o.y-cy)/l*58;o.own=i;o.age=0;o.on=0;o.ret=(o.ret||0)+1;w.em('paraply',{x:o.x,y:o.y,i});say(w,cx,cy-80,'RETUR','#d8cdb0');w.sfx('retur');if(f.n<=.01)w.setFx(i,'paraply',null);return true;}};
STATUS.dukke={n:'Forbandet dukke',d:'Du tager kun 60 % af al skade. Modstanderen får resten.',turn(w,i){tick(w,i,'dukke');},hurt(w,i,d,own){if(w._dk||d<2)return;w._dk=1;w.sfx('dukke');w.hurt(E(i),d*.4,-1);w._dk=0;return d*.6;}};
STATUS.igle={n:'Igle',d:'Den suger 8 porcelæn over til modstanderen, hver gang din tur starter. Grav dig ned, eller hold din begravelse for at slippe af med den.',turn(w,i){const r=drain(w,i,8,E(i));if(r)w.heal(E(i),r);w.sfx('igle');tick(w,i,'igle');}};
STATUS.pagt={n:'Pagt',d:'Gør 45 skade på modstanderen, før tiden er gået, ellers tager kreditoren 18 porcelæn fra dig.',turn(w,i){const p=PO(w,i),f=p.fx.pagt;if(p.dealt-f.b>=45){w.setFx(i,'pagt',null);drain(w,E(i),16,i);w.sfx('latter');say(w,PO(w,E(i)).x,PO(w,E(i)).y-120,'HAN BETALER','#d0603a');}else if(--f.t<=0){w.setFx(i,'pagt',null);drain(w,i,18,-1);w.sfx('latter');say(w,p.x,p.y-120,'BETALINGSDAG','#d0603a');}}};
STATUS.muld={n:'Begravet',d:'Du ligger skjult i kagen og kommer op, når din tur starter. Kun det, der borer eller er meget stort, når dig.',hide:1,body(w,i){const p=PO(w,i);p.vx=p.vy=0;p.air=false;if(w.solid(p.x,p.y-24)||w.solid(p.x,p.y-44)){if(p.y>w.st.coffee-6)p.y=w.st.coffee-6;return true;}w.setFx(i,'muld',null);say(w,p.x,p.y-90,'FUNDET','#ffc531');return false;},
  turn(w,i){const p=PO(w,i);let x=p.x;for(let q=0;q<120&&!goodTop(w,x);q++)x=p.x+(q%2?1:-1)*q*6;x=clamp(x,180,1220);p.x=x;p.y=ground(w,x,w.topAt(x));let k=0;while(w.hit3(p.x,p.y)&&k++<80)p.y--;w.setFx(i,'muld',null);w.em('puff',{x:p.x,y:p.y,n:12,col:['#5a4231','#8d7a5a'],sp:200,o:{up:120,r:6}});w.sfx('grav');
    const e=PO(w,E(i));if(Math.abs(e.x-p.x)<62&&Math.abs(e.y-p.y)<90&&!has(e,'muld'))drain(w,E(i),18,i);}};
STATUS.grav={n:'Grav',d:'Efter modstanderens anden tur griber en hånd den potte, der står nærmest graven. Gå væk.',after(w,i){const f=PO(w,i).fx.grav;if(w.st.who===i||--f.t>0)return;w.setFx(i,'grav',null);w.pr.push({k:'haand',own:i,x:f.x,y:ground(w,f.x,f.y-30),v:-1,age:0});},flee:f=>f.t<2?{x:f.x,r:112}:null};
STATUS.tlf={n:'Telefon',d:'Din telefon ringer og springer efter modstanderens tur. Hold dig ude af den røde ring.',after(w,i){const f=PO(w,i).fx.tlf;f.y=ground(w,f.x,f.y-4);if(f.y>w.st.coffee){w.setFx(i,'tlf',null);say(w,f.x,w.st.coffee-30,'Den ringer stadig dernede','#fff');return;}if(w.st.who===i)return;w.setFx(i,'tlf',null);w.pr.push({k:'opkald',own:i,x:f.x,y:f.y,age:0});},flee:f=>({x:f.x,r:118})};
STATUS.hul={n:'Sort hul',d:'Dit hul bøjer og sluger alle skud. Potter inden for ringen mister 11 porcelæn efter hver tur, også din.',turn(w,i){if(tick(w,i,'hul'))w.sfx('hul');},
  pull(w,i,o){const f=PO(w,i).fx.hul,dx=f.x-o.x,dy=f.y-o.y,d=Math.sqrt(dx*dx+dy*dy)||1;if(d>230||o.spit)return;if(d<21&&o.age>8){if(o.probe){o.dead=1;return;}o.spit=1;o.x=280+rnd(w.st)*840;o.y=-30;o.vx=rnd(w.st)*80-40;o.vy=120;say(w,f.x,f.y-50,'IKKE SULTEN','#b9a3b0');w.sfx('boevs');return;}const a=(1-d/260)*1150*DT;o.vx+=dx/d*a;o.vy+=dy/d*a;},
  after(w,i){const f=PO(w,i).fx.hul;if(f.n){f.n=0;return;}w.st.pl.forEach((p,j)=>{if(p.hp>0&&!has(p,'muld')&&dist(p.x,p.y-24,f.x,f.y)<125){w.hurt(j,11,j===i?-1:i);w.knock(j,clamp(f.x-p.x,-60,60),-90);w.sfx('hul');}});},flee:f=>({x:f.x,r:128})};
STATUS.bier={n:'Bibo',d:'Skyd med højst 55 i kraft, så længe boet hænger. Ellers stikker bierne.',after(w,i){const f=PO(w,i).fx.bier,v=w.st.who,n=w.noise||0;f.t--;if(n>55&&!has(PO(w,v),'muld'))w.pr.push({k:'bistik',own:i,v,x:f.x,y:f.y,x0:f.x,y0:f.y,age:0});if(f.t<=0){w.setFx(i,'bier',null);}}};

// ===== LYD =====
Object.assign(SFX,{
 paraply:({tone,noise})=>{noise(.16,.4,900,5000,0,'bandpass');tone(180,640,.14,.18,'triangle',.05);tone(1500,900,.3,.05,'sine',.12);},
 retur:({tone,noise})=>{tone(260,1300,.12,.25,'square');tone(1300,1500,.4,.1,'sine',.1);noise(.1,.3,4000,900);},
 dukke:({tone})=>{for(let i=0;i<4;i++)tone([660,622,660,440][i],[655,610,650,300][i],.16,.1,'triangle',i*.13);tone(70,45,.7,.22,'sawtooth',.1);},
 grav:({tone,noise})=>{for(let i=0;i<5;i++)noise(.09,.45,700,200,i*.08);tone(120,50,.5,.25,'sine');},
 klokke:({tone})=>{for(const t of[0,.55])for(const[f,v]of[[196,.2],[392,.1],[466,.08],[1180,.03]])tone(f,f*.985,1.1,v,'sine',t);},
 pagt:({tone,noise})=>{noise(.5,.3,300,2600);tone(66,62,.9,.25,'sawtooth');tone(93,88,.9,.18,'sawtooth',.05);tone(2400,2300,.06,.08,'square',.5);},
 latter:({tone})=>{for(let i=0;i<6;i++)tone(210-i*16,120-i*8,.1,.22,'sawtooth',i*.12);},
 bi:({tone})=>{for(let i=0;i<6;i++)tone(210+i*17,230+i*9+(i%2)*40,.32,.05,'sawtooth',i*.03);},
 ret:({tone,noise})=>{for(let i=0;i<3;i++){noise(.06,.5,1600,300,i*.17);tone(190,90,.08,.3,'triangle',i*.17);}},
 hammer:({tone,noise})=>{noise(.35,.7,900,60);tone(110,28,.5,.55);tone(740,700,.2,.08,'square',.02);},
 gaas:({tone})=>{for(const t of[0,.17]){tone(430,330,.13,.2,'sawtooth',t);tone(870,640,.12,.1,'square',t);}},
 igle:({tone,noise})=>{tone(110,520,.42,.16,'sawtooth');noise(.42,.22,300,2200,0,'bandpass');tone(160,70,.12,.25,'sine',.45);},
 ring:({tone})=>{for(let i=0;i<14;i++)tone(i%2?1240:980,i%2?1230:990,.05,.1,'square',i*.05+(i>6?.25:0));},
 roest:({tone,noise})=>{for(let i=0;i<7;i++)tone(82+((i*37)%5)*9,64,.09,.24,'sawtooth',i*.1);noise(.8,.12,2600,1800,0,'bandpass');},
 hul:({tone,noise})=>{tone(300,24,1,.35);noise(.9,.3,2400,60);tone(1400,90,.8,.05,'sawtooth');},
 boevs:({tone,noise})=>{tone(140,58,.45,.35,'sawtooth');noise(.4,.2,500,150);},
 ding:({tone})=>{tone(1318,1316,.7,.16,'sine');tone(1046,1044,.9,.16,'sine',.2);},
 elev:({tone,noise})=>{noise(.08,.25,1800,700);tone(90,96,.09,.12,'square');}
});

// ===== TEGNING =====
// ----- FORFALD: støvet palet, skravering, snavs, døde øjne, for menneskelige tænder -----
const LW={lw:2,s:4,hi:.8,mid:true},BIG={lw:2.8,s:10,hi:1.2,mid:true};
const BEN='#d8cdb0',RUST='#8a3b1e',VIN='#4a1420',SORT='#0c080c',MUG='#4d5b45',JORD='#5a4231',JERN='#6d706b',HUD='#a08c7c';
// form + skravering + snavs i én omgang. ar = [x,y,b,h] omkring formen
const dirt=(g,p,c,o,ar,seed=3,gap=4)=>{ink(g,p,c,o);hatch(g,p,'rgba(12,8,12,.42)',gap,.9,[ar[0]+ar[2]*.45,ar[1]+ar[3]*.35,ar[2]*.6,ar[3]*.7],.9,seed);grime(g,p,seed,.8,ar);g.save();g.lineJoin='round';g.strokeStyle=INKC;g.lineWidth=(o&&o.lw||2)*.8;g.stroke(p);g.restore();};
const black=(g,p)=>{g.fillStyle=SORT;g.fill(p);};
// dødt øje: lille, mælket, dybt i en mørk hule
const eye=(g,x,y,r,lx=0,ly=0)=>{g.fillStyle='#1a1014';ell(g,x,y,r*1.15,r*1.05);g.fill();g.fillStyle='#b9b49a';ell(g,x,y+r*.1,r*.62,r*.55);g.fill();g.fillStyle='rgba(60,62,58,.75)';ell(g,x+lx*r*.2,y+ly*r*.15+r*.1,r*.22,r*.24);g.fill();};
// række af skæve menneskelige tænder fra x0 til x1
const tand=(g,x0,x1,y,h,n,seed=2)=>{const R=lrand(seed),w=(x1-x0)/n;for(let i=0;i<n;i++){if(R()<.13)continue;const x=x0+i*w,q=h*(.75+R()*.5),d=(R()-.5)*w*.3;g.fillStyle=['#cfc29a','#b8a873','#d8cdb0'][Math.floor(R()*3)];g.beginPath();g.moveTo(x+.4,y);g.lineTo(x+w-.4,y);g.lineTo(x+w*.85+d,y+q);g.lineTo(x+w*.2+d,y+q*.95);g.closePath();g.fill();g.strokeStyle=INKC;g.lineWidth=.9;g.stroke();}};
const txt=(g,t,x,y,z,c=INKC,f='900 ',ff='Figtree,sans-serif')=>{g.font=f+z+'px '+ff;g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y);};
// skilte skal kunne læses på telefon: samme størrelse på skærmen uanset zoom
const tag=(g,t,x,y,I,bg='#14203f',c='#fff6e4',k=1)=>{const z=1/(I.cam.z*k);g.save();g.translate(x,y);g.scale(z,z);g.font='900 15px Figtree,sans-serif';g.textAlign='center';const w=g.measureText(t).width+16,ex=g.getTransform().e/I.dpr;g.translate(clamp(0,w/2+6-ex,I.vw-w/2-6-ex),0);g.fillStyle=INKC;g.beginPath();g.roundRect(-w/2+2,-13,w,24,6);g.fill();g.fillStyle=bg;g.strokeStyle='#fff6e4';g.lineWidth=2;g.beginPath();g.roundRect(-w/2,-16,w,24,6);g.fill();g.stroke();g.fillStyle=c;g.fillText(t,0,1.5);g.restore();};

const bend=(g,d,w,c)=>{inkLine(g,P2(d),w);inkLine(g,P2(d),w-2.6,c);};
const A={
 paraply(g){ // flænset sort paraply, vendt på hovedet; en hånd holder stadig om skaftet
  bend(g,'M1 4L-1 38',5.4,'#7c6a4c');
  const p=P2('M-53 -20Q-47 4 -30 15L-22 24L-17 20L0 27L12 21L16 25Q42 18 52 -25L41 -12L34 -21L27 -9L13 -20L4 -7L-3 -19L-14 -8L-26 -21L-37 -9Z');dirt(g,p,'#38434a',{...BIG,s:9},[-54,-24,108,52],7);
  black(g,P2('M-33 -4L-24 -8L-20 2L-26 8L-31 5Z'));black(g,P2('M20 6L30 -2L31 5L24 13Z'));inkLine(g,P2('M-53 -20Q-24 8 0 27M-26 -21Q-20 8 0 27M-3 -19V27M27 -9Q20 12 0 27M52 -25Q24 10 0 27'),1.6);
  for(const[x,y,a]of[[-53,-20,-.6],[-26,-21,-.2],[4,-7,.1],[34,-21,.2],[52,-25,.5]]){g.save();g.translate(x,y);g.rotate(a);bend(g,'M0 3L1 -12',4,BEN);g.restore();}
  for(let i=0;i<4;i++)dirt(g,P2(`M-8 ${27+i*3.6}Q0 ${25+i*3.6} 8 ${28+i*3.4}Q9 ${31+i*3.4} 6 ${31.4+i*3.4}L-7 ${31+i*3.6}Z`),'#8f9080',{lw:1.4,s:1,hi:0},[-9,24,18,18],i+2);},
 dukke(g){ // sækkelærred, syet sammen af én, der ikke så godt. Den ene knap hænger i en tråd
  bend(g,'M-16 7L-27 17M16 6L25 11L22 21M-8 20L-10 33M7 20L9 28L5 34',5.6,'#8d7a5a');
  const p=P2('M-20 5Q-23 -15 -9 -20Q-4 -27 6 -22Q23 -18 19 5Q18 21 2 24Q-17 23 -20 5Z');dirt(g,p,'#9a8560',{...LW,s:8},[-22,-26,44,50],5,3.4);
  inkLine(g,P2('M3 -23L0 -14L4 -7M-19 9Q-2 15 18 8'),1.3);for(let i=-3;i<4;i++)inkLine(g,P2(`M${i*5} ${8.4+(i%2)}l1 6`),1.2,'#2b1d16');for(const y of[-20,-15,-10])inkLine(g,P2(`M-2 ${y}l7 1`),1.2,'#2b1d16');
  black(g,ellP(-8,-6,5,5.4));dirt(g,ellP(-9,3,4.2,4.4),'#2c2f35',{lw:1.4,s:1.4,hi:.6},[-14,-2,9,9]);inkLine(g,P2('M-8 -6L-9 1'),1);inkLine(g,P2('M4 -10l8 7M12 -10l-8 7'),1.8);
  inkLine(g,P2('M-3 5Q5 2 14 4'),1.6);for(let i=0;i<5;i++)inkLine(g,P2(`M${-1+i*3.4} ${1.8-i*.2}l.6 4.6`),1.1);
  for(const[x,y,a]of[[12,-14,.6],[-13,-13,-.7],[10,15,2.1],[-14,14,-2.3]]){g.save();g.translate(x,y);g.rotate(a);inkLine(g,P2('M0 3V-17'),2.6);inkLine(g,P2('M0 2V-16'),1.1,'#8f8a7a');inkLine(g,P2('M-2.6 -17H2.6'),2.4,RUST);g.restore();}},
 igle(g,t=0){ // sort igle med ringe; munden er rund, og tænderne er dine
  const b=Math.sin(t*1.3)*1.4,p=P2(`M22 9Q27 1 19 -5Q12 -${13+b} 0 -12Q-10 -${14+b} -18 -8Q-27 -2 -22 8Q-17 15 -7 12Q6 16 13 12Q19 14 22 9Z`);dirt(g,p,'#3f3440',{lw:2.4,s:7,hi:1,mid:true},[-26,-15,52,32],4,3);
  inkLine(g,P2('M-11 -11Q-7 1 -11 11M-3 -12Q2 1 -3 13M5 -12Q10 0 5 14M12 -9Q17 1 12 12M18 -5Q21 2 18 10'),1.3,'#16101a');inkLine(g,P2('M-8 -9Q8 -12 17 -4'),1.1,'#8b7d86');
  ink(g,ellP(-19,1,8.4,9.4),'#7a4a4c',{lw:2,s:2.4,hi:.6});g.fillStyle=SORT;ell(g,-20,1.6,5.8,6.8);g.fill();for(let i=0;i<9;i++){const a=i*.698;g.save();g.translate(-20+Math.cos(a)*5.4,1.6+Math.sin(a)*6.4);g.rotate(a+1.57);g.fillStyle=i%3?'#cfc29a':'#a8975f';g.fillRect(-1.5,0,2.8,3.4);g.restore();}},
 gaas(g,t=0){ // plukket gås mod højre: bar hud, få fjer, hvidt øje, tænder i næbbet
  const w=Math.sin(t*5);bend(g,'M-6 13L-11 25L-17 23M6 12L3 26L-3 27',3.4,'#8c7a4a');
  const p=P2('M-32 -3L-26 5Q-22 15 -6 14Q12 13 18 1Q20 -8 16 -14Q12 -22 20 -28L25 -20Q34 -17 37 -25Q38 -35 27 -37Q12 -38 9 -26Q8 -15 -2 -12Q-16 -14 -25 -6Z');dirt(g,p,HUD,{lw:2.4,s:6,hi:.8,mid:true},[-32,-38,70,53],8,3);
  g.fillStyle='#6b4a44';for(const[x,y]of[[-16,-4],[-10,2],[-4,-5],[2,4],[-18,5],[8,-3],[-7,9],[12,-8],[12,-22],[-12,9]]){ell(g,x,y,1,.8);g.fill();}inkLine(g,P2('M-20 9Q-8 5 4 10M12 -19l6 2M11 -24l6 1'),1.1);
  ink(g,P2('M35 -32L54 -28L49 -24L35 -26Z'),'#9a7a3c',{lw:1.8,s:2,hi:0});black(g,P2('M35 -26L49 -24L51 -18L36 -21Z'));tand(g,36,50,-25.4,4.2,6,5);ink(g,P2('M35 -21L51 -18L46 -15L34 -18Z'),'#7a5c2c',{lw:1.8,s:1.6,hi:0});
  eye(g,28,-30,4.6,.6);g.save();g.translate(-3,-6);g.rotate(w*.3-.25);dirt(g,P2('M8 3Q0 -14 -16 -22L-29 -20Q-21 -12 -16 -4Q-8 5 8 3Z'),'#94806f',{lw:2,s:4,hi:.6},[-30,-23,40,28],3,3);for(const[x,y,a]of[[-27,-20,-.5],[-20,-23,0],[-21,-12,-1]]){g.save();g.translate(x,y);g.rotate(a);ink(g,P2('M0 2Q-5 -8 -1 -16Q5 -8 0 2Z'),'#b8b09c',{lw:1.3,s:1.6,hi:0});g.restore();}g.restore();},
 tlf(g,t=0,o=0){ // sort bakelit med revner. Drejeskiven har mund
  if(o>0)inkLine(g,P2(`M-26 10Q-46 0 -34 ${-14-o*22}`),2.6);
  dirt(g,P2('M-26 15L-22 -4L-15 -12L13 -11L22 -5L26 14Z'),'#2e3033',{lw:2.6,s:8,hi:1.4,mid:true},[-27,-12,54,28],6);ink(g,P2('M-29 12L28 13L29 18L-28 19Z'),'#1d1e22',LW);
  inkLine(g,crackP(-20,-2,20,4,.7),1.2,'#7e8077');dirt(g,ellP(0,2,11.8,10.8),'#a89a72',{lw:2,s:3,hi:.6},[-12,-9,24,22],9,3);
  if(o>0){g.fillStyle=SORT;ell(g,0,2,9,3+o*6);g.fill();tand(g,-7,7,-1-o*4,3.6*o+1,5,3);g.save();g.translate(0,5+o*4);g.scale(1,-1);tand(g,-7,7,0,3.2*o+1,5,8);g.restore();}
  else{g.fillStyle=SORT;for(let i=0;i<9;i++){const a=i*.62-1;ell(g,Math.cos(a)*7.6,2+Math.sin(a)*6.8,1.7,1.7);g.fill();}ell(g,0,2,3,2.8);g.fill();}
  g.save();g.translate(0,-17-o*20);g.rotate(-.05+o*Math.sin(t*6)*.06);dirt(g,P2('M-29 8L-31 -4L-24 -10L-13 -8Q0 -13 14 -9L25 -9L31 -2L28 9L15 8L10 -1H-9L-14 7Z'),'#33363a',{lw:2.6,s:5,hi:1.4,mid:true},[-31,-12,62,22],5);inkLine(g,P2('M8 -10L6 -5L10 -1'),1.1,'#7e8077');g.restore();},
 hul(g){ // flænge i luften. Nogen holder den åben indefra
  const p=rough([[-3,-52],[9,-34],[20,-14],[24,4],[17,26],[4,52],[-9,33],[-21,14],[-24,-6],[-16,-28]],12,2.6);g.save();g.scale(1.18,1.08);ink(g,rough([[-3,-52],[10,-34],[21,-14],[25,4],[18,26],[4,52],[-10,33],[-22,14],[-25,-6],[-17,-28]],5,3.4),'#6b2130',{lw:2.4,s:6,hi:0});g.restore();black(g,p);
  g.save();g.clip(p);g.fillStyle='#1c141c';ell(g,2,6,13,30);g.fill();eye(g,-3,-7,3.4);eye(g,7,-5,3);inkLine(g,P2('M-6 9Q3 13 12 8'),1.4,'#4a3a40');g.restore();
  for(const s of[-1,1])for(let i=0;i<4;i++){const y=(s<0?-14:0)+i*7.4,x=s*(25-Math.abs(i-1.5));ink(g,P2(`M${x+s*7} ${y}Q${x} ${y-4} ${x-s*9} ${y-1}Q${x-s*13} ${y+2} ${x-s*9} ${y+4}Q${x} ${y+4} ${x+s*7} ${y+5}Z`),'#9b9482',{lw:1.7,s:1.6,hi:.5});inkLine(g,P2(`M${x-s*8} ${y+.4}l${s*3} .4M${x} ${y-1}v4`),1);}},
 sten(g){ // skæv gravsten, fod i (0,0). Navnet er kradset ud
  const p=P2('M-27 3L-25 -41Q-24 -60 -8 -64L0 -58L8 -64Q23 -60 24 -43L22 -22L27 3Z');dirt(g,p,'#85867c',{lw:3,s:11,hi:1.4,mid:true},[-28,-65,56,68],9);
  inkLine(g,crackP(0,-58,34,8,1.3),1.7);g.save();g.clip(p);patch(g,rough([[-28,4],[-24,-16],[-12,-8],[0,-12],[8,-2],[20,-6],[28,4]],3,2),MUG);patch(g,rough([[-28,-50],[-14,-56],[-17,-40],[-26,-34]],6,1.6),MUG);g.restore();
  for(let i=0;i<9;i++)inkLine(g,P2(`M${-14+(i%4)*3} ${-44+(i%3)*2}L${8+(i%5)*2} ${-39-(i%4)*3}`),1.2,'#2a2624');for(let i=0;i<4;i++)inkLine(g,P2(`M${-12+i*4.4} -30l${i%2} 9`),1.5,'#2a2624');inkLine(g,P2('M-15 -23L5 -29'),1.5,'#2a2624');
  dirt(g,P2('M-33 5L-26 -3L-14 0L-6 -5L6 -1L15 -5L26 0L33 5Z'),JORD,{lw:2.4,s:4,hi:.8},[-34,-6,68,12],4);},
 haand(g){ // lang, grå hånd op fra (0,0), et led for meget
  const F=[[-9,-40,-24,-56,-27,-73],[-5,-44,-12,-66,-9,-88],[2,-45,4,-70,1,-96],[8,-43,17,-64,16,-87],[12,-28,27,-40,30,-54]];
  F.forEach(([a,b,c,d,e,f],i)=>{bend(g,`M${a} ${b}L${c} ${d}L${e} ${f}`,9.4-(i===4),'#85887a');ink(g,ellP(c,d,4.6,4),'#93958a',{lw:1.5,s:1.6,hi:.5});ink(g,P2(`M${e-3} ${f+3}L${e-1} ${f-7}L${e+3} ${f+3}Z`),'#4b4230',{lw:1.4,s:1,hi:0});});
  dirt(g,P2('M-9 8L-8 -20L-14 -38Q-6 -48 4 -47Q15 -44 14 -30L8 -16L11 8Z'),'#85887a',{lw:2.8,s:8,hi:1,mid:true},[-15,-48,30,56],7,3);inkLine(g,P2('M-7 -38L-3 -20M0 -41L1 -22M8 -38L4 -21M-6 -11l12 2M-7 -4l9 -1'),1.4);dirt(g,P2('M-15 10L-13 -9L-6 -5L1 -11L7 -6L15 -10L17 10Z'),'#2b3138',LW,[-16,-12,34,22],5,3);},
 daemon(g){ // kreditoren: høj frakke, intet ansigt, lang regning. Siddende i (0,0)
  dirt(g,P2('M-15 1L-13 -18L-7 -27L6 -27L13 -17L16 1Z'),'#20242b',{lw:2.4,s:6,hi:1,mid:true},[-16,-28,32,30],4,3);inkLine(g,P2('M-1 -25L-2 0M-7 -26L-1 -17L5 -26'),1.3,'#5b5f63');
  dirt(g,P2('M-8 -31Q-10 -48 0 -50Q10 -49 8 -32Q6 -23 0 -22Q-6 -24 -8 -31Z'),'#c4b896',{lw:2.2,s:5,hi:.8,mid:true},[-10,-50,20,28],6,3);inkLine(g,P2('M-5 -37Q-3 -35 -1 -37M2 -37Q4 -35 6 -37'),1.3,'#7d7258');inkLine(g,P2('M-5 -29Q0 -27.6 5 -29.4'),1.5);for(let i=0;i<4;i++)inkLine(g,P2(`M${-3.6+i*2.4} -30.4v3.2`),.8);inkLine(g,crackP(3,-49,12,3,1.8),1);
  dirt(g,P2('M-15 -47L15 -46L14 -43L-15 -44ZM-9 -47L-8 -62L8 -61L9 -46Z'),'#17181d',LW,[-15,-62,30,18],3,3);
  bend(g,'M-11 -18L-22 -10',5,'#20242b');dirt(g,P2('M-29 -14L-17 -12L-19 0L-17 6L-20 14L-25 11L-31 15L-29 4Z'),BEN,{lw:1.8,s:2.4,hi:0},[-31,-14,14,28],2,4);inkLine(g,P2('M-26 -9l6 1M-27 -5l7 1M-27 -1l5 1M-28 3l7 1M-28 7l4 1'),1.1,VIN);for(let i=0;i<3;i++)inkLine(g,P2(`M-20 ${-13+i*2.4}l-7 1`),1.9,'#c4b896');},
 bo(g){ // papirbo, lag på lag. Hullet er for stort til bier
  const p=rough([[-8,-38],[8,-37],[20,-29],[29,-12],[30,6],[21,25],[8,38],[-4,41],[-18,28],[-28,12],[-31,-8],[-22,-28]],6,1.8);dirt(g,p,'#8d8061',{lw:3,s:12,hi:1.2,mid:true},[-32,-39,64,80],8,3.6);
  g.save();g.clip(p);for(let i=0;i<8;i++)inkLine(g,P2(`M-34 ${-30+i*9+(i%2)*3}Q${-10+(i%3)*8} ${-20+i*9} 34 ${-31+i*9.4}`),1.2+(i%3)*.5,'#3c3324');patch(g,rough([[-30,-14],[-16,-20],[-12,-6],[-26,0]],4,2),'#b3a684');patch(g,rough([[12,18],[26,8],[24,26],[14,30]],9,2),'#5e543c');g.restore();
  const h=rough([[-9,8],[-3,-3],[8,-2],[13,9],[8,21],[-4,22]],4,1.6);black(g,h);inkLine(g,h,2.4);g.save();g.clip(h);g.fillStyle='#26201c';ell(g,3,14,8,9);g.fill();eye(g,-1,9,2.6);eye(g,6,9.6,2.4);g.restore();},
 bi(g,t=0,i=0){const f=Math.sin(t*16+i)*.35;g.fillStyle='rgba(190,186,165,.6)';g.strokeStyle=INKC;g.lineWidth=.9;for(const s of[-.7,.6]){g.save();g.rotate(s+f);ell(g,0,-7,2.3,6);g.fill();g.stroke();g.restore();}g.fillStyle='#1d1713';ell(g,-3,0,6,3.6);g.fill();ell(g,5,-.6,3,2.8);g.fill();g.fillStyle='#8c7a2c';g.fillRect(-4.6,-3,1.6,6);g.fillRect(-1.4,-2.8,1.2,5.6);inkLine(g,P2('M-9 0L-13 1.4M4 2l1 4M0 3l-1 4'),1);},
 dommer(g,t=0,sk=0){ // høj skikkelse i sort kappe, bind for øjnene, fod (0,0), 170 høj
  const k=P2('M-64 4L-58 -48Q-50 -76 -26 -86L24 -87Q50 -78 57 -50L64 4Z');dirt(g,k,'#24242b',{lw:4,s:20,hi:1.8,mid:true},[-64,-88,128,94],5);inkLine(g,P2('M-22 -82Q-32 -40 -34 4M18 -83Q28 -44 26 4M-46 -58L-50 4M44 -60L48 2'),1.8);dirt(g,P2('M-15 -90L14 -90L9 -60L4 -66L1 -52L-4 -64L-10 -56Z'),'#b9ad8d',{lw:2.2,s:4,hi:0},[-15,-90,30,38],4);
  for(const s of[-1,1])for(let i=0;i<4;i++)dirt(g,P2(`M${s*20} ${-152+i*17}Q${s*46} ${-160+i*17} ${s*(44-i)} ${-142+i*17}Q${s*40} ${-134+i*17} ${s*22} ${-138+i*17}Z`),'#a59a7e',{lw:2,s:4,hi:.8},[s>0?20:-46,-158+i*17,26,24],i+3,3.4);
  const p=P2('M-28 -122Q-32 -154 -2 -160Q29 -155 28 -122Q27 -104 14 -91Q2 -85 -12 -90Q-26 -102 -28 -122Z');dirt(g,p,'#b0a384',{lw:3.2,s:15,hi:1.6,mid:true},[-30,-160,60,74],7);dirt(g,P2('M-34 -148Q-30 -168 -2 -171Q28 -169 35 -147Q18 -158 0 -157Q-18 -158 -34 -148Z'),'#a59a7e',{lw:2.4,s:5,hi:1},[-34,-171,70,24],3,3.4);
  dirt(g,P2('M-31 -137L0 -140L31 -135L30 -121L2 -124L-30 -121Z'),'#c9bd9c',{lw:2.2,s:3,hi:0},[-31,-140,62,20],2,4);g.fillStyle='rgba(74,20,32,.85)';for(const[x,y,a,b]of[[-13,-130,6,5],[14,-129,5.4,5]]){ell(g,x,y,a,b);g.fill();}inkLine(g,P2('M-14 -126L-15 -114M14 -125L15 -110'),1.6,VIN);inkLine(g,P2('M-1 -119L-4 -112L1 -111'),1.8);
  const m=sk?9:0;g.fillStyle=SORT;g.beginPath();g.moveTo(-17,-105);g.quadraticCurveTo(0,-109,17,-104);g.quadraticCurveTo(13,-96+m,0,-95+m);g.quadraticCurveTo(-13,-96+m,-17,-105);g.fill();g.strokeStyle=INKC;g.lineWidth=2;g.stroke();tand(g,-13,13,-106,5.4,8,6);if(sk){g.save();g.translate(0,-88);g.scale(1,-1);tand(g,-9,9,0,4.6,6,3);g.restore();}inkLine(g,crackP(20,-152,26,5,2),1.4);},
 hammer(g){ // hoved i (0,0), skaft op til højre
  dirt(g,P2('M4 -12L150 -150L160 -140L16 2Z'),'#5e4630',{lw:3,s:5,hi:1.2},[0,-152,162,156],3,6);dirt(g,P2('M-48 -19L44 -22L47 19L-45 21Z'),'#3f2c22',{lw:4,s:14,hi:1.6,mid:true},[-48,-22,96,44],6);for(const x of[-54,38])dirt(g,P2(`M${x} -25L${x+16} -23L${x+15} 24L${x+1} 25Z`),'#6b5a3a',{lw:3,s:6,hi:1},[x,-25,16,50],x+60,3);inkLine(g,P2('M-32 -8L20 -10M-28 4L30 2M-10 -19L-6 18'),1.5);},
 kabine(g,t=0,op=0){ // rusten elevator, midte (0,0), 38x56. Der er allerede en i den
  dirt(g,P2('M-21 -30L20 -31L21 30L-20 31Z'),'#5f564b',{lw:3,s:8,hi:1.2,mid:true},[-21,-31,42,62],5,3.4);g.fillStyle='#120c0e';g.fillRect(-13,-20,26,46);
  if(op>0){g.save();g.beginPath();g.rect(-13,-20,26,46);g.clip();g.fillStyle='#4a1a16';g.fillRect(-13,-20,26,46);g.fillStyle='#0b0708';g.beginPath();g.moveTo(-8,27);g.lineTo(-7,2);g.lineTo(-3,-3);g.lineTo(-4,-12);g.quadraticCurveTo(0,-18,4,-12);g.lineTo(3,-3);g.lineTo(8,3);g.lineTo(9,27);g.fill();g.fillStyle='#b9b49a';ell(g,-1.7,-10,.9,1.1);g.fill();ell(g,2,-10,.9,1.1);g.fill();g.restore();}
  const d=op*11;g.save();g.beginPath();g.rect(-13,-20,26,46);g.clip();for(const s of[-1,1]){const x=s*(6.5+d);ink(g,P2(`M${x-6.5} -20H${x+6.5}V26H${x-6.5}Z`),'#7a6c58',LW);for(let i=0;i<4;i++)inkLine(g,P2(`M${x-6} ${-14+i*11}l12 6M${x+6} ${-14+i*11}l-12 6`),1.1);}g.restore();g.strokeStyle=INKC;g.lineWidth=2;g.strokeRect(-13,-20,26,46);
  inkLine(g,P2('M-17 12L-16 24M16 -20L17 -6'),2,RUST);g.fillStyle='#c9502a';g.beginPath();g.moveTo(-4,-27);g.lineTo(4,-27);g.lineTo(0,-22);g.fill();}
};
// tegn A.x ind i et ikon med radius ca. 14
const fit=(k,s,dx=0,dy=0,...a)=>(g,t)=>{g.scale(s,s);g.translate(dx,dy);A[k](g,t||0,...a);};
const linse=(g,x,y,r)=>{ink(g,ellP(x,y,r*1.25),'#5d5a4c',{lw:2,s:2,hi:.6});eye(g,x,y,r,.3);};
const IC={paraply:fit('paraply',.29,0,-3),dukke:fit('dukke',.46,0,-2),igle:fit('igle',.6),gaas:fit('gaas',.35,-4,6),tlf:fit('tlf',.47,0,4),hul:fit('hul',.27),grav:fit('sten',.42,0,31),pagt:fit('daemon',.46,5,24),bier:fit('bo',.36),
 dommer:(g,t)=>{g.scale(.29,.29);g.translate(0,124);g.save();g.beginPath();g.rect(-70,-190,140,132);g.clip();A.dommer(g,0);g.restore();},
 muld(g){dirt(g,ellP(0,7,14,5.6),SORT,{...LW,s:0},[-14,1,28,12]);bend(g,'M-4 8L-6 -3L-3 -9M1 8L1 -5L4 -12M6 8L8 -2L11 -6',4.8,'#85887a');dirt(g,P2('M-16 9L-11 4L-6 8L0 5L6 9L12 5L16 10L8 14L-9 14Z'),JORD,{lw:1.8,s:2,hi:.6},[-16,4,32,11],3,3);},
 skakt:(g,t)=>{g.scale(.46,.46);A.kabine(g,t,.8);}};
// i luften: større, og de væsener, der ikke må rulle rundt (up:1), rettes op og vender snuden fremad
const flying=(g,k)=>{if(typeof V==='undefined'||!V||typeof cam==='undefined'||g.canvas!==cv)return null;const m=g.getTransform();return Math.sqrt(m.a*m.a+m.b*m.b)/(dpr*cam.z)>1.05&&V.pr.find(q=>q.k===k);};
for(const k in IC)WEAP[k].icon=(g,t)=>{g.lineJoin=g.lineCap='round';const o=flying(g,k);if(o){if(WEAP[k].up){const m=g.getTransform(),s=Math.sqrt(m.a*m.a+m.b*m.b)*3;g.setTransform(o.vx<0?-s:s,0,0,s,m.e,m.f);}else g.scale(1.6,1.6);}IC[k](g,t);};
if(typeof drawAmmo==='function'){const old=drawAmmo;drawAmmo=function(g,k,t=0){if(!WEAP[k]||!WEAP[k].icon)return old(g,k,t);g.save();WEAP[k].icon(g,t);g.restore();};}

// på potten (lokale koordinater, skala 1.12). Stemningsuret I.A står næsten stille, mens et skud er i luften
const TA=I=>I.calm?0:I.A===undefined?I.T:I.A;
const bob=(T,a=2,s=1.2)=>Math.sin(T*s)*a;
STATUS.paraply.lift=74;STATUS.igle.lift=34;STATUS.muld.lift=86; // så meget højere sidder navneskiltet
STATUS.paraply.draw=(g,p,i,I)=>{g.translate(0,-80);g.rotate(bob(TA(I),.03,.7));spr(g,'w_paraply',0,0,124,100,A.paraply,1.25);};
STATUS.dukke.draw=(g,p,i,I)=>{const d=p.x<700?-1:1;g.translate(d*54,-86);g.rotate(bob(TA(I),.09,.6));inkLine(g,P2('M0 -22V8'),1.6);g.translate(0,36);spr(g,'w_dukke',0,0,80,84,A.dukke,1.25);tag(g,p.fx.dukke.t+'',0,50,I,'#141a24',BEN,1.4);};
STATUS.igle.draw=(g,p,i,I)=>{const s=1+.04*Math.sin(TA(I)*1.6);g.translate(10,-54);g.rotate(-.5);spr(g,'w_igle',0,0,70,44,q=>A.igle(q,0),1.35*s);g.rotate(.5);tag(g,p.fx.igle.t+'',26,-10,I,'#141a24',BEN,1.5);};
STATUS.pagt.draw=(g,p,i,I)=>{const f=p.fx.pagt,left=Math.max(0,45-(p.dealt-f.b));g.translate(p.x<700?-44:44,-2);spr(g,'w_pagt',0,-24,76,92,q=>{q.translate(0,24);A.daemon(q);},1.3);tag(g,left?f.t+' ture · mangler '+left:'Han betaler',0,28,I,VIN,'#fff6e4',1.45);};
STATUS.muld.draw=(g,p,i,I)=>{const y=(p.fx.muld.s-p.y)/1.12;
  spr(g,'w_muld',0,-26,90,84,q=>{q.translate(0,26);const h=rough([[-34,-28],[-20,-52],[12,-56],[33,-36],[32,-8],[12,3],[-20,4],[-36,-10]],4,2);dirt(q,h,'#17100f',{lw:3,s:0,hi:0},[-36,-56,70,62],3);eye(q,-6,-27,4);eye(q,7,-26,3.6);});
  // tre fingre stikker op ad jorden
  g.save();g.translate(0,y-4);spr(g,'w_muldh',0,-6,90,60,q=>{q.translate(0,6);q.scale(1.5,1.5);bend(q,'M-6 6L-9 -8L-5 -16M1 6L2 -10L6 -19M8 6L12 -4L16 -10',5,'#85887a');dirt(q,P2('M-22 8L-13 1L-6 5L1 0L8 6L15 2L23 9L10 12L-12 12Z'),JORD,{lw:2,s:3,hi:.8},[-22,0,46,12],5,3);});g.restore();};
// genstande i verden
const bee=(g,n,r,T,sd=0)=>{for(let i=0;i<n;i++){const a=T*(.7+(i%3)*.25)+i*2.4+sd;g.save();g.translate(Math.cos(a)*r*(1+.3*Math.sin(i*5)),Math.sin(a*1.3+i)*r*.7);g.scale(Math.sin(a)>0?-1.7:1.7,1.7);A.bi(g,T,i);g.restore();}};
const DW={
 grav(g,f,i,I){castShadow(g,f.x,f.y+1,56,56);g.translate(f.x,f.y+1);g.rotate(f.t<2?-.13:-.05);spr(g,'w_sten',0,-28*1.25,80,90,q=>{q.translate(0,28);A.sten(q);},1.25);tag(g,f.t<2?'Den bevæger sig':'2 ture',0,24,I,f.t<2?RUST:'#141a24','#fff6e4',1.25);},
 tlf(g,f,i,I){const y=Math.min(ground(I.V,f.x,f.y-4),780),r=!I.calm&&(I.T*.45)%1<.4;const R=WEAP.tlf.r+20;g.fillStyle='rgba(138,59,30,.14)';g.strokeStyle='#a5452a';g.lineWidth=2.5;g.setLineDash([12,9]);ell(g,f.x,y-10,R,R);g.fill();g.stroke();g.setLineDash([]);
   castShadow(g,f.x,y+1,80,60);g.translate(f.x,y-26);if(r)g.rotate(Math.sin(I.T*24)*.03);spr(g,'w_tlf',0,0,76,70,q=>A.tlf(q,0),1.6);if(r)for(const s of[-1,1])inkLine(g,P2(`M${s*58} -48q${s*11} 14 0 28`),3);},
 hul(g,f,i,I){const T=TA(I);g.strokeStyle='rgba(107,33,48,.55)';g.lineWidth=2.5;g.setLineDash([5,14]);ell(g,f.x,f.y,125,125);g.stroke();g.setLineDash([]);g.translate(f.x,f.y);for(let j=0;j<6;j++){const a=j*1.047+.3,r=118-(T*16+j*37)%80;inkLine(g,polyP([[Math.cos(a)*r,Math.sin(a)*r*.85],[Math.cos(a)*(r-16),Math.sin(a)*(r-16)*.85]],false),1.8,'rgba(12,8,12,.6)');}spr(g,'w_hul',0,0,104,130,A.hul);tag(g,f.t+(f.t>1?' ture':' tur'),0,-68,I,'#141a24');},
 bier(g,f,i,I){const T=TA(I);inkLine(g,P2(`M${f.x} -900L${f.x} ${f.y-58}`),3.4);g.save();g.translate(f.x,f.y);g.rotate(bob(T,.03,.6));spr(g,'w_bo',0,0,84,96,q=>A.bo(q),1.6);g.restore();g.translate(f.x,f.y);bee(g,3,72,T);tag(g,'Kraft over 55 = stik',0,90,I,'#c9a53a',INKC);},
 dukke(g,f,i,I){const s=I.st,a=s.pl[i],b=s.pl[1-i];g.setLineDash([9,9]);const m=P2(`M${a.x} ${a.y-60}Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-190} ${b.x} ${b.y-50}`);inkLine(g,m,4);inkLine(g,m,1.8,RUST);}
};
HOOK.draw.mid.push((g,I)=>{I.st.pl.forEach((p,i)=>{for(const k in p.fx||{})if(DW[k]){g.save();DW[k](g,p.fx[k],i,I);g.restore();}});});
// peg på det i et sekund
HOOK.tip=HOOK.tip||[];HOOK.tip.push((x,y,I)=>{const L=[];(I&&I.st||V.st).pl.forEach(p=>{const f=p.fx||{};for(const k of['tlf','grav','hul','bier'])if(f[k])L.push([k,f[k].x,k==='tlf'?f[k].y-24:k==='grav'?f[k].y-34:f[k].y]);if(f.paraply)L.push(['paraply',p.x,p.y-90]);if(f.igle)L.push(['igle',p.x+11,p.y-60]);if(f.muld)L.push(['muld',p.x,f.muld.s-12]);if(f.dukke)L.push(['dukke',p.x+(p.x<700?-60:60),p.y-56]);if(f.pagt)L.push(['pagt',p.x+(p.x<700?-49:49),p.y-30]);});for(const[k,a,b]of L)if(dist(x,y,a,b)<44)return{t:STATUS[k].n,x:STATUS[k].d,r:44};return null;});
// forløb: én ting ad gangen, i et tempo man kan nå at se
const eio=f=>f<0?0:f>1?1:f*f*(3-2*f);
PROJ.grave.draw=(g,o)=>{g.translate(o.x,o.y+2);dirt(g,P2('M-28 5L-17 -9L-6 -6L3 -13L13 -7L28 5Z'),JORD,{lw:2.6,s:5,hi:.8,mid:true},[-28,-13,56,20],4,3);};
PROJ.praest.draw=(g,o,I)=>{const f=eio(o.age/25)*eio((95-o.age)/20);g.save();g.globalAlpha=f;for(const s of[-1,1]){const x=o.x+s*96;g.save();g.translate(x,o.y);spr(g,'w_sorg',0,-46,60,110,q=>{q.translate(0,46);dirt(q,P2('M-17 4L-13 -44L-7 -56Q-9 -76 0 -78Q10 -75 7 -56L13 -44L18 4Z'),'#1c1f26',{lw:2.4,s:8,hi:.8,mid:true},[-18,-78,36,82],4,3.4);black(q,P2('M-5 -61Q-5 -73 0 -73Q6 -72 5 -60L0 -56Z'));});g.restore();}g.restore();};
PROJ.pagt.draw=(g,o,I)=>{const f=eio(o.age/22)*eio((82-o.age)/16);g.save();g.globalAlpha=f;g.translate(o.x,o.y+62);spr(g,'w_pagt',0,-24*2.1,76,92,q=>{q.translate(0,24);A.daemon(q);},2.1);g.restore();};
PROJ.dommer.draw=(g,o,I)=>{const f=eio(o.age/26)*eio((138-o.age)/16),sk=o.g>=0&&o.age<92?1:0;g.save();g.beginPath();g.rect(o.x-190,-1200,380,o.y+1200+6);g.clip();g.translate(o.x,o.y+4+(1-f)*290);spr(g,'w_dommer'+sk,0,-84*1.6,140,184,q=>{q.translate(0,84);A.dommer(q,0,sk);},1.6);g.restore();dirt(g,P2(`M${o.x-122} ${o.y+12}L${o.x-80} ${o.y-8}L${o.x-20} ${o.y-3}L${o.x+50} ${o.y-11}L${o.x+122} ${o.y+12}Z`),JORD,{lw:3,s:6,mid:true},[o.x-122,o.y-11,244,24],4,5);
  if(o.g>=0){const q=o.age<92?Math.pow((o.age-50)/42,3):1,z=o.age<92?0:Math.max(0,o.age-104)/30;g.save();g.translate(o.gx,o.gy-74-(1-q)*620-z*z*620);g.rotate(-.5*(1-q));if(o.age<92){g.save();g.globalAlpha=.3;g.fillStyle=INKC;ell(g,0,74+(1-q)*620+z*z*620,60*q,10*q);g.fill();g.restore();}spr(g,'w_hammer',50,-62,240,200,d=>{d.translate(-50,62);A.hammer(d);});g.restore();}};
PROJ.gaasvaek.draw=(g,o,I)=>{const e=I.st.pl[o.own];g.translate(o.x,o.y);g.scale(e.x<o.x?-1.5:1.5,1.5);A.gaas(g,I.T);dirt(g,P2('M44 -21L64 -20L62 -3L45 -5Z'),'#6b5a3a',LW,[44,-21,20,18],3,3);inkLine(g,P2('M44 -13L63 -11'),1.6,BEN);};
PROJ.opkald.draw=(g,o,I)=>{const op=eio((o.age-34)/14);castShadow(g,o.x,o.y+1,80,60);g.translate(o.x,o.y-26);const s=1.6+(o.age>70?(o.age-70)*.01:0);g.scale(s,s);if(!I.calm)g.rotate(Math.sin(o.age*.45)*(o.age>70?.05:.02));A.tlf(g,I.T,op);};
PROJ.elev.draw=(g,o,I)=>{const op=o.st?eio((o.age-o.st-20)/16):0;inkLine(g,P2(`M${o.x-7} ${o.y-66}V${o.y-230}M${o.x+7} ${o.y-66}V${o.y-230}`),2.4);g.translate(o.x,o.y-24);g.scale(1.45,1.45);A.kabine(g,0,op);};
PROJ.bistik.draw=(g,o,I)=>{g.translate(o.x,o.y);bee(g,7,o.age>58?40:22,I.T*2);};
PROJ.haand.draw=(g,o,I)=>{const f=eio((o.age-8)/30)*eio((98-o.age)/22);const e=o.v>=0?I.st.pl[o.v]:null,dx=e?clamp(e.x-o.x,-90,90):0;g.save();g.beginPath();g.rect(o.x-220,o.y-400,440,405);g.clip();g.translate(o.x,o.y+4+(1-f)*130);if(e&&o.age>40)g.rotate(clamp(dx/90,-1,1)*.75*eio((o.age-40)/12));spr(g,'w_haand',0,-44*1.25,84,122,q=>{q.translate(0,44);A.haand(q);},1.25);g.restore();g.translate(o.x,o.y+1);dirt(g,P2('M-34 6L-20 -6L-4 -4L6 -8L20 -4L34 6Z'),JORD,{lw:2.6,s:5,mid:true},[-34,-8,68,14],4,3);};
HOOK.ev.push(e=>{if(e.k==='paraply')puff(e.x,e.y,8,['#38434a',BEN],150,{r:4,sh:1});if(e.k==='elevop')puff(e.x,e.y,6,['#4a1a16','#5f564b'],70,{g:-40,r:6});if(e.k==='boom'){const c={gaas:['#a08c7c','#b8b09c'],igle:['#3f3440',VIN],tlf:['#2e3033','#a89a72'],hul:['#0c080c','#6b2130'],elev:['#5f564b',RUST],dom:['#3f2c22','#6b5a3a']}[e.look];if(c)puff(e.x,e.y,10,c,110+e.r*2,{r:5,sh:1,up:60});}});
}
