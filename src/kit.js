// ===== TEGNEVÆRKTØJ: blækkontur + flad cel-skygge (samme idé som Astro Herd v13) =====
// Alt er almindelig canvas 2D. Lyset kommer ALTID oppe fra venstre.
const INKC='#140810';
function hexrgb(c){if(c[0]!=='#')return null;if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return[n>>16,n>>8&255,n&255];}
const _sc={};
// shade('#rrggbb',-.3) mørkere og koldere, shade(c,.3) lysere og varmere
function shade(c,f){const k=c+f;if(_sc[k])return _sc[k];const q=hexrgb(c);if(!q)return c;const t=f<0?[34,6,52]:[255,250,226],a=Math.abs(f);return _sc[k]='#'+q.map((v,i)=>Math.round(v+(t[i]-v)*a).toString(16).padStart(2,'0')).join('');}
const P2=d=>new Path2D(d);
function ellP(x,y,a,b,r=0){const p=new Path2D();p.ellipse(x,y,a,b===undefined?a:b,r,0,Math.PI*2);return p;}
function rrP(x,y,w,h,r=6){const p=new Path2D();p.roundRect(x,y,w,h,r);return p;}
function polyP(pts,close=true){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(close)p.closePath();return p;}
// blød lukket kurve gennem punkter
function blobP(pts){const p=new Path2D(),n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(pts[n-1],pts[0]);p.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const e=m(pts[i],pts[(i+1)%n]);p.quadraticCurveTo(pts[i][0],pts[i][1],e[0],e[1]);}p.closePath();return p;}
// tegneserie-stjerne (eksplosion, taleboble med pigge)
function starP(x,y,r1,r2,n,rot=0,seed=1){const R=lrand(seed),a=[];for(let i=0;i<n*2;i++){const r=(i%2?r2:r1)*(.86+R()*.28),t=rot+i*Math.PI/n;a.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}return polyP(a);}
let _dots={};
function dotPat(g,c,s=5){const k=c+s;if(!_dots[k]){const q=document.createElement('canvas');q.width=q.height=s*4;const h=q.getContext('2d');h.scale(2,2);h.fillStyle=c;for(const[x,y]of[[s/2,s/2],[s*1.5,s*1.5]]){h.beginPath();h.arc(x,y,s*.3,0,7);h.fill();}_dots[k]=g.createPattern(q,'repeat');_dots[k].setTransform(new DOMMatrix().scale(.5));}return _dots[k];}
// INK: fyld + skarp skyggeflade nede til højre + rimlys oppe til venstre + blækkontur, tungest på skyggesiden.
// o: lw (kontur, 3), s (skyggens bredde, 5; 0 = ingen), dark/light (farver), hi (rimlys-bredde, 2; 0 = ingen), mid (true = ekstra mellemtone, giver de TRE bånd fra stilreferencen), dots (true = rasterprikker i overgangen), ink (konturfarve), noInk
function ink(g,path,col,o={}){const lw=o.lw??3,s=o.s??5,hi=o.hi??2,ic=o.ink||INKC;g.save();g.lineJoin='round';g.lineCap='round';
  if(!o.noInk){g.strokeStyle=ic;g.lineWidth=lw*1.5;g.translate(lw*.28,lw*.34);g.stroke(path);g.translate(-lw*.28,-lw*.34);}
  g.fillStyle=col;g.fill(path);
  if(s||hi){g.save();g.clip(path);const cut=(dx,dy,c)=>{const q=new Path2D();q.rect(-4e3,-4e3,8e3,8e3);q.addPath(path,new DOMMatrix([1,0,0,1,dx,dy]));g.fillStyle=c;g.fill(q,'evenodd');};
    if(s){const d=o.dark||shade(col,-.34);if(o.dots)cut(-s*1.7,-s*1.7,dotPat(g,d));if(o.mid)cut(-s*1.9,-s*1.5,o.midc||shade(col,-.16));cut(-s*.9,-s*.8,d);}
    if(hi)cut(hi*.8,hi,o.light||shade(col,.5));g.restore();}
  if(!o.noInk){g.strokeStyle=ic;g.lineWidth=lw;g.stroke(path);}g.restore();}
// slagskygge på underlaget: flad mørk ellipse forskudt mod højre. Kald FØR figuren tegnes.
function castShadow(g,x,y,w,len=w*1.4){g.save();g.fillStyle='rgba(30,14,44,.38)';g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y-2);g.lineTo(x+w/2+len,y+5);g.lineTo(x+len*.7,y+9);g.closePath();g.fill();g.restore();}
// tone-pletter med tynd kant (jord, væg, himmel)
function patch(g,path,col,line=shade(col,-.4),w=1.4){g.save();g.fillStyle=col;g.fill(path);g.strokeStyle=line;g.lineWidth=w;g.stroke(path);g.restore();}
// kun streger, i blæk
function inkLine(g,path,w=3,c=INKC){g.save();g.lineJoin=g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke(path);g.restore();}
// SPRITE: tegn noget dyrt én gang. draw(g) får origo i midten. Brug: spr(g,'nøgle',x,y,bredde,højde,draw,skala)
const _spr=new Map();
function spr(g,key,x,y,w,h,draw,sc=1){let c=_spr.get(key);if(!c){const q=2;c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const d=c.getContext('2d');d.scale(q,q);d.translate(w/2,h/2);draw(d);if(_spr.size>160)_spr.clear();_spr.set(key,c);}g.drawImage(c,x-w/2*sc,y-h/2*sc,w*sc,h*sc);}
// kogende streg: deterministisk rysten, der skifter ca. 8 gange i sekundet
const boil=(T,i,a=2)=>{const k=Math.floor(T*8)*7.13+i*12.9898;return(Math.abs(Math.sin(k)*43758.5453)%1-.5)*2*a;};
// ----- FORFALD (v3) -----
// ujævn lukket kontur gennem punkter: let skæve, håndskårne linjer
function rough(pts,seed=1,u=2){const R=lrand(seed),a=[];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/14));for(let k=0;k<n;k++){const f=k/n;a.push([p[0]+(q[0]-p[0])*f+(R()-.5)*u*2,p[1]+(q[1]-p[1])*f+(R()-.5)*u*2]);}});return polyP(a);}
// revne: knækket linje med et par sidegrene
function crackP(x,y,len,seed=1,dir){const R=lrand(seed),p=new Path2D(),go=(x,y,l,a,d)=>{p.moveTo(x,y);let n=Math.max(2,Math.round(l/7));for(let i=0;i<n;i++){a+=(R()-.5)*1.3;x+=Math.cos(a)*l/n;y+=Math.sin(a)*l/n;p.lineTo(x,y);if(d<2&&R()<.28){go(x,y,l*.35,a+(R()<.5?-1:1)*(.7+R()*.5),d+1);p.moveTo(x,y);}}};go(x,y,len,dir??R()*6.28,0);return p;}
// skravering klippet til en form: tæthed = afstand mellem streger, vinkel i radianer. area=[x,y,w,h] gør den billig
function hatch(g,path,col=INKC,gap=5,ang=.9,area=[-60,-70,120,80],w=1.1,seed=3){const R=lrand(seed),[x,y,W0,H0]=area,cx=x+W0/2,cy=y+H0/2,L=Math.hypot(W0,H0)/2;g.save();g.clip(path);g.translate(cx,cy);g.rotate(ang);g.strokeStyle=col;g.lineCap='round';for(let q=-L;q<L;q+=gap*(.7+R()*.6)){g.lineWidth=w*(.5+R()*.8);let a=-L+R()*L*.3;g.beginPath();while(a<L){const b=a+8+R()*L*.7;g.moveTo(a,q+(R()-.5)*1.4);g.lineTo(Math.min(b,L),q+(R()-.5)*1.4);a=b+R()*9;}g.stroke();}g.restore();}
// snavs: pletter, ridser og afskalning klippet til en form
function grime(g,path,seed=5,k=1,area=[-60,-70,120,80]){const R=lrand(seed),[x,y,W0,H0]=area,n=Math.min(70,W0*H0/260*k);g.save();g.clip(path);for(let i=0;i<n;i++){const X=x+R()*W0,Y=y+R()*H0,r=.6+R()*R()*Math.min(W0,H0)*.09;g.fillStyle=['rgba(20,12,8,.34)','rgba(74,58,20,.3)','rgba(20,26,36,.28)','rgba(216,205,176,.2)'][i%4];g.beginPath();for(let a=0;a<7;a++){const t=a/7*6.283,q=r*(.5+R()*.9);g.lineTo(X+Math.cos(t)*q*1.4,Y+Math.sin(t)*q);}g.fill();if(i%6===0){g.strokeStyle='rgba(12,8,10,.5)';g.lineWidth=.6+R()*.7;g.beginPath();g.moveTo(X,Y);g.lineTo(X+(R()-.5)*W0*.3,Y+(R()-.5)*H0*.2);g.stroke();}}g.restore();}
