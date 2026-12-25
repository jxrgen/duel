// ===== NYE VÅBEN: tolv ting, der ikke hører til på en kage =====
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
 paraply:{n:'Paraplyen Vrangvilje',btn:'Slå op!',d:'Skjold. Sender det næste skud ovenfra retur til afsenderen.',help:'Den omvendte paraply holder, til den er brugt, dog højst to af modstanderens ture. Den æder kun direkte træffere oppefra. Modtræk: ram jorden ved siden af, bor, kør i elevator eller skyd noget billigt først.',dmg:0,r:0,wind:0,c:45,q:2,
  cast(w,i){w.setFx(i,'paraply',{t:2,n:1});w.sfx('paraply');say(w,PO(w,i).x,PO(w,i).y-120,'VRANG!','#8fe0ff');w.pr.push({k:'vent',x:PO(w,i).x,y:PO(w,i).y-40,n:34,age:0});},
  bot:(st,me,r)=>has(st.pl[me],'paraply')?-60:15},
 dukke:{n:'Forbandet dukke',btn:'Stik nålen i',d:'I to ture tager modstanderen 40 % af al skade, DU får.',help:'Dukken deler al skade på dig: du tager 60 %, modstanderen 40 %. Også hvis du selv springer dig i luften, falder eller bliver bidt af katten. Modtræk: vent den ud, eller brug din tur på at hele.',dmg:0,r:0,wind:0,c:50,q:2,
  cast(w,i){w.setFx(i,'dukke',{t:2});w.sfx('dukke');say(w,PO(w,i).x,PO(w,i).y-120,'AV PÅ DIG!','#ff8fb0');w.pr.push({k:'vent',x:PO(w,i).x,y:PO(w,i).y-60,n:46,age:0});},
  bot:(st,me)=>has(st.pl[me],'dukke')?-60:15},
 muld:{n:'Grav dig ned',btn:'Grav!',target:1,d:'Peg på et sted. Du forsvinder ned i kagen, spiser dig 10 porcelæn til og dukker op dér næste tur.',help:'Potten er under jorden i modstanderens tur og dukker op, hvor du pegede (højst 330 skridt væk). Står modstanderen oven på, får han en overraskelse. Det skræller også igler af. Modtræk: citronskive, elevator og atomkringle når helt derned.',dmg:18,r:62,wind:0,c:40,q:1,
  cast(w,i,a){const p=PO(w,i),t=clamp(Math.round(a.tx===undefined?p.x:a.tx),Math.max(190,Math.round(p.x)-330),Math.min(1210,Math.round(p.x)+330));let x=Math.round(p.x);for(let q=0;q<=90;q++){const c=Math.round(t+(p.x-t)*q/90);if(goodTop(w,c)){x=c;break;}}
    w.setFx(i,'igle',null);w.pr.push({k:'grave',own:i,x:p.x,y:p.y,x0:p.x,y0:p.y,tx:x,age:0});w.sfx('grav');},
  tx:(st,me,R)=>st.pl[me].x+(R()*2-1)*300,
  bot(st,me,r){const p=st.pl[me];return has(p,'muld')?-50:9+(has(p,'igle')?12:0)+(st.ev?4:0);}},
 grav:{n:'Din egen begravelse',btn:'Hvil i te',d:'Du får 30 porcelæn. Men om to ture rejser den døde sig.',help:'Smuk tale, god kage: 30 porcelæn, og igler falder af. Til gengæld står graven der, og efter modstanderens anden tur rækker en hånd op og griber den potte, der står nærmest (14 skade). Gå din vej - eller lok modstanderen hen til den.',dmg:0,r:0,wind:0,c:38,q:1,
  cast(w,i){const p=PO(w,i);w.setFx(i,'igle',null);w.setFx(i,'grav',{x:Math.round(p.x+(p.x<PO(w,E(i)).x?-46:46)),y:Math.round(p.y),t:2});w.pr.push({k:'praest',own:i,x:p.x,y:p.y,age:0});w.sfx('klokke');},
  bot:(st,me)=>has(st.pl[me],'grav')?-30:-3+(has(st.pl[me],'igle')?12:0)},
 pagt:{n:'Pagt med en dæmon',btn:'Skriv under',d:'Få 32 porcelæn nu. Betal 18 om tre ture - eller lad modstanderen betale.',help:'Dæmonen sidder på dit låg og tæller ned. Når du at gøre 45 skade på modstanderen, før tiden er gået, sender han regningen derover i stedet (16 skade). Ellers tager han 18 porcelæn fra dig.',dmg:0,r:0,wind:0,c:55,q:1,
  cast(w,i){const p=PO(w,i);w.setFx(i,'pagt',{t:3,b:p.dealt});w.pr.push({k:'pagt',own:i,x:p.x,y:p.y-60,age:0});w.sfx('pagt');},
  bot:(st,me)=>has(st.pl[me],'pagt')?-60:-9},
 bier:{n:'Bier, der hader larm',btn:'Hæng boet op',d:'I tre ture: skyder nogen med kraft over 55, bliver de stukket.',help:'Boet hænger midt imellem jer i tre ture. Bierne stikker (15 skade) enhver, der skyder med mere end 55 i kraft - også dig, men modstanderen har to af de tre ture. Hvisk: skyd blødt, gå tættere på, eller brug noget uden kraft.',dmg:15,r:0,wind:0,c:55,q:2,
  cast(w,i){const a=PO(w,0),b=PO(w,1),x=Math.round((a.x+b.x)/2),y=Math.round(Math.min(w.topAt(x),a.y,b.y)-150);for(const j of[0,1])w.setFx(j,'bier',null);w.setFx(i,'bier',{x,y:Math.max(60,y),t:4});w.sfx('bi');say(w,x,Math.max(60,y)-60,'SSSH!','#ffc531');w.pr.push({k:'vent',x,y:Math.max(60,y),n:60,age:0});},
  bot:(st,me)=>st.pl.some(p=>has(p,'bier'))?-60:12},
 dommer:{n:'Dommer Torsk',btn:'Stævn ham!',d:'Den med MEST porcelæn kendes skyldig. Jo større forspring, jo hårdere dom.',help:'Dommeren er en torsk, og han bryder sig ikke om forspring. Dommen er 12 skade plus halvdelen af forskellen i porcelæn (højst 40). Fører du selv, rammer hammeren dig. Står I lige, dømmes du for at spilde rettens tid.',dmg:40,r:0,wind:0,c:55,q:1,
  cast(w,i){const a=PO(w,0),b=PO(w,1);w.pr.push({k:'dommer',own:i,x:clamp((a.x+b.x)/2,300,1100),y:Math.min(w.topAt((a.x+b.x)/2),w.st.coffee),g:-1,age:0});w.sfx('ret');}},
 // ---------- kasteskyts ----------
 gaas:{n:'Hævngås',d:'Målsøgende. Bider - og stjæler et våben fra modstanderen.',help:'Når gåsen er på vej ned, leder hun selv efter modstanderen, hvis han er inden for 240 skridt. Bider hun, tager hun et tilfældigt våben med hjem til dig.',dmg:30,r:36,wind:.7,c:65,q:1,up:1,
  fly(w,o){if(!o.on){if(o.vy<0&&o.age<110)return;const e=PO(w,E(o.own));if(Math.abs(e.x-o.x)>240)return;o.on=1;if(!o.probe){w.sfx('gaas');say(w,o.x,o.y-30,'HONK!','#fff');}}
    const e=PO(w,E(o.own)),dx=e.x-o.x,dy=e.y-24-o.y,l=Math.sqrt(dx*dx+dy*dy)||1;o.vx=(o.vx+dx/l*900*DT)*.965;o.vy=(o.vy+dy/l*620*DT-GRAV*.55*DT)*.975;},
  land(w,o,h){const e=E(o.own),p=PO(w,e);w.boom(o.x,o.y,WEAP.gaas.r,WEAP.gaas.dmg,o.own,1,'gaas');if(p.hp>0&&dist(o.x,o.y,p.x,p.y-24)<64){const ks=Object.keys(p.inv).filter(k=>p.inv[k]>0&&WEAP[k]);if(ks.length){const k=ks[Math.floor(rnd(w.st)*ks.length)];if(--p.inv[k]<=0)delete p.inv[k];const q=PO(w,o.own);q.inv[k]=(q.inv[k]||0)+1;say(w,o.x,o.y-90,'TYV! '+WEAP[k].n,'#ffc531');}w.pr.push({k:'gaasvaek',own:o.own,x:o.x,y:o.y-20,age:0});}w.sfx('gaas');},
  bot(st,me,r){const n=p=>Object.values(p.inv).reduce((a,b)=>a+b,0);return n(r.pl[E(me)])<n(st.pl[E(me)])?10:0;}},
 igle:{n:'Porcelænsigle',d:'Suger sig fast: flytter 8 porcelæn over til dig i hver af hans tre næste ture.',help:'Ram modstanderen, eller tæt på (60 skridt). Iglen suger i starten af hver af værtens tre næste ture. Rammer du dig selv, suger den den anden vej. Modtræk: grav dig ned, eller hold din egen begravelse.',dmg:9,r:26,wind:.8,c:60,q:1,
  land(w,o){w.boom(o.x,o.y,WEAP.igle.r,WEAP.igle.dmg,o.own,.3,'igle');const[j,d]=near(w,o.x,o.y);if(d<84&&PO(w,j).hp>0&&!has(PO(w,j),'muld')){w.setFx(j,'igle',{t:3});w.sfx('igle');say(w,PO(w,j).x,PO(w,j).y-120,'SLUUURP','#c77dff');}else say(w,o.x,o.y-30,'Ingen at suge på ...','#c77dff');},
  bot(st,me,r){const a=has(r.pl[E(me)],'igle'),b=has(r.pl[me],'igle');return(a&&!has(st.pl[E(me)],'igle')?28:0)-(b&&!has(st.pl[me],'igle')?28:0);}},
 tlf:{n:'Opkald fra kælderen',d:'Lander og ringer. Efter modstanderens tur bliver den taget - BUM.',help:'Telefonen springer først, når modstanderen har haft sin tur. Han kan gå sin vej - det kan du også. Den falder med, hvis kagen graves væk under den.',dmg:52,r:92,wind:.6,c:55,q:2,
  land(w,o,h,px,py){const y=h>=0?PO(w,h).y:py;w.setFx(o.own,'tlf',{x:Math.round(px),y:Math.round(y)});w.sfx('ring');say(w,px,y-60,'RING RING','#fff');w.pr.push({k:'vent',x:px,y:y-20,n:40,age:0});},
  bot(st,me,r){const f=has(r.pl[me],'tlf');if(!f||r.phase!=='play')return 0;const a=r.pl[E(me)],b=r.pl[me],v=p=>{const d=Math.abs(p.x-f.x);return d<20?21:d<60?14:d<95?5:0;};return v(a)-v(b)*1.3;}},
 hul:{n:'Sort hul i lommeformat',d:'Åbner et hul, der bøjer alle skud, sluger dem og bøvser dem op et andet sted.',help:'Hullet bliver i to af dine ture. Alt, hvad der flyver forbi inden for 230 skridt, bliver suget til. Skud, det sluger, falder ned et helt andet sted. Potter tæt på mister 11 porcelæn efter hver tur. Sigtelinjen viser, hvordan det bøjer.',dmg:20,r:44,wind:.5,c:60,q:1,
  land(w,o,h,px,py){w.boom(o.x,o.y,WEAP.hul.r,WEAP.hul.dmg,o.own,.4,'hul');const y=Math.round(Math.max(60,py-95));for(const j of[0,1])w.setFx(j,'hul',null);w.setFx(o.own,'hul',{x:Math.round(px),y,t:2,n:1});w.sfx('hul');w.pr.push({k:'vent',x:px,y,n:40,age:0});},
  bot(st,me,r){const f=has(r.pl[me],'hul');if(!f)return 0;const v=p=>dist(p.x,p.y-24,f.x,f.y)<125?15:0;return 3+v(r.pl[E(me)])-v(r.pl[me])*1.2;}},
 skakt:{n:'Elevator til kælderen',d:'Borer en skakt lige ned. Den, der står dér, kører med. Nederst går dørene op.',help:'Elevatoren rammer dem, der gemmer sig: under en paraply, bag en mur eller nede i kagen. Skakten er dyb, og det er svært at skyde op af den. Men potten på kanten slipper fri.',dmg:35,r:56,wind:.4,c:55,q:2,
  land(w,o,h,px,py){const x=h>=0?PO(w,h).x*.85+px*.15:px,y=h>=0?PO(w,h).y:py;w.pr.push({k:'elev',own:o.own,x:Math.round(x),y:Math.round(y),y1:Math.min(Math.round(y)+130,w.st.coffee-88),n:0,age:0});w.sfx('ding');}}
});

// ---------- forløb ----------
PROJ.vent={step(w,o){if(o.age>o.n)w.kill(o);}};
PROJ.grave={step(w,o){const p=PO(w,o.own);if(o.age===1){w.em('puff',{x:p.x,y:p.y,n:26,col:['#8a4b22','#f6d68b','#fff3dc'],sp:210,o:{up:120,r:6}});w.op(0,p.x,p.y+2,15);}
  if(o.age===24){const top=ground(w,o.tx,w.topAt(o.tx));p.x=o.tx;p.y=Math.min(top+96,w.st.coffee-10);p.vx=p.vy=0;p.air=false;w.setFx(o.own,'muld',{s:top});w.heal(o.own,10);}
  if(o.age>24&&o.age%8===0)w.em('puff',{x:o.x,y:o.y,n:5,col:['#8a4b22','#f6d68b'],sp:80,o:{up:50,r:4}});
  o.x=o.x0+(o.tx-o.x0)*Math.min(1,o.age/50);o.y=ground(w,o.x,w.topAt(o.x));if(o.age>62)w.kill(o);}};
PROJ.praest={step(w,o){if(o.age===55){w.heal(o.own,30);say(w,o.x,o.y-110,'HVIL I TE','#fff');}if(o.age>95)w.kill(o);}};
PROJ.pagt={step(w,o){if(o.age===50){w.heal(o.own,32);w.sfx('latter');say(w,o.x,o.y-60,'TAK FOR HANDLEN','#ff5a3c');}if(o.age>80)w.kill(o);}};
PROJ.regning={step(w,o){const p=PO(w,o.v);o.x=p.x;o.y=p.y-60;if(o.age>50)w.kill(o);}};
PROJ.dommer={step(w,o){const a=PO(w,0),b=PO(w,1);if(o.age===50){o.g=a.hp>b.hp?0:b.hp>a.hp?1:o.own;o.gx=PO(w,o.g).x;say(w,o.x,o.y-270,'SKYLDIG!','#ffc531');w.sfx('ret');}
  if(o.g>=0){o.gx=PO(w,o.g).x;o.gy=PO(w,o.g).y;}
  if(o.age===92){const d=Math.min(40,12+Math.abs(a.hp-b.hp)*.5);w.em('boom',{x:o.gx,y:o.gy-40,r:44,look:'dom'});w.em('shake',{n:13});w.sfx('hammer');const p=PO(w,o.g);if(has(p,'muld'))say(w,o.gx,o.gy-150,'Ikke mødt op!','#fff');else{w.hurt(o.g,d,o.g===o.own?-1:o.own);w.knock(o.g,0,-90);}w.op(0,o.gx,o.gy+6,16);}
  if(o.age>135)w.kill(o);}};
PROJ.gaasvaek={step(w,o){const p=PO(w,o.own);o.x+=(p.x-o.x)*.045;o.y+=(p.y-150-o.y)*.03-1.6;if(o.age>65)w.kill(o);}};
PROJ.opkald={step(w,o){if(o.age===2)w.sfx('ring');if(o.age===48){w.sfx('roest');say(w,o.x,o.y-90,['DET ER TIL DIG','JEG ER I KØKKENET','DU HAR ALLEREDE TAGET DEN','VI RINGER FRA DIT LÅG','HVORFOR HVISKER DU?'][Math.floor(rnd(w.st)*5)],'#ff5a5a');}
  if(o.age>=96){w.kill(o);w.boom(o.x,o.y-10,WEAP.tlf.r,WEAP.tlf.dmg,o.own,1.1,'tlf');}}};
PROJ.elev={step(w,o){if(!o.st){if(o.age%5===1){w.op(0,o.x,o.y+4,23);o.n++;w.em('puff',{x:o.x,y:o.y+14,n:4,col:['#cfd6da','#f6d68b'],sp:120,o:{up:60,r:3}});w.sfx('elev');}o.y+=2.6;if(o.y>=o.y1||o.n>13){o.st=o.age;w.sfx('ding');say(w,o.x,o.y-70,'KÆLDEREN, TAK','#ffc531');}}
  else{if(o.age===o.st+34)w.em('elevop',{x:o.x,y:o.y});if(o.age>=o.st+62){w.kill(o);w.boom(o.x,o.y-14,WEAP.skakt.r,WEAP.skakt.dmg,o.own,.55,'elev');}}}};
PROJ.bistik={step(w,o){const p=PO(w,o.v),f=Math.min(1,o.age/58);o.x=o.x0+(p.x-o.x0)*f;o.y=o.y0+(p.y-40-o.y0)*f-40*f*(1-f)*4*.4;if(o.age%14===1)w.sfx('bi');if(o.age===62){say(w,p.x,p.y-120,'FOR HØJT!','#ffc531');w.hurt(o.v,WEAP.bier.dmg,o.v===o.own?-1:o.own);}if(o.age>95)w.kill(o);}};
PROJ.haand={step(w,o){if(o.age===2)w.sfx('klokke');if(o.age===46){const[j,d]=near(w,o.x,o.y-24);if(d<118&&!has(PO(w,j),'muld')){o.v=j;say(w,PO(w,j).x,PO(w,j).y-120,'KOM MED NED','#b9e06a');w.hurt(j,14,j===o.own?-1:o.own);w.knock(j,(o.x-PO(w,j).x)*1.2,-60);}else say(w,o.x,o.y-90,'Nå. Ingen hjemme.','#b9e06a');}if(o.age>95)w.kill(o);}};

// ---------- tilstande ----------
const tick=(w,i,k)=>{const f=PO(w,i).fx[k];if(--f.t<=0){w.setFx(i,k,null);return true;}return false;};
STATUS.paraply={n:'Vrang paraply',d:'Det næste skud, der rammer dig ovenfra, ryger retur. Fra siden, nedefra og ved stænk er du ubeskyttet.',turn(w,i){tick(w,i,'paraply');},block(w,i,o){if(o.own===i||PROJ[o.k]||(o.ret||0)>3)return false;const p=PO(w,i),cx=p.x,cy=p.y-34,d=dist(o.x,o.y,cx,cy);if(d>54||o.y>p.y-26)return false;
  const f=p.fx.paraply;f.n-=o.kid?.34:1;const l=d||1,s=.88+rnd(w.st)*.16;o.vx=-o.vx*s;o.vy=-Math.abs(o.vy)*s;o.x=cx+(o.x-cx)/l*58;o.y=cy+(o.y-cy)/l*58;o.own=i;o.age=0;o.on=0;o.ret=(o.ret||0)+1;w.em('paraply',{x:o.x,y:o.y,i});say(w,cx,cy-80,'RETUR!','#8fe0ff');w.sfx('retur');if(f.n<=.01)w.setFx(i,'paraply',null);return true;}};
STATUS.dukke={n:'Forbandet dukke',d:'Du tager kun 60 % af al skade. Modstanderen får resten.',turn(w,i){tick(w,i,'dukke');},hurt(w,i,d,own){if(w._dk||d<2)return;w._dk=1;w.sfx('dukke');w.hurt(E(i),d*.4,-1);w._dk=0;return d*.6;}};
STATUS.igle={n:'Igle',d:'Den suger 8 porcelæn over til modstanderen, hver gang din tur starter. Grav dig ned, eller hold din begravelse for at slippe af med den.',turn(w,i){const r=drain(w,i,8,E(i));if(r)w.heal(E(i),r);w.sfx('igle');tick(w,i,'igle');}};
STATUS.pagt={n:'Pagt',d:'Gør 45 skade på modstanderen, før tiden er gået, ellers tager dæmonen 18 porcelæn fra dig.',turn(w,i){const p=PO(w,i),f=p.fx.pagt;if(p.dealt-f.b>=45){w.setFx(i,'pagt',null);drain(w,E(i),16,i);w.sfx('latter');say(w,PO(w,E(i)).x,PO(w,E(i)).y-120,'REGNINGEN TIL DIG','#ff5a3c');}else if(--f.t<=0){w.setFx(i,'pagt',null);drain(w,i,18,-1);w.sfx('latter');say(w,p.x,p.y-120,'BETALINGSDAG','#ff5a3c');}}};
STATUS.muld={n:'Under jorden',d:'Du er skjult nede i kagen og dukker op, når din tur starter. Kun det, der borer eller er meget stort, når dig.',hide:1,body(w,i){const p=PO(w,i);p.vx=p.vy=0;p.air=false;if(w.solid(p.x,p.y-24)||w.solid(p.x,p.y-44)){if(p.y>w.st.coffee-6)p.y=w.st.coffee-6;return true;}w.setFx(i,'muld',null);say(w,p.x,p.y-90,'FUNDET!','#ffc531');return false;},
  turn(w,i){const p=PO(w,i);let x=p.x;for(let q=0;q<120&&!goodTop(w,x);q++)x=p.x+(q%2?1:-1)*q*6;x=clamp(x,180,1220);p.x=x;p.y=ground(w,x,w.topAt(x));let k=0;while(w.hit3(p.x,p.y)&&k++<80)p.y--;w.setFx(i,'muld',null);w.em('puff',{x:p.x,y:p.y,n:24,col:['#8a4b22','#f6d68b'],sp:200,o:{up:120,r:6}});w.sfx('grav');
    const e=PO(w,E(i));if(Math.abs(e.x-p.x)<62&&Math.abs(e.y-p.y)<90&&!has(e,'muld'))drain(w,E(i),18,i);}};
STATUS.grav={n:'Grav',d:'Efter modstanderens anden tur griber en hånd den potte, der står nærmest graven. Gå væk.',after(w,i){const f=PO(w,i).fx.grav;if(w.st.who===i||--f.t>0)return;w.setFx(i,'grav',null);w.pr.push({k:'haand',own:i,x:f.x,y:ground(w,f.x,f.y-30),v:-1,age:0});},flee:f=>f.t<2?{x:f.x,r:112}:null};
STATUS.tlf={n:'Telefon',d:'Din telefon ringer og springer efter modstanderens tur. Hold dig ude af den røde ring.',after(w,i){const f=PO(w,i).fx.tlf;f.y=ground(w,f.x,f.y-4);if(f.y>w.st.coffee){w.setFx(i,'tlf',null);say(w,f.x,w.st.coffee-30,'blub blub ...','#fff');return;}if(w.st.who===i)return;w.setFx(i,'tlf',null);w.pr.push({k:'opkald',own:i,x:f.x,y:f.y,age:0});},flee:f=>({x:f.x,r:118})};
STATUS.hul={n:'Sort hul',d:'Dit hul bøjer og sluger alle skud. Potter inden for ringen mister 11 porcelæn efter hver tur, også din.',turn(w,i){if(tick(w,i,'hul'))w.sfx('hul');},
  pull(w,i,o){const f=PO(w,i).fx.hul,dx=f.x-o.x,dy=f.y-o.y,d=Math.sqrt(dx*dx+dy*dy)||1;if(d>230||o.spit)return;if(d<21&&o.age>8){if(o.probe){o.dead=1;return;}o.spit=1;o.x=280+rnd(w.st)*840;o.y=-30;o.vx=rnd(w.st)*80-40;o.vy=120;say(w,f.x,f.y-50,'BØVS','#c77dff');w.sfx('boevs');return;}const a=(1-d/260)*1150*DT;o.vx+=dx/d*a;o.vy+=dy/d*a;},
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
const LW={lw:2,s:4,hi:1.4,mid:true},BIG={lw:2.8,s:10,hi:2.5,mid:true};
const eye=(g,x,y,r,lx=0,ly=0,c='#d1123f')=>{g.fillStyle='#fff8e2';ell(g,x,y,r,r*1.08);g.fill();g.lineWidth=Math.max(1.1,r*.22);g.strokeStyle=INKC;g.stroke();g.fillStyle=c;ell(g,x+lx*r*.4,y+ly*r*.4,r*.55,r*.58);g.fill();g.fillStyle=INKC;ell(g,x+lx*r*.45,y+ly*r*.45,r*.28,r*.4);g.fill();};
const txt=(g,t,x,y,z,c=INKC,f='900 ',ff='Figtree,sans-serif')=>{g.font=f+z+'px '+ff;g.textAlign='center';g.fillStyle=c;g.fillText(t,x,y);};
// skilte skal kunne læses på telefon: samme størrelse på skærmen uanset zoom
const tag=(g,t,x,y,I,bg='#14203f',c='#fff6e4',k=1)=>{const z=1/(I.cam.z*k);g.save();g.translate(x,y);g.scale(z,z);g.font='900 15px Figtree,sans-serif';g.textAlign='center';const w=g.measureText(t).width+16,ex=g.getTransform().e/I.dpr;g.translate(clamp(0,w/2+6-ex,I.vw-w/2-6-ex),0);g.fillStyle=INKC;g.beginPath();g.roundRect(-w/2+2,-13,w,24,6);g.fill();g.fillStyle=bg;g.strokeStyle='#fff6e4';g.lineWidth=2;g.beginPath();g.roundRect(-w/2,-16,w,24,6);g.fill();g.stroke();g.fillStyle=c;g.fillText(t,0,1.5);g.restore();};

const A={
 paraply(g,t=0){ // omvendt paraply med øje og tænder, ca. 100 bred, skaft ned til (0,34)
  inkLine(g,P2('M0 6V32q0 9 8 9t8 -8'),7);inkLine(g,P2('M0 6V32q0 9 8 9t8 -8'),3.2,'#c98235');
  ink(g,P2('M-52 -22 Q-46 20 0 24 Q46 20 52 -22 Q40 -10 28 -20 Q14 -8 0 -20 Q-14 -8 -28 -20 Q-40 -10 -52 -22Z'),'#2e6fb7',BIG);
  g.save();g.clip(P2('M-52 -22 Q-46 20 0 24 Q46 20 52 -22 Q40 -10 28 -20 Q14 -8 0 -20 Q-14 -8 -28 -20 Q-40 -10 -52 -22Z'));inkLine(g,P2('M-28 -20Q-24 14 0 24M28 -20Q24 14 0 24M0 -20V24'),1.6);g.restore();
  g.fillStyle='#fff8e2';g.strokeStyle=INKC;g.lineWidth=1.6;for(let i=0;i<4;i++){const x=-40+i*26.6;g.beginPath();g.moveTo(x-6,-15);g.lineTo(x,-34);g.lineTo(x+6,-15);g.fill();g.stroke();}
  eye(g,0,3,9.5,Math.sin(t*1.7),Math.sin(t*2.3)*.6,'#ffc531');},
 dukke(g){ // kludepotte med knapøjne og nåle
  inkLine(g,P2('M-15 6L-24 14M15 6L24 14M-7 20V31M7 20V31'),6.5);inkLine(g,P2('M-15 6L-24 14M15 6L24 14M-7 20V31M7 20V31'),3,'#c9a06a');
  ink(g,P2('M14 -4Q27 -10 27 -19L21 -20Q19 -13 12 -11Z'),'#d9b27a',LW);
  ink(g,P2('M-19 4Q-21 -20 0 -21Q21 -20 19 4Q17 22 0 23Q-17 22 -19 4Z'),'#e0bd86',{lw:2.4,s:8,hi:2,mid:true});ink(g,ellP(0,-23,9,4),'#b3202f',LW);ink(g,ellP(0,-29,3.6),'#b3202f',LW);
  inkLine(g,P2('M-18 6Q0 12 18 6'),1.2,'#8a5a2a');for(let i=-3;i<4;i++)inkLine(g,P2(`M${i*5} ${8-Math.abs(i)}v5`),1.2,'#8a5a2a');
  ink(g,ellP(-7,-6,4.6),'#2f3a5c',{lw:1.6,s:1.5,hi:.8});inkLine(g,P2('M4 -10l7 8M11 -10l-7 8'),2.2);inkLine(g,P2('M-9 2Q0 7 9 2M-5 1v5M0 2v5M5 1v5'),1.5);
  for(const[x,y,a,c]of[[13,-16,.7,'#ffc531'],[-14,8,-2.2,'#4fc3b0'],[10,14,2,'#ff6f9c']]){g.save();g.translate(x,y);g.rotate(a);inkLine(g,P2('M0 0V-17'),2.6);inkLine(g,P2('M0 -1V-16'),1.1,'#dfe6ea');ink(g,ellP(0,-18,3.4),c,{lw:1.5,s:1.2,hi:.8});g.restore();}},
 igle(g,t=0,big=1){const b=Math.sin(t*5)*2*big; // fed lilla igle med rørstol og butterfly
  ink(g,P2(`M-16 12Q-27 2 -16 -8Q-8 -${19+b} 4 -15Q18 -14 ${20+b} -1Q22 12 8 13Q-6 16 -16 12Z`),'#8d4bb8',{lw:2.4,s:8,hi:2,mid:true});inkLine(g,P2('M-9 -12Q-14 0 -9 13M1 -15Q-4 0 1 14M11 -12Q7 0 11 12'),1.4,'#4b1f70');
  ink(g,ellP(-18,3,7,8),'#d56aa0',LW);g.fillStyle=INKC;ell(g,-19,4,3.6,4.8);g.fill();g.fillStyle='#fff8e2';for(let i=0;i<6;i++){const a=i*1.047;g.beginPath();g.moveTo(-19+Math.cos(a-.3)*4.4,4+Math.sin(a-.3)*5.4);g.lineTo(-19+Math.cos(a)*1.3,4+Math.sin(a)*1.6);g.lineTo(-19+Math.cos(a+.3)*4.4,4+Math.sin(a+.3)*5.4);g.fill();}
  eye(g,3,-13,4.6,-.6,.3,'#ffc531');eye(g,12,-10,3.6,-.6,.3,'#ffc531');},
 gaas(g,t=0,f=0){ // hvid gås mod højre
  const w=Math.sin(t*17);ink(g,P2('M-24 2L-38 -8L-33 6L-39 13L-22 11Z'),'#e9e4d8',LW);
  ink(g,P2('M-27 4Q-22 -13 -2 -11Q8 -10 12 -22Q14 -36 26 -36Q37 -35 35 -24Q33 -17 26 -17Q24 -2 15 8Q-2 21 -20 13Q-28 10 -27 4Z'),'#fffaf0',{lw:2.4,s:7,hi:0,mid:true,dark:'#c3bfd2',midc:'#e6e0e0'});
  ink(g,P2('M33 -31L52 -26L48 -19L33 -20Z'),'#e8862a',LW);g.fillStyle='#fff8e2';g.strokeStyle=INKC;g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.rect(35+i*3.4,-26,3.2,4);g.fill();g.stroke();}
  eye(g,28,-29,4,.7,0);inkLine(g,P2('M22 -36L32 -33'),2.6);
  g.save();g.translate(-4,-6);g.rotate(w*.7-.2);ink(g,P2('M8 2Q-2 -30 -26 -34Q-22 -26 -28 -24Q-20 -18 -25 -13Q-16 -9 -18 -2Q-8 6 8 2Z'),'#f1ebdf',{lw:2,s:4,hi:0,dark:'#bdb8cc'});inkLine(g,P2('M-20 -26L-6 -8M-18 -15L-6 -4'),1.2);g.restore();
  inkLine(g,P2('M-4 16l-6 10l-5 -1M6 14l-4 11l-6 0'),2.6,'#b9571a');},
 tlf(g,t=0,o=0){ // gammel telefon med mund i drejeskiven
  ink(g,P2('M-26 14Q-24 -6 -14 -11L14 -11Q24 -6 26 14Z'),'#b3202f',{lw:2.6,s:9,hi:2,mid:true});ink(g,P2('M-29 12H29V18H-29Z'),'#7d1220',LW);
  ink(g,ellP(0,2,11.5,10.5),'#f3e7cc',LW);
  if(o>0){g.fillStyle=INKC;ell(g,0,2,8.5,3+o*6);g.fill();g.fillStyle='#fff8e2';for(let i=-2;i<3;i++){g.beginPath();g.moveTo(i*3.3-1.7,-1-o*4);g.lineTo(i*3.3,3-o*3);g.lineTo(i*3.3+1.7,-1-o*4);g.moveTo(i*3.3-1.7,5+o*4);g.lineTo(i*3.3,1+o*3);g.lineTo(i*3.3+1.7,5+o*4);g.fill();}}
  else{g.fillStyle=INKC;for(let i=0;i<8;i++){const a=i*.785;ell(g,Math.cos(a)*7.4,2+Math.sin(a)*6.6,1.7,1.7);g.fill();}eye(g,0,2,3.6,Math.sin(t*3),0);}
  g.save();g.translate(0,-17-o*22);g.rotate(o*Math.sin(t*22)*.2);ink(g,P2('M-28 8Q-34 -9 -18 -9Q0 -14 18 -9Q34 -9 28 8L15 8Q14 0 9 -1H-9Q-14 0 -15 8Z'),'#b3202f',{lw:2.6,s:6,hi:2,mid:true});g.restore();
  if(o>0)inkLine(g,P2(`M-26 10Q-46 0 -34 ${-14-o*22}`),2.6);},
 hul(g,t=0){ // sort skive med flade spiralarme og en mund i midten
  ink(g,starP(0,0,54,49,15,-t*.5,4),'#2a1548',{lw:2.6,s:0,hi:0});
  for(let b=0;b<6;b++){const p=new Path2D(),a0=b*1.047-t*1.5;for(let i=0;i<=14;i++){const f=i/14,a=a0+f*2.3,q=50-f*30;p[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}for(let i=14;i>=0;i--){const f=i/14,a=a0+f*2.3+.5*(1-f*.4),q=50-f*30;p.lineTo(Math.cos(a)*q,Math.sin(a)*q);}p.closePath();ink(g,p,['#8d4bb8','#f2a03a','#4b6fd0'][b%3],{lw:1.8,s:2.5,hi:1.4});}
  g.fillStyle=INKC;ell(g,0,0,23,23);g.fill();g.fillStyle='#fff8e2';for(let i=0;i<11;i++){const a=i*.5712+t*.7;g.beginPath();g.moveTo(Math.cos(a-.2)*22,Math.sin(a-.2)*22);g.lineTo(Math.cos(a)*11,Math.sin(a)*11);g.lineTo(Math.cos(a+.2)*22,Math.sin(a+.2)*22);g.fill();}},
 sten(g){ // gravsten, fod i (0,0)
  ink(g,P2('M-26 2L-24 -44Q-22 -64 0 -64Q22 -64 24 -44L26 2Z'),'#9aa3ab',{lw:3,s:11,hi:2.5,mid:true});g.save();g.clip(P2('M-26 2L-24 -44Q-22 -64 0 -64Q22 -64 24 -44L26 2Z'));inkLine(g,P2('M-26 -14l12 -5l4 7M24 -50l-9 6l3 9l-6 5'),1.6);patch(g,blobP([[-24,0],[-8,-8],[4,-3],[12,4],[-20,6]]),'#6d8c4a');g.restore();
  txt(g,'HVIL',0,-43,12);txt(g,'I TE',0,-29,14);ink(g,P2('M-31 4Q-26 -4 -14 -2Q0 -8 14 -2Q27 -5 31 4Z'),'#7a4a2b',{lw:2.4,s:4,hi:1.4});},
 haand(g,t=0){ // grøn dødehånd, op fra (0,0)
  ink(g,P2('M-11 6L-9 -42L-20 -56Q-24 -64 -16 -64L-8 -56L-12 -80Q-11 -88 -5 -84L-1 -60L1 -88Q5 -95 9 -87L8 -60L15 -82Q21 -86 22 -78L16 -52Q17 -44 12 -36L14 6Z'),'#8fae5a',{lw:3,s:9,hi:2.4,mid:true});inkLine(g,P2('M-3 -48Q4 -44 11 -49M-6 -20l8 3M-4 -8l9 -2M-2 -31l6 -2'),1.6);ink(g,P2('M-14 -14L16 -18L17 8H-14Z'),'#2f3a5c',LW);inkLine(g,P2('M-6 -15v20M2 -16l2 20M10 -17v22'),1.2);g.fillStyle='#f3e7cc';for(const[x,y]of[[-5,-86],[5,-92],[19,-84]]){ell(g,x,y+3,2.6,3.4);g.fill();}},
 daemon(g,t=0){ // revisor-dæmon med kvittering, siddende i (0,0)
  inkLine(g,P2(`M12 -2Q26 4 ${26+Math.sin(t*3)*3} -14`),4.6);inkLine(g,P2(`M12 -2Q26 4 ${26+Math.sin(t*3)*3} -14`),2,'#c9371f');
  ink(g,P2('M-12 0Q-15 -20 0 -21Q15 -20 12 0Z'),'#26304f',LW);ink(g,P2('M-3 -20L0 -6L3 -20Z'),'#ffc531',{lw:1.4,s:0,hi:0});
  ink(g,P2('M-11 -38Q-20 -46 -15 -56Q-11 -48 -5 -45Z'),'#f3e7cc',LW);ink(g,P2('M11 -38Q20 -46 15 -56Q11 -48 5 -45Z'),'#f3e7cc',LW);
  ink(g,P2('M-14 -32Q-14 -46 0 -46Q14 -46 14 -32Q13 -20 0 -18Q-13 -20 -14 -32Z'),'#e0482c',{lw:2.4,s:7,hi:1.8,mid:true});
  g.lineWidth=1.8;g.strokeStyle=INKC;for(const s of[-1,1]){g.fillStyle='#ffe9a0';ell(g,s*6,-33,4.8,4.4);g.fill();g.stroke();g.fillStyle=INKC;ell(g,s*6+1,-32.5,1.4,3);g.fill();}inkLine(g,P2('M-1.4 -33H1.4M-8 -25Q0 -20 8 -25'),1.8);g.fillStyle='#fff';g.beginPath();g.moveTo(-5,-24);g.lineTo(-3,-19);g.lineTo(-1,-23.5);g.fill();
  ink(g,P2('M-13 -14L-30 -17L-33 6L-29 3L-26 7L-22 4L-19 8L-15 5Z'),'#fff8e2',LW);inkLine(g,P2('M-28 -11l11 2M-28.6 -6l11 2M-29 -1l7 1'),1.4,'#7a2a2a');},
 bo(g,t=0){ // bibo med strengt ansigt
  ink(g,P2('M-8 -36Q0 -42 8 -36Q28 -34 26 -18Q38 -12 32 2Q34 18 18 24Q12 38 0 38Q-12 38 -18 24Q-34 18 -32 2Q-38 -12 -26 -18Q-28 -34 -8 -36Z'),'#d99a3a',{lw:3,s:13,hi:2.6,mid:true});inkLine(g,P2('M-25 -18Q0 -8 25 -18M-31 2Q0 14 31 2M-18 24Q0 32 18 24'),1.8);
  g.fillStyle=INKC;ell(g,0,14,8,6.5);g.fill();for(const s of[-1,1]){eye(g,s*11,-7,6,Math.sin(t*2),.3,'#26304f');inkLine(g,P2(`M${s*4} -11L${s*19} -18`),3.2);}inkLine(g,P2('M0 3V25'),5);inkLine(g,P2('M0 3V25'),2.6,'#e8b08a');},
 bi(g,t=0,i=0){const f=Math.sin(t*50+i)*.5;g.fillStyle='rgba(235,245,255,.85)';g.strokeStyle=INKC;g.lineWidth=1.1;for(const s of[-.5,.5]){g.save();g.rotate(s+f);ell(g,0,-8,3.2,6);g.fill();g.stroke();g.restore();}g.fillStyle='#ffc531';ell(g,0,0,7,5);g.fill();g.fillStyle=INKC;g.fillRect(-2.4,-4.7,2,9.4);g.fillRect(1.6,-4.7,2,9.4);g.lineWidth=1.6;ell(g,0,0,7,5);g.stroke();g.beginPath();g.moveTo(-7,0);g.lineTo(-11,0);g.stroke();g.fillStyle='#fff';ell(g,5,-1.5,1.8,2);g.fill();g.lineWidth=.8;g.stroke();},
 dommer(g,t=0,sk=0){ // torsk i kappe og paryk, fod (0,0), 170 høj
  ink(g,P2('M-62 4Q-60 -66 -30 -84L30 -84Q60 -66 62 4Z'),'#8f1d2c',{lw:4,s:22,hi:3,mid:true});inkLine(g,P2('M-20 -80Q-26 -40 -30 4M20 -80Q26 -40 30 4'),2);ink(g,P2('M-16 -88H16L10 -54L0 -62L-10 -54Z'),'#fff8e2',{lw:2.4,s:5});
  ink(g,P2('M-34 -122Q-36 -152 0 -156Q36 -152 34 -122Q30 -92 0 -84Q-30 -92 -34 -122Z'),'#7f9a86',{lw:3.4,s:18,hi:3,mid:true});g.fillStyle='rgba(40,60,50,.55)';for(const[x,y]of[[-14,-104],[-20,-128],[16,-132],[8,-146],[20,-112],[-4,-140]]){ell(g,x,y,3.4,2.4);g.fill();}
  inkLine(g,P2('M0 -88Q-2 -76 2 -70'),3);eye(g,-16,-128,10,sk?1:Math.sin(t)*.8,.2,'#ffc531');eye(g,16,-128,10,sk?1:Math.sin(t)*.8,.2,'#ffc531');inkLine(g,P2('M-27 -142L-7 -137M27 -142L7 -137'),4);
  const m=sk?9+Math.sin(t*20)*3:3;ink(g,P2(`M-27 ${-97}Q-30 -112 -14 -114Q0 -120 14 -114Q30 -112 27 -97Q22 ${-90+m*.6} 0 ${-92+m*.6}Q-22 ${-90+m*.6} -27 -97Z`),'#c78d74',{lw:2.8,s:5,hi:2});g.fillStyle='#4a0f1a';g.strokeStyle=INKC;g.lineWidth=2.4;g.beginPath();g.moveTo(-20,-99);g.quadraticCurveTo(0,-113-m*.5,20,-99);g.quadraticCurveTo(0,-104+m,-20,-99);g.fill();g.stroke();for(const s of[-1,1])inkLine(g,P2(`M${s*31} -126q${s*-5} 10 ${s*-2} 20M${s*26} -124q${s*-4} 8 ${s*-1} 15`),2);
  for(const s of[-1,1])for(let i=0;i<4;i++)ink(g,ellP(s*(33+(i%2)*3),-146+i*16,11,8.5),'#f1ead8',{lw:2.2,s:5,hi:1.4});for(let i=-2;i<3;i++)ink(g,ellP(i*13,-158-(2-Math.abs(i))*4,10.5,8.5),'#f1ead8',{lw:2.2,s:5,hi:1.4});},
 hammer(g){ // hoved i (0,0), skaft op til højre
  ink(g,P2('M4 -12L150 -150L160 -140L16 2Z'),'#a9672f',{lw:3,s:5,hi:2});ink(g,P2('M-46 -20H46V20H-46Z'),'#7a4320',{lw:4,s:14,hi:3,mid:true});ink(g,rrP(-54,-24,16,48,3),'#d9a441',{lw:3,s:7});ink(g,rrP(38,-24,16,48,3),'#d9a441',{lw:3,s:7});inkLine(g,P2('M-30 -6H28M-20 8H30'),1.6);},
 kabine(g,t=0,op=0){ // elevator, midte (0,0), 38x56
  ink(g,rrP(-20,-30,40,60,3),'#8d99a3',{lw:3,s:8,hi:2,mid:true});g.fillStyle='#4a0f14';g.fillRect(-13,-20,26,46);
  if(op>0){g.save();g.beginPath();g.rect(-13,-20,26,46);g.clip();g.fillStyle='#d8321f';g.fillRect(-13,-20,26,46);g.fillStyle='#f28a2a';g.beginPath();g.moveTo(-13,26);g.lineTo(0,-20);g.lineTo(13,26);g.fill();g.fillStyle=INKC;ell(g,0,-4,7,8);g.fill();g.fillRect(-5,2,10,26);for(let i=0;i<3;i++)inkLine(g,P2(`M0 ${8+i*5}Q-9 ${2+i*5+Math.sin(t*9+i)*4} -14 ${10+i*4}M0 ${8+i*5}Q9 ${2+i*5+Math.cos(t*9+i)*4} 14 ${10+i*4}`),2.4);g.fillStyle='#ffe9a0';for(const[x,y]of[[-3,-6],[3,-6],[0,-1]]){ell(g,x,y,1.6,2);g.fill();}g.restore();}
  const d=op*11;g.save();g.beginPath();g.rect(-13,-20,26,46);g.clip();ink(g,P2(`M${-13-d} -20H${-d}V26H${-13-d}Z`),'#c3ccd3',LW);ink(g,P2(`M${d} -20H${13+d}V26H${d}Z`),'#c3ccd3',LW);g.restore();g.strokeStyle=INKC;g.lineWidth=2;g.strokeRect(-13,-20,26,46);
  g.fillStyle='#ffc531';g.beginPath();g.moveTo(-5,-27);g.lineTo(5,-27);g.lineTo(0,-22);g.fill();},
 skilt(g){ink(g,P2('M-22 6Q-14 -4 0 -5Q14 -4 22 6Z'),'#7a4a2b',LW);}
};
// tegn A.x ind i et ikon med radius ca. 14
const fit=(k,s,dx=0,dy=0,...a)=>(g,t)=>{g.scale(s,s);g.translate(dx,dy);A[k](g,t||0,...a);};
const IC={paraply:fit('paraply',.29,0,3),dukke:fit('dukke',.46,0,2),igle:fit('igle',.6),gaas:fit('gaas',.33,-4,8),tlf:fit('tlf',.46,0,4),hul:fit('hul',.27),grav:fit('sten',.42,0,31),pagt:fit('daemon',.48,3,25),bier:fit('bo',.36),
 dommer:(g,t)=>{g.scale(.27,.27);g.translate(0,122);g.save();g.beginPath();g.rect(-70,-190,140,130);g.clip();A.dommer(g,0);g.restore();},
 muld(g){ink(g,ellP(0,6,13,6),'#3b1d12',LW);inkLine(g,P2('M0 6V-7H6'),8);inkLine(g,P2('M0 5V-7H6'),4.6,'#5f8f7a');eye(g,8,-7,4.6,.5,0,'#ffc531');ink(g,P2('M-14 9Q-9 2 -3 6Q2 9 6 6Q11 3 14 9Q0 16 -14 9Z'),'#a8703c',{lw:1.8,s:2,hi:1});},
 skakt:(g,t)=>{g.scale(.46,.46);A.kabine(g,t,.8);}};
// i luften: større, og de væsener, der ikke må rulle rundt (up:1), rettes op og vender snuden fremad
const flying=(g,k)=>{if(typeof V==='undefined'||!V||typeof cam==='undefined'||g.canvas!==cv)return null;const m=g.getTransform();return Math.sqrt(m.a*m.a+m.b*m.b)/(dpr*cam.z)>1.05&&V.pr.find(q=>q.k===k);};
for(const k in IC)WEAP[k].icon=(g,t)=>{g.lineJoin=g.lineCap='round';const o=flying(g,k);if(o){if(WEAP[k].up){const m=g.getTransform(),s=Math.sqrt(m.a*m.a+m.b*m.b)*3;g.setTransform(o.vx<0?-s:s,0,0,s,m.e,m.f);}else g.scale(1.6,1.6);}IC[k](g,t);};
if(typeof drawAmmo==='function'){const old=drawAmmo;drawAmmo=function(g,k,t=0){if(!WEAP[k]||!WEAP[k].icon)return old(g,k,t);g.save();WEAP[k].icon(g,t);g.restore();};}

// på potten (lokale koordinater, skala 1.12)
const bob=(T,a=2,s=2.4)=>Math.sin(T*s)*a;
STATUS.paraply.lift=74;STATUS.igle.lift=34;STATUS.muld.lift=86; // ønske til ui: så meget højere bør navneskiltet sidde
STATUS.paraply.draw=(g,p,i,I)=>{g.translate(0,-78+bob(I.T,1.5));g.rotate(bob(I.T,.05,1.7));g.scale(1.25,1.25);A.paraply(g,I.T);};
STATUS.dukke.draw=(g,p,i,I)=>{const d=p.x<700?-1:1;g.translate(d*54,-52+bob(I.T,3));g.rotate(bob(I.T,.16,1.3));g.scale(1.25,1.25);inkLine(g,P2('M0 -32V-54'),1.6);spr(g,'w_dukke',0,0,80,80,A.dukke);tag(g,p.fx.dukke.t+'',0,50,I,'#14203f','#ff8fb0',1.4);};
STATUS.igle.draw=(g,p,i,I)=>{const s=1+.07*Math.sin(I.T*5);g.translate(10,-54);g.rotate(-.5);g.scale(s*1.35,1.35/s);A.igle(g,I.T);g.rotate(.5);tag(g,p.fx.igle.t+'',26,-10,I,'#14203f','#d9a8ff',1.5);};
STATUS.pagt.draw=(g,p,i,I)=>{const f=p.fx.pagt,left=Math.max(0,45-(p.dealt-f.b));g.translate(p.x<700?-40:40,-22+bob(I.T,1,5));g.scale(1.3,1.3);A.daemon(g,I.T);tag(g,left?f.t+' ture · mangler '+left:'Han betaler!',0,28,I,'#7d1220','#fff6e4',1.45);};
STATUS.muld.draw=(g,p,i,I)=>{const y=(p.fx.muld.s-p.y)/1.12;
  ink(g,blobP([[-34,-30],[-18,-54],[14,-55],[34,-34],[32,-6],[10,4],[-20,4],[-35,-10]]),'#3b1d12',{lw:3,s:9,hi:0});const bl=(I.T%3.1)<.15;if(!bl)for(const s of[-1,1])eye(g,s*8,-27,5.4,Math.sin(I.T*1.4),-.4,'#ffc531');inkLine(g,P2('M-7 -13Q0 -17 7 -13'),2.6,'#c9a06a');
  inkLine(g,P2(`M20 -44V${y-26}`),9);inkLine(g,P2(`M20 -44V${y-26}`),5,'#5f8f7a');g.save();g.translate(0,y-4);ink(g,P2('M-20 6Q-10 -10 6 -8Q26 -14 34 -4Q46 -2 48 7Q10 14 -20 6Z'),'#a8703c',{lw:2.6,s:5,hi:1.6,mid:true});g.translate(20,-28);g.scale(1.35,1.35);const d=Math.sin(I.T*.9)>0?1:-1;g.scale(d,1);ink(g,rrP(-6,-9,24,16,5),'#5f8f7a',{lw:2.6,s:5});eye(g,17,-1,8,.4,0,'#ffc531');g.restore();};
// genstande i verden
const bee=(g,n,r,T,sd=0)=>{for(let i=0;i<n;i++){const a=T*(2.2+i%3)+i*2.4+sd;g.save();g.translate(Math.cos(a)*r*(1+.3*Math.sin(i*5)),Math.sin(a*1.3+i)*r*.7);g.scale(Math.sin(a)>0?-1.7:1.7,1.7);A.bi(g,T,i);g.restore();}};
const DW={
 grav(g,f,i,I){castShadow(g,f.x,f.y+1,56,56);g.translate(f.x,f.y+1);g.rotate(-.06);g.scale(1.25,1.25);if(f.t<2&&!I.calm)g.translate(boil(I.T,3,1.2),0);spr(g,'w_sten',0,-28,80,90,q=>{q.translate(0,28);A.sten(q);});tag(g,f.t<2?'Den døde vågner!':'2 ture',0,24,I,f.t<2?'#b3202f':'#14203f','#fff6e4',1.25);},
 tlf(g,f,i,I){const y=Math.min(ground(I.V,f.x,f.y-4),780),r=(I.T*1.1)%1<.6;const R=WEAP.tlf.r+20;g.fillStyle='rgba(179,32,47,.16)';g.strokeStyle='#b3202f';g.lineWidth=2.5;g.setLineDash([12,9]);ell(g,f.x,y-10,R,R);g.fill();g.stroke();g.setLineDash([]);
   castShadow(g,f.x,y+1,80,60);g.translate(f.x,y-26);g.scale(1.6,1.6);if(r&&!I.calm){g.rotate(Math.sin(I.T*60)*.07);g.translate(0,-Math.abs(Math.sin(I.T*30))*3);}A.tlf(g,I.T);if(r){for(const s of[-1,1])inkLine(g,P2(`M${s*36} -30q${s*7} 9 0 18M${s*45} -36q${s*11} 15 0 30`),3);}},
 hul(g,f,i,I){g.strokeStyle='rgba(161,75,176,.5)';g.lineWidth=2.5;g.setLineDash([5,14]);g.lineDashOffset=I.T*30;ell(g,f.x,f.y,125,125);g.stroke();g.setLineDash([]);g.translate(f.x,f.y);for(let j=0;j<7;j++){const a=j*.9+I.T*.8,r=120-(I.T*50+j*37)%105;inkLine(g,polyP([[Math.cos(a)*r,Math.sin(a)*r*.85],[Math.cos(a+.3)*(r-15),Math.sin(a+.3)*(r-15)*.85]],false),2.6,j%2?'#f2a03a':'#a14bb0');}A.hul(g,I.T);tag(g,f.t+(f.t>1?' ture':' tur'),0,-60,I);},
 bier(g,f,i,I){inkLine(g,P2(`M${f.x} -900L${f.x} ${f.y-58}`),3.4);g.save();g.translate(f.x,f.y);g.rotate(bob(I.T,.07,1.6));g.scale(1.6,1.6);spr(g,'w_bo',0,0,84,90,q=>A.bo(q,0));g.restore();g.translate(f.x,f.y);bee(g,6,76,I.T);tag(g,'Kraft over 55 = stik',0,90,I,'#ffc531',INKC);},
 dukke(g,f,i,I){const s=I.st,a=s.pl[i],b=s.pl[1-i];g.setLineDash([9,9]);g.lineDashOffset=-I.T*24;const m=P2(`M${a.x} ${a.y-60}Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-190+bob(I.T,8)} ${b.x} ${b.y-50}`);inkLine(g,m,4);inkLine(g,m,2,'#d1123f');}
};
HOOK.draw.mid.push((g,I)=>{I.st.pl.forEach((p,i)=>{for(const k in p.fx||{})if(DW[k]){g.save();DW[k](g,p.fx[k],i,I);g.restore();}});});
// forløb
const eio=f=>f<0?0:f>1?1:f*f*(3-2*f);
PROJ.grave.draw=(g,o)=>{g.translate(o.x,o.y+2);ink(g,P2('M-26 5Q-16 -12 0 -10Q16 -14 27 5Z'),'#a8703c',{lw:2.6,s:5,hi:1.6,mid:true});inkLine(g,P2('M-12 -2l5 -6M4 -3l3 -7'),1.8);};
PROJ.praest.draw=(g,o,I)=>{const f=eio(o.age/25)*eio((95-o.age)/20);g.save();g.globalAlpha=.42*f;g.fillStyle='#fff3c0';g.beginPath();g.moveTo(o.x-22,-900);g.lineTo(o.x+22,-900);g.lineTo(o.x+62,o.y);g.lineTo(o.x-62,o.y);g.fill();g.restore();for(const s of[-1,1])for(let k=0;k<2;k++){g.save();g.translate(o.x+s*(70+k*46),o.y+(1-f)*30);g.scale(1.6,1.6);const h=Math.abs(Math.sin(I.T*4+k+s))*3;ink(g,P2(`M-12 2Q-13 ${-26-h} 0 ${-28-h}Q13 ${-26-h} 12 2Z`),'#26304f',LW);eye(g,-4,-18-h,3,0,1,'#26304f');eye(g,4,-18-h,3,0,1,'#26304f');g.fillStyle='#8fd0f0';ell(g,-5,-11-h+(I.T*14+k*5)%10,1.6,2.4);g.fill();ink(g,P2(`M-13 ${-26-h}H13L8 ${-30-h}V${-42-h}H-8V${-30-h}Z`),INKC,{lw:1.6,s:0,hi:1.4,light:'#4b3b58'});g.restore();}};
PROJ.pagt.draw=(g,o,I)=>{const f=eio(o.age/18);g.translate(o.x,o.y+14);g.scale(f,f);ink(g,starP(0,4,74,48,11,I.T*.8,3),'#e0482c',{lw:3,s:9,hi:3});ink(g,starP(0,4,50,32,11,-I.T,5),'#ffb13a',{lw:2.4,s:0,hi:0});};
PROJ.dommer.draw=(g,o,I)=>{const f=eio(o.age/26)*eio((138-o.age)/16);g.save();g.beginPath();g.rect(o.x-190,-1200,380,o.y+1200+6);g.clip();g.translate(o.x,o.y+4+(1-f)*290);g.scale(1.6,1.6);A.dommer(g,I.T,o.g>=0&&o.age<92?1:0);g.restore();ink(g,P2(`M${o.x-122} ${o.y+12}Q${o.x-80} ${o.y-16} ${o.x-20} ${o.y-5}Q${o.x+50} ${o.y-18} ${o.x+122} ${o.y+12}Z`),'#a8703c',{lw:3,s:6,mid:true});
  if(o.g>=0){const q=o.age<92?Math.pow((o.age-50)/42,3):1,z=o.age<92?0:Math.max(0,o.age-104)/30;g.save();g.translate(o.gx,o.gy-74-(1-q)*620-z*z*620);g.rotate(-.5*(1-q));if(o.age<92){g.save();g.globalAlpha=.3;g.fillStyle=INKC;ell(g,0,74+(1-q)*620+z*z*620,60*q,10*q);g.fill();g.restore();}A.hammer(g);g.restore();}};
PROJ.gaasvaek.draw=(g,o,I)=>{const e=I.st.pl[o.own];g.translate(o.x,o.y);g.scale(e.x<o.x?-1.5:1.5,1.5);A.gaas(g,I.T);ink(g,rrP(44,-22,20,17,3),'#b3202f',LW);inkLine(g,P2('M54 -22v17M44 -14h20'),2.4,'#ffc531');};
PROJ.opkald.draw=(g,o,I)=>{const op=eio((o.age-34)/14);castShadow(g,o.x,o.y+1,80,60);g.translate(o.x,o.y-26);const s=1.6+(o.age>70?(o.age-70)*.012:0);g.scale(s,s);if(!I.calm)g.rotate(Math.sin(o.age*.9)*(o.age>70?.1:.05));A.tlf(g,I.T,op);};
PROJ.elev.draw=(g,o,I)=>{const op=o.st?eio((o.age-o.st-20)/16):0;inkLine(g,P2(`M${o.x-7} ${o.y-66}V${o.y-230}M${o.x+7} ${o.y-66}V${o.y-230}`),2.4);g.translate(o.x,o.y-24);g.scale(1.45,1.45);A.kabine(g,I.T,op);};
PROJ.bistik.draw=(g,o,I)=>{g.translate(o.x,o.y);bee(g,13,o.age>58?40:22,I.T*2.2);};
PROJ.haand.draw=(g,o,I)=>{const f=eio((o.age-8)/30)*eio((98-o.age)/22);const e=o.v>=0?I.st.pl[o.v]:null,dx=e?clamp(e.x-o.x,-90,90):0;g.save();g.beginPath();g.rect(o.x-220,o.y-400,440,405);g.clip();g.translate(o.x,o.y+4+(1-f)*110);if(e&&o.age>40)g.rotate(clamp(dx/90,-1,1)*.75);g.scale(1.25,1.25);if(!I.calm)g.translate(boil(I.T,1,1),0);A.haand(g,I.T);g.restore();g.translate(o.x,o.y+1);ink(g,P2('M-34 6Q-20 -9 0 -7Q20 -10 34 6Z'),'#7a4a2b',{lw:2.6,s:5,mid:true});};
HOOK.ev.push(e=>{if(e.k==='paraply')puff(e.x,e.y,20,['#2e6fb7','#8fe0ff','#fff'],210,{r:4,sh:1});if(e.k==='elevop')puff(e.x,e.y,14,['#d8321f','#f28a2a'],110,{g:-60,r:6});if(e.k==='boom'){const c={gaas:['#fff','#e9e4d8'],igle:['#8d4bb8','#d56aa0'],tlf:['#b3202f','#ffb13a',INKC],hul:['#4b2a78','#a14bb0','#f2a03a'],elev:['#d8321f','#cfd6da','#f28a2a'],dom:['#d9a441','#7a4320']}[e.look];if(c)puff(e.x,e.y,22,c,120+e.r*3,{r:5,sh:1,up:60});}});
}
