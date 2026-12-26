p='/home/claude/te/ui.js';s=open('/home/claude/te/v2/../ui.js').read()
def r(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
cut("const SAY=","\n","const SAY=['Skål.','Jeg kan se din revne','Stå stille','Det var et uheld','Du lyder hul','Kig bag dig'];")
r("setAttribute(a,p[a]);}e.append","setAttribute(a==='tip'?'data-tip':a,p[a]);}e.append")
r("let trans=null;let G","const DEMO=()=>!!G&&G.mode==='demo',TIP=(e,t)=>{if(e.dataset.tip!==t)e.dataset.tip=t;}; // TIP: forklaringen, når man peger i 1 sekund\nlet trans=null;let G")
# --- areal
cut("function areas(){","\nfunction frameBox","""let ctlH=0;
function areas(){const cr=$('card'),ease=(k,v,f)=>{area[k]=Math.abs(v-area[k])<1||!area[k]?v:area[k]+(v-area[k])*f;};ease('l',vh<520&&!cr.hidden&&$('home').hidden?cr.offsetWidth+14:0,.16);
  if(!$('home').hidden){area.t=vh<520?0:$('home').firstChild.offsetHeight*.9;area.b=vh<520?0:$('home').lastChild.offsetHeight+10;return;}
  const h=$('hud'),hh=h.hidden?0:h.offsetHeight;ease('t',hh?hh+2:0,.14);if(areas.v!==hh){areas.v=hh;document.documentElement.style.setProperty('--hh',hh+'px');}
  // bunden beholder sin højde, også mens man venter, så banen ikke hopper ved hvert skud
  if(!$('ctl').hidden)ctlH=$('ctl').offsetHeight;area.b=hh?ctlH||(vw<700&&vh>520?106:56):0;}""")
r("tile={};}\nlet tile","tile={};ctlH=0;}\nlet tile")
# --- tekster i luften: højst to ad gangen, skade på samme potte lægges sammen
cut("function word(","\n","""let textQ=[];const TL=2.3; // sekunder en tekst bliver stående
function word(x,y,t,c,s=26,sum){if(sum){const q=texts.concat(textQ).find(q=>q.k===sum.k&&q.l<TL-.6);if(q){q.n+=sum.n;q.t=sum.f(q.n);q.s=Math.max(q.s,s);q.l=Math.min(q.l,.7);return;}}
  const o={x,y,t,c,s,l:0,k:sum&&sum.k,n:sum?sum.n:0};if(texts.length<2)texts.push(o);else if(sum)textQ.unshift(o);else if(!textQ.length)textQ.push(o);textQ.length=Math.min(2,textQ.length);}""")
r("word(e.x,e.y-66,'−'+e.d,'#fff',26+Math.min(20,e.d*.4));","word(e.x,e.y-66,'−'+e.d,'#f4ead0',27+Math.min(16,e.d*.35),{k:'h'+e.i,n:e.d,f:n=>'−'+n});")
r("'strik −'+e.d,SIDE[e.i],17)","'strik −'+e.d,SIDE[e.i],19,{k:'c'+e.i,n:e.d,f:n=>'strik −'+n})")
r("'+'+e.d,'#ffe07a',26)","'+'+e.d,'#e6cf86',26,{k:'g'+e.i,n:e.d,f:n=>'+'+n})")
r("if(e.look==='teeth')word(e.x,e.y-40,'NAP!','#ff7f9e',34);","if(e.look==='teeth')word(e.x,e.y-40,'Nap','#e9e0c8',30);")
r("shake=Math.max(shake,e.r*.16)","shake=Math.max(shake,e.r*.08)");r("shake=16;","shake=8;");r("snd.boom(40);shake=10;","snd.boom(40);shake=6;")
r("druknede i kaffe'","er væk i kaffen'")
# --- én besked ad gangen
cut("let toastT=0;","\n\n// ---------- tegning","""// én besked ad gangen. Store beskeder venter på hinanden; små viger for store
let toastN=null,toastQ=null;
function toast(t,big){if(!G||G.mode==='demo'||!t)return;const now=performance.now();if(toastN){if(toastN.big){if(big)toastQ=t;return;}if(!big&&now-toastN.at<900)return;}
  const d=el('div',{text:t,cls:big?'big':''});clearTimeout(toastN&&toastN.to);$('msg').replaceChildren(d);toastN={big,at:now,to:setTimeout(()=>{d.remove();toastN=null;if(toastQ){const q=toastQ;toastQ=null;toast(q,1);}},big?2900:2200)};}""")
r("function wall(){const","function wall(I){if(typeof drawWall==='function'){g.save();drawWall(g,I);g.restore();return;}const")
r("wv('wall');else wall();","wv('wall');else wall(I);")
r("Math.sin(x*.022+T*(front?1.6:-1.1))*4","Math.sin(x*.022+A*(front?.9:-.6))*3");r("Math.sin(x*.022+T*1.6)*4","Math.sin(x*.022+A*.9)*3")
r("shake>.3&&!calm)","shake>.3&&!calm&&!DEMO())")
r("const a=.45+.25*Math.sin(T*5),","const a=.5+.14*Math.sin(T*2.2),")
# --- gave: gammel kasse med snor
cut("for(const c of s.crates){","\n","for(const c of s.crates){g.save();g.translate(c.x,c.y-15);spr(g,'kasse'+c.g,0,0,56,52,q=>{castShadow(q,2,15,34,16);const b=rough([[-17,-14],[16,-15],[18,14],[-16,15]],7,.8);ink(q,b,'#6e543b',{lw:2.6,s:7,hi:1});hatch(q,b,'rgba(20,12,8,.7)',4,1.1,[-20,-18,40,36]);inkLine(q,P2('M-17 -5L17 -6M-16 6L18 5'),1.4);ink(q,rough([[-11,-10],[10,-11],[11,9],[-10,10]],3,.8),'#d8cdb0',{lw:1.6,s:0,hi:0});q.save();q.scale(.62,.62);drawAmmo(q,c.g,0);q.restore();inkLine(q,P2('M-1 -16C2 -6 -3 4 1 16'),1.2,'#3b2413');});g.restore();}")
# --- navne: ingen plade, bare tekst med blækkant
cut("g.font='900 15px Figtree,sans-serif';g.textAlign='center';const w=","if(i===s.who&&V.phase==='aim')","g.font='700 17px Barlow,sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle='rgba(16,13,12,.92)';g.lineWidth=4.5;g.strokeText(p.name,0,1);g.fillStyle=SIDE[i];g.fillText(p.name,0,1);")
r("const b=Math.sin(T*5)*3;g.fillStyle='#ffc531';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(-10,-34+b);g.lineTo(10,-34+b);g.lineTo(0,-20+b);g.closePath();g.stroke();g.fill();","g.fillStyle='#e9dcb4';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(-6,-29);g.lineTo(7,-30);g.lineTo(1,-17);g.closePath();g.stroke();g.fill();")
r("y=p.y-76-10*z-lf","y=p.y-74-5*z-lf")
r("ell(g,x,y,9+Math.sin(T*20)*1.5,9)","ell(g,x,y,9,9)")
# --- den døde: røg med huller
cut("for(const q of ghost){g.save()","\n","for(const q of ghost){g.save();g.globalAlpha=clamp(1.1-q.t/3.6,0,.8);g.translate(q.x+Math.sin(q.t*.9)*7,q.y-q.t*26);g.scale(1,1+q.t*.16);g.fillStyle='#cfc6ae';g.beginPath();g.moveTo(-14,20);g.bezierCurveTo(-20,-6,-13,-34,2,-34);g.bezierCurveTo(16,-33,17,-8,12,21);g.lineTo(6,12);g.lineTo(2,24);g.lineTo(-5,13);g.closePath();g.fill();g.fillStyle='#0d0a09';ell(g,-5,-17,2.6,5);g.fill();ell(g,6,-18,2.2,4);g.fill();ell(g,1,-3,2.8,6.5);g.fill();g.restore();}")
r("ghost.filter(q=>q.t<3.4)","ghost.filter(q=>q.t<4)")
cut("for(const q of texts){const z","\n","for(const q of texts){const z=1/cam.z,f=clamp(q.l/.25,0,1);g.save();g.translate(q.x,q.y-(10+q.l*14)*z);g.scale(z,z);g.globalAlpha=Math.min(f,clamp((TL-q.l)*2.2,0,1));g.font=/^[−+\\d]/.test(q.t)?'700 '+Math.round(q.s*1.18)+'px Barlow,sans-serif':q.s+'px Shrikhand,serif';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';g.strokeStyle=INK;g.strokeText(q.t,0,0);g.fillStyle=q.c;g.fillText(q.t,0,0);g.restore();}")
r("g.font='900 17px Figtree,sans-serif';const w=g.measureText(q.t).width+24;","g.font='700 19px Barlow,sans-serif';const w=g.measureText(q.t).width+22;")
r("g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(-w/2,-42,w,34,12);","g.fillStyle='#e9e0c8';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(-w/2,-41);g.lineTo(w/2+2,-43);g.lineTo(w/2,-8);g.lineTo(6,-9);g.lineTo(0,2);g.lineTo(-4,-9);g.lineTo(-w/2-2,-8);g.closePath();")
r("g.strokeStyle='#ffc531';g.lineWidth=5;g.stroke();g.fillStyle='#ffc531';ell(g,drag.x,drag.y,9,9)","g.strokeStyle='#d8cdb0';g.lineWidth=4;g.stroke();g.fillStyle='#d8cdb0';ell(g,drag.x,drag.y,8,8)")
r("flash*.8+')'","flash*.45+')'");r("flash-=dt*1.6","flash-=dt*1.1")
r("trans:4.2}","trans:4.7}")
# --- verdensskift: billedet revner langsomt på midten, og en mørk titelplade står stille i ca. 3 sek.
cut("function drawTrans(I){","\nconst angd","""const REVNE=(()=>{const R=lrand(91),a=[];for(let i=0;i<=18;i++)a.push([i/18,.5+(R()-.5)*.11]);return a;})();
function drawTrans(I){const w=WORLDS[trans.to],f=clamp(trans.t/1.6,0,1);
  if(f<1){g.save();if(w.trans)w.trans(g,f,I,trans.snap);else{const e=f*f*(3-2*f);for(const s of[-1,1]){g.save();const d=calm?0:e*vh*.3*s;g.translate(0,d);g.beginPath();for(const[x,y]of REVNE)g.lineTo(x*vw,y*vh);g.lineTo(vw,s<0?-vh:vh*2);g.lineTo(0,s<0?-vh:vh*2);g.closePath();g.globalAlpha=calm?1-e:clamp((1-f)*2.4,0,1);g.save();g.clip();g.drawImage(trans.snap,0,0,vw,vh);g.fillStyle='rgba(10,7,6,'+e*.7+')';g.fillRect(0,-vh,vw,vh*3);g.restore();g.beginPath();for(const[x,y]of REVNE)g.lineTo(x*vw,y*vh);g.strokeStyle=INKC;g.lineWidth=2+f*5;g.stroke();g.restore();}}g.restore();}
  if(!G||G.mode==='demo')return;const q=Math.min(clamp((trans.t-.9)/.5,0,1),clamp((PACE.trans-trans.t)/.45,0,1));if(q<=0)return;
  g.save();g.globalAlpha=q;g.textAlign='center';const cx=vw/2,cy=area.t+(vh-area.t-area.b)*.4,wm=Math.min(vw-44,560);let z=Math.min(50,vw*.115);const F=n=>g.font=n+'px Shrikhand,serif';F(z);while(g.measureText(w.n).width>wm&&z>24)F(z-=2);
  g.font='600 19px Figtree,sans-serif';const L=[];let l='';for(const t of w.d.split(' ')){if(g.measureText(l+' '+t).width>wm){L.push(l);l=t;}else l=l?l+' '+t:t;}L.push(l);
  const h=z+L.length*25+42,y=cy-h/2;g.fillStyle='rgba(14,11,10,.93)';g.beginPath();g.moveTo(-4,y+5);REVNE.forEach(([x,k])=>g.lineTo(x*vw,y+(k-.5)*50));g.lineTo(vw+4,y+h);REVNE.slice().reverse().forEach(([x,k])=>g.lineTo(x*vw,y+h+(k-.5)*60));g.closePath();g.fill();
  F(z);g.fillStyle='#e9e0c8';g.fillText(w.n,cx,y+z+4);g.fillStyle='#8a3b1e';g.fillRect(cx-34,y+z+15,68,2.5);g.font='600 19px Figtree,sans-serif';g.fillStyle='#e9e0c8';L.forEach((t,i)=>g.fillText(t,cx,y+z+41+i*25));g.restore();}""")
r("for(const q of texts)q.l+=dt;texts=texts.filter(q=>q.l<1.3);","for(const q of texts)q.l+=dt/PACE.part;texts=texts.filter(q=>q.l<TL);while(texts.length<2&&textQ.length)texts.push(textQ.shift());")
# --- spilforløb
r("document.body.dataset.mad=Math.floor((st.mad||0)/25);","document.body.dataset.mad=st.demo?0:st.mad>=98?4:st.mad>=82?3:0;")
r("parts=[];ghost=[];texts=[];","parts=[];ghost=[];texts=[];textQ=[];")
r("\n    if(a.remote&&a.act.k!=='none')toast(w.name+': '+(WEAP[a.act.k]||WEAP.te).n);","")
r("toast(G.mode==='hot'?p.name+' skyder':'Din tur');","if(s.turn>0)toast(G.mode==='hot'?p.name+' skyder':'Din tur');")
r("' - runde '+s.round,1);}","'. Runde '+s.round,1);}");r("' - runde '+s.round,1);botWait=G.mode==='demo'?.6:1;","'. Runde '+s.round,1);botWait=G.mode==='demo'?4:1.2;")
r("toast('Kaffen stiger!',1)","toast('Kaffen stiger',1)")
r("$('hud').hidden=$('side').hidden=ui==='home'||!G||G.mode==='demo';","$('hud').hidden=$('side').hidden=ui==='home'||ui==='lobby'||!G||G.mode==='demo';document.body.classList.toggle('net',!!G&&G.mode==='net');")
r("w.textContent=t;}","if(w.textContent!==t)w.textContent=t;w.hidden=!t.trim();TIP(w,'Her står, hvem der er i gang, og hvad der flyver. Du kan ikke gøre noget lige nu. Kun vente.');}")
cut("function hud(){","function ammo(","""function hud(){if(!V)return;const s=V.st;s.pl.forEach((p,i)=>{const e=$('p'+i),hp=Math.max(0,p.hp);e.classList.toggle('on',s.who===i&&s.phase==='play');e.querySelector('.nm').textContent=p.name;e.querySelector('.hp').textContent=hp;const b=e.querySelector('.bar i');b.style.width=100*hp/p.max+'%';b.style.background=SIDE[i];const q=e.querySelector('.pips');if(q.dataset.v!==s.score[i]+'/'+s.need){q.dataset.v=s.score[i]+'/'+s.need;q.replaceChildren(...Array.from({length:s.need},(_,k)=>el('i',{cls:k<s.score[i]?'w':''})));}
    TIP(e,`${p.name} har ${hp} af ${p.max} porcelæn tilbage. Ved 0 er runden tabt.`+(p.cosy>0?` Strikken tager de næste ${Math.round(p.cosy)} skade.`:''));TIP(q,`Vundne runder: ${s.score[i]}. Den første, der når ${s.need}, vinder kampen.`);});
  const w=Math.abs(s.wind),l=w*2.2+6,d=s.wind<0?-1:1;$('wind').querySelector('b').textContent=w;$('wind').querySelector('path').setAttribute('d',s.wind?`M${33-d*l} 8H${33+d*l}M${33+d*(l-7)} 2L${33+d*l} 8L${33+d*(l-7)} 14`:'M29 8h8');
  TIP($('wind'),w?`Vind ${w} mod ${d<0?'venstre':'højre'}. Den skubber lette skud den vej og skifter hver tur. Tunge våben mærker den mindre.`:'Vindstille. Det plejer ikke at vare ved.');}
""")
r("const shownAng=a=>Math.round(a>90?180-a:a);","const half=v=>String(Math.round(v*2)/2).replace('.',','),shownAng=a=>half(a>90?180-a:a);\nconst wepTip=k=>{const w=WEAP[k];return w.d+(w.aim?' '+w.aim:w.target?' Tryk på banen, hvor det skal ramme.':w.cast?' Skal ikke sigtes.':'')+(k==='te'?'':` Du har ${V&&V.st.pl[V.st.who].inv[k]||0}.`);};")
r("$('kV').textContent=Math.round(aim.pow);$('fire').textContent=w.btn?w.btn:w.target?'Kald på katten!':'Skænk!';","$('kV').textContent=half(aim.pow);{const F=$('fire'),t=(w.btn||(w.target?'Kald på katten':'Skænk')).replace(/!$/,'');F.firstChild.textContent=t;F.classList.toggle('lg',t.length>9);TIP(F,w.cast?'Brug '+w.n+' nu. Så er det den andens tur.':'Affyr '+w.n+'. Der er ingen vej tilbage.');}TIP(b,'Dit våben: '+w.n+'. '+wepTip(aim.w)+' Tryk for at vælge et andet.');\n  {const t=Math.round(fuel),m=` Der er kræfter til ${t} skridt endnu i denne tur.`;TIP($('mL'),'Gå til venstre. Hold nede.'+m);TIP($('mR'),'Gå til højre. Hold nede.'+m);}\n  ")
r("$('mL').lastChild","$('mL').querySelector('i')");r("$('mR').lastChild","$('mR').querySelector('i')")
# --- tastatur og hold: 0,28 sek pause, så jævnt og hurtigere. Shift = fine trin
r("if(held.a){aim.ang=clamp(aim.ang+held.a*dt*(held.at>.5?34:9),-25,205);held.at+=dt;}if(held.k){aim.pow=clamp(aim.pow+held.k*dt*(held.kt>.5?34:9),5,100);held.kt+=dt;}",
  "for(const[k,q,a,b]of[['a','ang',-25,205],['k','pow',5,100]])if(held[k]){const t=held[k+'t']=(held[k+'t']||0)+dt;if(t>0)aim[q]=clamp(aim[q]+held[k]*dt*(held.fin?3:t<.7?10:t<1.6?26:52),a,b);}")
r("G.mode==='demo'?1:G.lvl);const res","G.mode==='demo'?1:G.lvl);const res")
r("if(cur.t<w+.75)return;}","if(cur.t<w+1.05)return;}")
r("acc+=dt*PACE.sim;","acc+=dt*PACE.sim*(DEMO()?.62:1);")
open(p,'w').write(s)
