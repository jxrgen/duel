// ===== VERDENER A: film, pirat, kontor, arkade =====
{
// ---------- fælles regelhjælp (deterministisk) ----------
const WA=['film','pirat','kontor','arkade'];
// verdenens egen skade: kan aldrig slå ihjel
const sk=(w,i,d)=>{const p=w.st.pl[i];d=Math.min(d,p.hp-1);if(d>0)w.hurt(i,d,-1);};
const bland=(w,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(w.st)*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
const maerker=w=>w.st.pl.map(p=>Math.round(clamp(p.x+(rnd(w.st)*2-1)*45,200,1200)));
// efter spillerens eget skud må verdenen ikke drukne nogen: fisk dem op
const red=w=>{if(w.phase!=='world')return;w.st.pl.forEach(p=>{if(p.hp<=0||p.y<w.st.coffee-2)return;for(let d=0;d<900;d+=10)for(const s of [1,-1]){const x=p.x+(p.x<700?s:-s)*d;if(x<185||x>1215)continue;const y=w.topAt(x);if(y<w.st.coffee-40){w.em('poof',{x:p.x,y:p.y});p.x=x;p.y=y-2;p.vx=0;p.vy=0;p.air=true;w.say(x,y-70,'Reddet!','#ffe07a');return;}}});};
const paa=(o,k)=>o.k===k;

// ---------- fælles tegnehjælp ----------
let F={};const FT=()=>typeof T==='undefined'?0:T;
const tx=(g,t,x,y,s,c,o={})=>{g.save();g.font=(o.w||900)+' '+s+'px '+(o.f||'Figtree,sans-serif');if(o.f==='S')g.font=s+'px Shrikhand,serif';g.textAlign=o.a||'center';g.textBaseline='middle';if(o.max){while(g.measureText(t).width>o.max&&s>8){s-=1;g.font=o.f==='S'?s+'px Shrikhand,serif':(o.w||900)+' '+s+'px '+(o.f||'Figtree,sans-serif');}}if(o.st){g.lineJoin='round';g.strokeStyle=o.st;g.lineWidth=o.sw||6;g.strokeText(t,x,y);}g.fillStyle=c;g.fillText(t,x,y);g.restore();};
// baggrund: males én gang i 1000x700 og strækkes ud over skærmen, let parallakse
const bgs={};
const bag=(g,I,key,draw)=>{const s=Math.max((I.vw+90)/1000,(I.vh-I.area.b+30)/640),q=Math.min(2,I.dpr)*s,k=key+Math.round(q*50);if(bgs.k!==k){const c=document.createElement('canvas');c.width=1000*q;c.height=700*q;const d=c.getContext('2d');d.scale(q,q);draw(d);bgs.k=k;bgs.c=c;}
  const px=clamp((700-I.cam.x)*.05,-40,40);g.drawImage(bgs.c,I.vw/2-500*s+px,0,1000*s,700*s);const e=700*s;if(e<I.vh){g.fillStyle='#14101c';g.fillRect(0,e,I.vw,I.vh-e);}};
// figuren bagved: følger kameraet lidt og dukker ned i billedet på lave skærme
const figur=(g,I,top,mx=190)=>{const vt=I.toWorld(0,I.area.t).y;g.translate((I.cam.x-700)*.18,clamp(vt+16-top,0,mx));};
const kig=I=>{const o=I.V.pr.find(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&!PROJ[q.k])||(I.aim&&I.ui==='aim'?I.st.pl[I.st.who]:null);const tx=o?clamp((o.x-700)/420,-1,1):Math.sin(I.T*.4)*.6,ty=o?clamp((o.y-260)/330,-1,1):.3;const k=Math.min(1,I.dt*7);F.kx=(F.kx||0)+(tx-(F.kx||0))*k;F.ky=(F.ky||0)+(ty-(F.ky||0))*k;return[F.kx,F.ky];};
// erstat kagelysene med noget andet
const lys=(g,I,h,fn)=>{for(const c of I.V.map.candles)if(I.V.solid(c.x,c.y-c.h+3)&&I.V.solid(c.x,c.y-12)){g.save();g.translate(c.x,c.y);fn(g,c,h);g.restore();}};
const retning=o=>Math.cos(rad(o.ang))>=0?1:-1;
const revner=(g,path,hp,c)=>{const n=Math.round((1-hp)*8.4);if(!n)return;g.save();g.clip(path);g.translate(0,-24);g.strokeStyle=c||INKC;g.lineWidth=2;for(let i=0;i<n&&i<CR.length;i++){g.beginPath();CR[i].forEach(q=>g.lineTo(q[0],q[1]));g.stroke();}g.restore();};
const strik=(g,o,y=-13,w=23)=>{if(!(o.cosy>13))return;const c=SIDE[o.side===1?1:0];ink(g,rrP(-w,y,w*2,8,4),c,{lw:2.4,s:3,hi:1.4});ink(g,rrP(w*.35,y+4,8,14,3),c,{lw:2.4,s:3,hi:0});};
const HUDC=['#fdfaf2','#a3172f','#d9793c','#38463f','#1ab5b0','#cfd6da'],KN=['kamille','earl','kurt','matcha','chai','tove'];
const kf=k=>HUDC[Math.max(0,KN.indexOf(k))];
// tilspidset fangarm langs punkter
const arm=(pts,w0,w1)=>{const L=[],R=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(n-1);L.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);R.unshift([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]);}return polyP(L.concat(R));};
const bez=(a,b,c,d,n=18)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]);}return o;};
const baand=(g,top,d0,d1,col,line,am=5,fr=.03,ph=0)=>{ // bånd der følger terrænets overflade
  const p=new Path2D();let on=false;for(let i=0;i<GW;i+=3){if(top[i]>9000)continue;const x=i*2+1,y=top[i]+d0+Math.sin(x*fr+ph)*am;on?p.lineTo(x,y):p.moveTo(x,y);on=true;}for(let i=GW-1;i>=0;i-=3){if(top[i]>9000)continue;const x=i*2+1;p.lineTo(x,top[i]+d1+Math.sin(x*fr*.8+ph+1.7)*am);}p.closePath();g.fillStyle=col;g.fill(p);if(line){g.strokeStyle=line;g.lineWidth=2;g.stroke(p);}};
const konturTop=(g,top,path,w=9)=>{path(0);g.strokeStyle=INKC;g.lineWidth=w;g.lineJoin='round';g.stroke();};
const skaerm=(I,x,y)=>{const o=I.toWorld(0,0);return[(x-o.x)*I.cam.z,(y-o.y)*I.cam.z];};
const varselring=(g,I,x,c,t)=>{const y=Math.min(I.V.topAt(x),I.st.coffee),z=1/I.cam.z,b=Math.sin(I.T*4)*4;g.save();g.translate(x,y);g.fillStyle='rgba(20,8,16,.55)';ell(g,0,2,58,10);g.fill();g.strokeStyle=c;g.lineWidth=4;g.setLineDash([12,8]);ell(g,0,2,58,10);g.stroke();g.setLineDash([]);g.translate(0,18+30*z+b);g.scale(z,z);ink(g,polyP([[-17,-16],[17,-16],[0,-38]]),c,{lw:2.5,s:4});if(t){ink(g,rrP(-34,-15,68,22,5),'#14203f',{lw:2.5,s:0,hi:0});tx(g,t,0,-3,15,'#fff');}g.restore();};

// ================================================================ FILM
const KORT=['»Åh ve! Min hank!«','»Slyngel! De ramte min tud!«','»Himmel! Jeg lækker!«','»Tag hende! Hun har min sukkerskål!«','»Det gør ondt i hele stellet!«','»Moder! Jeg er blevet til skår!«','»Skurk! Dette var arvegods!«'];
const KLIP={byt:'Klippefejl! De to stjerner har byttet plads.',taerte:'Uden nogen grund: LAGKAGE.',klaver:'Imens, tre etager oppe: et klaver.',bag:'Rullen kører baglæns. Halvdelen er ikke sket.'};
PROJ.filmcut={step(w,o){const s=w.st;
    if(o.age===42)w.em('filmkort',{t:KLIP[o.t]});
    if(o.t==='byt'&&o.age===82){const a=s.pl[0],b=s.pl[1];for(const k of ['x','y']){const q=a[k];a[k]=b[k];b[k]=q;}for(const p of s.pl){p.ang=180-p.ang;p.vx=0;p.vy=0;}w.sfx('filmklip');}
    if(o.t==='taerte'&&o.age===150){s.pl.forEach((p,i)=>{if(p.hp<=0)return;sk(w,i,6);w.em('puff',{x:p.x,y:p.y-28,n:22,col:['#fff','#e8e2d4'],sp:190,o:{r:6}});w.em('filmfjaes',{i});});w.sfx('filmsplat');}
    if(o.t==='klaver'&&o.age===150){const y=Math.min(w.topAt(o.x),s.coffee);w.op(0,o.x,y+6,46);w.em('boom',{x:o.x,y,r:60,look:'klaver'});w.sfx('filmklaver');w.say(o.x,y-60,'PLONK!','#fff');s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<85&&Math.abs(p.y-y)<110){sk(w,i,10);w.knock(i,p.x<700?60:-60,-150);}});}
    if(o.t==='bag'&&o.age===130){s.pl.forEach((p,i)=>{const d=Math.floor((o.h[i]-p.hp)/2);if(d>0)w.heal(i,Math.min(12,d));});w.sfx('filmbag');}
    if(o.age>(o.t==='byt'?96:o.t==='klaver'?195:172))w.kill(o);},
  draw(g,o,I){if(o.t==='taerte'&&o.age>118&&o.age<151)I.st.pl.forEach((p,i)=>{const f=(o.age-118)/32,x=p.x+(1-f)*(p.x<700?430:-430),y=p.y-28-Math.sin(f*Math.PI)*120;g.save();g.translate(x,y);g.rotate(f*9);taerte(g);g.restore();});
    if(o.t==='klaver'&&o.age>104){const y=o.gy??=Math.min(I.V.topAt(o.x),I.st.coffee),f=clamp((o.age-104)/46,0,1),yy=y-(1-f*f)*900;g.fillStyle='rgba(0,0,0,.4)';ell(g,o.x,y,20+f*60,8);g.fill();g.save();g.translate(o.x,yy+(o.age>150?(o.age-150)*2.4:0));g.rotate(o.age>150?.35:Math.sin(o.age*.1)*.08);if(o.age<172)klaver(g);g.restore();}}};
const taerte=g=>{ink(g,polyP([[-24,2],[24,2],[17,14],[-17,14]]),'#a8a090',{lw:3,s:5});ink(g,blobP([[-24,3],[-22,-12],[-8,-14],[0,-24],[9,-14],[22,-12],[24,3]]),'#fff',{lw:3,s:6,mid:true});};
const klaver=g=>spr(g,'wa_klaver',0,-60,190,170,g=>{ink(g,rrP(-80,-62,160,118,6),'#4a4642',{lw:5,s:26,mid:true});ink(g,polyP([[-80,-4],[80,-4],[88,16],[-88,16]]),'#f4f0e6',{lw:4,s:5});for(let i=-7;i<8;i++){inkLine(g,polyP([[i*11,-4],[i*11.8,16]],false),2);if((i+20)%7!==2&&(i+20)%7!==6){g.fillStyle=INKC;g.fillRect(i*11+4,-4,6,11);}}ink(g,rrP(-64,-50,128,34,3),'#8c867c',{lw:3,s:7});for(const x of [-74,62])ink(g,rrP(x,56,14,20,2),'#2e2b28',{lw:3,s:4});});
WORLDS.film={n:'Stumfilmen',d:'Filmen hopper: Skud springer frem i luften, og hver tur klippes noget om.',tier:1,turns:4,noCat:true,
  help:'Der mangler billeder i filmen, så et skud pludselig springer et stykke frem. Hullet i sigtelinjen viser hvor. Efter hver tur klipper direktøren noget om: Stjernerne bytter plads, der flyver lagkager, eller filmen kører baglæns.',
  rules:{enter(w){const s=w.st;s.wd={n:0,j:12+Math.floor(rnd(s)*12),plan:bland(w,['byt','taerte','klaver','bag']),hp:s.pl.map(p=>p.hp)};},
    pro(w,o){const j=w.st.wd.j;if(o.age===j||o.age===j+38){const x=o.x,y=o.y;o.x+=o.vx*.3;o.y+=o.vy*.3;if(!o.probe){w.em('filmhop',{x,y,x2:o.x,y2:o.y});w.sfx('filmklip');}}},
    tick:red,
    after(w){const s=w.st,d=s.wd,t=d.plan[d.n%4];d.n++;w.pr.push({k:'filmcut',t,h:d.hp,own:-1,x:t==='klaver'?Math.round(700+(rnd(s)*2-1)*230):700,y:330,age:0});d.j=12+Math.floor(rnd(s)*12);},
    leave(w){}},
  pal:{wall:'#8f8f8f',mot:'#777',ice:'#f1f1f1',ice2:'#fff',lay:[['#bdbdbd',50],['#777',10],['#d8d8d8',44]],sp:['#111','#eee'],liq:{a:'#3b3b3b',b:'rgba(24,24,24,.9)',c:'#0c0c0c',line:'#e8e8e8'}},
  cake(g,{top,R,path}){path(0);g.clip();g.fillStyle='#8d8a84';g.fillRect(0,0,W,H);
    // terrænet er stablede filmstrimler
    let y=250,k=0;while(y<H+20){const h=74,off=R()*90;g.fillStyle='#1e1c1b';g.fillRect(0,y,W,h);for(let x=-off;x<W;x+=22){g.fillStyle='#e9e4d8';g.beginPath();g.roundRect(x,y+5,11,8,2);g.roundRect(x,y+h-13,11,8,2);g.fill();}
      for(let x=-off;x<W;x+=104){const c=['#d9d4c8','#bdb8ac','#a6a196'][Math.floor(R()*3)];g.save();g.beginPath();g.rect(x+4,y+18,96,h-36);g.clip();g.fillStyle=c;g.fillRect(x,y,110,h);g.fillStyle='rgba(20,18,16,.28)';g.beginPath();g.moveTo(x+60,y);g.lineTo(x+110,y);g.lineTo(x+110,y+h);g.lineTo(x+30,y+h);g.fill();g.translate(x+52,y+h/2);const m=Math.floor(R()*5);g.fillStyle='#24211f';
        if(m===0){ell(g,0,4,15,12);g.fill();g.fillRect(-3,-16,6,8);g.fillStyle='#fff';ell(g,-5,2,3,4);g.fill();ell(g,5,2,3,4);g.fill();}else if(m===1){g.font='26px Shrikhand,serif';g.textAlign='center';g.fillText(['3','2','1','FIN'][Math.floor(R()*4)],0,9);}else if(m===2){for(let q=0;q<3;q++)g.fillRect(-34+q*24,-14+q*6,14,40);}else if(m===3){ell(g,0,0,13,13);g.fill();g.fillStyle=c;ell(g,5,-4,11,11);g.fill();}else{g.lineWidth=5;g.strokeStyle='#24211f';g.beginPath();g.moveTo(-26,2);g.quadraticCurveTo(-12,14,0,0);g.quadraticCurveTo(12,14,26,2);g.stroke();}g.restore();}
      g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y+1,W,2);y+=h;k++;}
    // scenegulv
    baand(g,top,8,44,'rgba(10,8,8,.45)',null,3,.02);baand(g,top,-14,27,'#d6cfbf',INKC,0,.02);baand(g,top,17,28,'#8a8378',INKC,0,.02);
    g.strokeStyle=INKC;g.lineWidth=2.4;for(let x=176;x<1230;x+=44+R()*16){const t=top[Math.floor(x/2)];if(t>9000)continue;g.beginPath();g.moveTo(x,t);g.lineTo(x-7,t+18);g.stroke();g.fillStyle=INKC;ell(g,x+7,t+8,1.8,1.8);g.fill();}
    konturTop(g,top,path);},
  wall(g,I){bag(g,I,'film',g=>{g.fillStyle='#cfcabd';g.fillRect(0,0,1000,700);
      const R=lrand(9);for(let i=0;i<5;i++){g.fillStyle=i%2?'#dcd7ca':'#beb9ac';g.beginPath();g.moveTo(500,760);const a=-2.7+i*.52;g.lineTo(500+Math.cos(a)*1200,760+Math.sin(a)*1200);g.lineTo(500+Math.cos(a+.24)*1200,760+Math.sin(a+.24)*1200);g.fill();}
      // månen, som ikke er venlig
      ink(g,ellP(655,138,74),'#f3eee0',{lw:4,s:24,mid:true});g.save();g.translate(655,138);inkLine(g,P2('M-48 -22L-14 -8M12 -10L44 -26'),6);for(const s of[-1,1]){g.fillStyle=INKC;ell(g,s*26-6,2,7,9);g.fill();}inkLine(g,P2('M-8 6L-18 24L-4 26M-34 42Q0 28 32 44M-20 38L-18 46M0 35L0 44M18 38L16 47'),4);g.restore();
      for(const[x,y,s]of[[180,110,1],[420,70,.8],[880,220,1.1],[330,235,.7]])patch(g,blobP([[x-80*s,y+14*s],[x-50*s,y-16*s],[x,y-30*s],[x+50*s,y-14*s],[x+90*s,y+12*s],[x+30*s,y+22*s],[x-30*s,y+20*s]]),'#e6e1d4','#5d5952',2);
      // skæve huse: jo tættere på, jo mørkere
      for(const[n,b,c,lw]of[[9,330,'#aaa59a',2],[7,430,'#8b867b',3]])for(let i=-1;i<n;i++){const w=1000/n,x=i*w+R()*30,h=130+R()*130,l=(R()-.5)*60,p=polyP([[x,760],[x+l,b+260-h],[x+w*.45+l*1.4,b+190-h],[x+w*.95+l,b+275-h],[x+w*.9,760]]);ink(g,p,c,{lw,s:w*.3,hi:0,dark:shade(c,-.22)});
        for(let q=0;q<5;q++){const wx=x+l*.7+w*(.16+(q%2)*.36),wy=b+300-h+Math.floor(q/2)*56;ink(g,polyP([[wx,wy],[wx+20,wy-6],[wx+24,wy+26],[wx+3,wy+30]]),q%3===1?'#f3eee0':'#2b2826',{lw:lw,s:0,hi:0});inkLine(g,polyP([[wx+11,wy-3],[wx+13,wy+28]],false),1.6);}}
      // sceneTæppe
      for(const s of[0,1]){g.save();if(s){g.translate(1000,0);g.scale(-1,1);}ink(g,P2('M-20 -20H230Q190 160 90 250Q70 420 110 720H-20Z'),'#4a4642',{lw:5,s:22,hi:3});inkLine(g,P2('M40 -10Q50 260 30 700M95 -10Q100 160 62 260M160 -10Q140 130 80 230'),4);g.restore();}
      ink(g,P2('M-10 -10H1010V34Q960 66 915 36Q870 68 825 36Q780 68 735 36Q690 68 645 36Q600 68 555 36Q510 68 465 36Q420 68 375 36Q330 68 285 36Q240 68 195 36Q150 68 105 36Q60 68 10 36L-10 36Z'),'#3a3633',{lw:4,s:9});});},
  back(g,I){const t=I.T,[kx,ky]=kig(I);figur(g,I,-60);const v=I.V.pr.find(o=>o.k==='filmcut'),raab=v?1:0;g.translate(700,250);
    // kamera på stativ med håndsving
    g.save();g.translate(238,40);inkLine(g,P2('M0 60L-60 330M0 60L66 330M0 60V330'),13);inkLine(g,P2('M0 60L-60 330M0 60L66 330M0 60V330'),6,'#8a8378');for(const x of[-34,38]){g.save();g.translate(x,-74);g.rotate(t*(x<0?1.4:1.4));spr(g,'wa_spole',0,0,100,100,g=>{ink(g,ellP(0,0,42),'#6f6a62',{lw:5,s:14,mid:true});for(let i=0;i<5;i++)ink(g,ellP(Math.cos(i*1.257)*24,Math.sin(i*1.257)*24,8),'#1d1a19',{lw:3,s:0,hi:0});});g.restore();}
    ink(g,rrP(-58,-34,116,92,8),'#4b4743',{lw:5,s:26,mid:true});ink(g,polyP([[-58,-10],[-104,-26],[-104,46],[-58,30]]),'#33302d',{lw:5,s:14});ink(g,ellP(-102,10,9,32),'#dcd7ca',{lw:4,s:6});const hx=64+Math.cos(t*5)*28,hy=12+Math.sin(t*5)*28;inkLine(g,polyP([[60,12],[hx,hy]],false),10);ink(g,ellP(hx,hy,13),'#f3eee0',{lw:4,s:6});g.restore();
    // direktøren
    spr(g,'wa_dir',0,60,620,660,g=>{ink(g,P2('M-230 330Q-240 120 -120 96L-60 70H60L120 96Q240 120 230 330Z'),'#47433f',{lw:6,s:64,mid:true,hi:5});ink(g,P2('M-66 74L0 180L66 74L40 62H-40Z'),'#e9e4d8',{lw:5,s:16});inkLine(g,P2('M-70 78L-28 190L0 330M70 78L28 190L0 330M-130 330L-140 200M136 330L148 210'),5);ink(g,blobP([[-34,92],[0,104],[34,92],[38,126],[0,114],[-38,126]]),'#2a2725',{lw:4,s:6});
      ink(g,P2('M-104 -60Q-112 -150 0 -154Q112 -150 104 -60Q100 40 52 82Q0 108 -52 82Q-100 40 -104 -60Z'),'#ece6d8',{lw:6,s:52,mid:true,hi:5});for(const s of[-1,1])ink(g,ellP(s*106,-26,17,27),'#d9d3c4',{lw:5,s:8});
      ink(g,P2('M-114 -92Q-150 -190 -10 -208Q150 -212 134 -96Q60 -122 -114 -92Z'),'#33302d',{lw:6,s:38,mid:true});inkLine(g,P2('M10 -208Q14 -226 26 -230'),8);
      inkLine(g,P2('M-64 26Q-80 44 -74 62M66 28Q84 44 76 64M-34 74Q0 84 34 74'),4);});
    // øjne, monokel, overskæg
    for(const s of[-1,1]){const x=s*42,y=-32;ink(g,ellP(x,y,27,s>0?27:20),'#fff',{lw:5,s:7});g.fillStyle=INKC;ell(g,x+kx*12,y+ky*9,10,12);g.fill();g.fillStyle='#fff';ell(g,x+kx*12-4,y+ky*9-5,3.5,4);g.fill();}
    inkLine(g,P2('M-78 -72L-14 -46M78 -84L16 -52'),13);g.strokeStyle='#bdb8ac';g.lineWidth=7;ell(g,42,-32,34,34);g.stroke();inkLine(g,P2('M76 -28Q96 60 70 130'),3);
    ink(g,P2('M-12 -14Q-26 18 0 22Q26 18 12 -14Z'),'#d9d3c4',{lw:5,s:9});
    if(raab){ink(g,ellP(0,64,24,18+Math.abs(Math.sin(t*14))*12),'#1c1918',{lw:5,s:0,hi:0});}
    const m=Math.sin(t*2.3)*.09+(raab?Math.sin(t*18)*.08:0);for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(4,30);g.rotate(m);ink(g,P2('M0 -4Q40 -20 74 8Q104 30 122 6Q132 -14 116 -20Q142 -26 146 0Q142 46 92 42Q40 40 0 12Z'),'#2a2725',{lw:4,s:9,hi:4,light:'#77716a'});g.restore();}
    // råberør
    g.save();g.translate(-176,150);g.rotate(-.2+(raab?Math.sin(t*16)*.05:Math.sin(t)*.05));ink(g,polyP([[70,-16],[-90,-62],[-90,52],[70,16]]),'#cfc9bb',{lw:5,s:30,mid:true});ink(g,ellP(-90,-5,16,58),'#33302d',{lw:5,s:0});ink(g,ellP(44,8,26,22),'#f3eee0',{lw:5,s:10});g.restore();},
  front(g,I){lys(g,I,0,(g,c)=>{const h=c.h; // projektører
      ink(g,rrP(-4,-h+4,8,h,2),'#4b4743',{lw:3,s:3});g.save();g.translate(0,-h-6);g.rotate((c.x<700?-.5:.5)+Math.sin(I.T+c.x)*.15);g.fillStyle='rgba(255,252,238,.16)';g.beginPath();g.moveTo(-14,-14);g.lineTo(-90,-260);g.lineTo(90,-260);g.lineTo(14,-14);g.fill();ink(g,polyP([[-13,12],[-17,-16],[17,-16],[13,12]]),'#6f6a62',{lw:3,s:9});ink(g,ellP(0,-16,17,6),'#fffdf2',{lw:3,s:0});g.restore();});
    // billedet der mangler
    for(const q of F.hop||[]){const a=1-(I.T-q.t)/.7;if(a<=0)continue;const an=Math.atan2(q.y2-q.y,q.x2-q.x),l=Math.hypot(q.x2-q.x,q.y2-q.y);g.save();g.globalAlpha=Math.min(1,a*2);g.translate(q.x,q.y);g.rotate(an);g.fillStyle=INKC;g.fillRect(0,-20,l,40);g.fillStyle='#fff';for(let x=6;x<l-8;x+=20){g.fillRect(x,-16,10,7);g.fillRect(x,9,10,7);}g.restore();}},
  pot(g,kind,o,I){const d=retning(o),lys=o.side!==1,c=lys?'#f6f1e4':'#45413d',t=o.t,go=o.p&&o.p.hop;
    castShadow(g,0,0,40,46);
    for(const s of[-1,1]){const f=go?Math.sin(t*16+s*1.6)*8:0;inkLine(g,polyP([[s*9,-12],[s*10+f,-3]],false),5);ink(g,ellP(s*11+f+d*3,-2,9,5),'#23201e',{lw:1.6,s:0,hi:1.4,light:'#888'});}
    inkLine(g,P2(`M${-d*20} -34Q${-d*44} -36 ${-d*36} -16`),5);ink(g,ellP(-d*35,-13,6),'#fff',{lw:2.2,s:2});
    g.save();g.translate(0,-26);g.rotate(-rad(o.ang));ink(g,P2(`M8 -9Q24 -7 37 -7L44 -10V9L37 5Q24 6 8 10Z`),c,{lw:2.8,s:5,hi:1});g.restore();
    const b=P2('M-14 -6Q-30 -16 -24 -36Q-18 -52 0 -52Q18 -52 24 -36Q30 -16 14 -6Q0 -2 -14 -6Z');ink(g,b,c,{lw:2.8,s:13,mid:true});revner(g,b,o.hp,lys?INKC:'#f6f1e4');
    const ex=d*5,ey=-34;if(!lys)ink(g,ellP(ex,-27,18,17),'#f6f1e4',{lw:1.6,s:0,hi:0});
    const lx=Math.cos(rad(o.ang))*2.4,ly=-Math.sin(rad(o.ang))*2.4,o1=o.mood==='o';for(const s of[-1,1]){const x=ex+s*7.5;g.fillStyle='#fff';ell(g,x,ey,6.4,o1?10:8.4);g.fill();g.strokeStyle=INKC;g.lineWidth=2.2;g.stroke();g.fillStyle=INKC;ell(g,x+lx,ey+ly,3.4,4.6);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(x+lx,ey+ly);g.lineTo(x+lx+4,ey+ly-5);g.lineTo(x+lx+5,ey+ly-1);g.fill();inkLine(g,polyP([[x-6*s,ey-12],[x+6*s,ey-(o.mad?16:12)]],false),2.6);}
    if(o1){g.fillStyle=INKC;ell(g,ex,-17,6,7);g.fill();}else inkLine(g,P2(`M${ex-7} -19Q${ex} ${o.hp<.4?-25:-12} ${ex+7} -19`),2.6);
    if(kind==='earl')inkLine(g,P2(`M${ex} -23Q${ex-10} -18 ${ex-16} -26M${ex} -23Q${ex+10} -18 ${ex+16} -26`),3.4);
    // hatte
    g.save();g.translate(0,-50-(o.lid||0)*16);g.rotate(-.08*d+(o.lid||0)*.3);const sort='#2c2927',hv='#efe9da';
    if(kind==='earl'){ink(g,rrP(-13,-25,26,24,3),sort,{lw:2.6,s:8});ink(g,ellP(0,-1,21,4.4),sort,{lw:2.6,s:2});g.fillStyle=hv;g.fillRect(-12,-9,24,4);}
    else if(kind==='kurt'){ink(g,P2('M-15 0Q-16 -20 0 -20Q16 -20 15 0Z'),sort,{lw:2.6,s:8});ink(g,ellP(0,0,21,4),sort,{lw:2.6,s:2});}
    else if(kind==='matcha'){ink(g,rrP(-14,-11,28,11,2),hv,{lw:2.6,s:5});g.fillStyle=sort;g.fillRect(-14,-6,28,4);ink(g,ellP(0,0,23,4),hv,{lw:2.6,s:2});}
    else if(kind==='chai'){ink(g,rrP(-18,-6,36,8,4),sort,{lw:2.4,s:3});ink(g,P2(`M${-d*10} -4Q${-d*24} -26 ${-d*8} -34Q${d*6} -22 ${-d*6} -4Z`),hv,{lw:2.4,s:5});}
    else if(kind==='tove'){ink(g,P2('M-15 0Q-14 -26 0 -28Q14 -26 15 0Z'),'#5a554f',{lw:2.6,s:8});ink(g,starP(0,-12,6,3,5),hv,{lw:1.6,s:0,hi:0});}
    else{ink(g,ellP(0,-2,25,6),hv,{lw:2.6,s:3});ink(g,P2('M-14 -4Q-12 -18 0 -18Q12 -18 14 -4Z'),hv,{lw:2.6,s:6});ink(g,ellP(d*10,-10,6),sort,{lw:1.6,s:0});}
    g.restore();strik(g,o);
    if(F.fj&&F.fj[o.i]&&I.T-F.fj[o.i]<14){ink(g,blobP([[ex-19,-40],[ex-6,-50],[ex+10,-46],[ex+20,-34],[ex+12,-20],[ex+4,-14],[ex-10,-16],[ex-20,-26]]),'#fffdf4',{lw:2.4,s:6});g.fillStyle=INKC;ell(g,ex-6,-34,2.6,3);g.fill();ell(g,ex+8,-34,2.6,3);g.fill();}},
  ammo(g,o,I){if(o.k==='te'){ink(g,ellP(0,0,13),'#33302d',{lw:2.6,s:8,hi:3,light:'#b5b0a6'});inkLine(g,P2('M8 -10Q14 -18 20 -14'),4);g.save();g.translate(20,-14);ink(g,starP(0,0,10,4,6,I.T*9),'#fff',{lw:1.6,s:0,hi:0});g.restore();return true;}if(o.k==='bolle'){taerte(g);return true;}},
  screen(g,I){const{vw,vh,T:t}=I,b=vh-I.area.b;
    g.save();g.globalCompositeOperation='color';g.fillStyle='#8c867b';g.fillRect(0,0,vw,vh);g.restore();
    // vignet
    if(!F.vig){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),r=q.createRadialGradient(128,128,70,128,128,182);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.6,'rgba(0,0,0,.06)');r.addColorStop(1,'rgba(0,0,0,.9)');q.fillStyle=r;q.fillRect(0,0,256,256);F.vig=c;const n=document.createElement('canvas');n.width=n.height=256;const z=n.getContext('2d'),R=lrand(3);for(let i=0;i<5200;i++){z.fillStyle=R()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.13)';z.fillRect(R()*256,R()*256,1.6,1.6);}F.korn=n;}
    g.drawImage(F.vig,-10,I.area.t-40,vw+20,b-I.area.t+80);
    const fr=I.calm?0:Math.floor(t*12),R=lrand(fr);const ox=-R()*256,oy=-R()*256;for(let x=ox;x<vw;x+=256)for(let y=oy;y<b;y+=256)g.drawImage(F.korn,x,y);
    if(!I.calm){const S=lrand(Math.floor(t*5));g.lineWidth=1.2;for(let i=0;i<3;i++){if(S()<.45)continue;const x=S()*vw+R()*3;g.strokeStyle=i%2?'rgba(255,255,255,.5)':'rgba(0,0,0,.45)';g.beginPath();g.moveTo(x,0);g.lineTo(x+S()*8-4,b);g.stroke();}
      if(S()<.6){g.strokeStyle='rgba(10,8,8,.75)';g.lineWidth=1.8;const x=S()*vw,y=I.area.t+S()*(b-I.area.t);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+30*S(),y-30,x-30*S(),y+30,x+24*S(),y+30*S());g.stroke();}for(let i=0;i<4;i++){g.fillStyle='rgba(12,10,10,.7)';ell(g,R()*vw,I.area.t+R()*(b-I.area.t),1+R()*3,1+R()*2);g.fill();}
      g.fillStyle='rgba(0,0,0,'+(.05+.04*Math.sin(t*7)+.03*Math.sin(t*3.1))+')';g.fillRect(0,0,vw,vh);}
    // perforering
    const sw=vw<600?13:26,sh=sw*1.5,p=sh*1.55;for(const x of[0,vw-sw]){g.fillStyle='#0e0c0c';g.fillRect(x,0,sw,vh);g.fillStyle='#efe9da';for(let y=(I.calm?0:t*26%p)-p;y<vh;y+=p){g.beginPath();g.roundRect(x+sw*.24,y,sw*.52,sh*.62,2);g.fill();}}
    // navneskilte: hvid stjerne og sort skurk
    if(I.G&&I.G.mode!=='demo')I.st.pl.forEach((p,i)=>{if(p.broken||p.hp<=0)return;const[x,y]=skaerm(I,p.x,p.y-76);g.font='900 16px Figtree,sans-serif';const w=Math.max(54,g.measureText(p.name).width+18);g.fillStyle=i?'#0e0c0c':'#fbf7ea';g.strokeStyle=i?'#fbf7ea':'#0e0c0c';g.lineWidth=2.5;g.beginPath();g.roundRect(x-w/2,y-26,w,24,5);g.fill();g.stroke();tx(g,p.name,x,y-13,16,i?'#fbf7ea':'#0e0c0c');});
    // sidste tur: filmen brænder (den eneste farve i filmen)
    if(I.st.wleft===1){const gx=vw*.76,gy=I.area.t+(b-I.area.t)*.3,q=F.brand=Math.min(1,(F.brand||0)+I.dt*.25);const bl=(r,c,s)=>{const a=[];for(let i=0;i<13;i++){const n=i/13*6.283,k=r*q*(1+.22*Math.sin(i*2.7+t*1.3+s)+.1*Math.sin(i*5+t*2.1));a.push([gx+Math.cos(n)*k,gy+Math.sin(n)*k*.9]);}g.fillStyle=c;g.fill(blobP(a));};const r=Math.min(74,vw*.15);bl(r*1.3,'rgba(40,16,6,.75)',0);bl(r*1.12,'#c8401a',.2);bl(r*1.02,'#ffb52e',.4);bl(r*.9,'#fffbe8',.6);}else F.brand=0;
    const k=F.kort;if(k&&t>=k.a&&t<k.b){const e=clamp((t-k.a)/.12,0,1)*clamp((k.b-t)/.12,0,1);g.globalAlpha=e;const h=Math.min(330,b-I.area.t-16),y=Math.max(I.area.t+(b-I.area.t-h)/2,Math.min(vw<600?300:0,b-h-10)),j=I.calm?0:boil(t,1,1.4),m=sw+6,w=Math.min(vw-m*2,640),x=(vw-w)/2;g.fillStyle='rgba(8,7,7,.96)';g.fillRect(0,I.area.t-4,vw,b-I.area.t+8);g.translate(j,-j);g.strokeStyle='#f3eee0';g.lineWidth=4;g.strokeRect(x+4,y+4,w-8,h-8);g.lineWidth=1.6;g.strokeRect(x+13,y+13,w-26,h-26);for(const[cx,cy,a]of[[x+13,y+13,0],[x+w-13,y+13,1],[x+w-13,y+h-13,2],[x+13,y+h-13,3]]){g.save();g.translate(cx,cy);g.rotate(a*Math.PI/2);g.lineWidth=3;g.beginPath();g.moveTo(8,40);g.bezierCurveTo(8,8,8,8,40,8);g.moveTo(16,30);g.bezierCurveTo(34,34,34,16,20,18);g.stroke();g.restore();}
      const z=Math.min(36,w*.095);g.font=z+'px Shrikhand,serif';const ls=[];let l='';for(const q of k.t.split(' ')){if(l&&g.measureText(l+' '+q).width>w-54){ls.push(l);l=q;}else l=l?l+' '+q:q;}ls.push(l);ls.forEach((q,i)=>tx(g,q,vw/2,y+h/2+(i-(ls.length-1)/2)*z*1.28,z,'#f7f2e4',{f:'S'}));}},
  trans(g,f,I,snap){const{vw,vh}=I,cx=vw/2,cy=vh*.4,R=Math.hypot(vw,vh)*.62;const hul=(r)=>{g.fillStyle='#0c0a0a';g.beginPath();g.rect(0,0,vw,vh);g.arc(cx,cy,Math.max(.1,r),0,7,true);g.fill();};
    if(f<.38){g.drawImage(snap,0,0,vw,vh);g.globalCompositeOperation='color';g.fillStyle='rgba(140,134,123,'+Math.min(1,f*4)+')';g.fillRect(0,0,vw,vh);g.globalCompositeOperation='source-over';hul(R*(1-f/.38));}
    else if(f<.72){const q=(f-.38)/.34;g.fillStyle='#d8d2c4';g.fillRect(0,0,vw,vh);g.fillStyle='rgba(40,36,34,.35)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,-1.57,-1.57+q*2%1*6.28);g.fill();inkLine(g,P2(`M0 ${cy}H${vw}M${cx} 0V${vh}`),2);g.strokeStyle=INKC;g.lineWidth=5;for(const r of[96,118]){ell(g,cx,cy,r,r);g.stroke();}tx(g,q<.5?'2':'1',cx,cy+4,130,INKC,{f:'S'});}
    else hul(R*Math.pow((f-.72)/.28,1.5));},
  onEvent(e,V){const t=FT();if(e.k==='filmhop'){(F.hop=(F.hop||[]).filter(q=>t-q.t<.7)).push({...e,t});}
    if(e.k==='filmkort'){F.kort={t:e.t,a:t,b:t+1.25};snd.sfx('filmkort');}
    if(e.k==='filmfjaes'){(F.fj=F.fj||{})[e.i]=t;}
    if(e.k==='hurt'&&e.d>=7&&!V.pr.some(o=>o.k==='filmcut')&&!(F.kort&&t<F.kort.b+3)){F.kn=(F.kn||0)+1;const p=V.st.pl[e.i];F.kort={t:p.hp<=0?'»Sig til min mor ... at jeg ... var ... Earl Grey.«':KORT[(F.kn+e.d)%KORT.length],a:t+.3,b:t+1.35};}}};
SFX.filmklip=({tone,noise})=>{noise(.05,.4,5000,2000,0,'highpass');tone(180,90,.06,.2,'square');};
SFX.filmkort=({tone})=>{[[392,0],[466,0],[554,0],[659,0],[370,.16],[440,.16],[523,.16],[622,.16],[349,.32],[415,.32],[494,.32],[587,.32]].forEach(([f,d])=>tone(f,f*.996,.3,.06,'triangle',d));};
SFX.filmsplat=({noise,tone})=>{noise(.22,.5,1800,200);tone(260,70,.18,.25);};
SFX.filmklaver=({noise,tone})=>{noise(.5,.6,900,60);[65,98,131,139,196,208,277,311,415,466,622,740].forEach((f,i)=>tone(f,f*.98,1.3,.07,'triangle',i*.012));};
SFX.filmbag=({tone})=>{for(let i=0;i<12;i++)tone(300+i*70,360+i*80,.05,.09,'sawtooth',i*.045);};

// ================================================================ PIRAT
PROJ.piratboelge={step(w,o){o.x+=o.dir*13;if(o.age===1)w.sfx('piratboelge');w.st.pl.forEach((p,i)=>{if(o.hit[i]||p.hp<=0||(o.x-p.x)*o.dir<0)return;o.hit[i]=1;const ud=(p.x-700)*o.dir>300;w.knock(i,ud?-o.dir*50:o.dir*175,-190);w.em('puff',{x:p.x,y:p.y-10,n:20,col:['#fff','#bfe9e2'],sp:230,o:{up:90,r:6}});});if(o.x<-160||o.x>1560)w.kill(o);},
  draw(g,o,I){const y=Math.min(I.V.topAt(clamp(o.x,180,1220)),I.st.coffee)+50;F.by=F.by===undefined||o.age<3?y:F.by+(y-F.by)*.12;g.save();g.translate(o.x,F.by);g.scale(o.dir,1);
    ink(g,P2('M-330 90Q-180 40 -120 -90Q-70 -220 60 -226Q160 -222 176 -130Q150 -166 104 -158Q40 -146 50 -60Q60 40 150 90L170 700H-380Z'),'#1f8a93',{lw:6,s:44,mid:true,hi:7,light:'#a5e6dc'});inkLine(g,P2('M-150 60Q-90 -10 -60 -110Q-30 -180 50 -190M-70 70Q-30 0 -14 -90Q0 -140 60 -156'),5,'#0f5a68');
    ink(g,blobP([[180,-130],[196,-160],[170,-190],[140,-214],[90,-240],[30,-240],[-20,-216],[10,-206],[60,-214],[110,-196],[140,-168],[150,-140]]),'#f4f7ea',{lw:5,s:10});for(const[x,yy]of[[206,-120],[190,-100],[222,-146]])ink(g,ellP(x,yy,7),'#f4f7ea',{lw:3,s:3});
    // badeand på toppen. Ingen ved hvorfor.
    g.translate(26,-244+Math.sin(I.T*9)*4);g.rotate(-.12);ink(g,P2('M-40 -6Q-54 -34 -30 -28Q-10 -22 2 -30Q-4 -64 24 -66Q50 -64 46 -38Q44 -26 34 -20Q40 8 6 10Q-30 10 -40 -6Z'),'#ffc531',{lw:4,s:15,mid:true});ink(g,polyP([[45,-48],[66,-42],[46,-34]]),'#e8662a',{lw:3,s:4});g.fillStyle=INKC;ell(g,31,-48,5,7);g.fill();g.fillStyle='#fff';ell(g,29,-51,1.8,2.2);g.fill();g.restore();}};
PROJ.piratarm={step(w,o){const s=w.st;if(o.age===1)w.sfx('piratarm');if(o.age===62){const y=Math.min(w.topAt(o.x),s.coffee);o.y0=y;w.op(0,o.x,y+4,30);w.em('shake',{n:10});w.em('boom',{x:o.x,y,r:48,look:'arm'});w.say(o.x,y-70,'KLASK!','#ff8fa8');s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<64&&Math.abs(p.y-y)<95){sk(w,i,9);w.knock(i,p.x<700?50:-50,-170);}});}if(o.age>112)w.kill(o);},
  draw(g,o,I){const y=o.gy??=Math.min(I.V.topAt(o.x),I.st.coffee),a=o.age,f=a<62?smooth(clamp(a/48,0,1)):1-clamp((a-74)/38,0,1),n=a<62?Math.pow(clamp((a-46)/16,0,1),2):1,s=o.x<700?-1:1;const x0=700+s*150,y0=480;const tx0=o.x,ty=y-330+n*330;const e=[x0+(tx0-x0)*f,y0+(ty-y0)*f],p=bez([x0,y0],[x0+s*30,y0-420*f],[e[0]+s*60*(1-n),e[1]-300*f],e,22);fangarm(g,p,46,13);}};
const fangarm=(g,p,w0,w1)=>{ink(g,arm(p,w0,w1),'#c23a5e',{lw:5,s:15,mid:true,hi:4});for(let i=3;i<p.length-1;i+=2){const w=w0+(w1-w0)*i/(p.length-1);ink(g,ellP(p[i][0]+w*.35,p[i][1]+w*.2,w*.3,w*.24),'#ffc9b8',{lw:2.4,s:w*.1,hi:0});}};
PROJ.piratnys={step(w,o){const s=w.st;if(o.age===1)w.sfx('piratsnof');if(o.age>20&&o.age<74&&o.age%12===0)w.em('shake',{n:4});if(o.age===80){w.sfx('piratnys');w.em('shake',{n:18});w.say(700,Math.min(w.topAt(700),560)-120,'AAATJUUU!','#c9f27a');for(let k=0;k<5;k++){const x=460+k*120;w.em('puff',{x,y:w.topAt(x),n:12,col:['#c9f27a','#f4f7ea'],sp:330,o:{up:240,r:8,l:1.2}});}s.pl.forEach((p,i)=>{if(p.hp>0){sk(w,i,6);w.knock(i,p.x<700?45:-45,-250);}});}if(o.age>130)w.kill(o);},draw(){}};
WORLDS.pirat={n:'Pirathavet',d:'Hvert skud er en bredside med en ekstra kugle. Og noget i dybet er sultent.',tier:1,turns:4,noCat:true,
  help:'Potterne er piratskibe. Hvert skud får en ekstra kanonkugle gratis. Først skubber en kæmpebølge til skibene. Derefter slår blækspruttens arme ned ved mærkerne, så sejl væk fra dem. Øen er heller ikke helt en ø.',
  rules:{enter(w){w.st.wd={n:0,m:maerker(w)};},
    fire(w,o){if(o.k==='piratkugle')return;const c=dcos(.075),s=dsin(.075)*(o.vx>0?1:-1),k=.93;w.pr.push({k:'piratkugle',own:o.own,x:o.x,y:o.y,vx:(o.vx*c-o.vy*s)*k,vy:(o.vx*s+o.vy*c)*k,age:0,b:0});w.sfx('piratkanon');},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;if(d.n===1){const dir=rnd(s)<.5?-1:1;w.pr.push({k:'piratboelge',own:-1,dir,x:dir>0?-150:1550,y:420,hit:[0,0],age:0});}
      else if(d.n===3)w.pr.push({k:'piratnys',own:-1,x:700,y:420,age:0});
      else{for(const x of d.m)w.pr.push({k:'piratarm',own:-1,x,y:260,age:0});d.m=d.n===2?maerker(w):[];}}},
  pal:{wall:'#e9a45c',mot:'#d98a49',ice:'#f4f7ea',ice2:'#fff',lay:[['#1f8a93',50],['#17677c',40]],sp:['#fff'],liq:{a:'#17566b',b:'rgba(15,66,86,.9)',c:'#0a2a3d',line:'#bfe9e2'}},
  cake(g,{top,R,path}){path(0);g.clip();g.fillStyle='#0f4a62';g.fillRect(0,0,W,H);baand(g,top,150,900,'#0c3a52','#08283b',12,.017,2);baand(g,top,60,152,'#17677c','#0c3a52',10,.021,1);baand(g,top,-20,74,'#23929a','#0f5a68',8,.026);
    // sunkne ting
    const vrag=(x,y,r,s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);ink(g,P2('M-90 -20Q-84 40 -30 46H40Q92 40 104 -34L70 -24L58 -40L36 -20L10 -30L-20 -14L-52 -28Z'),'#7a4a28',{lw:4,s:18,mid:true});inkLine(g,P2('M-84 4H88M-74 24H78M-40 -18V44M10 -20V44M52 -20V40'),3);for(const q of[-50,-6,36])ink(g,ellP(q,12,8),'#1d1230',{lw:3,s:0,hi:0});inkLine(g,P2('M10 -28L24 -96'),9);g.restore();};
    vrag(330,690,.2,1);vrag(1085,700,-.25,.9);
    const krani=(x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);ink(g,P2('M-26 0Q-30 -34 0 -36Q30 -34 26 0L16 6V20H-16V6Z'),'#efe6cb',{lw:3,s:12,mid:true});g.fillStyle=INKC;ell(g,-10,-8,7,8);g.fill();ell(g,10,-8,7,8);g.fill();inkLine(g,P2('M-6 10V20M0 10V20M6 10V20'),2.4);g.restore();};
    for(const[x,s,r]of[[240,.8,-.3],[470,.7,.2],[930,.9,.3],[1170,.7,-.2]])krani(x,(top[x>>1]||600)+110,s,r);
    for(let i=0;i<9;i++){const x=220+R()*960,y=(top[Math.floor(x/2)]||600)+95+R()*130,d=R()<.5?-1:1;if(Math.abs(x-700)<190)continue;g.save();g.translate(x,y);g.scale(d,1);ink(g,P2('M-24 0Q-4 -15 18 0L32 -11V11L18 0Q-4 15 -24 0Z'),['#e8662a','#ffc531','#c23a5e'][i%3],{lw:3,s:6});g.fillStyle=INKC;ell(g,-13,-2,2.4,2.8);g.fill();g.restore();}
    // Øen: skæl og to lukkede øjne (se efter ...)
    const ey=(top[350]||500)+92;patch(g,blobP([[470,ey+30],[520,ey-52],[620,ey-66],[700,ey-46],[780,ey-66],[880,ey-52],[930,ey+30],[880,ey+120],[700,ey+170],[520,ey+120]]),'#2f7f5e','#0c3a30',5);for(let i=0;i<44;i++){const x=500+R()*400,y=ey-40+R()*160;inkLine(g,P2(`M${x-9} ${y}Q${x} ${y+11} ${x+9} ${y}`),2.6,'#17503f');}
    for(const s of[-1,1]){inkLine(g,P2(`M${700+s*85-50} ${ey}Q${700+s*85} ${ey+34} ${700+s*85+50} ${ey}M${700+s*85-34} ${ey+16}l-6 13M${700+s*85} ${ey+20}v15M${700+s*85+34} ${ey+16}l6 13`),6);}inkLine(g,P2(`M684 ${ey+56}q4 8 10 0M706 ${ey+56}q4 8 10 0M590 ${ey+104}Q700 ${ey+78} 810 ${ey+104}`),6);
    // skum og krusninger
    baand(g,top,-14,15,'#f4f7ea','#0f5a68',0);for(let x=178;x<1226;){const w=20+R()*22,t=top[Math.floor((x+w/2)/2)];if(t<9000)ink(g,P2(`M${x} ${t+12}q${w*.5} ${16+R()*13} ${w} 0Z`),'#f4f7ea',{lw:2.2,s:3,hi:0,ink:'#0f5a68'});x+=w;}baand(g,top,-14,11,'#f4f7ea',null,0);
    for(let i=0;i<60;i++){const x=190+R()*1020,y=(top[Math.floor(x/2)]||600)+34+R()*80;inkLine(g,P2(`M${x} ${y}q9 -8 18 0q9 8 18 0`),3,'#7fd0c8');}konturTop(g,top,path,9);},
  wall(g,I){bag(g,I,'pirat',g=>{const R=lrand(5);g.fillStyle='#f2c27a';g.fillRect(0,0,1000,700);patch(g,P2('M0 0H1000V300Q820 250 660 296Q500 330 330 280Q150 250 0 310Z'),'#e58a4a','#8a4530',2);patch(g,P2('M0 0H1000V190Q900 226 760 176Q600 130 470 186Q300 236 180 170Q80 150 0 200Z'),'#7a4a78','#33204a',3);patch(g,P2('M0 0H1000V96Q880 140 720 84Q560 40 420 100Q240 140 0 86Z'),'#4a3266','#22163a',3);
      ink(g,ellP(770,205,66),'#fbeec4',{lw:4,s:18,mid:true});g.fillStyle='#5b3a5c';ell(g,748,200,15,18);g.fill();ell(g,788,200,15,18);g.fill();inkLine(g,P2('M770 218l-6 12h12zM742 242Q770 254 798 240M756 240v10M770 244v10M784 240v10'),4,'#5b3a5c');
      for(let i=0;i<11;i++){const x=R()*1000,y=30+R()*210,s=.6+R()*.9;patch(g,blobP([[x-90*s,y+8],[x-60*s,y-20*s],[x-10,y-30*s],[x+50*s,y-18*s],[x+96*s,y+8],[x+20*s,y+20*s]]),['#5c3f74','#6b4a80','#40295a'][i%3],'#22163a',2.4);}
      g.fillStyle='#cf6a45';for(let y=330;y<700;y+=1){}patch(g,P2('M0 400Q120 376 250 402T500 400T750 402T1000 398V700H0Z'),'#3a8f92','#1a4a5a',2.5);patch(g,P2('M0 450Q90 420 180 450T360 450T540 450T720 450T900 450T1080 450V700H0Z'),'#2a727e','#143e4e',3);patch(g,P2('M0 516Q70 478 140 516T280 516T420 516T560 516T700 516T840 516T980 516T1120 516V700H0Z'),'#1d5668','#0c2c3c',4);
      for(let i=0;i<26;i++){const x=R()*1000,y=412+R()*30;inkLine(g,P2(`M${x} ${y}h${10+R()*26}`),2,'#f2c27a');}});
    // lyn
    if(!I.calm){const k=Math.floor(I.T/5.3),f=I.T%5.3;if(f<.32){const R=lrand(k),x=R()*I.vw;g.fillStyle='rgba(255,246,214,'+(.4*(1-f/.32))+')';g.fillRect(0,0,I.vw,I.vh);g.strokeStyle='#fff8dc';g.lineWidth=4;g.beginPath();g.moveTo(x,0);let q=x;for(let y=0;y<I.vh*.42;y+=30){q+=(R()-.5)*46;g.lineTo(q,y);}g.stroke();}}},
  back(g,I){const t=I.T,[kx,ky]=kig(I),u=Math.sin(t*1.1)*8;
    // Den Flyvende Tallerken
    g.save();g.translate(700+((t*18)%1500-750),(-60)+Math.sin(t*.7)*18);g.rotate(Math.sin(t*.9)*.06);spr(g,'wa_tal',0,0,330,300,g=>{ink(g,P2('M-140 60Q0 128 140 60Q0 92 -140 60Z'),'#d8e4d0',{lw:4,s:9});ink(g,ellP(0,60,142,22),'#f1f4e4',{lw:4,s:9});ink(g,ellP(0,58,88,11),'#b9cbbb',{lw:2.5,s:0,hi:0});inkLine(g,P2('M-46 54V-96M44 54V-70'),8,'#4b3a44');for(const[x,y,w,h]of[[-46,-86,66,56],[-46,-24,84,62],[44,-60,58,48],[44,-4,72,48]]){ink(g,P2(`M${x-w/2} ${y}Q${x} ${y+12} ${x+w/2} ${y}Q${x+w/2-10} ${y+h*.5} ${x+w/2} ${y+h}L${x+w*.2} ${y+h-9}L${x+4} ${y+h+4}L${x-w*.24} ${y+h-10}L${x-w/2} ${y+h}Q${x-w/2-9} ${y+h*.5} ${x-w/2} ${y}Z`),'#a9b8a8',{lw:3.5,s:13,mid:true});}tx(g,'TALLERKEN',0,92,17,INKC);});g.restore();
    figur(g,I,-70,85);g.translate(700,210+u);
    // blæksprutten drikker te
    for(const s of[-1,1])for(let i=0;i<2;i++){const b=t*1.2+i*2+s;fangarm(g,bez([s*(90+i*40),230],[s*(230+i*60),180],[s*(200+i*90),20+Math.sin(b)*30],[s*(300+i*60)+Math.cos(b)*24,-40+i*110+Math.sin(b)*36],16),30,8);}
    spr(g,'wa_kra',0,0,420,620,g=>{ink(g,P2('M-150 250Q-176 150 -138 80Q-196 -40 -130 -150Q-80 -232 0 -238Q80 -232 130 -150Q196 -40 138 80Q176 150 150 250Z'),'#c23a5e',{lw:7,s:70,mid:true,hi:6});for(const[x,y,r]of[[-84,-150,17],[-50,-186,11],[70,-170,14],[104,-120,10],[-110,-104,9],[20,-202,8]])patch(g,ellP(x,y,r,r*.8),'#a52c50','#6e1838',2.4);inkLine(g,P2('M-60 104Q-40 118 -20 106M24 106Q42 118 62 104M-96 -58Q-60 -80 -26 -52M96 -58Q60 -80 26 -52'),6);
      ink(g,P2('M-62 -222Q-60 -292 0 -292Q60 -292 62 -222Z'),'#2b2238',{lw:6,s:24,mid:true});ink(g,ellP(0,-222,92,15),'#2b2238',{lw:6,s:7});g.fillStyle='#e8a53a';g.fillRect(-59,-242,118,13);inkLine(g,P2('M-61 -243H61M-62 -229H62'),3);},1);
    for(const s of[-1,1]){const x=s*66,y=14;ink(g,ellP(x,y,48,44),'#ffe27a',{lw:6,s:13,mid:true});g.fillStyle=INKC;const wd=I.V.pr.some(o=>o.k==='piratarm')?26:10;g.beginPath();g.roundRect(x+kx*20-22,y+ky*16-wd/2,44,wd,wd/2);g.fill();g.fillStyle='#fff';ell(g,x+kx*20-13,y+ky*16-6,6,4);g.fill();g.save();g.beginPath();g.ellipse(x,y,49,45,0,0,7);g.clip();ink(g,rrP(x-60,y-70+(t%6<.18?60:12),120,38,4),'#a52c50',{lw:5,s:0,hi:0});g.restore();}
    const sip=Math.max(0,Math.sin(t*.55))**3;fangarm(g,bez([150,240],[290,240],[250,150-sip*20],[118-sip*54,150-sip*32],14),30,11);g.save();g.translate(84-sip*66,140-sip*36);g.rotate(-sip*.5);g.scale(1.5,1.5);ink(g,P2('M-26 -14H26Q24 18 0 20Q-24 18 -26 -14Z'),'#fdfaf2',{lw:3.4,s:13,mid:true});ink(g,ellP(0,-14,26,6),'#8a4b22',{lw:3,s:0,hi:0});g.fillStyle='#19c2ad';g.fillRect(-20,0,40,5);g.restore();},
  front(g,I){const s=I.st,d=s.wd||{},t=I.T;lys(g,I,0,(g,c)=>{const h=c.h;ink(g,polyP([[-6,6],[-4,-h-20],[4,-h-26],[6,6]]),'#7a4a28',{lw:3,s:4});ink(g,P2(`M4 ${-h-22}Q22 ${-h-30+Math.sin(t*5+c.x)*5} 40 ${-h-18}Q26 ${-h-10} 40 ${-h+2}Q20 ${-h-2+Math.sin(t*5+c.x)*4} 4 ${-h}Z`),'#1d1a26',{lw:3,s:5,hi:2});g.fillStyle='#fff';ell(g,19,-h-12,5,4.6);g.fill();g.fillRect(16,-h-10,6,5);});
    // øen vågner
    const ny=I.V.pr.find(o=>o.k==='piratnys');if(d.n>=2){F.aab=Math.min(1,(F.aab||0)+I.dt*.7);const ey=(I.V.map.top[350]||500)+92;for(const q of[-1,1]){const x=700+q*85;if(!I.V.solid(x,ey-26)||!I.V.solid(x,ey+26)||!I.V.solid(x-40,ey)||!I.V.solid(x+40,ey))continue;const kl=ny&&ny.age<80?.12+.1*Math.sin(t*20):F.aab,p=ellP(x,ey,52,Math.max(3,42*kl));ink(g,p,'#d6f06a',{lw:6,s:13,mid:true});g.save();g.clip(p);g.fillStyle='#b5231f';ell(g,x+(F.kx||0)*22,ey+(F.ky||0)*12,20,30);g.fill();g.fillStyle=INKC;ell(g,x+(F.kx||0)*22,ey+(F.ky||0)*12,8,28);g.fill();g.fillStyle='#fff';ell(g,x+(F.kx||0)*22-8,ey+(F.ky||0)*12-13,5,6);g.fill();g.strokeStyle='#c96a4a';g.lineWidth=2.4;g.beginPath();g.moveTo(x-50,ey-6);g.lineTo(x-32,ey-2);g.lineTo(x-26,ey-10);g.moveTo(x+50,ey+8);g.lineTo(x+34,ey+4);g.stroke();g.restore();}}else F.aab=0;
    if(d.m&&!I.V.pr.some(o=>o.k==='piratarm')&&d.n<4&&I.G&&I.G.mode!=='demo'){const nu=d.n===1||d.n===3;for(const x of d.m){varselring(g,I,x,nu?'#ff5a4a':'#ffc531',nu?'NU':'om lidt');const y=Math.min(I.V.topAt(x),s.coffee);g.save();g.translate(x+34,y+4);fangarm(g,bez([0,12],[4,-10],[16+Math.sin(t*4)*10,-24],[2+Math.sin(t*3)*14,-40],8),9,3);g.restore();}}},
  over(g,I){// regn
    const a=I.toWorld(0,0),b=I.toWorld(I.vw,I.vh);g.strokeStyle='rgba(230,246,244,.42)';g.lineWidth=1.4/I.cam.z;g.beginPath();const R=lrand(4),w=b.x-a.x,h=b.y-a.y,t=I.calm?0:I.T;for(let i=0;i<46;i++){const x=a.x+((R()*w-t*180)%w+w)%w,y=a.y+(R()*h+t*(900+R()*300))%h;g.moveTo(x,y);g.lineTo(x-7/I.cam.z*.8,y+22/I.cam.z*.8);}g.stroke();},
  pot(g,kind,o,I){const d=retning(o),t=o.t,c=kf(kind),sc=SIDE[o.side===1?1:0],mork=kind==='kamille'||kind==='tove'?'#8a5a34':shade(c,-.12);castShadow(g,0,-1,54,50);g.save();g.translate(0,-4+Math.sin(t*2.1)*1.6);g.rotate(Math.sin(t*1.7)*.09-(1-o.hp)*.1*d);
    // mast og sejl
    inkLine(g,P2('M0 -18V-80'),7);inkLine(g,P2('M0 -18V-80'),3,'#a5713f');const v=Math.sin(t*2.6)*2;const sejl=P2(`M-27 -72Q0 -66 27 -72Q${32*1+v+4} -52 28 -34Q0 -26 -28 -34Q${-24+v} -52 -27 -72Z`);ink(g,sejl,sc,{lw:2.8,s:13,mid:true});
    g.save();g.translate(1+v*.5,-52);g.fillStyle='#fffbe8';g.beginPath();g.moveTo(-9,2);g.bezierCurveTo(-11,-12,11,-12,9,2);g.lineTo(5,5);g.lineTo(5,9);g.lineTo(-5,9);g.lineTo(-5,5);g.closePath();g.fill();g.fillStyle=INKC;ell(g,-3.6,-1.5,2.6,3);g.fill();ell(g,3.6,-1.5,2.6,3);g.fill();g.restore();
    const hu=Math.floor((1-o.hp)*5);for(let i=0;i<hu;i++)ink(g,starP([-17,18,-15,17,2][i],[-62,-44,-40,-66,-38][i],5.5,3,5,i,i+2),'#2b2030',{lw:1.4,s:0,hi:0});
    ink(g,P2(`M0 -88Q${-d*12} ${-92+v} ${-d*22} -86Q${-d*12} ${-82+v} 0 -80Z`),'#1d1a26',{lw:2.2,s:0});
    // skrog = tekande med hank
    g.save();g.scale(d,1);g.lineWidth=0;inkLine(g,P2('M-32 -22Q-50 -26 -46 -10Q-42 0 -28 -4'),8);inkLine(g,P2('M-32 -22Q-50 -26 -46 -10Q-42 0 -28 -4'),3.6,c);const sk=P2('M-36 -28L-28 -22H24L44 -31Q42 -6 24 4H-22Q-36 -4 -36 -28Z');ink(g,sk,c,{lw:2.8,s:10,mid:true});revner(g,sk,o.hp);g.save();g.clip(sk);inkLine(g,P2('M-40 -13H44M-34 -5H40'),2);g.fillStyle='#ffc531';g.fillRect(-40,-23,90,4);g.restore();for(const x of[-18,-5])ink(g,ellP(x,-9,3.6),INKC,{lw:1,s:0,hi:0});ink(g,ellP(43,-31,4.5),'#ffc531',{lw:2,s:2});g.restore();
    strik(g,o,-9,26);g.restore();
    // kanon
    g.save();g.translate(0,-26);g.rotate(-rad(o.ang));ink(g,P2('M-9 -8H34V-10H42V10H34V8H-9Q-15 0 -9 -8Z'),'#3b4356',{lw:2.8,s:6,hi:2.4,light:'#aebad0'});g.restore();ink(g,ellP(0,-25,7),'#a5713f',{lw:2.6,s:4});if(o.mood==='o'){tx(g,'!',d*24,-92,20,'#ffc531',{st:INKC,sw:5});}},
  ammo(g,o,I){if(o.k==='te'||o.k==='piratkugle'){const r=o.k==='te'?13:10;ink(g,ellP(0,0,r),'#3b4356',{lw:2.6,s:r*.6,hi:3,light:'#c6d1e6'});return true;}if(o.k==='kage'){ink(g,ellP(0,0,12),'#ffc531',{lw:2.6,s:6,mid:true});inkLine(g,P2('M-4 -5H4M0 -5V6'),3);return true;}},
  trans(g,f,I,snap){const{vw,vh}=I,y=vh*1.25-f*vh*1.75;g.save();g.beginPath();g.rect(0,0,vw,Math.max(0,y+90));g.clip();const v=f*f;g.translate(vw/2,vh/2);g.rotate(Math.sin(f*9)*.09*f*2);g.translate(-vw/2,-vh/2+v*40);g.drawImage(snap,0,0,vw,vh);g.restore();
    const b=y+vh*.95;const p=new Path2D(),q=new Path2D();p.moveTo(-20,b);q.moveTo(-20,b);for(let x=-20;x<=vw+20;x+=10){p.lineTo(x,y+Math.sin(x*.021+f*9)*34+Math.abs(Math.sin(x*.05+f*5))*20);q.lineTo(x,y+70+Math.sin(x*.026-f*8)*26);}for(let x=vw+20;x>=-20;x-=10){p.lineTo(x,b+Math.sin(x*.03)*50);q.lineTo(x,b-30+Math.sin(x*.03)*40);}g.lineJoin='round';ink(g,p,'#f4f7ea',{lw:6,s:0,hi:0});ink(g,q,'#1f8a93',{lw:5,s:26,hi:8,light:'#a5e6dc'});},
  onEvent(e,V){}};
SFX.piratkanon=({tone,noise})=>{noise(.4,.45,900,70);tone(110,36,.35,.4);noise(.12,.2,3500,900,.09);};
SFX.piratboelge=({noise,tone})=>{noise(1.7,.45,250,1400);noise(1,.3,2600,500,.9);tone(700,520,.12,.1,'square',1.1);tone(740,520,.12,.1,'square',1.28);};
SFX.piratarm=({tone,noise})=>{tone(60,150,.9,.3,'sawtooth');noise(.8,.25,200,900);noise(.3,.5,1500,80,.98);tone(120,40,.4,.45,'sine',.98);};
SFX.piratsnof=({noise})=>{noise(.35,.25,500,1900);noise(.4,.28,500,2300,.42);noise(.5,.32,500,2900,.86);};
SFX.piratnys=({noise,tone})=>{noise(.9,.7,5000,200);tone(700,70,.5,.4,'sawtooth');tone(90,40,.8,.4);};

// ================================================================ KONTOR
const STEMP={GODKENDT:['GODKENDT','#2f8a4a','Skuddet fortsætter uden bemærkninger'],KOPI:['I KOPI','#2a56b8','Skuddet kommer i to eksemplarer'],LODRET:['LODRET AFVIST','#c4222e','Skuddet falder lige ned fra toppen']};
PROJ.kontorstempel={step(w,o){const s=w.st;if(o.age===1&&o.f)w.sfx('kontorsuk');if(o.age===66){const y=Math.min(w.topAt(o.x),s.coffee);w.op(0,o.x,y+2,30);w.sfx('kontorbank');w.em('shake',{n:12});w.em('boom',{x:o.x,y,r:48,look:'stempel'});w.say(o.x,y-90,o.f?'AFSLAG!':'AFSLAG!','#ff6a5a');s.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-o.x)<66&&Math.abs(p.y-y)<95){sk(w,i,9);w.knock(i,p.x<700?50:-50,-160);}});}if(o.age>116)w.kill(o);},
  draw(g,o,I){const y=o.gy??=Math.min(I.V.topAt(o.x),I.st.coffee),a=o.age,f=a<66?(a<44?.12+.06*Math.sin(a*.2):.12+.88*Math.pow((a-44)/22,3)):1-Math.pow(clamp((a-80)/36,0,1),2);g.save();g.translate(o.x,y+8-(1-f)*760);stempel(g);g.restore();}};
const stempel=g=>spr(g,'wa_stemp',0,-450,260,920,g=>{g.translate(0,450);ink(g,P2('M-62 -900V-250Q-62 -214 -40 -204H46Q66 -214 64 -250V-900Z'),'#c98a2e',{lw:6,s:38,mid:true});inkLine(g,P2('M-62 -330H64M-62 -306H64'),5);ink(g,P2('M-52 -214Q-74 -150 -46 -118H48Q76 -150 52 -214Z'),'#e8b08a',{lw:6,s:30,mid:true});inkLine(g,P2('M-26 -160V-120M0 -166V-120M26 -160V-120'),5);ink(g,P2('M-24 -126Q-34 -84 -40 -62H40Q34 -84 24 -126Z'),'#7a4226',{lw:5,s:18,mid:true});ink(g,rrP(-78,-64,156,42,6),'#9b5a33',{lw:5,s:14,mid:true});ink(g,rrP(-72,-24,144,20,3),'#c4222e',{lw:5,s:7});});
PROJ.kontorudlign={step(w,o){const s=w.st;if(o.age===1)w.sfx('kontorsuk');if(o.age===96){const a=s.pl[0],b=s.pl[1],h=a.hp>=b.hp?0:1,d=Math.min(8,Math.floor(Math.abs(a.hp-b.hp)/2));w.sfx('kontorkasse');if(d>0){sk(w,h,d);w.heal(1-h,d);}else w.say(700,300,'Ingen ændring','#fff');}if(o.age>140)w.kill(o);},
  draw(g,o,I){const p=I.st.pl;o.h??=p[0].hp>=p[1].hp?0:1;const a=p[o.h],b=p[1-o.h],f=smooth(clamp((o.age-20)/76,0,1)),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f-90-Math.sin(f*Math.PI)*150;if(o.age>104)return;g.save();g.translate(x,y);g.rotate(Math.sin(o.age*.12)*.12);g.scale(1.5,1.5);for(const s of[-1,1]){g.save();g.scale(s,1);g.rotate(Math.sin(o.age*.5)*.35);ink(g,P2('M20 -6Q50 -34 70 -20Q62 -14 66 -6Q54 -6 54 2Q40 -2 24 6Z'),'#fbfaf2',{lw:3,s:5});g.restore();}ink(g,polyP([[-28,-36],[20,-36],[28,-26],[28,34],[-28,34]]),'#fbfaf2',{lw:3.4,s:8});tx(g,'SKAT',0,-20,15,'#c4222e');for(let i=0;i<4;i++)inkLine(g,P2(`M-20 ${-6+i*9}h${i===3?20:38}`),2,'#6a7488');g.restore();}};
PROJ.kontorbrand={step(w,o){const s=w.st;if(o.age===1){w.sfx('kontoralarm');w.em('toast',{t:'Brandøvelse! Der er ingen brand.',big:1});}if(o.age>40&&o.age<110&&o.age%22===0)s.pl.forEach((p,i)=>{if(p.hp>0)sk(w,i,2);});if(o.age===60)s.pl.forEach((p,i)=>{if(p.hp>0)w.knock(i,p.x<700?-(p.x>330?130:0):(p.x<1070?130:0),-120);});if(o.age>135)w.kill(o);},
  draw(g,o,I){if(o.age<30||o.age>125)return;const a=I.toWorld(0,I.area.t),b=I.toWorld(I.vw,0),R=lrand(Math.floor(o.age/2));g.strokeStyle='rgba(120,170,210,.75)';g.lineWidth=2/I.cam.z;g.beginPath();for(let i=0;i<90;i++){const x=a.x+R()*(b.x-a.x),y=a.y+R()*(800-a.y);g.moveTo(x,y);g.lineTo(x+4,y+26/I.cam.z);}g.stroke();}};
WORLDS.kontor={n:'Ydelsescenteret',d:'25 % af al skade udlignes med afsenderen, og alle skud stemples på toppen.',tier:2,turns:4,noCat:true,
  help:'Rammer du, betaler du selv en fjerdedel af skaden. På toppen af buen får skuddet dagens stempel: Godkendt gør ingenting, I kopi giver en ekstra kugle, og Lodret afvist får skuddet til at falde lige ned. Stemplet står på skiltet, før du skyder.',
  rules:{enter(w){const s=w.st,a=bland(w,['LODRET',rnd(s)<.6?'KOPI':'GODKENDT']);s.wd={n:0,q:[a[0],a[0],a[1],a[1],a[0]],m:maerker(w),nr:300+Math.floor(rnd(s)*600)};},
    pro(w,o){if(o.stp||o.kid||o.k==='kontorkopi')return;if(o.vy<0){o.op=1;return;}if(!o.op)return;o.stp=1;const d=w.st.wd,t=d.q[Math.min(d.n,4)];if(t==='LODRET'){o.vx=0;o.vy=60;}if(o.probe)return;w.em('kontorstemp',{x:o.x,y:o.y,t});w.sfx('kontorstempel');if(t==='KOPI')w.pr.push({k:'kontorkopi',own:o.own,x:o.x,y:o.y+8,vx:o.vx*.86,vy:o.vy+10,age:o.age,b:0});},
    hurt(w,i,d,own){if(own<0||w._ud)return d;const o=1-i,p=w.st.pl[o];if(p.hp>1&&d*.25>=1){w._ud=1;w.hurt(o,Math.min(Math.round(d*.25),p.hp-1),-1);w._ud=0;w.em('kontorud',{x:p.x,y:p.y});}return d*.75;},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;d.nr++;if(d.n===1)w.pr.push({k:'kontorudlign',own:-1,x:700,y:300,age:0});else if(d.n===3)w.pr.push({k:'kontorbrand',own:-1,x:700,y:300,age:0});
      else{d.m.forEach((x,i)=>w.pr.push({k:'kontorstempel',own:-1,x,y:260,f:i?0:1,age:0}));d.m=d.n===2?maerker(w):[];}}},
  pal:{wall:'#c9c3a4',mot:'#bdb795',ice:'#f4f1e4',ice2:'#fff',lay:[['#8fa08a',50],['#c8b98c',50]],sp:['#fff'],liq:{a:'#8a7348',b:'rgba(122,98,56,.92)',c:'#54422a',line:'#e6d49a'}},
  cake(g,{top,R,path}){path(0);g.clip();g.fillStyle='#5b6a62';g.fillRect(0,0,W,H);const navne=['1987','HASTER','HASTER IKKE','GEMT','GLEMT','A–Å','DIVERSE','DIVERSE 2','KAGE','KLAGER','LUNE','TABT','BILAG 9','FERIE','Å NEJ','MUS','LARS?','MØDER','OM MØDER','NEJ'];
    for(let c=0,x=168;x<1236;c++){const w=[92,104,86][c%3],bin=c%4===2,y0=250;const col=['#8fa58f','#d2c08e','#a8b3bd'][c%3];
      for(let y=y0+(c%2)*24;y<H;y+=bin?92:66){if(bin){g.fillStyle='#4a3524';g.fillRect(x,y,w,92);let q=x+4;while(q<x+w-12){const b=13+R()*7;ink(g,rrP(q,y+8+R()*6,b,82,2),['#c4422e','#2a5ba8','#2f7a4a','#e0a52e','#3a3a46'][Math.floor(R()*5)],{lw:2.2,s:4,hi:1.4});ink(g,rrP(q+3,y+26,b-6,22,1),'#fbfaf2',{lw:1.2,s:0,hi:0});g.fillStyle=INKC;ell(g,q+b/2,y+76,2.6,2.6);g.fill();q+=b+1;}inkLine(g,P2(`M${x} ${y+91}h${w}M${x} ${y}v92M${x+w} ${y}v92`),3.4);}
        else{const op=R()<.12;ink(g,rrP(x,y,w,65,3),col,{lw:3.2,s:13,mid:true,hi:2.4});if(op){ink(g,polyP([[x+6,y+22],[x+w-6,y+22],[x+w+4,y+58],[x-4,y+58]]),shade(col,.14),{lw:3,s:8});for(let i=0;i<4;i++)ink(g,polyP([[x+14+i*17,y+22],[x+18+i*17,y+2],[x+34+i*17,y+6],[x+30+i*17,y+24]]),'#fbfaf2',{lw:2,s:3,hi:0});}
          ink(g,rrP(x+w/2-31,y+12+(op?18:0),62,17,2),'#fbfaf2',{lw:2,s:0,hi:0});tx(g,navne[Math.floor(R()*navne.length)],x+w/2,y+21+(op?18:0),12.5,INKC,{max:56});if(!op){ink(g,rrP(x+w/2-17,y+38,34,9,4),'#dfe3e0',{lw:2.4,s:4});if(R()<.09){g.fillStyle=INKC;g.fillRect(x+8,y+2,w-16,7);g.fillStyle='#ffe27a';ell(g,x+w/2-9,y+5.5,4,2.8);g.fill();ell(g,x+w/2+9,y+5.5,4,2.8);g.fill();}}}}
      x+=w+2;}
    // gulvtæppe af papirbunker
    baand(g,top,10,50,'rgba(30,14,44,.32)',null,3,.02);baand(g,top,-14,24,'#f2efe0',INKC,0);for(const d of[6,12,18]){const p=new Path2D();let on=0;for(let i=0;i<GW;i+=2){if(top[i]>9000)continue;const y=top[i]+d+boil(i*.13,d,1);on?p.lineTo(i*2,y):p.moveTo(i*2,y);on=1;}inkLine(g,p,1.6,'#a89e84');}
    for(let i=0;i<26;i++){const x=190+R()*1020,t=top[Math.floor(x/2)];if(t>9000)continue;g.save();g.translate(x,t+18+R()*12);g.rotate((R()-.5)*.8);ink(g,polyP([[-13,-8],[13,-8],[13,16],[-13,16]]),R()<.2?'#ffe27a':'#fbfaf2',{lw:2,s:4,hi:0});inkLine(g,P2('M-8 -2h16M-8 3h16M-8 8h10'),1.6,'#7c8598');g.restore();}konturTop(g,top,path,9);},
  wall(g,I){bag(g,I,'kontor',g=>{const R=lrand(8);g.fillStyle='#d3cba6';g.fillRect(0,0,1000,700);
      // loft
      patch(g,polyP([[0,0],[1000,0],[1000,40],[760,190],[240,190],[0,40]]),'#e9e4cd','#7c7658',3);for(let i=1;i<8;i++){const a=i/8;inkLine(g,polyP([[a*1400-200,0],[240+a*520,190]],false),2,'#a59d7a');}for(const y of[30,72,112,146,172])inkLine(g,P2(`M${240-(190-y)*1.6} ${y}H${760+(190-y)*1.6}`),2,'#a59d7a');
      for(const[a,b,c,d]of[[.2,.32,20,74],[.6,.74,20,74],[.38,.56,108,144],[.12,.26,108,144],[.72,.88,108,144]]){const X=(u,y)=>(u*1400-200)+((240+u*520)-(u*1400-200))*y/190;ink(g,polyP([[X(a,c),c],[X(b,c),c],[X(b,d),d],[X(a,d),d]]),'#fffef0',{lw:3,s:0,hi:0});}
      g.fillStyle='#c2b98f';g.fillRect(240,190,520,300);g.fillStyle='#b3a97e';g.beginPath();g.moveTo(760,190);g.lineTo(1000,40);g.lineTo(1000,700);g.lineTo(760,480);g.fill();inkLine(g,P2('M240 190H760M240 190V500M760 190V500'),3,'#6e6748');
      // vinduet med udsigt til mur
      ink(g,rrP(270,214,150,128,3),'#8f9aa0',{lw:4,s:0});for(let y=228;y<336;y+=18)for(let x=274+(y%36?0:12);x<416;x+=26)ink(g,rrP(x,y,24,15,1),'#9a6a52',{lw:1.4,s:0,hi:0});for(let y=218;y<300;y+=11)ink(g,rrP(272,y,146,8,1),'#e9e4cd',{lw:1.6,s:3,hi:0});
      // ur med 13 timer
      ink(g,ellP(500,240,38),'#fbfaf2',{lw:4,s:11});for(let i=0;i<13;i++)tx(g,''+(i+1),500+Math.sin((i+1)/13*6.283)*28,241-Math.cos((i+1)/13*6.283)*28,8.5,INKC);inkLine(g,P2('M500 240L486 222M500 240H520'),3.4);
      // plakater
      ink(g,rrP(590,206,132,150,3),'#fbfaf2',{lw:4,s:8});ink(g,rrP(600,216,112,84,2),'#7fb3c8',{lw:2.4,s:0,hi:0});ink(g,polyP([[600,300],[640,240],[664,274],[684,250],[712,300]]),'#5b7a5a',{lw:2.4,s:12});tx(g,'UDHOLDENHED',656,318,14.5,INKC,{max:112});tx(g,'Du er nummer 847',656,338,11.5,'#5a5648',{w:700});
      // skillevægge
      for(const[x,w,y,c]of[[-20,250,372,'#7c8f98'],[180,230,400,'#8d9d86'],[610,240,396,'#7c8f98'],[800,240,366,'#a08a6a']]){ink(g,rrP(x,y,w,330,5),c,{lw:4,s:30,mid:true});for(let i=0;i<5;i++){const q=x+24+R()*(w-60),z=y+22+R()*60;g.save();g.translate(q,z);g.rotate((R()-.5)*.3);ink(g,rrP(0,0,24,24,1),['#ffe27a','#fbfaf2','#f2a0b0'][i%3],{lw:1.8,s:4,hi:0});g.restore();}}
      // gummitræ, der har opgivet
      g.save();g.translate(140,372);for(const[a,b]of[[-34,-70],[-8,-98],[26,-80],[44,-36],[-46,-24]]){ink(g,P2(`M0 0Q${a*.2} ${b*.9} ${a} ${b}Q${a*1.5} ${b*.3} 0 0Z`),'#6d8a4a',{lw:2.6,s:7});}ink(g,polyP([[-22,-4],[22,-4],[16,34],[-16,34]]),'#a4553a',{lw:3,s:11});g.restore();});},
  back(g,I){const t=I.T,[kx,ky]=kig(I),d=I.st.wd||{};figur(g,I,-70);const slag=I.V.pr.some(o=>o.k==='kontorstempel');g.translate(700,220);
    spr(g,'wa_sag',0,20,640,720,g=>{ink(g,P2('M-270 340Q-290 170 -150 130L-60 110H60L150 130Q290 170 270 340Z'),'#c98a2e',{lw:7,s:76,mid:true,hi:5});for(let i=0;i<9;i++)inkLine(g,P2(`M${-232+i*58} ${200+Math.abs(i-4)*-3}V350`),3,'#8a5a1e');ink(g,polyP([[-64,108],[0,220],[64,108],[36,96],[-36,96]]),'#fbfaf2',{lw:5,s:14});for(const y of[240,286])ink(g,ellP(2,y,9),'#7a4226',{lw:3,s:4});
      // hår
      const H=[];for(let i=0;i<16;i++){const a=i/16*6.283;H.push([Math.cos(a)*(i%2?176:146),-70+Math.sin(a)*(i%2?172:142)]);}ink(g,blobP(H),'#a29ab8',{lw:7,s:58,mid:true,hi:6});for(let i=0;i<13;i++){const a=3.3+i*.24;inkLine(g,P2(`M${Math.cos(a)*118} ${-70+Math.sin(a)*114}q14 -16 22 4q-6 16 -18 8`),4,'#5f5678');}
      ink(g,P2('M-104 -96Q-60 -130 0 -128Q60 -130 104 -96Q116 10 74 80Q40 122 0 122Q-40 122 -74 80Q-116 10 -104 -96Z'),'#e8b08a',{lw:6,s:50,mid:true,hi:5});inkLine(g,P2('M-74 42Q-62 62 -70 80M74 42Q62 62 70 80M-30 -98H30M-36 -84H36M-84 20l-8 8M86 18l8 8'),4,'#8a4a34');
      ink(g,ellP(-108,20,11,15),'#fdfaf2',{lw:4,s:5});ink(g,ellP(108,20,11,15),'#fdfaf2',{lw:4,s:5});
      ink(g,rrP(94,196,96,58,5),'#fbfaf2',{lw:4,s:9});tx(g,'HEJ, JEG ER',142,211,11,'#5a5648');tx(g,'OPTAGET',142,233,19,'#c4222e');});
    // skuffen i panden
    const ab=d.n>=2?(F.sku=Math.min(1,(F.sku||0)+I.dt*.6)):(F.sku=0);if(ab>0){const h=58*smooth(ab);g.save();ink(g,rrP(-66,-120,132,64,4),'#2a1c2c',{lw:5,s:0,hi:0});ink(g,polyP([[-66,-62],[66,-62],[80,-62+h],[-80,-62+h]]),'#d79a74',{lw:5,s:14});ink(g,rrP(-80,-66+h,160,50*smooth(ab),4),'#e8b08a',{lw:5,s:12,mid:true});ink(g,rrP(-20,-46+h,40,11,5),'#dfe3e0',{lw:3.4,s:5});
      if(ab>.6){g.save();g.translate(0,-66-26*(ab-.6)/.4+Math.sin(t*3)*3);g.scale(.42,.42);const H=[];for(let i=0;i<12;i++){const a=i/12*6.283;H.push([Math.cos(a)*(i%2?92:76),-50+Math.sin(a)*(i%2?88:72)]);}ink(g,blobP(H),'#a29ab8',{lw:9,s:28});ink(g,ellP(0,-40,56,62),'#e8b08a',{lw:8,s:24});for(const s of[-1,1]){ink(g,ellP(s*26,-46,22,18),'#fff',{lw:7,s:0});g.fillStyle=INKC;ell(g,s*26-kx*8,-46+ky*6,8,9);g.fill();}inkLine(g,P2('M-18 -4H18'),8);g.restore();}g.restore();}
    // briller og blik
    const y0=ab>0?22*ab:0;g.translate(0,y0);for(const s of[-1,1]){const x=s*46,y=-18;const p=P2(`M${x-34*s} ${y-20}Q${x} ${y-26} ${x+44*s} ${y-34}Q${x+38*s} ${y+22} ${x} ${y+25}Q${x-34*s} ${y+22} ${x-34*s} ${y-20}Z`);ink(g,p,'#fdfdf4',{lw:9,s:7,hi:0,ink:'#6b1f3f'});const by=-y0;g.fillStyle=INKC;ell(g,x+kx*12,y+4+ky*8,8,10);g.fill();g.save();g.clip(p);ink(g,rrP(x-50,y-50+(t%7<.2?40:slag?-4:14),100,24,2),'#d79a74',{lw:4,s:0,hi:0});g.restore();}
    inkLine(g,P2('M-14 -28Q0 -36 14 -28'),8,'#6b1f3f');inkLine(g,P2('M-90 -44Q-130 40 -96 120M90 -44Q130 40 96 120'),3,'#e0a52e');inkLine(g,P2('M-8 -6Q-16 24 6 24'),5,'#8a4a34');
    if(slag)ink(g,ellP(0,58,24,17),'#5a1626',{lw:5,s:0,hi:0});else{ink(g,P2(`M-34 56Q0 46 34 56Q0 ${66+Math.max(0,Math.sin(t*9))*Math.max(0,Math.sin(t*.8))*12} -34 56Z`),'#c4422e',{lw:4,s:4,hi:0});}
    // kop
    g.save();g.translate(-236,190+Math.sin(t*.9)*5);ink(g,ellP(38,8,26,20),'#e8b08a',{lw:5,s:9});ink(g,rrP(-40,-46,74,88,8),'#fbfaf2',{lw:5,s:22,mid:true});inkLine(g,P2('M-40 -24Q-66 -24 -62 4Q-58 22 -40 18'),7);tx(g,'VERDENS',-3,-20,13,INKC);tx(g,'OKAYESTE',-3,-3,13,'#c4222e');tx(g,'KOLLEGA',-3,14,13,INKC);g.restore();},
  front(g,I){const s=I.st,d=s.wd||{},t=I.T;lys(g,I,0,(g,c)=>{const h=c.h;if(c.col%2){ink(g,rrP(-11,-h-4,22,h+6,8),'#5f9a4a',{lw:3,s:8,mid:true});for(let i=0;i<4;i++)inkLine(g,P2(`M-8 ${-8-i*h/4}l-4 -3M2 ${-12-i*h/4}l4 -4M8 ${-6-i*h/4}l4 -2`),2);ink(g,starP(0,-h-6,9,4,6),'#f2718f',{lw:2.2,s:2});}
      else{ink(g,rrP(-10,-h+18,20,h-16,2),'#e9e4d6',{lw:3,s:7});ink(g,P2(`M-13 ${-h+18}V${-h-10}Q0 ${-h-22} 13 ${-h-10}V${-h+18}Z`),'#8fc7dc',{lw:3,s:8,mid:true});g.fillStyle='#fff';ell(g,-3,-h+2+((t*9+c.x)%16-8)*-.6,2.4,2.4);g.fill();}});
    if(d.m&&!I.V.pr.some(o=>o.k==='kontorstempel')&&d.n<4&&I.G&&I.G.mode!=='demo'){const nu=d.n===1||d.n===3;for(const x of d.m)varselring(g,I,x,nu?'#ff5a4a':'#ffc531',nu?'NU':'om lidt');}},
  over(g,I){for(const q of F.st||[]){const a=I.T-q.t;if(a>1.5)continue;const z=1/I.cam.z,S=STEMP[q.y0];g.save();g.translate(q.x,q.y);g.scale(z,z);if(a<.3){g.save();g.translate(0,-10-Math.max(0,a-.08)*340);ink(g,P2('M-7 -34Q-9 -22 -12 -16H12Q9 -22 7 -34Q12 -52 0 -52Q-12 -52 -7 -34Z'),'#7a4226',{lw:3,s:7});ink(g,rrP(-34,-17,68,16,3),'#9b5a33',{lw:3,s:6});g.restore();}g.globalAlpha=clamp((1.5-a)*3,0,1);const lx=(q.x-I.toWorld(0,0).x)*I.cam.z,hw=S[0].length*7+14;g.translate(clamp(0,hw+8-lx,I.vw-hw-8-lx),0);g.rotate(-.12);const e=a<.1?1.5-a*5:1;g.scale(e,e);g.fillStyle='rgba(251,250,242,.94)';g.strokeStyle=S[1];g.lineWidth=4;g.beginPath();g.roundRect(-hw,2,hw*2,34,5);g.fill();g.stroke();tx(g,S[0],0,20,19,S[1]);g.restore();}},
  pot(g,kind,o,I){const d=retning(o),c=kf(kind),t=o.t,sc=SIDE[o.side===1?1:0],o1=o.mood==='o';castShadow(g,0,0,42,46);
    // kontorstol
    inkLine(g,P2('M0 -12V-4M-17 -2L0 -7L17 -2'),5);for(const x of[-18,0,18])ink(g,ellP(x,-1,3.6),'#2b2f3a',{lw:1.6,s:0,hi:0});ink(g,rrP(-d*30-(d>0?0:9),-44,9,32,4),'#3a4a66',{lw:2.6,s:4});ink(g,rrP(-22,-15,44,8,4),'#3a4a66',{lw:2.6,s:4});
    // rørpost-tud
    g.save();g.translate(0,-26);g.rotate(-rad(o.ang));ink(g,rrP(8,-7,33,14,2),'#dfe3e0',{lw:2.8,s:5});ink(g,rrP(35,-9.5,8,19,2),sc,{lw:2.6,s:4});g.restore();
    const b=P2('M-17 -12Q-28 -22 -23 -40Q-18 -54 0 -54Q18 -54 23 -40Q28 -22 17 -12Z');ink(g,b,c,{lw:2.8,s:13,mid:true});revner(g,b,o.hp,kind==='matcha'?'#dfe8dd':0);
    g.save();g.clip(b);ink(g,polyP([[-30,-10],[-26,-25],[0,-20],[26,-25],[30,-10]]),'#fbfaf2',{lw:2,s:5,hi:0});g.restore();ink(g,polyP([[-4,-23],[4,-23],[6+Math.sin(t*2)*1,-10],[0,-5],[-6,-10]]),sc,{lw:2.2,s:3,hi:0});
    const ex=d*4,ey=-37,lx=Math.cos(rad(o.ang))*2,ly=-Math.sin(rad(o.ang))*2;for(const s of[-1,1]){const x=ex+s*7.6;ink(g,rrP(x-6.6,ey-5.6,13.2,11.2,3),'#fff',{lw:2.4,s:0,hi:0});g.fillStyle=INKC;ell(g,x+lx,ey+ly+1,2.4,o1?4:2.6);g.fill();if(!o1){g.fillStyle=shade(c,-.2);g.fillRect(x-5.4,ey-4.6,10.8,3.4);}}
    inkLine(g,o1?P2(`M${ex-3} -26a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`):P2(`M${ex-6} -27H${ex+6}`),2.4,kind==='matcha'?'#fff':INKC);
    // frisurer
    g.save();g.translate(0,-(o.lid||0)*14);const H='#5a3a24';if(kind==='kamille'||kind==='chai'){ink(g,blobP([[-20,-46],[-18,-60],[0,-64],[18,-60],[20,-46],[0,-54]]),kind==='chai'?'#2b2030':'#d8d3dc',{lw:2.6,s:7});ink(g,ellP(0,-67,8),kind==='chai'?'#2b2030':'#d8d3dc',{lw:2.6,s:4});}
    else if(kind==='earl'||kind==='kurt'){inkLine(g,P2('M-16 -50Q0 -66 17 -50M-14 -53Q0 -70 19 -55M-10 -56Q4 -72 20 -60'),2.4,H);}
    else if(kind==='matcha'){ink(g,P2('M-19 -47Q-18 -62 0 -62Q18 -62 19 -47Q0 -56 -19 -47Z'),'#e4e0d6',{lw:2.6,s:5});}
    else{ink(g,rrP(-22,-58,7,16,3),'#2b2f3a',{lw:2.4,s:3});inkLine(g,P2('M-19 -56Q0 -72 19 -56'),5);inkLine(g,P2(`M-18 -42Q-16 -26 -6 -27`),3);}g.restore();
    if(kind==='earl')inkLine(g,P2(`M${ex-11} -29Q${ex} -34 ${ex+11} -29`),4,H);strik(g,o,-22,24);},
  ammo(g,o,I){if(o.k==='te'){ink(g,polyP([[-12,-5],[-5,-13],[4,-11],[12,-6],[13,5],[5,12],[-4,11],[-13,6]]),'#fbfaf2',{lw:2.6,s:8,mid:true});inkLine(g,P2('M-5 -13L-2 -3L-12 -5M-2 -3L6 4L12 -6M6 4L5 12'),1.8);return true;}
    if(o.k==='kontorkopi'){g.rotate(Math.sin(o.age*.2)*.3);ink(g,rrP(-11,-14,22,28,1),'#dbe6f7',{lw:2.6,s:5});tx(g,'KOPI',0,-4,8.5,'#2a56b8');inkLine(g,P2('M-7 4H7M-7 8H4'),1.6,'#2a56b8');return true;}
    if(o.k==='sukker'){ink(g,P2('M-16 6V0L-10 -8L14 -10Q18 -6 14 -2L-6 2V6Z'),'#c4422e',{lw:2.6,s:5});ink(g,rrP(-16,6,32,5,1),'#8f98a4',{lw:2.4,s:2});return true;}if(o.k==='bolle'){ink(g,ellP(0,0,13),'#e0a52e',{lw:2.6,s:8});inkLine(g,P2('M-12 -4Q0 6 12 -5M-8 -10Q4 0 6 12M8 -10Q-4 0 -8 10'),2.4,'#c4422e');return true;}},
  screen(g,I){const{vw,vh,T:t}=I,d=I.st.wd||{},b=vh-I.area.b;
    // lysstofrør: grønligt skær, der ikke har det godt
    const f=I.calm?0:(Math.sin(t*2.1)+Math.sin(t*3.7)>1.5?.13:0);g.fillStyle='rgba(20,34,20,'+f+')';g.fillRect(0,0,vw,vh);
    if(I.V.pr.some(o=>o.k==='kontorbrand')&&!I.calm){g.fillStyle='rgba(230,40,30,'+(.14+.12*Math.sin(t*9))+')';g.fillRect(0,0,vw,vh);}
    if(!d.q||!I.G||I.G.mode==='demo'||trans&&trans.t<2.4)return;const S=STEMP[d.q[Math.min(d.n,4)]],x=10,y=I.area.t+56,w=150;g.save();g.translate(x,y);g.fillStyle='#0b1224';g.beginPath();g.roundRect(4,4,w,76,7);g.fill();g.fillStyle='#14203f';g.strokeStyle='#fff6e4';g.lineWidth=2.5;g.beginPath();g.roundRect(0,0,w,76,7);g.fill();g.stroke();tx(g,'Dagens stempel',w/2,15,15,'#fff6e4',{w:800});g.fillStyle='#fbfaf2';g.beginPath();g.roundRect(8,27,w-16,24,3);g.fill();tx(g,S[0],w/2,40,17,S[1],{max:w-24});tx(g,'Nu: nr. '+(d.nr||0),w/2,63,15,'#ffc531',{w:800});g.restore();},
  trans(g,f,I,snap){const{vw,vh}=I,dp=snap.width/vw,p1=clamp(f/.3,0,1),n=18,w=vw/n; // gammel virkelighed stemples og makuleres
    const q=clamp((f-.36)/.64,0,1);for(let i=0;i<n;i++){const d=Math.pow(q,1.7)*(vh*1.15)*(1+.25*Math.sin(i*2.3)),s=Math.sin(i*1.7)*q*26;g.drawImage(snap,i*w*dp,0,w*dp+1,snap.height,i*w+s,d,w+(q?-1:1),vh);}
    if(q<.55){g.save();g.translate(vw/2,vh*.4+q*vh*.7);g.rotate(-.2);const e=2.4-1.4*p1*p1;g.scale(e,e);g.globalAlpha=p1;const W0=Math.min(vw*.42,280);g.strokeStyle='#c4222e';g.lineWidth=8;g.fillStyle='rgba(251,250,242,.9)';g.beginPath();g.roundRect(-W0,-44,W0*2,88,10);g.fill();g.stroke();tx(g,'VIDERESTILLET',0,3,40,'#c4222e',{max:W0*1.85});g.restore();}
    if(q>0){const y=vh*.86;ink(g,rrP(-20,y,vw+40,vh*.3,8),'#5a6472',{lw:6,s:20,mid:true});g.fillStyle=INKC;g.fillRect(16,y+16,vw-32,9);}},
  onEvent(e,V){if(e.k==='kontorstemp')(F.st=(F.st||[]).filter(q=>FT()-q.t<1.5)).push({x:e.x,y:e.y,y0:e.t,t:FT()});if(e.k==='kontorud')word(e.x,e.y-104,'Udligning','#ffc531',20);}};
SFX.kontorstempel=({tone,noise})=>{noise(.06,.5,700,150);tone(150,70,.09,.4);tone(480,300,.05,.12,'square',.07);};
SFX.kontorbank=({tone,noise})=>{noise(.45,.7,900,50);tone(90,30,.5,.6);};
SFX.kontorsuk=({noise,tone})=>{noise(.8,.2,1400,300,0,'bandpass');tone(300,210,.7,.05,'triangle');};
SFX.kontorkasse=({tone,noise})=>{noise(.06,.3,4000,2000);tone(2093,2093,.4,.1,'sine',.06);tone(2637,2637,.5,.09,'sine',.12);};
SFX.kontoralarm=({tone})=>{for(let i=0;i<6;i++)tone(i%2?620:830,i%2?620:830,.2,.12,'square',i*.24);};

// ================================================================ ARKADE
const AX=[-420,-300,-180,-60,60,180,300,420],ay=(d,i)=>150+(i>7?62:0)+d.n*44,ax=i=>700+AX[i%8];
PROJ.arkbombe={step(w,o){const s=w.st;if(o.age<o.w)return;if(o.age===o.w)w.sfx('arkbombe');o.vy=Math.min(300,o.vy+4);o.y+=o.vy*DT;o.x+=o.dx*DT;const h=w.potHit(o,6),t=w.solid(o.x,o.y);if(h>=0||t){w.op(0,o.x,o.y,20);w.em('boom',{x:o.x,y:o.y,r:30,look:'ark'});w.sfx('arkbum');s.pl.forEach((p,i)=>{if(p.hp>0&&dist(o.x,o.y,p.x,p.y-24)<56)sk(w,i,7);});w.kill(o);}else if(o.y>s.coffee||o.age>400)w.kill(o);},
  draw(g,o,I){if(o.age<o.w)return;pix(g,I.T%.3<.15?BOM:BOM2,o.x-15,o.y-24,6,{a:'#ffd23e',b:'#ff5a36',c:'#fff'});}};
PROJ.arkover={step(w,o){if(o.age===1){w.em('arkover',{});w.sfx('arkover');}if(o.age>165)w.kill(o);},draw(){}};
// pixelbilleder: bogstav = farve
// MA: ond tekop med ét øje og hank · MB: teposespøgelse med snor
const MA=[['..d..d.d...','...d..d....','aaaaaaaa...','abbbbbbaaa.','abccbbba.a.','abccbbbaaa.','.abbbbba...','..aaaaa....','..a...a....','.aa...aa...'],['...d..d....','..d..d.d...','aaaaaaaa...','abbbbbbaaa.','abbbccba.a.','abbbccbaaa.','.abbbbba...','..aaaaa....','..a...a....','..aa.aa....']];
const MB=[['.....dd....','....d......','...aaaaa...','..aaaaaaa..','..abbabba..','..abcabca..','..aaaaaaa..','..accccca..','..aaaaaaa..','..a.aaa.a..'],['....dd.....','......d....','...aaaaa...','..aaaaaaa..','..abbabba..','..acbacba..','..acccccaa.','..accccca..','..aaaaaaa..','...a.a.a...']];
const BOM=['..c..','.aaa.','aabaa','.aaa.','..b..','.b...'],BOM2=['..c..','.bbb.','bbabb','.bbb.','..a..','...a.'];
const pix=(g,m,x,y,s,c)=>{for(const k in c){g.fillStyle=c[k];g.beginPath();for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++)if(m[j][i]===k)g.rect(x+i*s,y+j*s,s+.4,s+.4);g.fill();}};
// egen lille pixelskrift 3x5
const PF={};const PFR='A25755B65656C34443D65556E74647F74644G34553H55755I72227J11152K55655L44447M57755N65555O75557P65644Q25563R65655S34216T72222U55557V55552W55775X55255Y55222Z71247Æ36765Ø35756Å20755075557126227271747371717455711574717674757771122875757975717.00002-00700!22202?71202:02020×05250/11244 00000%51245';
for(let i=0;i<PFR.length;i+=6)PF[PFR[i]]=PFR.slice(i+1,i+6);
const pt=(g,t,x,y,s,c,sh,al=.5)=>{t=t.toUpperCase();const w=t.length*4*s-s;x=Math.round(x-w*al);y=Math.round(y);const go=(dx,dy,col)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<t.length;k++){const f=PF[t[k]]||PF['?'];for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(+f[r]>>(2-b)&1)g.rect(x+(k*4+b)*s+dx,y+r*s+dy,s,s);}g.fill();};if(sh)for(const[a,b]of[[s,0],[-s,0],[0,s],[0,-s],[s,s]])go(a,b,sh);go(0,0,c);return w;};
const pixS=(g,k,m,x,y,s,c)=>{const w=m[0].length*s,h=m.length*s;spr(g,k,x+w/2,y+h/2,w+2,h+2,g=>pix(g,m,-w/2,-h/2,s,c));};
const BOSS=['..aa..................aa..','.aaaa................aaaa.','.aabaaa............aaabaa.','.aabbaaaa........aaaabbaa.','.aabbbaaaaaaaaaaaaaabbbaa.','.aaaaaaaaaaaaaaaaaaaaaaaa.','aaaaaaaaaaaaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaaaaaaaaaaaa','aaaacccccaaaaaaaacccccaaaa','aaacccccccaaaaaacccccccaaa','aaacccccccaaaaaacccccccaaa','aaacccccccaaaaaacccccccaaa','aaaacccccaaaaaaaacccccaaaa','aaaaaaaaaaaaddaaaaaaaaaaaa','aaaaaaaaaaaaddaaaaaaaaaaaa','.aaaaaaeeeeeeeeeeeeaaaaaa.','.aaaaaaefefefefefeeaaaaaa.','..aaaaaeeeeeeeeeeeeaaaaa..','..aaaaaeefefefefefeaaaaa..','...aaaaaeeeeeeeeeeaaaaa...','....aaaaaaaaaaaaaaaaaa....'];
WORLDS.arkade={n:'Arkaden',d:'Skud ud i den ene side kommer ind i den anden. Monstrene rykker ned!',tier:2,turns:4,noCat:true,
  help:'Banen hænger sammen i siderne: Skyd ud til venstre, og skuddet kommer ind fra højre. Et skud dræber alle de pixelmonstre, det flyver igennem, og hvert monster giver 6 sukker. Dem, der er tilbage, rykker ned og smider en bombe mod hver spiller.',
  rules:{enter(w){w.st.wd={n:0,a:AX.concat(AX).map(()=>1),p:0};},
    pro(w,o){if(o.x<60){o.x+=1280;if(!o.probe){w.sfx('arkport');w.em('arkport',{x:60,x2:1340,y:o.y});}}else if(o.x>1340){o.x-=1280;if(!o.probe){w.sfx('arkport');w.em('arkport',{x:1340,x2:60,y:o.y});}}
      if(o.probe||o.own<0)return;const d=w.st.wd;for(let i=0;i<16;i++)if(d.a[i]&&Math.abs(o.x-ax(i))<34&&Math.abs(o.y-ay(d,i))<30){d.a[i]=0;d.p+=100;w.st.pl[o.own].sugar+=6;w.em('puff',{x:ax(i),y:ay(d,i),n:14,col:['#ffd23e','#ff5a9c','#4ae0d0'],sp:220,o:{r:6,g:0}});w.say(ax(i),ay(d,i)-20,'+6 sukker','#ffd23e');w.sfx('arkmonster');}},
    tick:red,
    after(w){const s=w.st,d=s.wd;d.n++;w.sfx('arkned');const v=d.n===3?165:0;if(v)w.pr.push({k:'arkover',own:-1,x:700,y:330,age:0});
      s.pl.forEach((p,i)=>{let b=-1,bd=1e9;for(let k=0;k<16;k++){const q=Math.abs(ax(k)-p.x);if(d.a[k]&&q<230&&q<=bd){bd=q;b=k;}}if(b<0)return;const x=ax(b),y=ay(d,b)+24,m=clamp(p.x+(rnd(s)*2-1)*62,190,1210);w.pr.push({k:'arkbombe',own:-1,x,y,vy:120,dx:(m-x)/Math.max(.6,(p.y-y)/250),w:24+i*16+v,age:0});});}},
  pal:{wall:'#14143a',mot:'#1c1c4e',ice:'#5ad24a',ice2:'#c9f27a',lay:[['#c8552e',30],['#a03a2a',30]],sp:['#fff'],liq:{a:'#8a1f6a',b:'rgba(214,52,120,.95)',c:'#6a1450',line:'#ffd23e'}},
  cake(g,{top,R,path}){path(0);g.clip();const q=20;for(let y=240,j=0;y<H;y+=q,j++)for(let x=160,i=0;x<1240;x+=q,i++){const t=top[Math.min(GW-1,(x+10)>>1)],d=y-t;const br=(j%2?i:i+1)%2;let c=d<70?'#d8662e':d<170?'#a8402e':'#5a2a5e';const k=Math.floor(R()*40);g.fillStyle=c;g.fillRect(x,y,q,q);g.fillStyle=shade(c,.35);g.fillRect(x,y,q,4);if(!br)g.fillRect(x,y,4,q);g.fillStyle=shade(c,-.45);g.fillRect(x,y+q-4,q,4);if(br)g.fillRect(x+q-4,y,4,q);
        if(d>60&&k===3){g.fillStyle='#ffd23e';g.fillRect(x+4,y+4,12,12);g.fillStyle='#fff';g.fillRect(x+4,y+4,4,4);}if(d>150&&k===7){g.fillStyle='#4ae0d0';g.fillRect(x+8,y,4,20);g.fillRect(x,y+8,20,4);}}
    // skatte og fejl i terrænet
    for(const[x,y]of[[330,700],[1060,690],[700,640]]){g.fillStyle='#0a0a20';g.fillRect(x-50,y-40,100,80);pix(g,MB[0],x-33,y-30,6,{a:'#8a8ac0',b:'#fff',c:'#0a0a20',d:'#fff'});}
    for(let i=0;i<GW;i+=10){const t=top[i];if(t>9000)continue;const x=i*2,y=Math.floor(t/4)*4;g.fillStyle='#0a0a20';g.fillRect(x,y-20,20,50+(i%20?8:0));g.fillStyle='#4aba3e';g.fillRect(x,y-20,20,42+(i%20?8:0));g.fillStyle='#c9f27a';g.fillRect(x,y-20,20,28);g.fillStyle='#2a7a34';g.fillRect(x+(i%20?4:12),y+14,4,8);}
    path(0);g.strokeStyle='#0a0a20';g.lineWidth=8;g.stroke();},
  wall(g,I){bag(g,I,'arkade',g=>{const R=lrand(6);const q=8,B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*q,y*q,w*q,h*q);};B(0,0,125,90,'#14143a');for(let j=0;j<5;j++)B(0,26+j*6,125,6+40*(j===4),['#1e1a50','#33206a','#5a2a7e','#93367e','#d24a72'][j]);for(let j=0;j<5;j++)for(let i=0;i<125;i++)if((i+j)%2)B(i,25+j*6,1,1,['#1e1a50','#33206a','#5a2a7e','#93367e','#d24a72'][j]);
      for(let i=0;i<70;i++)B(Math.floor(R()*125),Math.floor(R()*30),1,1,['#fff','#ffd23e','#4ae0d0'][i%3]);
      // solen i striber
      for(let y=-13;y<14;y++){if(y>1&&(y%4===0||(y>7&&y%4===1)))continue;const w=Math.round(Math.sqrt(196-y*y));B(88-w,34+y,w*2,1,y<-4?'#ffe27a':y<4?'#ffb52e':'#ff7a3e');}
      let h=8;for(let i=0;i<125;i+=2){h=clamp(h+Math.round((R()-.5)*5),3,20);B(i,58-h,2,40,'#4a2470');B(i,58-h,2,1,'#7a3e9a');}h=5;for(let i=0;i<125;i++){h=clamp(h+Math.round((R()-.5)*3),1,11);B(i,64-h,1,40,'#2a1650');if(R()<.3)B(i,66-h+Math.floor(R()*4),1,1,'#ffd23e');}});},
  back(g,I){const t=I.T,[kx,ky]=kig(I);figur(g,I,-30);const s=15,x=700-13*s,y=-30+Math.round(Math.sin(t*1.5)*1.4)*8,ov=I.V.pr.some(o=>o.k==='arkover'||o.k==='arkbombe'),bl=t%4<.16;g.translate(x,y);
    pixS(g,'wa_bs',BOSS,8,8,s,{a:'#0a0a20',b:'#0a0a20',c:'#0a0a20'});pixS(g,'wa_b'+bl,BOSS,0,0,s,{a:'#7a3ec8',b:'#ff7ab0',c:bl?'#5a2a9e':'#ffe27a',d:'#ff7ab0',e:'#2a0a30',f:'#fff'});
    g.fillStyle='#a56aec';for(const[a,b,w]of[[1,4,8],[2,6,9],[1,1,1],[0,7,2]])g.fillRect(a*s,b*s,w*s,s*.8);g.fillStyle='#4e2292';for(const[a,b,w,h]of[[23,7,3,8],[20,15,4,4],[8,20,14,1],[24,1,1,5]])g.fillRect(a*s,b*s,w*s,h*s);
    if(!bl)for(const q of[3,16]){g.fillStyle='#c4222e';g.fillRect((q+2+Math.round(kx*2))*s,(9+Math.round(ky))*s,s*3,s*3);g.fillStyle='#0a0a20';g.fillRect((q+3+Math.round(kx*2))*s,(9+Math.round(ky))*s,s,s*3);}
    if(ov){g.fillStyle='#2a0a30';g.fillRect(8*s,15*s,10*s,5*s);g.fillStyle='#fff';for(let i=0;i<5;i++){g.fillRect((8+i*2)*s,15*s,s,s*1.6);g.fillRect((9+i*2)*s,18.4*s,s,s*1.6);}g.fillStyle='#ff5a36';g.fillRect(11*s,17*s,4*s,2*s);}
    // livbjælke, der aldrig falder
    g.fillStyle='#0a0a20';g.fillRect(30,-54,330,30);g.fillStyle='#ff3e5a';g.fillRect(36,-48,318,18);g.fillStyle='#ffb0ba';g.fillRect(36,-48,318,5);},
  mid(g,I){},
  front(g,I){const d=I.st.wd||{},t=I.T,fr=Math.floor(t*2)%2;lys(g,I,0,(g,c)=>{const h=Math.round(c.h/6)*6;g.fillStyle='#0a0a20';g.fillRect(-18,-h-30,36,h+34);g.fillStyle='#4ae0d0';g.fillRect(-12,-h-24,24,h+24);g.fillStyle='#c9fff6';g.fillRect(-12,-h-24,6,h+24);g.fillStyle='#1c8a96';g.fillRect(6,-h-24,6,h+24);g.fillStyle=fr?'#ffd23e':'#ff5a9c';g.fillRect(-12,-h-24,24,9);});
    // porte i siderne
    for(const x of[60,1340]){const hot=F.port&&t-F.port.t<.4;for(let y=-300,i=0;y<740;y+=48,i++){g.fillStyle=(i+Math.floor(t*4))%3?'#4ae0d0':'#fff';if(hot)g.fillStyle='#ffd23e';g.fillRect(x-6,y,12,30);}g.fillStyle=hot?'#ffd23e':'#4ae0d0';for(const y of[80,380]){const s=x<700?-1:1;for(let k=0;k<4;k++)g.fillRect(x+s*(16+k*8)-4,y-(3-k)*8,8,(3-k)*16+8);}}
    if(d.a)for(let i=0;i<16;i++)if(d.a[i]){const x=ax(i)+(Math.floor(t*2)%4<2?-1:1)*6,y=ay(d,i),m=(i>7?MB:MA)[fr],o=5.4;F.my=F.my||{};F.my[i]=F.my[i]===undefined||F.my[i]>y+1?y:F.my[i]+Math.min(y-F.my[i],I.dt*60);const yy=Math.round(F.my[i]/8)*8;pixS(g,'wa_ms'+(i>7)+fr,m,x-30+5,yy-27+5,o,{a:'#0a0a20'});pixS(g,'wa_mm'+(i>7)+fr,m,x-30,yy-27,o,i>7?{a:'#ff8a4a',b:'#fff',c:'#2a0a30',d:'#fff'}:{a:'#eef4ff',b:'#5ad24a',c:'#c4222e',d:'#9ad0ff'});}},
  pot(g,kind,o,I){const sc=SIDE[o.side===1?1:0],c=kind==='matcha'?'#7a9a6a':kf(kind),d=retning(o),go=Math.floor(o.t*(o.p&&o.p.hop?10:3))%2;const m=['....eeee....','.....ee.....','..aaaaaaaa..','.aaaaaaaaab.','.awwaawwaab.','hawkaawkaabh','haaaaaaaaabh','haakkkkkaabh','.saaaaaaabs.','..sssssssb..',go?'..kk...kk...':'...kk.kk....'];
    const s=5.2,x=-31.2,y=-57;const f=d<0?m.map(r=>[...r].reverse().join('')):m;for(const[a,b]of[[s,0],[-s,0],[0,s],[0,-s]])pix(g,m.map(r=>r.replace(/[^.]/g,'z')),x+a,y+b,s,{z:'#0a0a20'});
    g.save();g.translate(0,-26);g.rotate(-Math.round(o.ang/7.5)*7.5*PI/180);g.fillStyle='#0a0a20';g.fillRect(4,-12,42,24);g.fillStyle=sc;g.fillRect(8,-7,34,14);g.fillStyle='#fff';g.fillRect(34,-7,8,14);g.restore();
    pix(g,f,x,y,s,{a:c,b:shade(c,-.4),s:sc,e:sc,h:sc,w:'#fff',k:'#0a0a20'});if(o.mood==='o'){g.fillStyle='#ff3e5a';g.fillRect(x+3*s,y+7*s,s*5,s*1.6);}if(o.cosy>13){g.fillStyle=sc;g.fillRect(x+s,y+2*s,s*10,s);g.fillStyle='#fff';for(let i=1;i<10;i+=2)g.fillRect(x+(i+.5)*s,y+2*s,s,s);}
    if(o.hp<.5&&go){g.fillStyle='#ff3e5a';g.fillRect(-4,-72,8,8);}},
  ammo(g,o,I){g.rotate(-(o.k==='te'?Math.atan2(o.vy,o.vx)+Math.PI/2:o.age*.14*(o.vx>0?1:-1)));if(o.k==='te'||o.k==='kage'){const f=I.T%.2<.1;pix(g,['.kkkk.','kabbak','kbccbk','kbccbk','kabbak','.kkkk.'],-18,-18,6,{k:'#0a0a20',a:f?'#ffd23e':'#4ae0d0',b:f?'#ffd23e':'#fff',c:'#ff5a36'});return true;}},
  screen(g,I){const{vw,vh,T:t,dpr:dp}=I,P=Math.max(2,Math.round(vw/300)),w=Math.ceil(vw/P),h=Math.ceil(vh/P);if(!F.lc){F.lc=document.createElement('canvas');}if(F.lc.width!==w||F.lc.height!==h){F.lc.width=w;F.lc.height=h;}const q=F.lc.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(g.canvas,0,0,w*P*dp,h*P*dp,0,0,w,h);
    g.imageSmoothingEnabled=false;g.drawImage(F.lc,0,0,w*P,h*P);const b=vh-I.area.b,top=I.area.t;
    // glitch: vandrette skiver der skrider, og farver der falder ud af registeret
    if(!I.calm){const k=Math.floor(t*2.5),R=lrand(k);if(R()<(I.st.wleft===1?.75:.3))for(let i=0;i<3;i++){const y=Math.floor(R()*h),hh=2+Math.floor(R()*9),d=Math.round((R()-.5)*22)*P;g.drawImage(F.lc,0,y,w,hh,d,y*P,w*P,hh*P);}}
    if(I.st.wleft===1){const R=lrand(11+Math.floor(t*1.5)),z=P*2,n=5;for(let i=0;i<n;i++)for(let y=top;y<top+(b-top)*.34;y+=z*6)if(R()<.62-i*.09)pt(g,'0A7X?%ÆKQ!8Ø'[Math.floor(R()*12)],vw-(i+1)*z*4+z,y,z,['#4ae0d0','#ff5a9c','#ffd23e','#fff'][Math.floor(R()*4)],'#0a0a20',0);}
    // navne og tal skarpt ovenpå
    if(I.G&&I.G.mode!=='demo'){I.st.pl.forEach((p,i)=>{if(p.broken||p.hp<=0)return;const[x,y]=skaerm(I,p.x,p.y-76);const n=p.name.slice(0,12),ww=n.length*8+10;g.fillStyle='#0a0a20';g.fillRect(x-ww/2,y-27,ww,20);pt(g,n,x,y-22,2,SIDE[i]);});
      const d=I.st.wd||{},R=p=>(''+p).padStart(4,'0');pt(g,'POINT '+R(d.p||0),12,top+54,3,'#fff','#0a0a20',0);pt(g,'REKORD 9999',12,top+78,2,'#ffd23e','#0a0a20',0);}
    g.fillStyle='rgba(6,6,24,.2)';for(let y=0;y<b;y+=P*2)g.fillRect(0,y,vw,P*.8);
    // spillet snyder: falsk GAME OVER
    const a=F.over?t-F.over:9;if(a<2.7){g.fillStyle='#0a0a20';g.fillRect(0,top-4,vw,b-top+8);const cy=(top+b)/2,z=Math.min(9,Math.floor(vw/42));if(a<1.9){pt(g,'GAME',vw/2,cy-z*7,z,'#ff3e5a');pt(g,'OVER',vw/2,cy-z*.5,z,'#ff3e5a');pt(g,'INDSÆT EN TEPOSE',vw/2,cy+z*8,3,Math.floor(a*3)%2?'#ffd23e':'#7a6a2a');pt(g,''+Math.max(0,9-Math.floor(a*5)),vw/2,cy+z*12,z,'#fff');}else{pt(g,'NÅ NEJ.',vw/2,cy-z*4,z-2,'#5ad24a');pt(g,'VI LEGER BARE.',vw/2,cy+z*4,4,'#fff');}}},
  trans(g,f,I,snap){const{vw,vh}=I;if(f<.55){const n=Math.max(8,Math.floor(vw/(2+Math.pow(f/.55,2)*60))),m=Math.ceil(n*vh/vw);const c=F.tc=F.tc||document.createElement('canvas');c.width=n;c.height=m;c.getContext('2d').drawImage(snap,0,0,n,m);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,vw,vh);}
    else{const q=(f-.55)/.45;if(q<.45){const k=1-q/.45;g.fillStyle='#0a0a20';g.fillRect(0,0,vw,vh);g.fillStyle='#fff';g.fillRect(vw*.5*(1-k)*.9,vh*.4-2-k*30,vw*(1-(1-k)*.9),4+k*60);}else{const k=(q-.45)/.55,h=vh*.4;g.fillStyle='#0a0a20';g.fillRect(0,0,vw,h*(1-k));g.fillRect(0,h+(vh-h)*k,vw,vh);g.fillStyle='#4ae0d0';g.fillRect(0,h*(1-k)-3,vw,3);g.fillRect(0,h+(vh-h)*k,vw,3);}}},
  onEvent(e,V){if(e.k==='arkover')F.over=FT();if(e.k==='arkport')F.port={...e,t:FT()};}};
SFX.arkport=({tone})=>{tone(300,1500,.12,.12,'square');tone(1500,300,.12,.08,'square',.1);};
SFX.arkbombe=({tone})=>{tone(1100,160,.6,.09,'square');};
SFX.arkbum=({tone,noise})=>{noise(.25,.4,1200,100);tone(200,40,.25,.2,'square');};
SFX.arkmonster=({tone})=>{tone(880,880,.05,.12,'square');tone(1320,1320,.05,.12,'square',.05);tone(1760,1760,.1,.12,'square',.1);};
SFX.arkned=({tone})=>{[110,98,87,82].forEach((f,i)=>tone(f,f,.1,.16,'square',i*.12));};
SFX.arkover=({tone})=>{[523,494,466,440,415,392].forEach((f,i)=>tone(f,f*.97,.18,.13,'square',i*.2));[523,659,784,1047].forEach((f,i)=>tone(f,f,.09,.13,'square',1.95+i*.08));};
}
