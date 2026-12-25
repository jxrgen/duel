// ===== VERDENER B: kælder, hav, mave, vhs =====
{
const kink=ink;
{
// Husets streg: moderat kontur, tre flade bånd (stor skygge) - se STILREFERENCE i CONTRACT.md
const ink=(g,p,c,o={})=>{const lw=o.lw??3,s=o.s??5;kink(g,p,c,{...o,lw:lw>4?2.4+(lw-4)*.55:lw*.72,s:s*(s>9?1.7:2),hi:o.hi===0?0:o.light?(o.hi||2):Math.min(2,o.hi??1.2),mid:s>=4,dots:false});};

// ---------- regel-hjælpere (deterministiske) ----------
const nip=(w,i,d)=>{const p=w.st.pl[i];d=Math.min(d,p.hp-1);if(d>0)w.hurt(i,d,-1);}; // verdenen må aldrig slå ihjel selv
const ground=(w,x)=>Math.min(w.topAt(clamp(x,2,W-3)),w.st.coffee-4);

// ---------- tegne-hjælpere ----------
const S={}; // ren visningstilstand
const sw=(t,p,a)=>Math.sin(t*p)*a;
const ease=f=>f<0?0:f>1?1:f*f*(3-2*f);
const lay2=(I,f)=>I.cam.x*f-700*f; // parallakse i verdenskoordinater
const tiles={};
function tilePat(g,key,w,h,draw){let t=tiles[key];if(!t){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const q=c.getContext('2d');q.scale(2,2);draw(q);t=tiles[key]=g.createPattern(c,'repeat');}return t;}
function wallTile(g,I,key,w,h,sc,draw){const p=tilePat(g,key,w,h,draw),z=sc*(.55+I.cam.z*.45);g.save();const ox=-I.cam.x*I.cam.z*.3%(w*z),oy=(-I.cam.y*I.cam.z*.3)%(h*z);g.translate(ox-w*z,oy-h*z);g.scale(z/2,z/2);g.fillStyle=p;g.fillRect(0,0,(I.vw+w*z*3)/z*2,(I.vh+h*z*3)/z*2);g.restore();}
const every=(I,k,sec,n)=>{const q=Math.floor(I.T/sec);if(S[k]!==q){S[k]=q;if(typeof snd!=='undefined'&&I.G&&I.G.mode!=='demo')snd.sfx(n);}};
const line=(...a)=>{const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));return p;};
const topLine=(m,off=0)=>{const p=new Path2D();let on=false;for(let q=0;q<GW;q++){const t=m[q];if(t>9000)continue;on?p.lineTo(q*2+1,t+off):p.moveTo(q*2+1,t+off);on=true;}return p;};
const dirOf=o=>Math.cos(rad(o.ang??40))>=0?1:-1;
const proj=(I,k)=>I.V.pr.find(o=>o.k===k);
const label=(g,t,x,y,s,c,al='center',font='900 '+s+'px Figtree,sans-serif')=>{g.font=font;g.textAlign=al;g.lineJoin='round';g.lineWidth=s*.28;g.strokeStyle=INKC;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);};
// skarp slagskygge på væggen bag en ting
const wsh=(g,p,dx=22,dy=16,a=.3)=>{g.save();g.translate(dx,dy);g.fillStyle='rgba(24,10,40,'+a+')';g.fill(p);g.restore();};
const spots=(R,cx,cy,r,n=9)=>{const a=[];for(let i=0;i<n;i++){const t=i/n*6.283,q=r*(.6+R()*.6);a.push([cx+Math.cos(t)*q*1.5,cy+Math.sin(t)*q*.7]);}return blobP(a);};

// =====================================================================
// KÆLDEREN
// =====================================================================
WORLDS.kaelder={n:'Kælderen',d:'Lyset gik. Hårde skud og træffere larmer, og larm lokker den med benene.',tier:1,turns:4,noCat:1,
  help:'I er i mørke. Skiftende lyskegler afslører modstanderen, og øjnene lyser altid. Hver tur kryber benene mod den, der larmer: jo mere kraft du skyder med, jo længere kommer de mod dig. Rammer du, kravler de mod modstanderen. De hvide fodspor viser, hvor langt de når. Bid koster 14.',
  rules:{
    enter(w){const s=w.st;s.wd={n:0,bx:700,l:0,h:[s.pl[0].hp,s.pl[1].hp]};},
    fire(w,o,a){w.st.wd.l=Math.round(a.pow);},
    after(w){const s=w.st,d=s.wd,me=s.who,q=1+.25*d.n,tov=[0,1].map(i=>Math.max(0,d.h[i]-s.pl[i].hp)*6);tov[me]+=(d.l||25)*2.6;
      const sg=i=>s.pl[i].x<d.bx?-1:1,mv=clamp((tov[0]*sg(0)+tov[1]*sg(1))*q,-420,420);
      let tx=clamp(d.bx+mv,200,1200),v=-1;for(const i of [0,1]){const x=s.pl[i].x;if((x-d.bx)*(tx-d.bx)>=0&&Math.abs(tx-d.bx)>=Math.abs(x-d.bx)-34&&(v<0||Math.abs(x-d.bx)<Math.abs(s.pl[v].x-d.bx)))v=i;}
      if(v>=0)tx=s.pl[v].x;w.em('b_larm',{i:me});d.l=0;w.pr.push({k:'b_ben',own:-1,x:d.bx,y:ground(w,d.bx),tx,v,age:0});}},
  pal:{wall:'#26323f',mot:'#1f2935',ice:'#8b9a8c',ice2:'#b7c4ae',lay:[['#a2543d',60]],sp:['#6b7a70'],liq:{a:'#16241f',b:'rgba(18,40,34,.85)',c:'#08120f',line:'#5f8f7a'}},
  cake(g,{top,R}){g.clip(); // murværk, mug og ting, der er muret inde
    g.fillStyle='#4a3338';g.fillRect(0,0,W,H);const cols=['#b5634a','#a2543d','#c47555','#8f4638','#ad5c45'];
    for(let r=0;r<22;r++)for(let c=-1;c<20;c++){const x=160+c*56+(r%2)*28,y=230+r*27;if(top[clamp(Math.floor((x+28)/2),0,GW-1)]>y+90)continue;if(R()<.035)continue;ink(g,rrP(x+2+R()*2,y+2,51-R()*3,22,3),cols[Math.floor(R()*5)],{lw:2.6,s:3});if(R()<.18)inkLine(g,line([x+12,y+3],[x+20,y+11],[x+16,y+22]),1.4);if(R()<.2)patch(g,spots(R,x+30,y+13,7),'#7c3d36');}
    const at=(x,dy,f)=>{const t=top[Math.floor(x/2)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    for(const[x,d]of[[250,95],[610,120],[835,88],[1120,110]])at(x,d,()=>{ink(g,ellP(0,0,25,18),'#120a14',{lw:4,s:0,hi:0});for(const e of[-8,8]){ink(g,ellP(e,-1,5.4,6.4),'#ffe14a',{lw:2,s:0,hi:0});g.fillStyle=INKC;g.fillRect(e-1.2,-6,2.6,10);}});
    at(430,82,()=>{ink(g,ellP(0,0,34,38),'#2a1a22',{lw:4,s:0,hi:0});for(let i=0;i<4;i++)ink(g,rrP(-19+i*10,-24-(i%2)*7,8,34,4),'#efe6cf',{lw:2.6,s:2});ink(g,rrP(-20,6,42,15,6),'#efe6cf',{lw:2.6,s:3});});
    at(950,70,()=>{ink(g,ellP(0,0,16),'#e6b93a',{lw:3});ink(g,ellP(0,0,7),'#5b2b2b',{lw:2.4,s:0});ink(g,P2('M14 -4H52V14H44V5H38V12H31V5H14Z'),'#e6b93a',{lw:3,s:3});});
    const pts=[];for(let q=86;q<614;q+=5)if(top[q]<9000)pts.push([q*2,top[q]]);const p=new Path2D();p.moveTo(pts[0][0],pts[0][1]-6);pts.forEach(q=>p.lineTo(q[0],q[1]-6));for(let i=pts.length-1;i>=0;i--){const q=pts[i];p.quadraticCurveTo(q[0]+5,q[1]+9+R()*16,q[0]-1,q[1]+7);}p.closePath();ink(g,p,'#8fa383',{lw:4,s:4});
    for(let k=0;k<26;k++)at(200+R()*1000,4,()=>{const s=.6+R()*.7;g.scale(s,s);ink(g,P2('M-3 0Q-2 -9 -2 -13H3Q3 -8 4 0Z'),'#e9e2c8',{lw:2.4,s:2});ink(g,P2('M-11 -12Q0 -29 12 -12Z'),R()<.5?'#d3496b':'#c9d64a',{lw:2.6,s:3});});},
  wall(g,I){wallTile(g,I,'kaeld',330,220,1,q=>{const R=lrand(5);q.fillStyle='#2f3d4a';q.fillRect(0,0,330,220);const c=['#617c88','#587280','#6a8691','#5d7682'];for(let r=0;r<5;r++)for(let k=-1;k<4;k++){const x=k*110+(r%2)*55+2,j=(r*7+((k+3)%3)*3);ink(q,rrP(x,r*44+2,106,40,6),c[j%4],{lw:2.6,s:4});if(j%3===0)patch(q,blobP([[x+20,r*44+12],[x+50,r*44+8],[x+78,r*44+16],[x+70,r*44+30],[x+34,r*44+32]]),'#4d6672');if(j%4===1)inkLine(q,line([x+60,r*44+3],[x+66,r*44+16],[x+58,r*44+26],[x+70,r*44+41]),1.5);}});},
  back(g,I){const T=I.T,wd=I.st.wd,n=wd.n||0,px=lay2(I,.12);g.translate(px,0);
    for(const y of[-420,-110]){wsh(g,rrP(-230,y-20,1860,50,4),0,34);spr(g,'kbj',700,y,1900,70,q=>{ink(q,rrP(-930,-26,1860,50,4),'#8a5f45',{lw:6,s:7});const R=lrand(9);for(let i=0;i<30;i++){const x=-900+R()*1800,z=-14+R()*28;inkLine(q,line([x,z],[x+60+R()*90,z+R()*4-2]),1.5);}for(let i=0;i<6;i++){inkLine(q,ellP(-760+i*300,-2,12,6),1.6);inkLine(q,ellP(-760+i*300,-2,5,2.4),1.4);}});}
    wsh(g,rrP(-230,18,1860,34,16),0,26);
    spr(g,'kroer',700,40,1900,120,q=>{ink(q,rrP(-930,-22,1860,34,16),'#6fa39b',{lw:5,s:7});for(const x of[-560,-190,230,520]){ink(q,rrP(x,-30,30,50,6),'#4f7a72',{lw:5,s:5});for(const y of[-22,12]){q.fillStyle=INKC;ell(q,x+15,y,2.6,2.6);q.fill();}}ink(q,P2('M-120 10H-86V54H-120Z'),'#6fa39b',{lw:5,s:5});});
    // vindue mod gaden: nogen med for mange ben går forbi
    ink(g,rrP(612,112,176,96,4),'#8fa9d0',{lw:7,s:0,hi:0});g.save();g.beginPath();g.rect(616,116,168,88);g.clip();const bx=616+((T*46)%520)-150;for(const s of[0,26,52,78]){const st=Math.sin(T*5+s)*13;ink(g,P2(`M${bx+s*1.2} 100L${bx+s*1.2+st} 186H${bx+s*1.2+st+24}V197H${bx+s*1.2+st-9}L${bx+s*1.2-16} 100Z`),'#1b1524',{lw:3,s:0,hi:0});}g.restore();
    for(const x of[652,700,748])inkLine(g,line([x,112],[x,208]),7);
    // fyret: griner, når det fyrer op
    wsh(g,rrP(238,302,184,330,60),34,20);
    spr(g,'kfyr',330,430,250,440,q=>{ink(q,rrP(-34,-220,68,110,8),'#6d858b',{lw:6,s:9});for(const y of[-190,-160])inkLine(q,line([-32,y],[32,y]),2);ink(q,P2('M-92 200V-60Q-92 -128 0 -128Q92 -128 92 -60V200Z'),'#c04a3a',{lw:7,s:15});patch(q,P2('M-70 120Q-40 104 -20 126Q-40 140 -66 138Z'),'#8f3430');for(const y of[-70,150]){ink(q,rrP(-98,y,196,16,5),'#5b2f38',{lw:5,s:4});for(let i=-4;i<5;i++){q.fillStyle=INKC;ell(q,i*21,y+8,2.6,2.6);q.fill();}}for(const s of[-1,1]){ink(q,ellP(s*38,-24,21),'#efe6cf',{lw:5,s:4});for(let a=0;a<5;a++)inkLine(q,line([s*38+Math.cos(2.4+a*.8)*15,-24+Math.sin(2.4+a*.8)*15],[s*38+Math.cos(2.4+a*.8)*19,-24+Math.sin(2.4+a*.8)*19]),2);}ink(q,rrP(-62,24,124,72,14),'#1c0d14',{lw:6,s:0,hi:0});});
    {const f=.5+.5*Math.sin(T*2.3);g.save();g.beginPath();g.rect(270,456,120,68);g.clip();for(let i=0;i<5;i++){const h=34+18*Math.sin(T*6+i*2);ink(g,P2(`M${266+i*24} 530Q${270+i*24} ${530-h} ${282+i*24} ${516-h}Q${292+i*24} ${530-h*.5} ${300+i*24} 530Z`),i%2?'#ffb224':'#ff6a24',{lw:3,s:0,hi:0});}g.restore();for(let i=1;i<5;i++)ink(g,P2(`M${272+i*24-9} 454H${272+i*24+7}L${272+i*24-1} 484Z`),'#efe6cf',{lw:3,s:3});for(const s of[-1,1]){inkLine(g,line([330+s*38,406],[330+s*38+sw(T+s,3,9),394+f*4]),4,'#b0182c');g.fillStyle=INKC;ell(g,330+s*38,406,4,4);g.fill();}}
    // hylder med syltetøj, der ikke er syltetøj
    for(const[y,k]of[[312,0],[196,1]]){wsh(g,rrP(424,y-70,200,92,3),18,14,.24);ink(g,rrP(424,y,200,13,3),'#9a6b48',{lw:5,s:4});for(let j=0;j<3;j++)jar(g,458+j*64,y,k*3+j,T,I);}
    door(g,840,n,T,I);},
  mid(g,I){beast(g,I);},
  over(g,I){const st=I.st,wd=st.wd,T=I.T,V=I.V;if(!I.G)return;
    const who=st.who,L=[],C=[],px=lay2(I,.12);
    const ly=I.calm?0:Math.max(0,1-Math.abs((T%6.4)-.6)/.6); // lyn: én blød puls hvert 6. sekund
    const sway=Math.sin(T*1.05)*.92,bx=700+px+Math.sin(sway)*150,by=70+Math.cos(sway)*150;
    C.push([bx,by,Math.PI/2-sway,820,.30]);L.push([bx,by,46]);
    st.pl.forEach((p,i)=>{if(p.hp<=0||p.broken)return;const a=p.sa??p.ang,on=i===who||(T+i*2)%4.6<1.15,m=V.muzzle(p,a);if(i===who)L.push([p.x,p.y-26,78]);if(on)C.push([m.x-Math.cos(rad(a))*16,m.y+Math.sin(rad(a))*16,-rad(a),i===who?760:300,i===who?.2:.24]);if(p.ouch>0)L.push([p.x,p.y-26,90]);});
    for(const o of V.pr)if(o.x===undefined)continue;else if(o.k!=='b_ben')L.push([o.x,o.y,o.k==='drop'?22:80]);else if(o.bid)L.push([o.x,o.y-20,120]);
    if(typeof parts!=='undefined')for(const q of parts)if(q.ring)L.push([q.x,q.y,q.ring*(3.2-2*q.t/q.l)]);
    if(typeof cake!=='undefined'&&cake)for(const c of cake.m.candles)if(V.solid(c.x,c.y-c.h+3))L.push([c.x,c.y-c.h-8,52+sw(T+c.x,9,2)]);
    L.push([330+px,488,74+sw(T,6,4)]);for(const c of st.crates)L.push([c.x,c.y-14,26]);
    darkness(g,I,.94-ly*.5,L,C);
    inkLine(g,line([700+px,-900],[700+px,-80],[bx,by-14]),5);g.save();g.translate(bx,by);g.rotate(-sway);ink(g,rrP(-9,-24,18,18,4),'#8a7048',{lw:4,s:3});ink(g,P2('M-9 -8Q-25 6 -17 24Q0 40 17 24Q25 6 9 -8Z'),'#ffe88a',{lw:4,s:4});inkLine(g,line([-5,-4],[-6,12],[0,4],[6,12],[5,-4]),2.4,'#ff8a24');g.restore();
    // øjne i mørket: potterne kan altid findes
    st.pl.forEach((p,i)=>{if(i===who||p.hp<=0||p.broken)return;const d=Math.cos(rad(p.sa??p.ang))>=0?1:-1,bl=(T+1.7)%3.9<.14;g.save();g.translate(p.x+d*5.6,p.y-31);for(const s of[-1,1]){if(bl){inkLine(g,line([s*8-5,0],[s*8+5,0]),3,'#ffe14a');continue;}ink(g,ellP(s*8,0,6.4,7.4),'#ffe14a',{lw:2.6,s:0,hi:0});g.fillStyle=INKC;ell(g,s*8+d*1.6,0,2.4,3.6);g.fill();}g.restore();});
    beastEyes(g,I);
    // fodspor: så langt kommer den, hvis du skyder med den kraft
    if(I.ui==='aim'&&I.aim&&wd.bx!==undefined){const p=st.pl[who],c=WEAP[I.aim.w],pw=c&&(c.cast||c.target)?25:I.aim.pow,mv=Math.min(420,pw*2.6*(1+.25*(wd.n||0))),s=p.x<wd.bx?-1:1,to=wd.bx+s*mv,hit=(p.x-to)*s<34,n=Math.floor(Math.min(mv,Math.abs(p.x-wd.bx))/26);for(let i=1;i<=n;i++){const x=wd.bx+s*i*26,y=ground(V,x)+10+(i%2)*11,z=Math.max(1,.62/I.cam.z);g.globalAlpha=((T*4-i)%n+n)%n<2?1:.72;ink(g,ellP(x,y,8*z,4.6*z),hit?'#ff4a4a':'#fff6e4',{lw:3,s:0,hi:0});ink(g,ellP(x-s*10*z,y,3*z,3.4*z),hit?'#ff4a4a':'#fff6e4',{lw:2.6,s:0,hi:0});}g.globalAlpha=1;}
    if(S.larm){const q=(T-S.larm.t)/.9;if(q>=1||q<0)S.larm=null;else{const p=st.pl[S.larm.i];g.globalAlpha=1-q;for(let i=0;i<3;i++){const r=40+q*170-i*24;if(r>20)inkLine(g,ellP(p.x,p.y-26,r),4,'#fff6e4');}g.globalAlpha=1;}}
    if((wd.n||0)>=3){g.save();g.translate(856+px,300);g.rotate(-.06);label(g,'DEN ER',0,0,34,'#ffe14a','center','34px Shrikhand,serif');label(g,'INDE NU',0,38,34,'#ffe14a','center','34px Shrikhand,serif');g.restore(); // døren står på vid gab: nu er der nogen herinde hos jer
      for(const[fx,fy,s]of[[.12,.24,1],[.88,.4,1.3],[.2,.55,.8]]){const o=I.calm?.8:Math.sin(T*1.4+fx*30);if(o<.1)continue;const q=I.toWorld(I.vw*fx,I.area.t+(I.vh-I.area.t-I.area.b)*fy),z=s/I.cam.z;for(const e of[-1,1])ink(g,ellP(q.x+e*13*z,q.y,8*z,6*z*o),'#f4f7ff',{lw:3*z,s:0,hi:0});}}},
  pot(g,kind,o,I){drawPot(g,kind,o);const d=dirOf(o);g.save();g.translate(0,-25);g.rotate(-rad(o.ang??40));ink(g,rrP(10,-17,18,9,2),'#ffcf33',{lw:2.8,s:3});ink(g,P2('M27 -20L36 -23V-3L27 -6Z'),'#e8edf0',{lw:2.8,s:3});g.restore();const q=((I?I.T:0)*.8+(o.side||0)*.5)%1;ink(g,ellP(-d*22,-44+q*22,2.8,4.2),'#a8ecff',{lw:2.2,s:0,hi:0});},
  ammo(g,o,I){if(o.k!=='te')return false;g.fillStyle='rgba(255,226,120,.35)';ell(g,0,0,24,24);g.fill();drawAmmo(g,'te',I.T);return true;},
  onEvent(e){if(e.k==='b_larm')S.larm={i:e.i,t:T};},
  trans(g,f,I,snap){const{vw,vh}=I;if(f<.16){g.drawImage(snap,0,0,vw,vh);return;}g.fillStyle='#07040c';if(f<.62){g.fillRect(0,0,vw,vh);const c=vw/2,q=1-(f-.16)/.46;inkLine(g,line([c-14,vh*.3],[c-10,vh*.3+22*q],[c,vh*.3+6],[c+10,vh*.3+22*q],[c+14,vh*.3]),4,`rgb(255,${Math.round(150*q)},${Math.round(60*q)})`);return;}
    const r=ease((f-.62)/.38)*Math.hypot(vw,vh);g.beginPath();g.rect(0,0,vw,vh);g.arc(vw/2,vh*.45,r,0,7,true);g.fill();}
};
function darkness(g,I,a,L,C){let c=S.dc;const w=Math.ceil(I.vw),h=Math.ceil(I.vh);if(!c||c.width!==w||c.height!==h){c=S.dc=document.createElement('canvas');c.width=w;c.height=h;}const d=c.getContext('2d'),M=g.getTransform(),s=1/I.dpr;
  d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='source-over';d.clearRect(0,0,w,h);d.fillStyle='rgba(10,8,28,'+a+')';d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';d.setTransform(M.a*s,M.b*s,M.c*s,M.d*s,M.e*s,M.f*s);
  // to flade bånd: halvlys og fuldt lys (ingen bløde overgange)
  for(const k of[0,1]){d.fillStyle=k?'#000':'rgba(0,0,0,.5)';const m=k?1:1.32;for(const[x,y,r]of L){d.beginPath();d.arc(x,y,Math.max(1,r*m),0,7);d.fill();}for(const[x,y,an,len,half]of C){const q=half*(k?1:1.45),l=len*(k?1:1.08);d.beginPath();d.moveTo(x-Math.cos(an)*12,y-Math.sin(an)*12);d.arc(x,y,l,an-q,an+q);d.closePath();d.fill();}}
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0,w,h,0,0,w*I.dpr,h*I.dpr);g.restore();}
function jar(g,x,y,k,T,I){g.save();g.translate(x,y);const liq=['#b8d14a','#e2743f','#7fc7b8','#d9a0c8','#e7b83c','#8fb7e8'][k];ink(g,rrP(-23,-66,46,66,9),liq,{lw:4,s:5});g.save();g.beginPath();g.rect(-20,-62,40,59);g.clip();const b=sw(T+k,1.6,4);
  if(k===0){ink(g,ellP(0,-32+b,15),'#fff6e4',{lw:3,s:4});const l=clamp((I.V.pr[0]?.x??I.st.pl[I.st.who].x)-x,-300,300)/300*6;ink(g,ellP(l,-32+b,6.5),'#3c9ad6',{lw:2,s:0,hi:0});g.fillStyle=INKC;ell(g,l,-32+b,3,3);g.fill();}
  else if(k===1){for(let i=0;i<4;i++){const h=20+Math.max(0,Math.sin(T*3+i))*9;ink(g,rrP(-16+i*8,-20-h,7,h+8,3.5),'#f0c3a0',{lw:2.4,s:2});}ink(g,rrP(-17,-20,34,24,6),'#f0c3a0',{lw:2.4,s:4});}
  else if(k===2){g.translate(0,-10+b);g.scale(.62,.62);drawPot(g,'kamille',{ang:60,hp:.4,t:T,mood:'x'});}
  else if(k===3){ink(g,P2(`M-9 0V-30Q-9 -52 ${b*2} -52Q12 -50 9 -30V0Z`),'#ff5d7a',{lw:3,s:4});inkLine(g,line([0,-4],[b,-40]),2,'#a3172f');}
  else if(k===4){for(let i=0;i<5;i++)ink(g,rrP(-17+(i*13)%28,-14-i*10+sw(T+i*2,2,2),9,12,3),'#fffdf2',{lw:2.4,s:2});}
  else{ink(g,P2(`M-13 0Q-20 -34 ${b} -50Q20 -34 13 0Z`),'#2a1830',{lw:3,s:3});for(const s of[-1,1]){g.fillStyle='#ffe14a';ell(g,s*6+b*.5,-30,3.4,(T+k)%3<.15?.6:4.6);g.fill();}}
  g.restore();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-17,-56,5,34);ink(g,rrP(-25,-75,50,13,3),['#d1123f','#fff6e4','#3f7fb5'][k%3],{lw:4,s:3});ink(g,rrP(-14,-22,28,13,1),'#fff6e4',{lw:2.4,s:0,hi:0});inkLine(g,line([-9,-16],[9,-15]),1.6,'#6b4a5a');g.restore();}
function door(g,x,n,T,I){S.dr=(S.dr??0)+((n)-(S.dr??0))*Math.min(1,I.dt*2);const o=clamp(S.dr/3,0,1)*.86+.05,y0=226,y1=600,w=150;g.save();g.translate(x,0);
  wsh(g,rrP(-w/2-18,y0-20,w+36,y1-y0+40,5));ink(g,rrP(-w/2-18,y0-20,w+36,y1-y0+40,5),'#7a5846',{lw:7,s:7});ink(g,P2(`M${-w/2} ${y0}H${w/2}V${y1}H${-w/2}Z`),n>=3?'#04020a':'#7a1024',{lw:5,s:0,hi:0});
  g.save();g.beginPath();g.rect(-w/2+2,y0+2,w-4,y1-y0);g.clip();
  if(n<3){const e=clamp(o,0,1),tx=clamp((I.st.pl[I.st.who].x-x)/500,-1,1)*16;ink(g,ellP(w/2-30-e*24,380,70,96),'#ffd42e',{lw:6,s:11});ink(g,ellP(w/2-34-e*24+tx,380,15-n*2,74),INKC,{lw:2,s:0,hi:0});} // øjet er for stort til døren
  g.restore();
  const dw=w*(1-o*.94),sk=o*34;ink(g,P2(`M${-w/2} ${y0}L${-w/2+dw} ${y0-sk*.5}V${y1+sk*.5}L${-w/2} ${y1}Z`),'#b0744a',{lw:6,s:dw*.12});for(let i=1;i<4;i++){const q=-w/2+dw*i/4;inkLine(g,line([q,y0-sk*.12*i+6],[q,y1]),2);}for(const y of[270,480])inkLine(g,line([-w/2+3,y],[-w/2+dw*.8,y]),4);ink(g,ellP(-w/2+dw*.86,410,7*Math.max(.35,1-o),8),'#e6b93a',{lw:4,s:3});
  if(n>=1&&n<3)for(let i=0;i<4+n*2;i++){const yy=300+i*24+sw(T+i*.7,2,2);ink(g,rrP(-w/2+dw-20-(i%2)*5,yy,36+(i%3)*8,11,5),'#e9dfd0',{lw:3.4,s:3});ink(g,rrP(-w/2+dw-20-(i%2)*5,yy+1,9,8,3),'#6b2a3a',{lw:2,s:0,hi:0});}
  g.restore();}
// den med benene: et tusindben af gamle, revnede kopper i pæne sko
function beastPose(I){const wd=I.st.wd,o=proj(I,'b_ben'),x=wd.bx??700,N=8;let B=S.b;if(!B||B.s!==I.st.mseed||Math.abs(B.x[0]-x)>400){const d=I.st.pl[I.st.who].x<x?-1:1;B=S.b={s:I.st.mseed,x:[],y:[],d};for(let i=0;i<N;i++){B.x.push(x-i*21*d);B.y.push(ground(I.V,x-i*21*d)-24);}}
  if(S.bt!==I.T){S.bt=I.T;B.x[0]=x;for(let i=1;i<N;i++){const d=B.x[i-1]-B.x[i];if(Math.abs(d)>21)B.x[i]=B.x[i-1]-Math.sign(d)*21;}if(o&&o.dr)B.d=o.dr;else B.d=B.x[0]<B.x[1]?-1:1;
    for(let i=0;i<N;i++){const y=ground(I.V,B.x[i])-(i?25:36)-(i%2?3:0);B.y[i]+=(y-B.y[i])*Math.min(1,I.dt*11);}}B.o=o;return B;}
function beast(g,I){const B=beastPose(I),T=I.T,mov=B.o?1:0,V=I.V;
  castShadow(g,B.x[0],B.y[0]+34,60,60);
  for(let i=B.x.length-1;i>0;i--)for(const s of[-1,1]){const x=B.x[i],y=B.y[i],ph=T*(mov?17:1.6)+i*1.1+s,fx=x+s*32+Math.sin(ph)*(mov?13:3),fy=ground(V,fx)-Math.max(0,Math.cos(ph))*(mov?15:3)-3,kx=(x+fx)/2+s*13,ky=Math.min(y,fy)-26;inkLine(g,line([x,y],[kx,ky],[fx,fy]),7);inkLine(g,line([x,y],[kx,ky],[fx,fy]),3.4,'#c9b6a4');ink(g,P2(`M${fx-5} ${fy-7}H${fx+5}L${fx+s*13} ${fy+3}H${fx-s*6}Z`),i%3?'#d1123f':'#3a3550',{lw:2.8,s:2});}
  for(let i=B.x.length-1;i>0;i--){const c=['#fdfaf2','#1ab5b0','#d9793c','#a3172f','#cfd6da','#93b04c','#ffc531'][i%7],s=1-i*.045;g.save();g.translate(B.x[i],B.y[i]);g.rotate(sw(T+i,mov?14:2,.12));g.scale(s,s);inkLine(g,ellP(-14*B.d,0,8,8),6.4);inkLine(g,ellP(-14*B.d,0,8,8),2.8,c);ink(g,P2('M-17 -12H17Q17 14 6 15H-6Q-17 14 -17 -12Z'),c,{lw:3.6,s:6});ink(g,ellP(0,-12,17,4.6),'#1d0f18',{lw:2.6,s:0,hi:0});inkLine(g,line([-8,-6],[-3,1],[-7,8]),1.6);g.restore();}
  g.save();g.translate(B.x[0],B.y[0]);g.scale(B.d,1);const op=B.o&&(B.o.bid||B.o.v>=0)?12+Math.sin(T*18)*6:3;ink(g,P2('M-20 -14Q-22 -36 2 -36Q26 -34 24 -8L22 6H-14Z'),'#fff6e4',{lw:4,s:6});ink(g,P2(`M-14 ${8+op}H21Q18 ${24+op} 2 ${24+op}Q-14 ${22+op} -14 ${8+op}Z`),'#fff6e4',{lw:4,s:5});ink(g,rrP(-13,4,34,op+5,2),'#5a0d22',{lw:2.4,s:0,hi:0});for(let k=0;k<5;k++)ink(g,rrP(-12+k*6.6,3,6,6+(k%2)*3,1.5),'#ffe9ab',{lw:1.8,s:0,hi:0});inkLine(g,line([-12,-34],[-6,-22],[-13,-16]),1.8);inkLine(g,line([-10,-33],[-26,-58+sw(T,7,4)]),3);inkLine(g,line([6,-35],[14,-62+sw(T,6,4)]),3);g.restore();}
function beastEyes(g,I){const B=S.b;if(!B)return;g.save();g.translate(B.x[0],B.y[0]);g.scale(B.d,1);for(const[x,y,r]of[[14,-17,5],[3,-20,6],[-8,-17,4],[9,-28,3],[-3,-30,3.4],[19,-26,2.4]]){ink(g,ellP(x,y,r,(I.T*1.3+x+20)%4<.16?.8:r),'#ff2f4a',{lw:2,s:0,hi:0});g.fillStyle='#fff';ell(g,x+1,y-1,r*.3,r*.3);g.fill();}g.restore();}
PROJ.b_ben={step(w,o){const d=w.st.wd;if(o.age<16)return;if(o.age===16)w.sfx('b_ben');
    if(!o.home){const s=o.tx<d.bx?-1:1,near=Math.abs(o.tx-d.bx);o.dr=s;if(near>5&&o.age<190){d.bx=Math.round(d.bx+s*Math.min(5,near));if(o.age%26===0)w.sfx('b_ben');}else if(o.v>=0){const p=w.st.pl[o.v];if(!o.bid){o.bid=o.age;w.em('shake',{n:9});w.say(d.bx,p.y-96,'KNAS!','#ff4a4a');w.sfx('b_bid');nip(w,o.v,14);w.knock(o.v,(p.x<700?1:-1)*30,-120);}else if(o.age-o.bid>34)o.home=1;}else o.end=(o.end||0)+1;}
    else{const s=700<d.bx?-1:1,near=Math.abs(700-d.bx);o.dr=s;if(near>9)d.bx+=s*9;else{d.bx=700;o.end=(o.end||0)+1;}}
    o.x=d.bx;o.y=ground(w,d.bx)-20;if(o.end>12||o.age>290){if(o.home)d.bx=700;d.n++;d.h=[w.st.pl[0].hp,w.st.pl[1].hp];w.sfx('b_doer');w.kill(o);}}};
SFX.b_ben=({tone,noise})=>{for(let i=0;i<11;i++){noise(.03,.16,5200,2400,i*.043,'highpass');tone(1500+(i%3)*240,900,.03,.03,'square',i*.043+.01);}};
SFX.b_bid=({tone,noise})=>{noise(.09,.5,3000,500);noise(.16,.4,2200,300,.11);tone(160,50,.4,.3,'sawtooth');};
SFX.b_doer=({tone})=>{tone(210,330,.5,.035,'sawtooth');tone(300,170,.6,.03,'sawtooth',.42);tone(640,520,.3,.015,'square',.2);};

// =====================================================================
// HAVET
// =====================================================================
const lure=(w,n)=>{const x=700+[0,-70,70,0][n%4];return[x,Math.round(Math.min(372,w.topAt(x)-120))];};
WORLDS.hav={noFlame:1,n:'Havets bund',d:'Alt svæver, og skud daler langsomt. Rør IKKE ved den lille lampe.',tier:1,turns:4,noCat:1,noLiquid:1,
  help:'Vandet bremser alt, så skud daler langsomt, og I flyver længere, når I bliver ramt. Vinden er nu en strøm. Lampen i midten sidder på noget meget stort: rammer dit skud den, sluges det, og en sur sild kommer retur (12 skade). Efter fjerde tur bider den midten af.',
  rules:{g:.44,bg:.42,wind:.6,drag:.3,
    enter(w){const q=lure(w,0);w.st.wd={n:0,lx:q[0],ly:q[1]};},
    pro(w,o){const d=w.st.wd;if(d.lx===undefined)return;if(dist(o.x,o.y,d.lx,d.ly)<34){if(o.probe){o.dead=true;return;}w.kill(o);if(w.pr.some(q=>q.k==='b_sild'))return;w.em('b_glub',{});w.sfx('b_glub');w.say(d.lx,d.ly-60,'GLUB!','#9dffe8');const p=w.st.pl[Math.max(0,o.own)];w.pr.push({k:'b_sild',own:-1,x:d.lx,y:d.ly+70,x0:d.lx,y0:d.ly+70,tx:clamp(Math.round(p.x+(rnd(w.st)*2-1)*70),60,1340),ty:p.y-20,age:0});}},
    tick(w){for(const p of w.st.pl)if(p.air){p.vx*=.982;if(p.vy>210)p.vy=210;}},
    after(w){const d=w.st.wd;if(d.n>=3)w.pr.push({k:'b_gab',own:-1,x:700,y:ground(w,700)-40,age:0});else w.pr.push({k:'b_nap',own:-1,x:700,y:400,age:0});}},
  pal:{wall:'#0f6f93',mot:'#0d6485',ice:'#f2d694',ice2:'#ffeebc',lay:[['#d9a45c',60]],sp:['#ff7f8f','#fff3dc','#6fe0c8'],liq:{a:'#0a2f4d',b:'rgba(8,36,64,.8)',c:'#04152b',line:'#2f8fae'}},
  cake(g,{top,R}){g.clip(); // rev: sandlag, forstenede ting, et vrag og koraller
    let i=0;for(let y=230;y<H+30;y+=46,i++){const q=new Path2D();q.moveTo(0,y);for(let x=0;x<=W;x+=20)q.lineTo(x,y+Math.sin(x*.019+i*2)*9);q.lineTo(W,H+60);q.lineTo(0,H+60);q.closePath();ink(g,q,['#c78a4c','#d89c58','#b5744a','#a4623f'][i%4],{lw:4,s:3});for(let k=0;k<9;k++)patch(g,spots(R,180+R()*1040,y+16+R()*18,7+R()*9),['#a86f3c','#bd8246','#975c3b','#874d33'][i%4]);}
    const at=(x,dy,f)=>{const t=top[clamp(Math.floor(x/2),0,GW-1)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    at(560,130,()=>{g.rotate(-.18);ink(g,P2('M-90 -14H92Q80 34 30 40H-52Q-86 26 -90 -14Z'),'#8f5a40',{lw:5,s:8});for(const x of[-50,-14,22,56])ink(g,ellP(x,8,9),'#1b1430',{lw:4,s:0,hi:0});inkLine(g,line([-86,22],[70,24]),2);inkLine(g,line([-89,-4],[88,-3]),2);});
    at(330,100,()=>{const p=new Path2D();for(let a=0;a<17;a+=.2)p.lineTo(Math.cos(a)*a*2.3,Math.sin(a)*a*2.3);ink(g,ellP(0,0,41),'#f3e2bd',{lw:5,s:9});inkLine(g,p,3,'#8a5a3a');});
    at(860,108,()=>{ink(g,P2('M-30 6Q-36 -34 0 -36Q36 -34 30 6L18 12V26H-18V12Z'),'#fff6e4',{lw:5,s:8});for(const s of[-1,1])ink(g,ellP(s*13,-9,8,9),INKC,{lw:2,s:0,hi:0});for(const x of[-9,0,9])inkLine(g,line([x,14],[x,25]),2.4);ink(g,rrP(-37,-46,74,13,4),'#d1123f',{lw:4,s:4});ink(g,rrP(-21,-74,42,30,4),'#d1123f',{lw:4,s:6});});
    at(1090,96,()=>{g.rotate(.4);ink(g,P2('M-16 -50H16V-34Q34 -20 28 10Q22 40 0 46Q-22 40 -28 10Q-34 -20 -16 -34Z'),'#d1643f',{lw:5,s:8});ink(g,rrP(-22,-58,44,12,4),'#d1643f',{lw:4,s:4});inkLine(g,P2('M-24 0Q0 14 24 0'),3,'#ffd9a0');});
    const p=new Path2D();let first=1;for(let q=86;q<614;q+=3){if(top[q]>9000)continue;first?p.moveTo(q*2,top[q]-5):p.lineTo(q*2,top[q]-5);first=0;}for(let q=612;q>=86;q-=4){if(top[q]>9000)continue;p.lineTo(q*2,top[q]+16+Math.sin(q*.23)*6+Math.sin(q*.09)*6);}p.closePath();ink(g,p,'#ffe3a0',{lw:4,s:3});
    for(let k=0;k<30;k++){const x=195+R()*1010,c=['#ff5f7e','#ff9c3d','#b06bff','#3fd6b4','#ffd42e'][Math.floor(R()*5)],r=R();at(x,30+R()*46,()=>{const s=.5+R()*.6;g.scale(s,s);if(r<.4)for(const[a,h]of[[-.7,30],[0,44],[.6,34]]){g.save();g.rotate(a);ink(g,rrP(-6,-h,12,h,6),c,{lw:3.4,s:3});g.restore();}else if(r<.7)ink(g,starP(0,-8,19,9,5,.3,k+3),c,{lw:3.4,s:4});else{ink(g,P2('M-20 0A20 22 0 0 1 20 0L6 8H-6Z'),c,{lw:3.4,s:4});for(const q of[-10,0,10])inkLine(g,line([q*.3,6],[q,-15]),1.8);}});}},
  wall(g,I){const{vw,vh,T}=I,c=['#6fd8d2','#48bfc9','#2ba3ba','#1c84a4','#15688e','#104f77','#0c3a5f'],h=vh/6.2,off=(I.cam.y-450)*I.cam.z*.2;for(let i=0;i<7;i++){const y=i?i*h-off-30:-20,p=new Path2D();p.moveTo(-10,vh+10);for(let x=-10;x<=vw+40;x+=20)p.lineTo(x,y+(i?Math.sin(x*.012+i*1.7+T*.4)*10+Math.abs(Math.sin(x*.03+i*2+T*.2))*8:0));p.lineTo(vw+40,vh+10);p.closePath();g.fillStyle=c[i];g.fill(p);if(i){g.strokeStyle='rgba(10,40,70,.35)';g.lineWidth=1.2;g.stroke(p);}}
    g.fillStyle='rgba(225,255,235,.15)';for(let i=0;i<5;i++){const x=vw*(.12+i*.24)+Math.sin(T*.35+i*2)*24,b=20+i%2*26;g.beginPath();g.moveTo(x,-10);g.lineTo(x+b,-10);g.lineTo(x+b*2.4-vw*.28,vh*.86);g.lineTo(x-b-vw*.28,vh*.86);g.fill();}},
  back(g,I){const T=I.T,n=I.st.wd.n||0;
    for(let k=0;k<6;k++){const sp=34+k%3*5,x=((T*sp+k*97+k*180)%1700)-150,y=60+k%3*54+Math.sin(T*1.4+k)*9+(k>2?-190:0);salmon(g,x,y,.85,T+k,k);} // laksene er på vej på arbejde
    fish(g,I,n);
    for(let k=0;k<7;k++)kelp(g,150+k*182,700,250+(k*83)%140,T,k,'#2b8f78');},
  mid(g,I){const T=I.T;for(const[x,h]of[[120,360],[196,230],[1212,260],[1290,390]])kelp(g,x,820,h,T,x,'#5cb84a',1.5);},
  front(g,I){const T=I.T,V=I.V,wd=I.st.wd,z=1/I.cam.z;
    if(wd.lx!==undefined&&!proj(I,'b_gab')){const L=lurePos(I);g.fillStyle='rgba(190,255,190,.28)';ell(g,L[0],L[1],52+sw(T,2.4,3),52+sw(T,2.4,3));g.fill();g.fillStyle='rgba(220,255,170,.34)';ell(g,L[0],L[1],35,35);g.fill();ink(g,P2(`M${L[0]-10} ${L[1]-18}Q${L[0]-26} ${L[1]+18} ${L[0]} ${L[1]+20}Q${L[0]+26} ${L[1]+18} ${L[0]+10} ${L[1]-18}Z`),'#ecff7a',{lw:4.5,s:5});ink(g,rrP(L[0]-12,L[1]-28,24,12,3),'#8a62b8',{lw:4,s:4});}
    const w=I.st.wind,a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh),W2=b.x-a.x+80,H2=b.y-a.y+80;for(let k=0;k<26;k++){const r=(3+k%4*2.2),y=b.y-((T*(26+k%5*9)+k*139)%H2),x=a.x-40+(((k*211+T*w*9+Math.sin(T*1.6+k)*12)%W2)+W2)%W2;inkLine(g,ellP(x,y,r),2*Math.max(1,z*.6),'#d9fff6');g.fillStyle='#fff';ell(g,x-r*.35,y-r*.35,r*.28,r*.28);g.fill();}},
  over(g,I){const T=I.T,y=I.st.coffee,a=I.toWorld(-20,0),b=I.toWorld(I.vw+20,I.vh+20);
    const p=new Path2D();p.moveTo(a.x,b.y+40);for(let x=a.x;x<=b.x+20;x+=20)p.lineTo(x,y+Math.sin(x*.02+T)*6+Math.sin(x*.007-T*.6)*7);p.lineTo(b.x+20,b.y+40);p.closePath();ink(g,p,'#0b1f3d',{lw:6,s:0,hi:5,light:'#2a7f9e'});
    for(let k=0;k<7;k++){const x=230+k*157,o=Math.sin(T*.8+k*2.4);if(o>-.2)for(const s of[-1,1])ink(g,ellP(x+s*9,y+27+k%3*6,5.4,5.4*clamp((o+.2)*2,.1,1)),'#7dffd8',{lw:2,s:0,hi:0});}
    if((I.st.wd.n||0)>=3&&!proj(I,'b_gab'))jaws(g,I,.13+sw(T,1.1,.012));},
  screen(g,I){const o=proj(I,'b_gab');if(!o)return;const f=o.age<62?ease(o.age/62):o.age<84?1:1-ease((o.age-84)/34);g.save();g.translate(I.vw/2,I.area.t+(I.vh-I.area.t-I.area.b)/2);g.scale(I.cam.z,I.cam.z);g.translate(-I.cam.x,-I.cam.y);jaws(g,I,.13+f*.95);g.restore();},
  pot(g,kind,o,I){drawPot(g,kind,o);const T=I?I.T:0;g.save();g.translate(0,-27);g.fillStyle='rgba(190,250,255,.2)';ell(g,0,-3,36,36);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(0,-3,36,2.4,5);g.lineTo(-14,20);g.fill();inkLine(g,ellP(0,-3,36,36),6);inkLine(g,ellP(0,-3,36,36),2.6,'#e8b040');ink(g,rrP(-28,22,56,11,5),'#e8b040',{lw:3.4,s:3});for(const x of[-19,-6,7,20]){g.fillStyle=INKC;ell(g,x,28,2,2);g.fill();}const q=(T*.7+(o.side||0)*.5)%1;for(let i=0;i<3;i++)inkLine(g,ellP(-14+i*5+Math.sin(T*3+i)*4,-44-q*56-i*13,3+i*1.6),2,'#e6fffb');g.restore();},
  ammo(g,o,I){if(o.k!=='te')return false;const s=Math.min(1.1,.6+o.age*.012),l=o.vx<0?-1:1;g.rotate(-Math.atan2(o.vy,o.vx)-Math.PI/2);g.rotate(clamp(o.vy*.002,-.6,.6)*l);g.scale(l*s,s);ink(g,P2('M-13 0L-24 -8V8Z'),'#ff7a2e',{lw:3,s:2});ink(g,starP(0,0,17,12.5,11,0,5),'#ffb02e',{lw:3,s:5});ink(g,ellP(5,-5,4.6),'#fff',{lw:2.4,s:0,hi:0});g.fillStyle=INKC;ell(g,6.4,-5,2,2);g.fill();ink(g,ellP(12,2,2.6,3),'#d1123f',{lw:2.4,s:0,hi:0});return true;},
  onEvent(e){if(e.k==='b_glub')S.glub=T;},
  trans(g,f,I,snap){const{vw,vh,T}=I,y=vh*(1.06-ease(f)*1.2),p=new Path2D();for(let x=-20;x<=vw+20;x+=20)p.lineTo(x,y+Math.sin(x*.03+T*9)*13);const c=new Path2D(p);c.lineTo(vw+20,-60);c.lineTo(-20,-60);c.closePath();g.save();g.clip(c);g.drawImage(snap,0,0,vw,vh);g.restore();inkLine(g,p,22);inkLine(g,p,14,'#d9fff6');for(let i=0;i<22;i++)ink(g,ellP((i*97)%vw,y+50+((i*61)%170)*(1-f*.4),5+i%4*5),'#8ff0ea',{lw:3,s:3});}
};
function lurePos(I){const d=I.st.wd;let L=S.lu;if(!L||S.lus!==I.st.mseed||Math.abs(L[0]-d.lx)>300){L=S.lu=[d.lx,d.ly];S.lus=I.st.mseed;}if(S.lut!==I.T){S.lut=I.T;const k=Math.min(1,I.dt*2.6);L[0]+=(d.lx-L[0])*k;L[1]+=(d.ly-L[1])*k;}return L;}
function kelp(g,x,y,h,T,k,c,s=1){const n=6,a=[],b=[],m=[];for(let i=0;i<=n;i++){const f=i/n,q=x+Math.sin(T*.9+k+f*3)*26*f*s,w=(1-f*.8)*11*s*(i%2?1.6:1);a.push([q-w,y-h*f]);b.unshift([q+w,y-h*f]);m.push([q,y-h*f]);}ink(g,blobP(a.concat([[x+Math.sin(T*.9+k+3)*28*s,y-h-14*s]],b)),c,{lw:4,s:4*s});inkLine(g,line(...m),1.6);}
function salmon(g,x,y,s,T,k){g.save();g.translate(x,y);g.rotate(sw(T,2,.06));g.scale(s,s);const t=sw(T,9,7);ink(g,P2(`M-34 0L-58 ${-15+t}L-52 ${t}L-58 ${15+t}Z`),'#ff8a6a',{lw:3.4,s:3});ink(g,P2('M-40 0Q-10 -30 34 -9Q46 -2 42 5Q14 27 -40 0Z'),'#ff9d7a',{lw:3.8,s:6});inkLine(g,P2('M12 -16Q6 0 12 15'),1.8);ink(g,ellP(25,-5,6),'#fff',{lw:2.6,s:0,hi:0});g.fillStyle=INKC;ell(g,27,-5,2.6,2.6);g.fill();ink(g,P2('M10 9L17 7L20 13L15 32L8 14Z'),['#d1123f','#2b57c4','#3b9a47'][k%3],{lw:2.8,s:2});if(k%2){ink(g,rrP(-14,18,24,17,3),'#8a5a38',{lw:3,s:3});inkLine(g,P2('M-7 18V13H3V18'),2.4);}else ink(g,P2('M12 -19H38V-23H32V-38H18V-23H12Z'),'#3a3550',{lw:2.8,s:3});g.restore();}
function fish(g,I,n){const T=I.T,op=S.fo=(S.fo??n)+(n-(S.fo??n))*Math.min(1,I.dt*1.4),L=lurePos(I),sc=.62+op*.27,px=lay2(I,.1),gl=S.glub?clamp(1-(T-S.glub)/.9,0,1):0,yy=I.st.wd.ly+58+130*sc+sw(T,.8,8);
  g.save();g.translate(700+px,yy);g.scale(sc,sc);const far=clamp(1-op/1.6,0,1),mouth=26+op*24+sw(T,1.1,8)+gl*46;
  g.fillStyle='#1a0a26';ell(g,0,60+mouth*.5,340,90+mouth);g.fill();
  const two=(k,y,h,f)=>{spr(g,k,0,y,1000,h,f);if(far>0){g.globalAlpha=far;spr(g,k+'f',0,y,1000,h,q=>{f(q);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(56,170,190,.66)';q.fillRect(-500,-h/2,1000,h);});g.globalAlpha=1;}};
  two('hfisk2',mouth*.9+70,520,q=>{ink(q,P2('M-400 -60Q-430 200 0 240Q430 200 400 -60Q200 70 0 70Q-200 70 -400 -60Z'),'#5a4088',{lw:9,s:22});const R=lrand(3);for(let i=0;i<12;i++)patch(q,spots(R,-280+R()*560,110+R()*90,14+R()*14),'#4a3374');for(let i=0;i<13;i++){const x=-348+i*58,h=64+(i*37)%52,y0=-24+60*(1-Math.pow(x/380,2));ink(q,P2(`M${x-15} ${y0+22}Q${x-6} ${y0-h*.5} ${x+4} ${y0-h}Q${x+14} ${y0-h*.4} ${x+17} ${y0+22}Z`),'#f2ffd8',{lw:5,s:5});}});
  two('hfisk1',-150,560,q=>{ink(q,P2('M-440 160Q-470 -190 0 -230Q470 -190 440 160Q220 60 0 60Q-220 60 -440 160Z'),'#6f509f',{lw:9,s:26});const R=lrand(8);for(let i=0;i<16;i++)patch(q,spots(R,-330+R()*660,-170+R()*190,12+R()*18),'#5a3f88');for(const s of[-1,1]){ink(q,P2(`M${s*400} 20Q${s*490} -20 ${s*488} 80Q${s*460} 120 ${s*410} 110Z`),'#8a62b8',{lw:7,s:9});for(let i=0;i<3;i++)inkLine(q,line([s*(415+i*4),30+i*28],[s*(480-i*8),20+i*32]),2.4);inkLine(q,P2(`M${s*110} -40Q${s*200} 10 ${s*330} 0`),3);inkLine(q,P2(`M${s*90} -60Q${s*200} -10 ${s*350} -30`),2);}
    for(let i=0;i<14;i++){const x=-372+i*57,h=52+(i*41)%58,y0=66+(x/400)*(x/400)*86;ink(q,P2(`M${x-17} ${y0-24}Q${x-9} ${y0+h*.5} ${x+2} ${y0+h}Q${x+15} ${y0+h*.4} ${x+17} ${y0-24}Z`),'#f2ffd8',{lw:5,s:5});}});
  for(const s of[-1,1]){const lk=clamp((I.st.pl[I.st.who].x-700)/300,-1,1);ink(g,ellP(s*205,-196,64,58),far>.5?'#b9ece6':'#f1ffe6',{lw:8,s:13});inkLine(g,P2(`M${s*205-50} -180Q${s*205-30} -170 ${s*205-24} -186M${s*205+52} -206Q${s*205+34} -204 ${s*205+30} -190`),2,'#c4486a');ink(g,ellP(s*205+lk*26,-190,(gl?9:17)+op*2),INKC,{lw:2,s:0,hi:0});ink(g,P2(`M${s*130} -262Q${s*210} ${-250+op*9} ${s*284} ${-214+op*6}L${s*290} -262Q${s*220} -292 ${s*130} -262Z`),'#5a4088',{lw:6,s:0});}
  g.globalAlpha=1;g.restore();
  const x0=700+px,y0=yy-370*sc,p=P2(`M${x0} ${y0}C${x0-60} ${y0-150} ${L[0]+100} ${y0-150} ${L[0]} ${L[1]-22}`);inkLine(g,p,13);inkLine(g,p,8,'#8a62b8');}
function jaws(g,I,f){const a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh-I.area.b),t=I.toWorld(0,I.area.t).y,h=b.y-t,w=b.x-a.x,n=7,k=w/n,mk=(y,s)=>{const p=new Path2D();p.moveTo(a.x-60,y-s*h*2);p.lineTo(a.x-60,y-s*20);for(let i=0;i<=n;i++)p.quadraticCurveTo(a.x+k*(i-.5),y-s*(i%2?6:-14),a.x+k*i+k*.5,y-s*20);p.lineTo(b.x+60,y-s*h*2);p.closePath();return p;};
  for(const s of[1,-1]){const y=s>0?t+h*f*.42:b.y-h*f*.42+(f<.3?h*.03:0);for(let i=-1;i<=n;i++){const x=a.x+k*(i+.5),l=k*(.8+((i*37+50)%5)*.13);ink(g,P2(`M${x-k*.36} ${y-s*30}Q${x-k*.16} ${y+s*l*.5} ${x} ${y+s*l}Q${x+k*.2} ${y+s*l*.4} ${x+k*.36} ${y-s*30}Z`),'#f2ffd8',{lw:7,s:k*.09});}ink(g,mk(y,s),'#a83a62',{lw:8,s:0,hi:0});if(f>.2)for(let i=1;i<6;i++){const yy=y-s*(60+i*h*.075);inkLine(g,P2(`M${a.x-20} ${yy-s*h*.05}Q${(a.x+b.x)/2} ${yy+s*h*.05} ${b.x+20} ${yy-s*h*.05}`),h*.03,i%2?'#8c2a50':'#96305a');}for(let i=0;i<n;i++)inkLine(g,line([a.x+k*(i+.9),y-s*34],[a.x+k*(i+1),y-s*66]),3);}}
PROJ.b_sild={step(w,o){const n=78;if(o.age<16)return;const f=(o.age-16)/n,x=o.x0+(o.tx-o.x0)*f,y=o.y0+(o.ty-o.y0)*f-90*4*f*(1-f);o.dx=x-o.x;o.dy=y-o.y;o.x=x;o.y=y;
    if(f>.25&&(w.potHit(o,6)>=0||w.solid(o.x,o.y))||f>=1.25||o.y>w.st.coffee){w.kill(o);w.boom(o.x,o.y,40,12,-1,1,'te');w.say(o.x,o.y-44,'SUR SILD!','#9dffe8');}},
  draw(g,o,I){if(o.age<16)return;g.translate(o.x,o.y);g.rotate(Math.atan2(o.dy||0,o.dx||1));g.scale(1.2,(o.dx||1)<0?-1.2:1.2);const t=sw(I.T,20,6);ink(g,P2(`M-24 0L-42 ${-12+t}L-37 ${t}L-42 ${12+t}Z`),'#8fb7d8',{lw:3.4,s:2});ink(g,P2('M-28 0Q0 -22 32 -4Q36 2 32 5Q0 18 -28 0Z'),'#b9d6ea',{lw:4,s:5});ink(g,ellP(18,-3,5),'#fff',{lw:2.4,s:0,hi:0});g.fillStyle=INKC;ell(g,19,-2,2.2,2.2);g.fill();inkLine(g,line([10,-13],[24,-8]),4);inkLine(g,P2('M22 6Q26 1 32 3'),3);}};
PROJ.b_nap={step(w,o){if(o.age===6)w.sfx('b_glub');if(o.age===14){const d=w.st.wd;d.n++;const q=lure(w,d.n);d.lx=q[0];d.ly=q[1];}if(o.age>44)w.kill(o);}};
PROJ.b_gab={step(w,o){if(o.age===1)w.sfx('b_gab');if(o.age===62){const y=ground(w,700);w.op(0,640,y+6,52);w.op(0,700,y+22,60);w.op(0,760,y+6,52);w.em('shake',{n:18});w.say(700,y-60,'HAPS!','#9dffe8');w.st.pl.forEach((p,i)=>{if(Math.abs(p.x-700)<115){nip(w,i,10);w.knock(i,p.x<700?-150:150,-160);}});}if(o.age>118)w.kill(o);}};
SFX.b_glub=({tone,noise})=>{for(let i=0;i<5;i++)tone(130+i*34,320+i*60,.12,.12,'sine',i*.07);noise(.4,.16,500,120);};
SFX.b_gab=({tone,noise})=>{tone(46,92,1,.4,'sawtooth');tone(49,98,1,.3,'sine');noise(1,.3,200,900);noise(.2,.6,1400,200,1);tone(90,30,.5,.6,'sine',1);};

// =====================================================================
// MAVEN
// =====================================================================
const drops=(w,i)=>{const s=w.st,a=s.pl[i],b=s.pl[1-i],o=[Math.round(clamp(a.x+(rnd(s)*2-1)*48,190,1210))];let k=0;while(o.length<3){const x=Math.round(330+rnd(s)*740);if(k++>30||Math.abs(x-b.x)>70&&Math.abs(x-a.x)>70)o.push(x);}return o;};
WORLDS.mave={n:'Slugt!',d:'Katten åd bordet. Maven klemmer jer mod midten, og syren æder, hvor den drypper.',tier:2,turns:4,noCat:1,
  help:'Efter hvert skud trækker maven sig sammen: begge skubbes ind mod midten, og den, der står yderst, tager op til 8 skade. Gå indad, så slipper du. Gule mål viser, hvor syren drypper efter din tur: flyt dig, ellers koster det 6. Syren stiger også lidt.',
  rules:{
    enter(w){const s=w.st;s.wd={n:0,up:0};s.wd.s=drops(w,s.who);},
    leave(w){w.st.coffee+=w.st.wd.up||0;},
    after(w){w.pr.push({k:'b_klem',own:-1,x:700,y:300,age:0});}},
  pal:{wall:'#a8213f',mot:'#941a38',ice:'#ff9a94',ice2:'#ffc4b8',lay:[['#d8405a',60]],sp:['#ffd4c8'],liq:{a:'#7f9a12',b:'rgba(178,214,30,.86)',c:'#5d7a08',line:'#f4ff8a'}},
  cake(g,{top,R}){g.clip(); // slimhinde og ting, der ikke blev tygget
    let i=0;for(let y=210;y<H+30;y+=44,i++){const q=new Path2D();q.moveTo(0,y);for(let x=0;x<=W;x+=16)q.lineTo(x,y+Math.sin(x*.045+i*2.3)*9+Math.sin(x*.012+i)*13);q.lineTo(W,H+80);q.lineTo(0,H+80);q.closePath();ink(g,q,['#e8566b','#cf3a55','#f27a7f','#b92c49'][i%4],{lw:4.5,s:4});}
    const at=(x,dy,f)=>{const t=top[clamp(Math.floor(x/2),0,GW-1)];if(t>9000)return;g.save();g.translate(x,t+dy);f();g.restore();};
    for(let k=0;k<34;k++)at(190+R()*1020,60+R()*190,()=>patch(g,spots(R,0,0,6+R()*12),R()<.5?'#ffb3a8':'#8f1a3c',INKC,1.8));
    at(300,104,()=>{ink(g,ellP(0,0,37),'#fff6e4',{lw:5,s:8});for(let a=0;a<12;a++)inkLine(g,line([Math.sin(a*.5236)*28,-Math.cos(a*.5236)*28],[Math.sin(a*.5236)*33,-Math.cos(a*.5236)*33]),2.4);inkLine(g,line([0,0],[-9,-20]),4);inkLine(g,line([0,0],[19,10]),3);});
    at(520,112,()=>{g.rotate(-.5);ink(g,P2('M-24 -48H12V6Q46 10 50 32H-24Z'),'#4a8258',{lw:5,s:7});ink(g,rrP(-28,30,82,11,3),'#e6b93a',{lw:4,s:3});ink(g,rrP(-28,-56,44,13,4),'#e6b93a',{lw:4,s:3});});
    at(700,170,()=>{g.rotate(.2);ink(g,P2('M-62 0L-86 -22V22Z'),'#fff6e4',{lw:4.5,s:4});for(const[w,c]of[[10,INKC],[5,'#fff6e4']]){inkLine(g,line([-62,0],[40,0]),w,c);for(const x of[-42,-22,-2,18])inkLine(g,line([x+6,-22],[x,0],[x+6,22]),w-1,c);}ink(g,P2('M34 -20Q74 -20 76 4Q60 22 34 18Z'),'#fff6e4',{lw:4.5,s:5});g.fillStyle=INKC;ell(g,54,-4,6,6);g.fill();});
    at(900,100,()=>{g.rotate(.3);ink(g,rrP(-34,-26,68,52,6),'#ffc531',{lw:5,s:7});ink(g,rrP(-25,-18,38,30,8),'#bfeee0',{lw:4,s:4});for(const y of[-12,2])ink(g,ellP(23,y,4),'#d1123f',{lw:2.4,s:0});inkLine(g,line([-10,-26],[-26,-50]),3);inkLine(g,line([6,-26],[24,-48]),3);});
    at(1090,106,()=>{ink(g,P2('M0 -34Q32 -32 30 0Q28 30 -2 32Q-32 30 -30 -2Q-28 -34 0 -34Z'),'#cfd6da',{lw:5,s:8});for(const s of[-1,1]){g.fillStyle=INKC;ell(g,s*11,-6,5,7);g.fill();}inkLine(g,P2('M-12 16Q0 6 12 16'),3);});
    for(let q=88;q<612;q+=7){const t=top[q];if(t>9000)continue;const h=9+R()*9;ink(g,P2(`M${q*2-8} ${t+17}Q${q*2-10} ${t+17-h*2.1} ${q*2} ${t+15-h*1.7}Q${q*2+10} ${t+17-h*2.1} ${q*2+8} ${t+17}Z`),q%3?'#ff9a94':'#ffb9ab',{lw:3.2,s:3});}},
  wall(g,I){const{vw,vh,T}=I,m=I.area.t+(vh-I.area.t-I.area.b)*.34,b=beat(T),k=proj(I,'b_klem'),sq=k?squeeze(k.age):0;g.fillStyle='#ee7a80';g.fillRect(0,0,vw,vh);const Q=Math.max(vw,vh*.8),cx=vw/2-(I.cam.x-700)*I.cam.z*.12;
    every(I,'hj',1.15,'b_hjerte');
    for(let i=0;i<7;i++){const r=Q*(.92-i*.132)*(1-b*.035*(1+i*.3)-sq*.1),pts=[];for(let a=0;a<18;a++){const t=a/18*6.2832+i*.19,q=r*(a%2?1.05:.9)*(1+.03*Math.sin(T*1.3+a*1.7+i*2));pts.push([cx+Math.cos(t)*q,m+Math.sin(t)*q*.86]);}ink(g,blobP(pts),['#dc5a68','#cc4259','#bb304c','#a02440','#841a36','#5e1029','#2a0416'][i],{lw:5,s:i<6?Q*.018:0,hi:0});
      if(i<4)for(let a=0;a<9;a++){const t=a/9*6.283+i*.7,x=cx+Math.cos(t)*r*.86,y=m+Math.sin(t)*r*.74;inkLine(g,line([x,y],[cx+(x-cx)*.93,m+(y-m)*.93]),1.6,'rgba(40,6,26,.6)');}}
    if((I.st.wd.n||0)>=2){const o=clamp(Math.sin(T*.7)*3+1.4,0,1),e=Q*.052;ink(g,ellP(cx,m,e*1.5,e*o+.1),'#ffd42e',{lw:4,s:3,hi:0});if(o>.3){g.fillStyle=INKC;ell(g,cx+sw(T,.9,e*.5),m,e*.22,e*.85*o);g.fill();}}}, // noget kigger ned gennem spiserøret
  back(g,I){const T=I.T,n=I.st.wd.n||0,px=lay2(I,.1),sea=434;
    const hang=(x,y,r,key,w,h,f)=>{const s=sw(T+x,.7,.07);for(const o of[-20,16]){const p=P2(`M${x+px+o} -900V${y-250}Q${x+px+o*2} ${y-120} ${x+px+o+Math.sin(s)*50} ${y-30}`);inkLine(g,p,12);inkLine(g,p,7.4,'#ffb3a8');}g.save();g.translate(x+px,y);g.rotate(r+s);spr(g,key,0,0,w,h,f);g.restore();};
    hang(478,196,.35,'mcyk',240,170,q=>{for(const x of[-62,62]){inkLine(q,ellP(x,24,42),9);inkLine(q,ellP(x,24,42),4.6,'#cfd6da');for(let a=0;a<6;a++)inkLine(q,line([x,24],[x+Math.cos(a*1.05)*40,24+Math.sin(a*1.05)*40]),1.4);}for(const w of[9.6,5.6])inkLine(q,P2('M-62 24L-26 -30H36L0 24ZM36 -30L62 24M-26 -30L0 24M36 -30L30 -56H50M-26 -30L-31 -46'),w,w>8?INKC:'#19c2ad');ink(q,P2('M-50 -56H-14L-20 -44H-44Z'),'#8f4a30',{lw:4,s:3});ink(q,P2('M40 -16Q86 -20 74 18Q56 22 60 2Q50 -6 40 -4Z'),'#c9e04a',{lw:4,s:4});});
    hang(925,170,-.22,'mpost',170,220,q=>{ink(q,rrP(-12,40,24,64,3),'#7a6878',{lw:5,s:5});ink(q,P2('M-56 50V-34Q-56 -78 0 -78Q56 -78 56 -34V50Z'),'#e0383f',{lw:6,s:12});inkLine(q,line([-54,-12],[54,-12]),2);ink(q,rrP(-38,-40,76,15,4),INKC,{lw:3,s:0,hi:0});ink(q,P2('M-24 -34H26L20 -2L-20 -8Z'),'#fff6e4',{lw:4,s:4});ink(q,ellP(0,24,13),'#ffc531',{lw:4,s:4});ink(q,P2('M-56 20Q-34 16 -36 50Q-46 78 -58 50Z'),'#c9e04a',{lw:4,s:4});});
    const a=I.toWorld(-30,0).x,b=I.toWorld(I.vw+30,0).x,wv=x=>Math.sin(x*.016+T*1.2)*8+Math.sin(x*.041-T)*3,p=new Path2D();p.moveTo(a,840);for(let x=a;x<=b+18;x+=18)p.lineTo(x,sea+wv(x));p.lineTo(b+18,840);p.closePath();
    const chx=690+px+sw(T,.35,60),chy=sea+wv(chx);g.save();g.translate(chx+210,chy+6);g.rotate(.2+sw(T,1.1,.07));spr(g,'mstol',0,-30,170,170,q=>{ink(q,P2('M-50 60V-40Q-46 -70 0 -70Q46 -70 50 -40V60Z'),'#8a62c0',{lw:6,s:10});for(const[x,y]of[[-20,-40],[14,-44],[-4,-18]]){inkLine(q,ellP(x,y,3),2);}ink(q,rrP(-70,-4,30,66,12),'#a67ad8',{lw:5,s:6});ink(q,rrP(40,-4,30,66,12),'#a67ad8',{lw:5,s:6});ink(q,rrP(-42,14,84,28,8),'#a67ad8',{lw:5,s:6});});g.restore();
    rower(g,chx-40,chy,T,n);ink(g,p,'#a5c41c',{lw:6,s:0,hi:6,light:'#f4ff8a'});
    for(let k=0;k<9;k++){const x=((k*151+T*14)%1300)+50+px;patch(g,ellP(x,sea+34+wv(x)+k%3*14,34+k%3*12,5),'#8dab14');}
    for(let k=0;k<7;k++){const q=(T*.35+k*.37)%1,x=330+k*122+px;if(q<.8)ink(g,ellP(x,sea+40-q*34+wv(x),5+q*13),'#d2ec4a',{lw:3.4,s:4});else inkLine(g,starP(x,sea+8+wv(x),26,13,7,0,k),2.4);}},
  front(g,I){const T=I.T,V=I.V,wd=I.st.wd,k=proj(I,'b_klem');if(!wd.s)return;
    wd.s.forEach((x,i)=>{const y=ground(V,x),top=Math.max(I.toWorld(0,I.area.t).y,y-560),f=k?clamp((k.age-70)/22,0,1):0,z=Math.max(1,.62/I.cam.z);
      if(!k||k.age<92){g.save();g.translate(x,y-4);const r=1+sw(T+i,5,.09);g.scale(r*z,.42*r*z);for(const[w,c]of[[11,INKC],[6,'#eaff3a']]){inkLine(g,ellP(0,0,32),w,c);inkLine(g,ellP(0,0,14),w-1.4,c);}g.restore();
        if(!k)for(let q=1;q<8;q++){const yy=y-20-((T*120+q*56)%(56*7));if(yy>top+60)ink(g,ellP(x,yy,3.4,6),'#eaff3a',{lw:2.8,s:0,hi:0});}}
      const dy=top+40+(y-top-40)*f*f,g1=1+(f?0:sw(T+i*2,2.4,.12));if(f<1){const s=P2(`M${x} ${top-200}V${f?top+4:dy-18}`);inkLine(g,s,12);inkLine(g,s,7.4,'#c9e04a');ink(g,P2(`M${x} ${dy-30*g1}Q${x+22} ${dy+4} ${x} ${dy+20*g1}Q${x-22} ${dy+4} ${x} ${dy-30*g1}Z`),'#d6f23a',{lw:4.5,s:5});}});},
  screen(g,I){const{vw,vh,T}=I,k=proj(I,'b_klem'),q=k?squeeze(k.age):0,b=beat(T),d=(vw<600?7:16)+b*5+q*Math.min(vw*.2,150);for(const s of[0,1]){const p=[];for(let i=-1;i<=9;i++)p.push([d*(i%2?1.25:.62)+(Math.sin(T*1.4+i*2)*3),i*vh/8]);g.save();if(s){g.translate(vw,0);g.scale(-1,1);}const h=new Path2D();h.moveTo(-60,-90);p.forEach((c,i)=>{const n=p[i+1]||c;h.quadraticCurveTo(c[0],c[1],(c[0]+n[0])/2,(c[1]+n[1])/2);});h.lineTo(-60,vh+90);h.closePath();ink(g,h,s?'#c93a55':'#ff8f8f',{lw:7,s:s?0:8,hi:0});if(q>.1)for(let i=0;i<8;i++)inkLine(g,line([0,i*vh/8+30],[d*.7*q,i*vh/8+50]),2);g.restore();}},
  pot(g,kind,o,I){drawPot(g,kind,o);const d=dirOf(o);g.save();g.translate(0,-49);g.rotate(-d*.08);ink(g,P2(`M${-d*30} 6Q${-d*20} 1 ${-d*17} -6Q${-d*14} -23 0 -23Q${d*14} -23 ${d*17} -5Q${d*22} 0 ${d*27} 0Q0 9 ${-d*30} 6Z`),'#ffd21f',{lw:3.4,s:4});inkLine(g,P2('M-15 -7Q0 -2 15 -7'),1.6);g.restore();const q=((I?I.T:0)*.5+(o.side||0)*.4)%1;ink(g,P2(`M${d*13} ${-38}Q${d*13+5} ${-32+q*9} ${d*13} ${-28+q*12}Q${d*13-5} ${-32+q*9} ${d*13} -38Z`),'#c9e04a',{lw:2.4,s:0,hi:0});},
  ammo(g,o,I){if(o.k!=='te')return false;const p=rrP(-8,-15,16,30,8);ink(g,p,'#fff6e4',{lw:3.4,s:4});g.save();g.clip(p);g.fillStyle='#e0283f';g.fillRect(-9,-16,18,16);g.fillStyle='#8f1430';g.fillRect(4,-16,6,16);g.restore();inkLine(g,line([-8,0],[8,0]),2);inkLine(g,p,2.6);return true;},
  trans(g,f,I,snap){const{vw,vh}=I,c=f<.5?ease(f/.5):1-ease((f-.5)/.5);if(f<.5)g.drawImage(snap,0,0,vw,vh);const y=vh/2*c;for(const s of[1,-1]){g.save();if(s<0){g.translate(0,vh);g.scale(1,-1);}const k=vw/6;for(let i=0;i<7;i++){const x=i*k,l=(i===1||i===5?vh*.2:vh*.055);ink(g,P2(`M${x-k*.42} ${y-30}Q${x-k*.3} ${y+l*.6} ${x} ${y+l*c}Q${x+k*.34} ${y+l*.5} ${x+k*.42} ${y-30}Z`),'#fffdf0',{lw:6,s:8});}const p=new Path2D();p.moveTo(-20,-60);p.lineTo(-20,y);for(let i=0;i<=6;i++)p.quadraticCurveTo(i*k,y+16,i*k+k*.5,y-6);p.lineTo(vw+20,-60);p.closePath();ink(g,p,'#f2708a',{lw:8,s:0,hi:0});for(let i=0;i<8;i++)inkLine(g,P2(`M0 ${y-60-i*46}Q${vw/2} ${y-30-i*46} ${vw} ${y-60-i*46}`),5,'#c93a5c');g.restore();}}
};
const beat=T=>{const q=T/1.15%1;return Math.max(0,1-Math.abs(q-.08)/.09)+.6*Math.max(0,1-Math.abs(q-.3)/.1);};
const squeeze=a=>a<30?ease(a/30):a<74?1-.12*Math.sin(a*.5):1-ease((a-74)/26);
function rower(g,x,y,T,n){g.save();g.translate(x,y+4);g.rotate(sw(T,1.2,.06));const ro=Math.sin(T*1.8);
  ink(g,P2('M-30 -20Q-34 -66 -4 -68Q26 -66 24 -20Z'),'#4f8fc5',{lw:5,s:7});ink(g,ellP(-2,-88,23,25),'#f0c3a0',{lw:5,s:7});ink(g,P2(`M-26 -86Q-30 -30 ${-3+ro*3} -26Q26 -32 22 -86Q0 -66 -26 -86Z`),'#f4f1e6',{lw:4.5,s:7});for(const h of[-14,-4,7])inkLine(g,P2(`M${h} -66Q${h+3} -50 ${h*.6+ro*2} -36`),1.6);for(const s of[-1,1]){ink(g,ellP(-2+s*9,-93,5.4,6),'#fff',{lw:2.6,s:0,hi:0});g.fillStyle=INKC;ell(g,-2+s*9+ro,-93,2.2,2.6);g.fill();}ink(g,ellP(-2,-83,5,6),'#e58f7a',{lw:2.8,s:2});ink(g,P2('M-30 -104Q-2 -118 26 -104L16 -110Q14 -134 -4 -134Q-22 -132 -20 -110Z'),'#d1303f',{lw:4.5,s:5});
  const w=n>=3?Math.sin(T*9)*.35:Math.sin(T*3)*.25;g.save();g.translate(22,-56);g.rotate(-.7+w);for(const c of[14,9])inkLine(g,line([0,0],[30,-12]),c,c>10?INKC:'#4f8fc5');ink(g,ellP(36,-14,9),'#f0c3a0',{lw:4,s:3});g.restore();
  g.save();g.translate(-24,-40);g.rotate(.7+ro*.3);inkLine(g,line([-10,-20],[0,66]),9);inkLine(g,line([-10,-20],[0,66]),5,'#b8794a');g.restore();
  ink(g,P2('M-92 -28Q0 -8 88 -28Q74 26 40 30H-44Q-78 26 -92 -28Z'),'#b8703f',{lw:6,s:9});inkLine(g,P2('M-86 -8Q0 10 82 -8'),2);inkLine(g,line([66,-22],[66,-92]),8);inkLine(g,line([66,-22],[66,-92]),4.4,'#b8794a');g.save();g.translate(72,-104);g.rotate(.06+sw(T,1,.04));ink(g,rrP(-52,-24,104,46,5),'#fff6e4',{lw:5,s:5});g.fillStyle=INKC;g.textAlign='center';g.font='900 19px Figtree,sans-serif';g.fillText('DAG',0,-5);g.font='23px Shrikhand,serif';g.fillText('4.11'+(2+n),0,16);g.restore();g.restore();}
PROJ.b_klem={step(w,o){const s=w.st,d=s.wd;if(o.age===2)w.sfx('b_klem');
    if(o.age===28){w.em('shake',{n:12});s.pl.forEach((p,i)=>{const q=Math.abs(p.x-700),k=q>300?8:q>200?4:0;if(k)nip(w,i,k);});}
    if(o.age>28&&o.age<=64)s.pl.forEach((p,i)=>{const dir=p.x<700?1:-1;for(let n=0;n<2;n++){if(Math.abs(p.x-700)<75||p.air||w.topAt(clamp(p.x+dir*14,2,W-3))>s.coffee-30)break;w.walk(i,dir);}});
    if(o.age===92){for(const x of d.s){const y=ground(w,x);s.pl.forEach((p,i)=>{if(Math.abs(p.x-x)<32)nip(w,i,6);});w.em('puff',{x,y:y-6,n:14,col:['#d6f23a','#8fae12'],sp:150,o:{r:4}});if(y<s.coffee-95){w.op(0,x,y,24);w.op(0,x-6,y+22,15);}}w.sfx('b_syre');}
    if(o.age===112&&!s.pl.some(p=>p.y>s.coffee-44)){s.coffee-=11;d.up+=11;}
    if(o.age>=122){d.n++;if(d.n<4)d.s=drops(w,1-s.who);else{d.s=[];w.say(700,300,'BØØØVS!','#eaff3a');w.sfx('b_boevs');}w.kill(o);}}};
SFX.b_hjerte=({tone})=>{tone(62,44,.16,.2);tone(54,38,.2,.15,'sine',.26);};
SFX.b_klem=({tone,noise})=>{noise(.9,.3,180,700);tone(70,120,.5,.25,'sawtooth');tone(120,55,.6,.2,'sawtooth',.45);};
SFX.b_syre=({noise})=>{noise(.9,.22,7000,2600,0,'highpass');};
SFX.b_boevs=({tone,noise})=>{tone(120,58,.9,.4,'sawtooth');tone(90,45,1,.3,'square',.05);noise(.9,.25,400,150);};

// =====================================================================
// VHS: JULEAFTEN 1987
// =====================================================================
const snap=s=>({c:s.ops.length,p:s.pl.map(p=>[p.x,p.y,p.hp])});
WORLDS.vhs={n:'Juleaften 1987',d:'Efter hvert andet skud spoles båndet tilbage: pladser, huller og halv skade.',tier:3,turns:4,noCat:1,
  help:'I sidder fast i en gammel hjemmevideo. Efter hvert andet skud spoles båndet tilbage: I står, hvor I stod, hullerne er lukket, og halvdelen af skaden er væk. Tælleren i hjørnet viser hvornår. Anden gang kludrer båndet, og I bytter plads. Lad være med at tælle familien.',
  rules:{
    enter(w){const s=w.st;s.wd=Object.assign({n:0},snap(s));},
    after(w){const d=w.st.wd;w.pr.push({k:d.n%2?'b_rew':'b_ryk',own:-1,x:700,y:380,age:0});}},
  pal:{wall:'#8a5a2c',mot:'#7c4e26',ice:'#2f7a4a',ice2:'#5fb06a',lay:[['#c23a3a',60]],sp:['#ffd42e','#d1123f','#fff'],liq:{a:'#4a2a1a',b:'rgba(84,46,26,.92)',c:'#2c160e',line:'#c98a4a'}},
  cake(g,{top,R}){g.clip(); // et bjerg af julegaver, som ingen har pakket op
    g.fillStyle='#4a1f2a';g.fillRect(0,0,W,H);const C=[['#c9293a','#ffe9ab'],['#2f7f55','#ffd42e'],['#e8b53a','#c9293a'],['#3c62a8','#fff6e4'],['#efe2c4','#c9293a'],['#8a3f86','#ffd42e'],['#e8783a','#2f7f55']];let k=0;
    for(let y=820;y>200;y-=68){for(let x=120+R()*40;x<1260;){const w=74+R()*78,h=70,c=C[(k++*3+Math.floor(R()*3))%7],m=k;if(top[clamp(Math.floor((x+w/2)/2),0,GW-1)]<y+60){g.save();g.translate(x,y-66);const p=rrP(0,0,w-3,h-3,4);g.save();g.clip(p);g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle=c[1];
        if(m%4===0)for(let a=0;a<9;a++)for(let b=0;b<4;b++){ell(g,a*18+(b%2)*9,b*19+9,3.6,3.6);g.fill();}else if(m%4===1)for(let a=-4;a<12;a++){g.save();g.translate(a*22,0);g.rotate(.5);g.fillRect(0,-40,6,160);g.restore();}else if(m%4===2)for(let a=0;a<6;a++)for(let b=0;b<3;b++){g.save();g.translate(a*28+12+(b%2)*12,b*26+10);g.beginPath();g.moveTo(0,-9);g.lineTo(7,5);g.lineTo(-7,5);g.fill();g.restore();}
        g.fillStyle='rgba(34,6,52,.3)';g.beginPath();g.moveTo(w,0);g.lineTo(w-14,0);g.lineTo(w-22,h-14);g.lineTo(0,h-10);g.lineTo(0,h);g.lineTo(w,h);g.fill();g.restore();
        if(m%3){ink(g,rrP(w*.44,-2,12,h+1,1),c[1],{lw:3,s:3});ink(g,rrP(-2,h*.42,w+1,11,1),c[1],{lw:3,s:3});for(const s of[-1,1])ink(g,P2(`M${w*.44+6} ${h*.42+5}Q${w*.44+6+s*12} ${h*.42-20} ${w*.44+6+s*25} ${h*.42-6}Q${w*.44+6+s*20} ${h*.42+14} ${w*.44+6} ${h*.42+5}Z`),c[1],{lw:3.4,s:3});}
        inkLine(g,p,3.2);g.restore();}x+=w;}}
    {const t=top[470];if(t<9000){g.save();g.translate(940,t+84);ink(g,P2('M-34 -10L-10 -20L8 -10L30 -18L36 12L10 22L-12 14L-32 20Z'),INKC,{lw:4,s:0,hi:0});for(const s of[-1,1]){ink(g,ellP(s*11,0,6.4,8),'#fff',{lw:2,s:0,hi:0});g.fillStyle=INKC;ell(g,s*11,1,2.4,2.4);g.fill();}g.restore();}} // én af dem kigger ud
    for(let q=88;q<612;q+=4){const t=top[q];if(t>9000)continue;for(const s of[-1,1])ink(g,P2(`M${q*2} ${t-4}L${q*2+s*(9+R()*7)} ${t+13+R()*13}L${q*2+s*2} ${t+9}Z`),R()<.5?'#2f7a4a':'#3f9a58',{lw:2.6,s:2,hi:0});}inkLine(g,topLine(top,-1),6);inkLine(g,topLine(top,-1),3,'#ffd42e');
    for(let q=98,i=0;q<610;q+=17,i++){const t=top[q];if(t>9000)continue;ink(g,ellP(q*2,t+15,5.5,7.5),['#ffd42e','#ff4a5a','#5ac8ff','#7dff8a'][i%4],{lw:2.8,s:3});}},
  wall(g,I){wallTile(g,I,'vhsw',120,120,1.05,q=>{q.fillStyle='#d69a48';q.fillRect(0,0,120,120);for(const[x,y]of[[30,30],[90,90]]){patch(q,ellP(x,y,27),'#efb85c',INKC,1.4);patch(q,ellP(x,y,18),'#a0602f',INKC,1.4);patch(q,ellP(x,y,8),'#efb85c',INKC,1.4);}for(const[x,y]of[[90,30],[30,90]])patch(q,P2(`M${x} ${y-24}Q${x+9} ${y-9} ${x+24} ${y}Q${x+9} ${y+9} ${x} ${y+24}Q${x-9} ${y+9} ${x-24} ${y}Q${x-9} ${y-9} ${x} ${y-24}Z`),'#bd7238',INKC,1.4);});},
  back(g,I){const T=I.T,px=lay2(I,.12),n=I.st.wd.n||0;g.translate(px,0);
    wsh(g,rrP(516,16,298,216,5));ink(g,rrP(560,46,210,170,5),'#efe2c4',{lw:7,s:5});ink(g,rrP(574,60,182,142,2),'#2a3a68',{lw:4,s:0,hi:0});g.save();g.beginPath();g.rect(576,62,178,138);g.clip();patch(g,P2('M570 178Q640 150 700 176Q730 164 760 172V210H570Z'),'#c9d8f0');if(n>=1&&n<3){g.fillStyle='#0b0a18';ell(g,712,196,42,62);g.fill();for(const s of[-1,1]){g.fillStyle='#fff';ell(g,712+s*13,160,3.4,3.4);g.fill();}}g.fillStyle='#fff';for(let k=0;k<16;k++){ell(g,576+(k*53+Math.sin(T+k)*8+8)%178,62+(T*22+k*37)%138,2.6,2.6);g.fill();}g.restore();for(const p of[line([665,60],[665,202]),line([574,131],[756,131])]){inkLine(g,p,9);inkLine(g,p,5,'#efe2c4');}
    for(const s of[-1,1]){ink(g,P2(`M${665+s*140} 26H${665+s*62}Q${665+s*96} 130 ${665+s*112} 232H${665+s*148}Z`),'#b83a44',{lw:5,s:7});inkLine(g,P2(`M${665+s*100} 30Q${665+s*122} 120 ${665+s*126} 230`),2);}ink(g,rrP(516,16,298,18,8),'#8a5636',{lw:5,s:4});
    // flettede hjerter i snor
    inkLine(g,P2('M160 -40Q520 70 640 -20Q900 60 1240 -40'),3,'#fff6e4');for(const[x,y]of[[300,2],[452,24],[860,18],[1010,16]]){g.save();g.translate(x,y);g.rotate(sw(T+x,1,.09));spr(g,'vhjerte',0,22,80,90,q=>{q.translate(0,-22);ink(q,P2('M0 52L-30 22V6A15 15 0 0 1 0 6A15 15 0 0 1 30 6V22Z'),'#d1303f',{lw:4.5,s:4});ink(q,P2('M0 52L-30 22L0 -4L30 22Z'),'#fff6e4',{lw:3,s:3});for(const o of[[-10,22],[10,22],[0,12],[0,33]])ink(q,P2(`M${o[0]} ${o[1]-7}L${o[0]+7} ${o[1]}L${o[0]} ${o[1]+7}L${o[0]-7} ${o[1]}Z`),'#d1303f',{lw:2,s:0,hi:0});});g.restore();}
    // juletræ med ting, der ikke er pynt
    wsh(g,P2('M390 128L510 590H270Z'),44,20);
    spr(g,'vtrae',390,360,330,520,q=>{ink(q,rrP(-17,190,34,60,4),'#8a5636',{lw:5,s:6});for(let i=3;i>=0;i--){const y=-190+i*96,w=62+i*31,p=new Path2D();p.moveTo(0,y-46);p.lineTo(w,y+108);for(let k=0;k<6;k++)p.lineTo(w-(k+.5)*w/3,y+(k%2?108:122));p.lineTo(-w,y+108);p.closePath();ink(q,p,i%2?'#3a9a58':'#2f8450',{lw:6,s:13});for(let k=0;k<5;k++)inkLine(q,line([-w*.5+k*w*.25,y+60+k%2*16],[-w*.5+k*w*.25-6,y+76+k%2*16]),2,'#164a30');}ink(q,starP(0,-238,25,11,5,-1.57,2),'#ffd42e',{lw:4.5,s:4});
      for(const[x,y,k]of[[-34,-120,0],[30,-90,1],[-62,-14,2],[18,0,0],[70,30,1],[-84,92,1],[-22,96,3],[52,118,2],[106,140,0],[-112,176,2],[4,176,1]]){if(k===3){ink(q,ellP(x,y,17),'#fff6e4',{lw:4,s:5});ink(q,ellP(x+2,y+1,7),'#3c9ad6',{lw:2.4,s:0,hi:0});q.fillStyle=INKC;ell(q,x+2,y+1,3,3);q.fill();}else ink(q,ellP(x,y,12),['#d1303f','#ffd42e','#5ac8ff'][k],{lw:4,s:4});}});
    for(let k=0;k<6;k++)if(Math.sin(T*1.6+k*1.7)>0){g.fillStyle='rgba(255,243,160,.35)';const x=390+[-50,44,-90,76,-10,24][k],y=360+[-60,-30,60,84,132,-140][k];ell(g,x,y,13,13);g.fill();g.fillStyle='#fff3a0';ell(g,x,y,6,6);g.fill();}
    // fjernsynet viser ... jer
    wsh(g,rrP(902,250,214,190,12));ink(g,rrP(902,250,214,190,12),'#94603a',{lw:7,s:8});for(const y of[402,418])inkLine(g,line([912,y],[1060,y+2]),1.6);ink(g,rrP(918,266,146,122,16),'#101018',{lw:5,s:0,hi:0});for(const y of[292,326])ink(g,ellP(1090,y,11),'#e8d9b0',{lw:4,s:4});for(let i=0;i<4;i++)inkLine(g,line([1078,356+i*11],[1102,356+i*11]),3);inkLine(g,line([1000,250],[958,176]),4);inkLine(g,line([1016,250],[1064,182]),4);
    if(typeof cv!=='undefined'){g.save();g.beginPath();g.roundRect(921,269,140,116,13);g.clip();const h=I.vh-I.area.t-I.area.b,aw=Math.min(I.vw,h*1.2),ah=aw/1.2;try{g.drawImage(cv,(I.vw-aw)/2*I.dpr,(I.area.t+(h-ah)*.6)*I.dpr,aw*I.dpr,ah*I.dpr,921,269,140,116);}catch(e){}g.fillStyle='rgba(120,190,255,.16)';g.fillRect(921,269,140,116);g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(930,269);g.lineTo(980,269);g.lineTo(934,340);g.lineTo(921,340);g.lineTo(921,276);g.fill();g.restore();}
    family(g,I,n);},
  over(g,I){const n=I.st.wd.n||0;if(n<3)return;const T=I.T,a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh-I.area.b),z=1/I.cam.z; // nu sidder de lige foran
    for(let k=0;k<4;k++)person(g,a.x+(b.x-a.x)*(.1+k*.27),b.y+(18-(k%2)*8)*z,1.02*z,[0,1,3,4][k],T,2);},
  screen(g,I){vhsScreen(g,I);},
  pot(g,kind,o,I){drawPot(g,kind,o);const d=dirOf(o),q=sw((I?I.T:0)+(o.side||0),2,3);g.save();g.translate(0,-48);ink(g,P2(`M-17 0Q-12 -26 ${-d*4} -30Q${-d*20} -34 ${-d*31} ${-14+q}Q${-d*22} -20 ${-d*14} -14Q${d*10} -20 17 0Z`),'#d8303c',{lw:3.4,s:4});ink(g,ellP(-d*31,-11+q,6),'#fffdf2',{lw:3,s:3});ink(g,rrP(-20,-5,40,10,5),'#fffdf2',{lw:3.4,s:3});g.restore();},
  ammo(g,o,I){if(o.k!=='te')return false;ink(g,rrP(-12,-12,24,24,3),'#2f9a65',{lw:3.4,s:5});g.fillStyle='#ffd42e';g.fillRect(-3,-12,6,24);g.fillRect(-12,-3,24,6);ink(g,P2('M0 -12Q-12 -24 -13 -13ZM0 -12Q12 -24 13 -13Z'),'#ffd42e',{lw:2.8,s:0});inkLine(g,rrP(-12,-12,24,24,3),2.6);return true;},
  onEvent(e){if(e.k==='b_vhs')S.vb=T;if(e.k==='b_klip'&&typeof Cake!=='undefined')cake=new Cake(V.st);},
  trans(g,f,I,snap){const{vw,vh,T}=I;g.fillStyle='#0a0a12';if(f<.42){g.fillRect(0,0,vw,vh);const q=1-ease(f/.42),h=Math.max(4,vh*q),n=16;for(let i=0;i<n;i++){const o=(1-q)*boil(T*2,i,70);g.drawImage(snap,0,i*snap.height/n,snap.width,snap.height/n,o,vh/2-h/2+i*h/n,vw,h/n+1);}g.fillStyle='rgba(255,255,255,'+(1-q)*.7+')';g.fillRect(0,vh/2-h/2,vw,h);}
    else{const q=ease((f-.42)/.58);g.globalAlpha=1-q*q;noiseFill(g,I,0,0,vw,vh);g.globalAlpha=1;g.fillStyle='#1a2fd0';const h=vh*(1-q);g.fillRect(0,0,vw,h*.5);g.fillRect(0,vh-h*.5,vw,h*.5);if(f<.75)label(g,'PLAY',24,I.area.t+40,30,'#fff','left','700 30px ui-monospace,Menlo,Consolas,monospace');}}
};
function noiseFill(g,I,x,y,w,h){if(!S.no){const c=S.no=document.createElement('canvas');c.width=c.height=160;const q=c.getContext('2d'),d=q.createImageData(160,160);for(let i=0;i<160*160;i++){const v=Math.random();d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v<.5?20:v*255;d.data[i*4+3]=255;}q.putImageData(d,0,0);S.nop=g.createPattern(c,'repeat');}g.save();const k=I.calm?0:Math.floor(I.T*12),a=(k*53%160)*2,b=(k*97%160)*2;g.translate(-a,-b);g.scale(2,2);g.fillStyle=S.nop;g.fillRect((x+a)/2,(y+b)/2,w/2,h/2);g.restore();}
// 0 far, 1 mor, 2 DEN FORKERTE, 3 mormor, 4 onkel. mode 2 = alle stirrer
function person(g,x,y,s,k,T,mode){g.save();g.translate(x,y);g.scale(s,s);const c='#3a2846',o={lw:5,s:6,light:'#8a6a96',hi:2};
  if(k!==2){ink(g,P2('M-54 90Q-60 6 -22 -8H22Q60 6 54 90Z'),c,o);g.fillStyle='#2a1c33';g.fillRect(-10,-26,20,24);ink(g,ellP(0,-48,25,29),c,o);
    if(k===0){ink(g,P2('M-29 -58Q-28 -84 0 -84Q28 -84 29 -58Z'),c,o);ink(g,P2('M20 -34L44 -30V-42H54V-22Q38 -16 20 -26Z'),c,{lw:4,s:3});}
    if(k===1)ink(g,blobP([[-30,-30],[-42,-52],[-30,-80],[0,-90],[30,-80],[42,-52],[30,-30],[22,-60],[0,-70],[-22,-60]]),c,o);
    if(k===3){ink(g,ellP(0,-86,15,13),c,o);inkLine(g,ellP(-9,-48,8),2.4,'#8a6a96');inkLine(g,ellP(9,-48,8),2.4,'#8a6a96');}
    if(k===4)ink(g,P2('M-20 -70L4 -122L20 -70Z'),'#8a3a5a',{lw:5,s:6});
    if(mode>=2)for(const e of[-9,9]){g.fillStyle='#fff';ell(g,e,-48,3.6,3.6);g.fill();}}
  else{const a=mode>=1?1:0,nk=a?70:14,b='#1c1026';ink(g,P2('M-46 90Q-52 8 -14 -6H14Q52 8 46 90Z'),b,o);for(const s2 of[-1,1]){const p=P2(`M${s2*40} 20Q${s2*(70+a*20)} 40 ${s2*(58+a*18)} 96`);inkLine(g,p,15);inkLine(g,p,10,b);}ink(g,P2(`M-8 0Q${-14+sw(T,.9,3)} ${-nk*.6} -8 ${-nk-18}H9Q${3+sw(T,.9,3)} ${-nk*.6} 9 0Z`),b,{lw:5,s:4});
    g.translate(0,-nk-42);g.rotate(a?1.15+sw(T,.6,.06):.16);wrongFace(g,1,T,a);}
  g.restore();}
function wrongFace(g,s,T,a){g.save();g.scale(s,s);ink(g,P2('M-24 -10Q-26 -40 0 -40Q26 -40 24 -10Q24 34 0 40Q-24 34 -24 -10Z'),a?'#e9e4da':'#1c1026',{lw:5,s:7,light:a?'#fff':'#8a6a96',hi:2});if(a){for(const e of[-1,1]){g.fillStyle=INKC;ell(g,e*10,-10,7,9);g.fill();g.fillStyle='#fff';ell(g,e*10,-10,1.9,1.9);g.fill();}ink(g,P2('M-19 9Q0 20 19 9Q15 34 0 34Q-15 34 -19 9Z'),INKC,{lw:2.4,s:0,hi:0});for(let i=0;i<7;i++){g.fillStyle='#fffdf2';g.fillRect(-15+i*4.4,13+(i%6?2:0),3.6,7);}}g.restore();}
function family(g,I,n){const T=I.T;S.fn=(S.fn??n)>n?n:(S.fn??n);if(S.fn<n&&(S.vb===undefined||T-S.vb>.18||T<S.vb))S.fn=n;const m=S.fn;if(m>=3){sofa(g);return;}const s=[.86,1.12,1.42][m],y=[352,372,398][m];g.save();g.translate(700,y);g.scale(s,s);
  spr(g,'vsofa',0,30,620,230,q=>{q.fillStyle='rgba(24,10,40,.3)';q.fillRect(-215,-50,520,130);ink(q,rrP(-250,-70,500,150,26),'#94703a',{lw:7,s:10});for(const x of[-84,84])inkLine(q,line([x,-62],[x,60]),3);for(const x of[-150,0,150])ink(q,ellP(x,-10,5),'#5a4220',{lw:3,s:0});});
  const X=[-178,-92,0,92,178];for(const k of[0,1,3,4])person(g,X[k],-26+sw(T+k*3,1,.8),.86,k,T,0);if(m<2)person(g,0,-30,.88,2,T,m);else person(g,0,-60,1.06,2,T,1);
  for(const e of[-1,1])ink(g,rrP(e*262-30,-30,60,140,22),'#a9824a',{lw:7,s:8});g.restore();}
function sofa(g){g.save();g.translate(700,430);ink(g,rrP(-250,-90,500,190,26),'#94703a',{lw:7,s:10});for(const x of[-84,84])inkLine(g,line([x,-82],[x,60]),3);for(const x of[-178,-92,92,178])patch(g,ellP(x,-30,34,22),'#73552a',INKC,2);ink(g,ellP(0,-30,40,30),'#17100a',{lw:4,s:0,hi:0});g.restore();}
function vhsScreen(g,I){const{vw,vh,T,dpr}=I,st=I.st,n=st.wd.n||0,o=proj(I,'b_rew'),rw=o?clamp(Math.min(o.age/14,(128-o.age)/16),0,1):0,calm=I.calm,C=g.canvas;
  // n=3: den forkerte har forladt sofaen. Den står her, på din side af glasset
  if(n>=3&&!o){const u=(T*.13)%1,q=clamp(u*4-.2,0,1)*clamp((1-u)*4,0,1);if(q>0){g.save();g.globalAlpha=.36*q;const h=vh-I.area.t-I.area.b;g.translate(vw*.5+sw(T,.5,6),I.area.t+h*.3);g.rotate(.12);wrongFace(g,Math.min(vw/62,h/110),T,1);g.restore();}}
  g.save();g.globalAlpha=.2;g.drawImage(C,5*dpr,0,C.width-5*dpr,C.height,0,0,vw-5,vh);g.restore();
  g.save();g.globalAlpha=rw>0?.24:.13;g.fillStyle=rw>0?'#3a5fc0':'#7fa8b8';g.fillRect(0,0,vw,vh);g.restore();
  const slice=(y,h,dx)=>{y=Math.max(0,Math.floor(y));h=Math.min(Math.floor(h),vh-y-1);if(h>0)g.drawImage(C,0,y*dpr,C.width,h*dpr,dx,y,vw,h);};
  if(!calm){const y=((T*46)%(vh*1.5))-60;for(let i=0;i<5;i++)slice(y+i*9,9,Math.sin(T*14+i*1.6)*(12-Math.abs(i-2)*4));g.globalAlpha=.4;noiseFill(g,I,0,y+18,vw,5);g.globalAlpha=1;}
  slice(vh-I.area.b-16,16,Math.sin(T*3)*9+12);
  if(rw>0){const N=calm?0:13;for(let i=0;i<N;i++)slice(i*vh/N,vh/N,Math.sin(T*8+i*1.9)*30*rw+boil(T*.8,i,16*rw));g.globalAlpha=.9*rw;for(let i=0;i<4;i++){const y=vh-((T*620+i*vh/4)%vh);noiseFill(g,I,0,y,vw,16+i*7);}g.globalAlpha=1;}
  g.save();const p=tilePat(g,'scan',4,4,q=>{q.fillStyle='rgba(10,6,20,.24)';q.fillRect(0,0,4,1.6);});g.scale(.5,.5);g.fillStyle=p;g.fillRect(0,0,vw*2,vh*2);g.restore();
  if(S.vb!==undefined&&T-S.vb<.3&&T>=S.vb){g.globalAlpha=.85;noiseFill(g,I,0,0,vw,vh);g.globalAlpha=1;}
  const tx=(t,x,y,al='left',c='#fff',s=21)=>{g.font='700 '+s+'px ui-monospace,Menlo,Consolas,monospace';g.textAlign=al;g.fillStyle='#000';g.fillText(t,x+2,y+2);g.fillStyle=c;g.fillText(t,x,y);},t0=I.area.t+30;
  if(o){const k=Math.max(0,14-Math.floor(o.age/8));tx('◀◀ REW',16,t0,'left','#fff',26);tx('-0:'+String(k).padStart(2,'0'),16,t0+32,'left','#fff',26);}
  else{tx(I.ui==='aim'?'▶ PLAY':'● REC',16,t0);const l=2-n%2;tx(l===1?'SPOLER EFTER SKUD':'SPOLER OM 2 SKUD',16,t0+28,'left',l===1?'#ffe14a':'#fff',vw<500?17:21);}
  const by=vh-I.area.b-28;tx('24. DEC 1987',16,by);tx('19:0'+(4+n)+':'+String(Math.floor(T%60)).padStart(2,'0'),vw-16,by,'right');
}
PROJ.b_ryk={step(w,o){if(o.age===8){w.em('b_vhs',{});w.sfx('b_stat');}if(o.age===12)w.st.wd.n++;if(o.age>44)w.kill(o);}};
PROJ.b_rew={step(w,o){const s=w.st,d=s.wd,by=d.n>=3;if(o.age===1){w.sfx('b_rew');o.a=s.pl.map(p=>[p.x,p.y]);w.em('toast',{t:by?'Båndet kludrer!':'Spoler tilbage ...',big:1});}
    if(o.age===50){ // hullerne lukker sig: samme terræn som ved sidste mærke på båndet
      s.ops=s.ops.slice(0,d.c);w.mask=w.map.mask.slice();for(const q of s.ops)stamp(w.mask,q);for(const c of s.crates){let k=0;while(w.solid(c.x,c.y)&&k++<200)c.y--;}w.em('b_klip',{});}
    if(o.age>=8&&o.age<=96)s.pl.forEach((p,i)=>{const f=smooth(clamp((o.age-14)/72,0,1)),t=d.p[by?1-i:i],y=Math.min(o.a[i][1]+(t[1]-o.a[i][1])*f,s.coffee-20);p.x=o.a[i][0]+(t[0]-o.a[i][0])*f;p.y=y-dsin(PI*f)*(by?(i?190:90):46);p.vx=0;p.vy=0;p.air=true;
      if(o.age===96){p.x=t[0];p.y=t[1];p.air=false;if(by)p.ang=180-p.ang;const back=Math.floor((d.p[i][2]-p.hp)/2);if(back>0)w.heal(i,back);}});
    if(o.age===96&&by)w.say(700,300,'BYTTET!','#ffe14a');
    if(o.age>=128){d.n++;Object.assign(d,snap(s));w.em('b_vhs',{});w.kill(o);}}};
SFX.b_rew=({tone,noise})=>{tone(320,1500,.5,.09,'sawtooth');tone(1500,1900,1.1,.07,'sawtooth',.5);for(let i=0;i<16;i++)noise(.05,.14,3800+(i%3)*700,2400,i*.1,'bandpass');tone(900,80,.25,.2,'square',1.7);};
SFX.b_stat=({noise})=>{noise(.3,.3,8000,5000,0,'highpass');noise(.3,.2,1800,900);};
}
}
