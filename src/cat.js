// ===== KATTEN =====
// Tilstanden vælges pr. tur ud fra mseed+tur, så begge spillere ser den samme kat. CAT.force='navn' tvinger en tilstand frem (test).
// Tegnes lokalt med hovedets midte i (0,0) = verden (700+parallakse, 272+løft).
var CAT;
{
const FUR='#7a55b0',FM='#53357f',FD='#2e1a4d',PINK='#ff6f96',PD='#a8285f',YEL='#ffd92e',BONE='#fff0cf',BM='#e3bfae',BD='#a97c94',HUD='#ffb48c',BLOOD='#ef2348';
const C=Math.cos,S=Math.sin,PI2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=f=>{f=cl(f);return f*f*(3-2*f);},el=f=>{f=cl(f);return f===0||f===1?f:1+Math.pow(2,-9*f)*S((f*8-.75)*2.1);};
const seg=(t,a,d,b=1e9,e=.4)=>t<b?ez((t-a)/d):1-ez((t-b)/e); // op ved a, ned ved b
const play=n=>{try{snd.sfx(n);}catch(e){}},demoOn=()=>typeof G!=='undefined'&&G&&G.mode==='demo';
// tre flade bånd med skarp kant
const K=(d,p,col,o={})=>ink(d,p,col,Object.assign({lw:4,hi:0,mid:true},o));
const fur=(d,p,s,lw=4)=>K(d,p,FUR,{lw,s,midc:FM,dark:FD}),bon=(d,p,s,lw=4)=>K(d,p,BONE,{lw,s,midc:BM,dark:BD});

// ---------- faste dele (gemmes som billeder via spr) ----------
const HEADP=()=>P2('M-112,-58C-92,-100 -44,-108 0,-108C44,-108 92,-100 112,-58C126,-30 131,0 127,30L160,34L131,54L152,74L116,80C96,110 52,122 0,122C-52,122 -96,110 -116,80L-152,74L-131,54L-160,34L-127,30C-131,0 -126,-30 -112,-58Z');
function ear(d,s){d.save();d.scale(s,1);fur(d,s>0?P2('M-44,46L22,-68Q32,-82 38,-66L52,44Z'):P2('M-44,46L22,-68Q32,-82 38,-66L43,-24L30,-14L47,2L52,44Z'),s>0?20:-14,4.5);K(d,P2('M-20,34L22,-40L35,32Z'),PINK,{lw:2.5,s:s>0?12:-9,dark:PD,midc:'#d9487c'});inkLine(d,P2('M-8,36L4,6M4,38L12,8M17,36L20,14'),2.6,FD);d.restore();}
function earBack(d,s){d.save();d.scale(s,1);fur(d,s>0?P2('M-44,46L22,-68Q32,-82 38,-66L52,44Z'):P2('M-44,46L22,-68Q32,-82 38,-66L43,-24L30,-14L47,2L52,44Z'),s>0?20:-14,4.5);inkLine(d,P2('M8,-28l8,14M-4,-6l8,12'),2.6);d.restore();}
function headArt(d){
  for(const s of[-1,1])for(let i=-1;i<2;i++){const p=P2(`M${s*92},${54+i*12}Q${s*150},${44+i*24} ${s*192},${46+i*32}`);inkLine(d,p,5.5);inkLine(d,p,2.2,'#f3e6ff');}
  fur(d,HEADP(),40,5);d.save();d.clip(HEADP());
  d.fillStyle=FD;for(const q of['M-13,-112L13,-112L0,-50Z','M-48,-112L-24,-112L-24,-62Z','M48,-112L24,-112L24,-62Z','M-140,-14L-104,-2L-140,10Z','M140,-14L104,-2L140,10Z','M-140,14L-110,22L-140,32Z','M140,14L110,22L140,32Z'])d.fill(P2(q));
  patch(d,P2('M-66,66C-66,40 -40,36 -12,40L0,46L12,40C40,36 66,40 66,66C66,84 48,90 36,92C28,112 -28,112 -36,92C-48,90 -66,84 -66,66Z'),'#9c7ccb',FD,2.4);d.fillStyle='#7759a8';d.fill(P2('M66,66C66,84 48,90 36,92C28,112 -10,112 -24,106C10,102 40,84 44,42C58,44 66,54 66,66Z'));
  d.fillStyle=INKC;for(const s of[-1,1])for(const[x,y]of[[34,58],[46,66],[33,74]]){d.beginPath();d.arc(s*x,y,2.4,0,7);d.fill();}
  // indre streger: pels og bryn
  inkLine(d,P2('M-96,62l-16,-3M-90,78l-16,2M-74,94l-11,7M98,60l14,-3M92,76l14,1M76,92l11,6M-104,-46l10,8M104,-46l-10,8M-20,113l3,-9M0,116l0,-9M20,113l-3,-9'),2.6);d.restore();inkLine(d,HEADP(),4.5);}
const TORSO='M-54,-262C-128,-236 -168,-90 -172,262L172,262C168,-90 128,-236 54,-262Z';
function bodyArt(d){const p=P2(TORSO);fur(d,p,46,5);d.save();d.clip(p);patch(d,P2('M-44,-262L-58,-190L-38,-200L-32,-166L-12,-186L0,-146L12,-186L32,-166L38,-200L58,-190L44,-262Z'),'#9c7ccb',FD,2.4);
  for(let i=0;i<5;i++)for(const s of[-1,1])patch(d,P2(`M${s*184},${-104+i*66}L${s*88},${-76+i*66}L${s*184},${-60+i*66}Z`),FD,INKC,2);inkLine(d,P2('M-88,-150l-9,12M-70,-128l-8,13M72,-136l8,12M92,-160l8,12M-60,-60l-6,14M56,-40l6,14'),2.6);d.restore();inkLine(d,p,4.5);
  K(d,P2('M-74,-262Q0,-216 74,-262L78,-240Q0,-190 -78,-240Z'),BLOOD,{s:9});K(d,ellP(0,-206,16,16),'#ffc531',{lw:3.5,s:9});d.fillStyle=INKC;d.beginPath();d.arc(-6,-209,3.4,0,7);d.arc(5,-209,3.4,0,7);d.fill();for(const x of[-6,-2,2])d.fillRect(x,-201,2.6,5);}
function skullArt(d){for(const s of[-1,1])bon(d,P2(`M${s*62},-80L${s*96},-138L${s*108},-62Z`),12);
  const p=P2('M0,-104C70,-106 118,-68 118,-10C118,14 130,24 122,42C112,58 84,52 74,64L62,92C40,102 -40,102 -62,92L-74,64C-84,52 -112,58 -122,42C-130,24 -118,14 -118,-10C-118,-68 -70,-106 0,-104Z');bon(d,p,34,5);
  K(d,P2('M-14,-10C-60,-46 -108,-22 -94,14C-82,46 -26,34 -14,-10Z'),'#1b0716',{s:0,mid:false});K(d,P2('M14,-10C60,-46 108,-22 94,14C82,46 26,34 14,-10Z'),'#1b0716',{s:0,mid:false});K(d,P2('M0,34L-14,54L-3,52L0,60L3,52L14,54Z'),'#1b0716',{lw:2,s:0,mid:false});
  inkLine(d,P2('M-30,-104L-14,-80L-26,-66L-8,-48M-14,-80L0,-86M52,-96L46,-78L58,-70L50,-58M-108,30l14,6M-100,44l12,2M108,30l-14,6M-52,74l-6,10M52,74l6,10'),2.8);
  for(let i=-4;i<4;i++)K(d,P2(`M${i*13+1},80L${i*13+12},80L${i*13+(i<0?5:8)},${i===-4||i===3?120:98}Z`),'#fffaf0',{lw:2.6,s:4,dark:BD,midc:BM});}
function jawArt(d){bon(d,P2('M-78,-22L-62,-26L-52,2Q0,14 52,2L62,-26L78,-22C74,26 40,40 0,40C-40,40 -74,26 -78,-22Z'),13);for(let i=-3;i<3;i++)K(d,P2(`M${i*14+2},6L${i*14+7},${i===-3||i===2?-26:-10}L${i*14+13},6Z`),'#fffaf0',{lw:2.6,s:0,mid:false});inkLine(d,P2('M-20,28l4,7M4,26l-2,10M26,24l-4,8'),2.4);}
function ribArt(d){for(let i=0;i<11;i++)bon(d,rrP(-13,-226+i*38,26,31,8),9,3.5);
  for(let i=0;i<5;i++)for(const s of[-1,1]){const w=62+i*13-(i>3?16:0),y=-168+i*42,p=P2(`M${s*10},${y}C${s*w*1.4},${y-32} ${s*w*1.5},${y+34} ${s*w*.72},${y+40}`);inkLine(d,p,19);inkLine(d,p,12,s>0?BM:BONE);d.save();d.translate(1.5,3);inkLine(d,p,4.5,BD);d.restore();}bon(d,P2('M-86,-186Q0,-214 86,-186L78,-168Q0,-190 -78,-168Z'),7);}
function skinArt(d){const p=P2('M-10,-150L14,-150C56,-138 74,-92 66,-60C104,-20 92,80 110,146L84,134L68,162L44,140L20,168L-6,142L-32,166L-50,138L-84,152C-66,80 -92,0 -60,-52C-74,-92 -52,-138 -10,-150Z');
  fur(d,p,30,4.5);d.save();d.clip(p);patch(d,P2('M10,-20C40,40 26,100 40,170L-20,170C-6,100 -14,40 10,-20Z'),PINK,INKC,3);d.fillStyle=PD;d.fill(P2('M14,-10C30,40 14,100 26,170L4,170C4,100 0,40 14,-10Z'));for(let i=0;i<3;i++)for(const s of[-1,1])d.fillStyle=FD,d.fill(P2(`M${s*110},${10+i*44}L${s*48},${22+i*44}L${s*110},${36+i*44}Z`));d.restore();
  inkLine(d,p,4);fur(d,P2('M-46,-108L-84,-128L-58,-66Z'),8);fur(d,P2('M52,-108L88,-120L62,-66Z'),10);for(const s of[-1,1])K(d,ellP(s*26,-86,17,11,s*.4),'#12040c',{lw:3,s:0,mid:false});inkLine(d,P2('M-22,-50Q2,-34 28,-54M-50,-20q8,20 2,40M70,-10q-6,24 4,44'),3.4);
  d.fillStyle='#ffc531';for(let i=0;i<6;i++)d.fillRect(12+i*3.5,4+i*24,8,6);}
function pawArt(d){fur(d,P2('M-30,150L-26,-70C-60,-76 -58,-136 -24,-138C-14,-148 14,-148 24,-138C58,-136 60,-76 26,-70L30,150Z'),20,4.5);inkLine(d,P2('M-16,-134L-14,-112M16,-134L14,-112M-14,-30l5,10M10,10l5,10M-8,50l5,10'),3.4);patch(d,ellP(0,-90,17,12),PINK,INKC,2.6);}
function clawArt(d){for(const x of[-38,-13,13,38])K(d,P2(`M${x-6},10L${x},-14L${x+6},10Z`),'#fffaf0',{lw:2.6,s:3});}
const HD={dark:'#b8503f',midc:'#ea8465'};
function handArt(d){K(d,rrP(-27,30,54,74,4),'#e9eefc',{s:15,dark:'#7d8bb5',midc:'#b9c4e2'});inkLine(d,P2('M-27,46L27,46'),2.6);K(d,ellP(12,39,4,4),'#ffc531',{lw:2,s:2});
  for(const[x,y,h,r]of[[-34,-42,56,-.2],[-12,-54,66,-.06],[12,-52,64,.07],[33,-38,52,.22]]){d.save();d.translate(x*.7,-8);d.rotate(r);K(d,rrP(-10,y-6,20,h+16,10),HUD,{lw:3.5,s:8,...HD});inkLine(d,P2(`M-6,${y+h*.45}L6,${y+h*.45}M-6,${y+h*.72}L6,${y+h*.72}`),2.2,HD.dark);d.restore();}
  d.save();d.translate(-30,14);d.rotate(-.95);K(d,rrP(-10,-46,21,58,10),HUD,{lw:3.5,s:8,...HD});d.restore();K(d,rrP(-34,-18,66,56,20),HUD,{lw:3.5,s:16,...HD});d.fillStyle=HUD;d.fillRect(-24,-22,40,10);inkLine(d,P2('M-22,2Q0,14 22,-2M-8,26Q4,10 20,12'),2.6,HD.dark);}
function fingerArt(d){for(let i=0;i<4;i++){const y=Math.abs(i-1.4)*3;K(d,rrP(-34+i*17,-17+y,17,36,8),HUD,{lw:3.2,s:6,...HD});K(d,rrP(-30+i*17,-14+y,9,11,4),'#ffe9dc',{lw:1.8,s:3,mid:false});inkLine(d,P2(`M${-30+i*17},${7+y}h9`),2,HD.dark);}}
const GRIN='M-114,-44C-70,-8 70,-8 114,-44C116,26 62,58 0,58C-62,58 -116,26 -114,-44Z';
function grinArt(d){const p=P2(GRIN);d.fillStyle='#5e0a2c';d.fill(p);d.save();d.clip(p);const T={lw:2.4,s:6,dark:'#c98f7c',midc:'#ecd0ad'};for(let i=-7;i<7;i++){const x=i*17,y=-28+20*(1-Math.pow(Math.abs(i+.5)/7,2));K(d,rrP(x+1,y-8,16,31,4),'#fff6df',T);K(d,rrP(x+1,y+25-Math.abs(i+.5)*2,16,32,4),'#fff6df',T);}inkLine(d,P2('M-110,-33C-70,1 70,1 110,-33'),13);inkLine(d,P2('M-110,-33C-70,1 70,1 110,-33'),8,'#ff4f7f');d.restore();inkLine(d,p,4.5);inkLine(d,P2('M-125,-55Q-112,-52 -107,-38M125,-55Q112,-52 107,-38'),4.5);}
function eyeArt(d,k){const c=k==='men'?['#fffaf0','#e8cfd6','#b893b4']:k==='roed'?[BLOOD,'#b80f3c','#6b0630']:[YEL,'#ffab1f','#d9661a'];K(d,ellP(0,0,39,35),c[0],{lw:4.5,s:15,midc:c[1],dark:c[2]});if(k==='men'){d.save();d.clip(ellP(0,0,37,33));inkLine(d,P2('M-40,-8L-26,-6L-20,-12M-26,-6L-19,0M40,8L27,7L20,14M27,7L21,1M-36,16L-24,12M34,-16L24,-12M0,34L3,24M-10,33L-9,25'),2.2,'#d91d42');d.restore();}}
function paperArt(d){K(d,P2('M-128,-74L0,-62L128,-74L130,78L0,88L-130,78Z'),'#f3ead2',{s:0,mid:false});d.fillStyle='#d8c6a2';d.fill(P2('M0,-62L34,-65L26,86L0,88Z'));d.fillStyle='#b39d7c';d.fill(P2('M0,-62L14,-63L10,87L0,88Z'));inkLine(d,P2('M0,-62L0,88'),3);d.fillStyle=INKC;d.textAlign='center';
  d.save();d.rotate(.09);d.font='21px Shrikhand,serif';d.fillText('Musetidende',-64,-34);d.fillRect(-120,-28,112,2.5);d.restore();d.font='900 18px Figtree,sans-serif';d.fillText('KAT KÅRET',-66,2);d.fillText('TIL HUND',-66,21);for(let i=0;i<4;i++){d.fillRect(-120,34+i*10,48,3);d.fillRect(-64,34+i*10,52,3);}
  d.font='900 15px Figtree,sans-serif';d.fillText('KAGE SAVNET',74,-32);K(d,rrP(26,-22,92,56,2),'#9fc3b8',{lw:2.6,s:0,mid:false});K(d,P2('M40,30L46,4L64,4L68,14L98,14L104,30Z'),'#fff6df',{lw:2.6,s:7});d.fillStyle=INKC;for(let i=0;i<3;i++)d.fillRect(26,46+i*10,92,3);}
const CARDP='M-128,-60L-132,-158L-104,-166L-44,-118L44,-118L104,-166L132,-158L128,-60L172,30L166,92L122,118L190,520L-190,520L-122,118L-166,92L-172,30Z';
function cardFront(d){K(d,P2(CARDP),'#fff3dc',{lw:4.5,s:9,midc:'#e0c39a',dark:'#a9713d'});d.save();d.translate(0,384);bodyArt(d);d.restore();for(const s of[-1,1]){d.save();d.translate(s*82,-86);ear(d,s);d.restore();}headArt(d);for(const s of[-1,1]){d.save();d.translate(s*50,0);eyeArt(d);d.fillStyle=INKC;d.beginPath();d.ellipse(4,4,13,25,0,0,7);d.fill();d.fillStyle='#fff';d.beginPath();d.ellipse(-3,-8,6,7,0,0,7);d.fill();d.restore();}nose(d);inkLine(d,P2('M-26,70Q-13,86 0,70Q13,86 26,70'),4);}
function cardBack(d){const o=P2(CARDP);K(d,o,'#d59a5b',{lw:4.5,s:46,midc:'#b57a41',dark:'#85502c'});d.save();d.clip(o);d.strokeStyle='rgba(74,34,20,.45)';d.lineWidth=2;for(let x=-190;x<190;x+=15){d.beginPath();d.moveTo(x,-170);d.lineTo(x,530);d.stroke();}d.restore();K(d,P2('M-16,-90L16,-90L60,520L20,520L0,20L-20,520L-60,520Z'),'#f0c27c',{s:11});inkLine(d,P2('M-2,-80L-1,10M8,-60L12,30'),2);for(const y of[-70,-30])K(d,ellP(0,y,6,6),'#cfd8de',{lw:2.6,s:4});
  d.save();d.translate(0,-62);d.rotate(-.06);K(d,rrP(-96,40,192,80,2),'#fff3dc',{s:8});d.fillStyle=INKC;d.textAlign='center';d.font='34px Shrikhand,serif';d.fillText('KAT, 1 stk.',0,77);d.font='900 17px Figtree,sans-serif';d.fillText('må ikke ses bagfra',0,102);d.restore();}
function tvArt(d){const a=P2('M-20,-92L-74,-166M20,-92L78,-158');inkLine(d,a,9);inkLine(d,a,4,'#cfd8de');for(const[x,y]of[[-74,-166],[78,-158]])K(d,ellP(x,y,9,9),BLOOD,{lw:3.5,s:5});for(const s of[-1,1])K(d,P2(`M${s*60-12},112L${s*60+12},112L${s*74},146L${s*60},146Z`),'#8a5a32',{s:7});
  K(d,rrP(-136,-98,272,218,22),'#d9782f',{lw:5,s:22,midc:'#b05421',dark:'#6e2c1c'});inkLine(d,P2('M-126,108Q-40,100 60,110M-70,-90Q0,-84 80,-91M-122,-70Q-128,0 -124,70'),2,'#7a3418');K(d,rrP(-116,-80,184,176,28),'#241126',{lw:4,s:0,mid:false});for(const y of[-52,-6]){K(d,ellP(101,y,17,17),'#f3d9a0',{lw:3.5,s:9});inkLine(d,P2(`M101,${y}l8,-10`),3.5);}for(let i=0;i<5;i++)d.fillRect(86,34+i*13,30,5);}
function birdArt(d){for(const s of[-1,1]){d.save();d.translate(s*82,-86);ear(d,s);d.restore();}K(d,HEADP(),'#8b68bd',{lw:5,s:40,midc:'#64468f',dark:'#3a2459'});for(const s of[-1,1]){K(d,ellP(s*46,-68,19,17),'#ffc531',{s:10});inkLine(d,P2(`M${s*46-7},-75l14,14m0,-14l-14,14`),3.4);}
  d.setLineDash([9,7]);inkLine(d,P2('M-106,-30C-92,-58 -60,-86 0,-86C60,-86 92,-58 106,-30M0,-108L0,-88'),3,'#f3e6ff');d.setLineDash([]);K(d,P2('M-84,20C-84,-30 -48,-44 0,-44C48,-44 84,-30 84,20C84,72 44,104 0,104C-44,104 -84,72 -84,20Z'),'#ff9ec0',{lw:4.5,s:28,midc:'#e8628f',dark:'#a92f66'});inkLine(d,P2('M-70,30l5,8l5,-8M-60,56l5,8l5,-8M-40,76l5,8l5,-8M0,86l5,8l5,-8M34,78l5,8l5,-8M54,54l5,8l5,-8M62,28l5,8l5,-8M-30,-36l5,8l5,-8M20,-36l5,8l5,-8'),2.6,'#8d1f52');}
function windowArt(d){K(d,rrP(-86,-96,172,192,3),'#fff3dc',{lw:4.5,s:14});inkLine(d,P2('M-80,-40l8,2M-80,30l6,-2M76,-10l8,3'),2);for(const x of[-70,6])for(const y of[-80,6]){K(d,rrP(x,y,64,74,1),'#8fd8ee',{lw:3.5,s:0,mid:false});d.fillStyle='#fff6df';d.fill(P2(`M${x+8},${y+66}L${x+46},${y+8}L${x+58},${y+8}L${x+20},${y+66}Z`));d.fillStyle='#4d93b8';d.fill(P2(`M${x+62},${y+40}L${x+62},${y+72}L${x+38},${y+72}Z`));}K(d,rrP(-98,86,196,20,3),'#e0a045',{s:9});}
function noteArt(d){const st=P2('M0,40L0,230');inkLine(d,st,15);inkLine(d,st,8,'#b57a41');K(d,P2('M-112,-52L108,-60L114,46L-106,54Z'),'#fff3dc',{lw:5,s:11,midc:'#e0c39a',dark:'#a98a6a'});d.fillStyle=INKC;d.textAlign='center';d.save();d.rotate(-.035);d.font='37px Shrikhand,serif';d.fillText('Straks',0,-11);d.fillText('tilbage',0,28);d.restore();K(d,ellP(0,-49,7,7),BLOOD,{lw:3,s:4});}
function fleshArt(d){const p=ellP(0,4,108,112);K(d,p,'#ff4f74',{lw:5,s:36,midc:'#d0214f',dark:'#7d0a38'});d.save();d.clip(p);for(let i=0;i<4;i++)inkLine(d,ellP(0,4,102-i*8,106-i*8),2.4,'#7d0a38');d.restore();const e=ellP(0,4,74,70);K(d,e,'#fffaf0',{lw:5,s:26,midc:'#ecc8d0',dark:'#b57c9c'});d.save();d.clip(e);for(let i=0;i<14;i++){const a=i*.45;inkLine(d,P2(`M${C(a)*74},${4+S(a)*70}L${C(a+.1)*56},${4+S(a+.1)*54}L${C(a-.07)*43},${4+S(a-.07)*41}`),2.4,BLOOD);}d.restore();}
function wingArt(d){K(d,P2('M-80,-40C-20,-70 50,-50 84,-8L56,-6L72,22L38,18L44,44L6,32C-30,40 -74,20 -80,-40Z'),'#ff9ec0',{lw:4.5,s:18,midc:'#e8628f',dark:'#a92f66'});inkLine(d,P2('M-30,-26Q10,-34 44,-10M-24,-4Q6,-10 30,10'),2.8);}
const nose=d=>K(d,P2('M-17,36Q0,30 17,36Q12,52 0,56Q-12,52 -17,36Z'),PINK,{lw:3.4,s:8,dark:PD,midc:'#d9487c'});
const pawPrint=()=>{const p=new Path2D();p.ellipse(0,10,20,16,0,0,7);for(const[a,b]of[[-24,-8],[-9,-22],[9,-22],[24,-8]]){p.moveTo(a+8,b);p.ellipse(a,b,8,10,0,0,7);}return p;};

// ---------- bevægelige dele ----------
// ét øje. o:{lx,ly,pup 0..1,lid 0..1,sid 0..1 (øglelåg fra siden),k:'men'|'roed',brow}
function eye(g,x,y,r,o){const k=o.k||'';g.save();g.translate(x,y);g.scale(r,r);spr(g,'kat_oeje'+k,0,0,100,92,d=>eyeArt(d,k));g.save();g.clip(ellP(0,0,36,32));const px=o.lx*15,py=o.ly*11;
  if(k==='men'){g.fillStyle='#5fc0a8';g.beginPath();g.arc(px,py,16,0,7);g.fill();g.fillStyle='#1f7f78';g.beginPath();g.arc(px,py,16,-.9,2.3);g.fill();g.strokeStyle=INKC;g.lineWidth=3;g.beginPath();g.arc(px,py,16,0,7);g.stroke();g.fillStyle=INKC;g.beginPath();g.arc(px,py,5+o.pup*5,0,7);g.fill();}
  else{g.fillStyle=INKC;g.beginPath();g.ellipse(px,py,6+o.pup*18,23+o.pup*4,0,0,7);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.ellipse(px-7,py-11,5.5,6.5,0,0,7);g.ellipse(px+6,py+9,2.4,2.8,0,0,7);g.fill();
  if(o.brow||o.lid>0){g.save();g.rotate(o.brow||0);const h=-34+(o.lid>0?o.lid*70:14);g.fillStyle=FM;g.fillRect(-60,-70,120,70+h);g.fillStyle=INKC;g.fillRect(-60,h-2,120,4.5);g.restore();}
  if(o.sid>0)for(const s of[-1,1]){g.fillStyle=s<0?'#ff9ec0':'#d9487c';g.beginPath();g.ellipse(s*(80-o.sid*40),0,42,60,0,0,7);g.fill();g.strokeStyle=INKC;g.lineWidth=4;g.stroke();}
  g.restore();g.strokeStyle=INKC;g.lineWidth=4.5;g.beginPath();g.ellipse(0,0,38,34,0,0,7);g.stroke();g.restore();}
function face(g,c,o={}){const T=c.T,L=o.look||c.look,wide=c.wide,bl=o.noBlink?0:((T+(o.ph||0))%5.3)<.13?1:0;
  for(const s of[-1,1]){const q=(s<0?o.L:o.R)||{};eye(g,s*50,-2,o.er||1,{lx:q.lx??L.x,ly:q.ly??L.y,pup:Math.max(o.pup??.12,wide),lid:Math.max(bl,q.lid??o.lid??0),sid:o.sid??0,k:o.k,brow:o.brow?s*o.brow:0});}
  spr(g,'kat_naese',0,46,50,40,d=>{d.translate(0,-46);nose(d);});const m=wide>.5&&!o.keep?'o':o.mouth||'w',f=o.mf??1;
  if(m==='grin'){g.save();g.translate(0,74);g.scale(.62+.38*f,.25+.75*f);spr(g,'kat_grin',0,0,270,140,grinArt);g.restore();}
  else if(m==='o'){K(g,ellP(0,84,15+wide*6,14+wide*12),'#7a0f38',{s:8,mid:false,dark:'#4a0626'});g.fillStyle='#fff';g.fill(P2('M-13,76L-8,88L-3,74ZM13,76L8,88L3,74Z'));}
  else if(m==='flad')inkLine(g,P2('M-34,82L34,82'),4.5);
  else if(m==='w'){const w=S(T*2)*1.5,q=P2('M-21,74L-15,93L-9,75ZM21,74L15,93L9,75Z');g.fillStyle='#fff';g.fill(q);inkLine(g,q,2.6);inkLine(g,P2(`M-36,${68+w}Q-20,${90+w} 0,68Q20,${90-w} 36,${68-w}M0,56L0,68`),4.2);}}
function head(g,c,o={}){if(o.bone??c.bone)return skull(g,c,o);const b=Math.max(o.back||0,c.flinch),tw=S(c.T*2.1)>.95?.13:0;
  for(const s of[-1,1]){g.save();g.translate(s*82,-62);g.rotate(s*(b*.75+(s>0?tw:0)));spr(g,(o.rear?'kat_oerebag':'kat_oere')+s,0,-24,130,150,d=>(o.rear?earBack:ear)(d,s));g.restore();}spr(g,'kat_hoved',0,0,400,250,headArt);if(!o.noFace)face(g,c,o);}
function skull(g,c,o={}){const j=o.jaw??(.1+Math.abs(S(c.T*1.3))*.12+c.wide*.8);spr(g,'kat_kaebe',0,92+j*46,170,86,jawArt);spr(g,'kat_kranie',0,-6,262,274,d=>{d.translate(0,6);skullArt(d);});const L=o.look||c.look,k=o.k==='roed'?BLOOD:YEL;
  for(const s of[-1,1]){const x=s*54+L.x*14,y=-2+L.y*10,r=9+c.wide*7;g.fillStyle=k;g.globalAlpha=.35;g.beginPath();g.arc(x,y,r*1.8,0,7);g.fill();g.globalAlpha=1;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-2,y-2,r*.4,0,7);g.fill();}}
const body=(g,c)=>c.bone?spr(g,'kat_ribben',0,330,320,470,ribArt):spr(g,'kat_krop',0,376,370,540,bodyArt);
function tube(g,p,w){g.save();g.lineCap=g.lineJoin='round';const l=(q,c)=>{g.strokeStyle=c;g.lineWidth=q;g.stroke(p);};l(w+9,INKC);l(w,FD);g.translate(-w*.11,-w*.09);l(w*.76,FM);g.translate(-w*.13,-w*.06);l(w*.42,FUR);g.restore();}
function tail(g,c){const a=S(c.T*1.3),b=S(c.T*1.3-1)*(1+c.wide);if(c.bone){const X=f=>124+S(f*3.1)*58+f*38+S(c.T*1.3-f*2)*16*f,Y=f=>262-f*310;for(let i=13;i>=0;i--){const f=i/13;g.save();g.translate(X(f),Y(f));g.rotate(-(X(f+.06)-X(f))/19);spr(g,'kat_hvirvel',0,0,56,46,d=>bon(d,P2('M-11,-16L11,-16L10,-7L22,-12L20,4L10,5L12,16L-12,16L-10,5L-20,4L-22,-12L-10,-7Z'),9,3.5),1.02-f*.45);g.restore();}return;}tube(g,P2(`M96,300C190,250 ${150+a*12},90 ${188+a*16},40C${206+a*20},4 ${222+b*22},-20 ${196+b*30},-62`),30);}
const paw=(g,x,y,r=0,sc=1,claw=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(sc,sc);if(claw)spr(g,'kat_kloer',0,-138,110,40,clawArt);spr(g,'kat_pote',0,4,126,310,pawArt);g.restore();};
const hand=(g,x,y,r=0,fx=1,sc=1)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(fx*sc,sc);spr(g,'kat_haand',0,0,150,220,handArt);g.restore();};
function bone(g,x1,y1,x2,y2){const p=P2(`M${x1},${y1}L${x2},${y2}`);inkLine(g,p,21);inkLine(g,p,14,BD);g.save();g.translate(-2,-2);inkLine(g,p,9,BONE);g.restore();for(const[x,y]of[[x1,y1],[x2,y2]])spr(g,'kat_led',x,y,40,40,d=>bon(d,ellP(0,0,13,13),8,3.5));}
function boneHand(g,x,y,r){g.save();g.translate(x,y);g.rotate(r);spr(g,'kat_knohaand',0,0,90,110,d=>{for(const[a,l]of[[-.6,30],[-.2,42],[.18,42],[.55,32],[1.3,24]]){const p=P2(`M0,8L${S(a)*l},${8-C(a)*l}`);inkLine(d,p,13);inkLine(d,p,7.5,BONE);}bon(d,ellP(0,8,16,14),9,3.5);});g.restore();}
// tekst i skærmstørrelse, altid læselig på telefonen
function txt(g,c,s,x,y,px,col='#fff'){const z=1/c.I.cam.z*c.inv;g.save();g.translate(x,y);g.scale(z,z);g.font=px+'px Shrikhand,serif';g.textAlign='center';g.lineJoin='round';const w=g.measureText(s).width,mx=c.I.vw-24;if(w>mx)g.scale(mx/w,mx/w);g.strokeStyle=INKC;g.lineWidth=6;g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore();}
function talk(g,c,s,x,y){if(demoOn())return;const z=1/c.I.cam.z*c.inv;g.save();g.translate(x,y);g.scale(z,z);g.font='900 20px Figtree,sans-serif';const w=g.measureText(s).width+26;ink(g,P2(`M${-w/2},-40L${w/2},-44L${w/2+4},-6L6,-6L-6,12L-10,-6L${-w/2-3},-6Z`),'#fff3dc',{lw:2.6,s:4,dark:'#d8b893',hi:0});g.fillStyle=INKC;g.textAlign='center';g.fillText(s,0,-17);g.restore();}
const cue=(c,t,n)=>{if(c.lt<t&&c.t>=t)play(n);}; // lyd én gang
const at=(c,p,t,n)=>{if(p>=t&&c.lp<t)play(n);};   // lyd i hver omgang
const std=(g,c,o={})=>{tail(g,c);body(g,c);g.save();g.translate(0,S(c.T*1.6)*(c.calm?1:2.5)+(o.y||0));if(o.sc)g.scale(o.sc,o.sc);head(g,c,o);g.restore();};

// ---------- tilstande: [mindste vanvid, største vanvid, vægt, tegn, løkkens længde] ----------
const ST={
  // --- lavt: næsten normal ---
  skaeve:[0,45,1,(g,c)=>{const p=c.p,a=p>1&&p<1.35?1:0,b=p>1.75&&p<2.1?1:0,d=seg(p,2.6,.6,3.9,.4);at(c,p,2.6,'kat_pop');std(g,c,{noBlink:1,L:{lid:a,lx:c.look.x*(1-d)-d,ly:c.look.y*(1-d)-d*.8},R:{lid:b,lx:c.look.x*(1-d)+d,ly:c.look.y*(1-d)+d}});},4.6],
  smil:[0,55,1,(g,c)=>{const p=c.p,f=c.calm?seg(p,1,.8,2.6,.8):p>1.6&&p<2.25?1:p>3.5&&p<3.75?1:0;at(c,p,1.6,'kat_tand');std(g,c,{mouth:f>.02?'grin':'w',mf:f,keep:1,noBlink:f>0,look:f>.5?{x:0,y:.1}:null,pup:f>.5?0:.12,back:f*.2});},4.4],
  slik:[0,60,1,(g,c)=>{const p=c.p,sd=seg(p,.6,.18,.95,.2)+seg(p,4.3,.15,4.6,.2),k=seg(p,1.8,.5,3.4,.5),a=p-2.2;at(c,p,1.8,'kat_slik');std(g,c,{sid:sd,noBlink:1,L:{lid:k>.6&&S(a*7)>.2?1:0},mouth:k<.05?'w':'x'});
    if(k>.02){const tx=-58+S(a*5)*24*k,q=P2(`M4,82C10,120 -96,126 ${-118*k},${60-k*20}Q-120,-20 ${tx},${78-k*98}`);inkLine(g,q,26);inkLine(g,q,18,'#c93468');g.save();g.translate(-3,-2);inkLine(g,q,10,'#ff6f96');g.restore();inkLine(g,q,2.6,'#7d0a38');}},5],
  avis:[6,75,1,(g,c)=>{const p=c.p,up=seg(p,2.4,.5,4.6,.5),y=114+S(c.T*1.1)*3+up*18;std(g,c,{lid:.22,look:up>.5?c.look:{x:S(c.t*2.4)*.6,y:.8},y:-14-up*8,mouth:'x'});
    g.save();g.translate(0,-14-up*8+S(c.T*1.6)*2.5);const br=P2('M-8,-6Q0,-14 8,-6M-96,-10L-122,-22M96,-10L122,-22');for(const s of[-1,1])br.addPath(ellP(s*50,-2,46,42));inkLine(g,br,9);inkLine(g,br,4,'#ffc531');g.restore();
    g.save();g.translate(0,y);g.rotate(S(c.T*.9)*.02);const fl=p>5.4&&p<5.9?S((p-5.4)*6.3)*.14:0;g.scale(1-fl,1);at(c,p,5.4,'kat_papir');spr(g,'kat_avis',0,0,276,180,paperArt);for(const s of[-1,1]){g.save();g.translate(s*118,18);g.scale(s,1);g.rotate(1.45);spr(g,'kat_fingre',0,0,84,54,fingerArt);g.restore();}g.restore();},7],
  // --- mellem ---
  jakke:[20,100,1.7,(g,c)=>{const p=c.p,off=seg(p,1.3,.9,8.3,.9),w=ez((off-.5)*2);at(c,p,1.2,'kat_lyn');at(c,p,2,'kat_knogle');
    if(off<.04){std(g,c,{mouth:p>.6&&p<9?'grin':'w',mf:.5,keep:1});if(p>.8&&p<9)paw(g,-96,40+(1-ez((p-.8)*3))*200,.7,.8);return;}
    const sw=S(c.t*3.4)*w,hx=-150-w*8+S(c.t*3.4)*10*w,hy=60-w*140-Math.abs(sw)*14,b=Object.assign({},c,{bone:1});tail(g,b);body(g,b);bone(g,74,150,150,210);bone(g,150,210,84,262);bone(g,-74,150,-140,120-w*40);bone(g,-140,120-w*40,hx,hy);
    g.save();g.rotate(sw*.09);skull(g,b,{jaw:.12+Math.abs(S(c.t*6.8))*.7*w});g.restore();g.save();g.translate(hx,hy);g.rotate(sw*.42);const q=.72+(1-w)*.5;g.scale(q,q);spr(g,'kat_skind',0,150,250,350,skinArt);g.restore();boneHand(g,hx,hy,-.3+sw*.3);
    if(w>.9&&p<6.4&&p>3)talk(g,c,'Pyha, varmt!',64,-148);},10],
  drej:[16,100,1.1,(g,c)=>{const p=c.p;let a=0,r=0;if(p>1&&p<4.6){const k=(p-1)/3.6*8,i=Math.floor(k);a=(i+(c.calm?k-i:ez((k-i)*2.6)))/8*PI2;if(Math.floor((c.lp-1)/3.6*8)!==i)play('kat_knaek');}if(p>5.2)r=(p<6.8?ez((p-5.2)/.7)*.5:.5+ez((p-6.8)/.7)*.5)*PI2;at(c,p,5.2,'kat_spind');
    tail(g,c);body(g,c);g.save();g.translate(0,S(c.T*1.6)*2);g.rotate(r);const ca=C(a);head(g,c,{noFace:1,rear:ca<0});g.save();g.clip(HEADP());
    if(ca<.98){const o=-S(a)*70;g.fillStyle=FUR;g.fillRect(-98,-46,150,162);g.fillStyle=FM;g.fill(P2('M44,-46L98,-46L98,116L6,116Q50,70 44,-46Z'));g.fillStyle=FD;for(let i=0;i<4;i++)g.fill(P2(`M${-74+o},${-36+i*36}Q${o},${2+i*36} ${74+o},${-36+i*36}Q${o},${-18+i*36} ${-74+o},${-36+i*36}Z`));}
    if(ca>.05){g.translate(S(a)*118,0);g.scale(Math.max(.05,ca),1);if(ca<.98)patch(g,P2('M-66,66C-66,40 -40,36 -12,40L0,46L12,40C40,36 66,40 66,66C66,84 48,90 36,92C28,112 -28,112 -36,92C-48,90 -66,84 -66,66Z'),'#9c7ccb',FD,2.4);face(g,c,{noBlink:1,mouth:r?'grin':'w',mf:r?.6:1,keep:!!r,pup:.02});}
    g.restore();inkLine(g,HEADP(),4.5);g.restore();},8.4],
  pap:[18,100,1.1,(g,c)=>{const p=c.p,w=p<2?0:p<3?S((p-2)*16)*.035*(p-2):0,turn=ez((p-3)/.8)*Math.PI,fall=p>5.6?(c.calm?ez((p-5.6)/1.2):Math.pow(cl((p-5.6)/.55),2)):0,up=ez((p-7.6)/1.1);at(c,p,3,'kat_papir');at(c,p,6.1,'kat_bang');const k=C(p>7.6?0:turn),f=p>7.6?1-up:fall;
    g.save();g.translate(0,310);g.rotate(w-f*1.25);g.translate(0,-310+f*110);g.scale(Math.max(.05,Math.abs(k)),1);if(k>=0)spr(g,'kat_papfor',0,180,400,712,d=>{d.translate(0,-180);cardFront(d);});else spr(g,'kat_papbag',0,180,400,712,d=>{d.translate(0,-180);cardBack(d);});g.restore();
    if(p>6.6&&p<8.8)paw(g,120,330-seg(p,6.6,.5,8.3,.5)*250,-.35+up*.2);},9.5],
  tiojne:[24,100,1,(g,c)=>{const n=[[-50,-2,1],[50,-2,1],[0,-66,.55],[-84,-54,.42],[84,-52,.46],[-104,30,.34],[100,46,.4],[-30,62,.36],[34,66,.4],[0,100,.34],[-96,-112,.3],[92,-116,.3]],k=1.2+c.t*2.2;tail(g,c);body(g,c);
    for(let i=0;i<5;i++){const o=ez(k-9-i);if(o>0)eye(g,[-80,70,-20,110,-118][i],[200,186,226,250,262][i],.5,{lx:c.look.x,ly:c.look.y,pup:.2,lid:1-o});}
    g.save();g.translate(0,S(c.T*1.6)*2);head(g,c,{noFace:1});n.forEach((q,i)=>{const o=i<2?1:ez(k-i);if(o<=0)return;if(i>1)cue(c,(i-1.2)/2.2,'kat_pop');const b=((c.T+i*1.37)%(3.1+i*.2))<.14?1:0;eye(g,q[0],q[1],q[2]*(c.calm?1:el(o)),{lx:c.look.x,ly:c.look.y,pup:Math.max(.1,c.wide),lid:Math.max(b,1-o)});});g.restore();},99],
  fugl:[14,100,1.1,(g,c)=>{const p=c.p,m=p>1.2&&p<1.7||p>2&&p<2.6,fl=p>4&&p<5.4&&!c.calm?S((p-4)*20)*.5:0;at(c,p,1.2,'kat_rap');at(c,p,2,'kat_rap');tube(g,P2('M96,300C170,250 176,150 186,120'),26);
    for(const s of[-1,1]){g.save();g.translate(s*96,150);g.scale(s,1);g.rotate(-.25-Math.abs(fl)*1.1);spr(g,'kat_vinge',46,30,184,130,wingArt);g.restore();}
    spr(g,'kat_krop2',0,376,370,540,d=>{bodyArt(d);inkLine(d,P2('M0,-186L0,250'),11);for(let y=-184;y<250;y+=15){d.fillStyle='#ffc531';d.fillRect(y%2?-6:-1,y,7,8);}});
    g.save();g.rotate((p>4?0:Math.round(S(c.t*1.7)*2)*.07)+fl*.1);spr(g,'kat_haette',0,-20,330,300,d=>{d.translate(0,20);birdArt(d);});const L=c.look;for(const s of[-1,1]){K(g,ellP(s*44,2,25,25),'#fffaf0',{lw:3.6,s:9,dark:'#b893b4',midc:'#e8cfd6'});g.fillStyle=INKC;g.beginPath();g.arc(s*44+L.x*8+s*5,2+L.y*9,7+c.wide*7,0,7);g.fill();}
    const o=m?20:Math.max(0,c.wide*22);K(g,P2(`M-26,${46+o*.6}Q0,${60+o} 26,${46+o*.6}L0,${80+o*1.3}Z`),'#e8761a',{lw:3.6,s:8});if(o){g.fillStyle='#7a0f38';g.fill(P2(`M-20,42L20,42L8,${58+o}L-8,${58+o}Z`));}K(g,P2('M-32,38Q0,6 32,38Q14,58 0,72Q-14,58 -32,38Z'),'#ffc531',{s:15,midc:'#f09a1e',dark:'#b8571a'});inkLine(g,P2('M-9,30l3,5M9,30l-3,5'),3);g.restore();if(p>1.2&&p<3.4)talk(g,c,p<2?'Mjav?':'Øh ... mjav.',40,-160);},6],
  vindue:[22,100,1,(g,c)=>{const p=c.p,b=Math.min(6,Math.max(0,Math.floor((p-1)/.8))),ch=Math.max(0,p-1)%.8,open=p<1?ez(p*2):p>6?1-ez((p-6)*2):.35+.65*Math.abs(C(ch/.8*Math.PI)),f=p<1?0:cl((b+ez(ch*4))/6.2);if(p>1&&p<6&&Math.floor((c.lp-1)/.8)!==Math.floor((p-1)/.8))play('kat_glas');
    if(p>6.1){std(g,c,{y:-16,mouth:'grin',mf:.55,keep:1,look:{x:S(c.t)*.5,y:0}});if(p<7.6)talk(g,c,'Sprødt.',60,-160);return;}
    std(g,c,{mouth:'x',y:-16,brow:.12,look:{x:0,y:1},pup:.3});g.save();g.translate(0,-16);K(g,ellP(0,80,66,8+open*30),'#5e0a2c',{s:0,mid:false});const ty=74,y=198-f*188,z=new Path2D();z.moveTo(-200,600);z.lineTo(-200,ty+18);for(let i=-9;i<=9;i++)z.lineTo(i*11,ty+(i%2?14:-2)+(c.calm?0:boil(c.T*.4,i,3)));z.lineTo(200,ty+18);z.lineTo(200,600);z.closePath();g.save();g.clip(z);spr(g,'kat_vindue',0,y,210,216,windowArt,.8);g.restore();
    const te=new Path2D();for(let i=-3;i<3;i++)te.addPath(P2(`M${i*19+2},${76-open*28+Math.abs(i+.5)*4}l8,24l8,-24Z`));g.fillStyle='#fffaf0';g.fill(te);inkLine(g,te,3);
    if(p>1)for(let i=0;i<5;i++){const t=ch*1.1;g.save();g.translate((i-2)*34*(.4+t*2),90-t*120+t*t*330);g.rotate(i+t*7);const q=P2('M-9,-7L10,-2L-2,10Z');g.fillStyle='#b8f0ff';g.fill(q);inkLine(g,q,2.8);g.restore();}
    for(const s of[-1,1])paw(g,s*84,Math.max(150,y+62)+60,-s*.25,.8);g.restore();},8],
  haender:[12,100,1,(g,c)=>{const p=c.p,cp=p>4.2&&p<7,k=seg(p,3.6,.5,7,.6);std(g,c,{lid:cp?.3:.12,mouth:cp?'grin':'w',mf:.45,keep:1,y:-8});
    if(!cp&&k<.2)for(const s of[-1,1])hand(g,s*128,86+S(c.T*3+s)*6,s*(.35+S(c.T*(c.calm?2:9)+s)*.08),-s,.86);
    else{const q=Math.abs(S(p*6.6));if(q<.15&&Math.abs(S(c.lp*6.6))>=.15)play('kat_klap');for(const s of[-1,1])hand(g,s*(26+q*62),118,s*(.1+q*.3),-s,.95);if(q<.25&&!c.calm)inkLine(g,P2('M-60,30L-76,8M0,16L0,-8M60,30L76,8'),4.5,'#fff');}
    if(p>1&&p<3.2)talk(g,c,'Lånt.',70,-150);},9],
  ballon:[18,100,1,(g,c)=>{const up=c.calm?ez(c.t/2):ez((c.t-.6)/1.6),sx=S(c.T*.8)*46*up,y=-10-up*74+S(c.T*1.7)*9*up,r=S(c.T*.8-.7)*.22*up;cue(c,.6,'kat_pop');cue(c,1,'kat_gummi');tail(g,c);body(g,c);
    if(up>.02){K(g,ellP(0,124,38,12),PD,{s:7});const q=P2(`M0,122C${30-sx*.4},100 ${sx-40},${y+170} ${sx-S(r)*128},${y+128}`);inkLine(g,q,7);inkLine(g,q,3,'#fff3dc');}
    g.save();g.translate(sx,y);g.rotate(r);if(up>.4)fur(g,P2('M-15,140L0,116L15,140Q0,131 -15,140Z'),7);head(g,c,{brow:-.12*up});g.globalAlpha=up;g.fillStyle='#fff3dc';g.beginPath();g.ellipse(-88,-62,9,20,.75,0,7);g.fill();g.beginPath();g.arc(-105,-34,5,0,7);g.fill();g.restore();},99],
  tv:[26,100,1.1,(g,c)=>{const p=c.p,ch=Math.floor(p/2.5),sw=p%2.5<.28&&c.t>.5;for(const t of[.01,2.5,5,7.5])at(c,p,t,'kat_sne');tail(g,c);body(g,c);g.save();g.translate(0,S(c.T*1.6)*2);g.rotate(c.flinch*.1);spr(g,'kat_tv',0,-14,290,330,d=>{d.translate(0,14);tvArt(d);});
    const sc=rrP(-111,-75,174,166,25);g.save();g.clip(sc);g.translate(-24,8);
    if(sw){for(let i=0;i<17;i++){g.fillStyle=['#fff3dc','#1b0f22','#8d7f99'][c.calm?i%3:Math.floor(Math.abs(boil(c.T,i,1.49))*2)%3];g.fillRect(-90,-86+i*10,180,10);}}
    else if(ch===0||ch===2){g.fillStyle=ch?BLOOD:'#5fcfae';g.fillRect(-90,-90,180,180);const L=c.look,b=(c.T%3.7)<.14;if(ch){K(g,P2('M-80,0Q0,-88 80,0Q0,88 -80,0Z'),'#fffaf0',{lw:5,s:20,midc:'#ecc8d0',dark:'#b57c9c'});g.fillStyle='#ffc531';g.beginPath();g.arc(0,0,33,0,7);g.fill();inkLine(g,ellP(0,0,33,33),4);g.fillStyle=INKC;g.beginPath();g.arc(0,0,17+S(c.T*3)*5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-11,-12,7,0,7);g.fill();}
      else{g.fillStyle=INKC;for(const s of[-1,1]){g.beginPath();g.ellipse(s*40+L.x*12,-16+L.y*10,b?20:13,b?3:26,0,0,7);g.fill();}inkLine(g,P2('M-38,34Q-19,58 0,34Q19,58 38,34'),7);}}
    else if(ch===1){['#fff3dc','#ffc531','#5fcfae','#6fae3a','#ff6f96',BLOOD,'#3b57b6'].forEach((q,i)=>{g.fillStyle=q;g.fillRect(-90+i*26,-90,26,190);});g.fillStyle=INKC;g.fillRect(-90,14,180,42);g.fillStyle='#fff';g.font='900 25px Figtree,sans-serif';g.textAlign='center';g.fillText('HJERNE MANGLER',0,43,160);}
    else{const e=c.I.st.pl[1-c.I.st.who];g.fillStyle='#ffc531';g.fillRect(-90,-90,180,180);g.save();g.translate(0,68);g.rotate(S(c.t*8)*(c.calm?0:.05));g.scale(1.42,1.42);drawPot(g,e.pot,{ang:90,hp:.15,mood:'x',t:c.T,side:1-c.I.st.who});g.restore();g.fillStyle=INKC;g.font='25px Shrikhand,serif';g.textAlign='center';g.fillText('SNART!',0,-52);}
    g.fillStyle='rgba(20,4,30,.2)';for(let i=0;i<14;i++)g.fillRect(-90,-86+i*13+(c.calm?0:c.T*20%13),180,4);g.fillStyle='rgba(255,255,255,.28)';g.fill(P2('M-84,-76L-30,-76L-84,10Z'));g.restore();inkLine(g,sc,4.5);g.restore();},10],
  skygge:[20,100,1,(g,c)=>{const k=ez(c.t/2),a=S(c.T*.7),b=S(c.T*1.1),gr=seg(c.p,4,1.4,7.4,.8);cue(c,1.2,'kat_brum');g.save();g.translate(24,-26);g.globalAlpha=.66*k;g.fillStyle='#0d0418';const q=new Path2D();q.addPath(P2('M-150,420L-150,60C-190,-10 -176,-96 -120,-120L-176,-214L-66,-158Q0,-184 66,-158L176,-214L120,-120C176,-96 190,-10 150,60L150,420Z'));
    for(const s of[-1,1]){const hx=s*(226-gr*70)+a*8,hy=34+b*14-gr*110,d=[];for(let i=0;i<5;i++){const w=(i-2)*.34+b*.05,l=80+(i===2?18:0);d.push(`M${hx-10+i*4},${hy+20}L${hx+S(w)*l},${hy-C(w)*l}L${hx+10+i*3},${hy+26}Z`);}q.addPath(P2(`M${s*110},230Q${s*262},210 ${hx+s*18},${hy+26}L${hx-s*18},${hy+20}Q${s*196},170 ${s*90},150Z`));q.addPath(P2(d.join('')));}
    g.fill(q);g.globalAlpha=k;for(const s of[-1,1]){const e=P2(`M${s*26},-104L${s*92},${-140+b*4}L${s*76},-92Z`);g.fillStyle=BLOOD;g.fill(e);}g.restore();std(g,c,{mouth:'o',sc:.86,y:26,look:{x:S(c.t*.9)*.9,y:-.7},keep:1,lid:.1});if(c.p<3){const f=(c.t*.8)%1;g.save();g.globalAlpha=1-f;txt(g,c,'♪',100+f*40,60-f*70,28);g.restore();}},9],
  // --- højt: uhygge ---
  stirrer:[48,100,1.3,(g,c)=>{const k=ez((c.t-.8)/7),sm=ez((c.t-5)/5);cue(c,.8,'kat_drone');cue(c,6,'kat_drone');const j=c.calm?0:k,h=c.t>.8;body(g,c);g.save();g.translate(0,-k*14);g.scale(1+k*.2,1+k*.2);head(g,c,{k:h?'men':'',look:h?{x:boil(c.T,1,.05)*j,y:.06+boil(c.T,2,.05)*j}:null,noBlink:1,pup:.9-k*.9,er:1+k*.1,mouth:sm>.02?'grin':'flad',mf:sm,keep:1,back:k*.35});g.restore();},99],
  gab:[46,100,1.3,(g,c)=>{const p=c.p,o=seg(p,.9,1.1,8,.6),o2=seg(p,2.6,.9,7.6,.5),o3=seg(p,4,.8,7.2,.5);at(c,p,.9,'kat_gab');at(c,p,2.6,'kat_mini');at(c,p,4.3,'kat_mini2');tail(g,c);body(g,c);
    const rec=(d,o,n)=>{head(g,c,{mouth:o>.05?'x':'w',lid:o*.25,brow:o*.12,noBlink:o>.2,back:o*.5,look:n?{x:0,y:.1}:null,pup:.3,ph:n*.8});if(o<=.05)return;const w=60+o*36,h=10+o*76,y=70+o*26,q=ellP(0,y,w,h);g.fillStyle='#3d0522';g.fill(q);g.save();g.clip(q);g.fillStyle='#8d0a3c';g.beginPath();g.ellipse(0,y+h*1.05,w,h*.5,0,0,7);g.fill();g.fillStyle='#d0214f';g.beginPath();g.ellipse(-w*.1,y+h*1.15,w*.7,h*.45,0,0,7);g.fill();
      if(d.length){g.save();g.translate(0,y+h*(1-o)*1.3+10);g.scale(.5,.5);rec(d.slice(1),d[0],n+1);g.restore();}
      const te=new Path2D();for(let i=-3;i<4;i++){const a=i*w*.26,l=i===-2||i===2?34:17,e=Math.sqrt(Math.max(0,1-(a/w)*(a/w)))*h;for(const s of[-1,1])te.addPath(P2(`M${a-12},${y-s*(e+4)}L${a},${y-s*(e-l*(s>0?1:.7))}L${a+12},${y-s*(e+4)}Z`));}g.fillStyle='#fffaf0';g.fill(te);inkLine(g,te,3.5);g.restore();inkLine(g,q,5);};
    g.save();g.translate(0,-o*24);rec([o2,o3],o,0);g.restore();if(p>5&&p<7)txt(g,c,'mjav',0,-156,20);},9.5],
  vaek:[50,100,1.2,(g,c)=>{const f=ez(c.t/.8);cue(c,3,'kat_drone');g.save();g.setLineDash([16,13]);g.lineDashOffset=c.calm?0:-c.T*14;g.globalAlpha=f*.85;const o=P2('M-112,-58L-126,-152L-52,-104Q0,-112 52,-104L126,-152L112,-58C130,-10 130,40 116,80C96,110 52,122 0,122C-52,122 -96,110 -116,80C-130,40 -130,-10 -112,-58Z');inkLine(g,o,8);inkLine(g,o,3.5,'#fff3dc');g.restore();g.save();g.translate(0,40+(1-f)*200);g.rotate(S(c.T)*.03);spr(g,'kat_seddel',0,85,250,320,d=>{d.translate(0,-85);noteArt(d);});g.restore();},99],
  hvisker:[45,100,1.4,(g,c)=>{const p=c.p,k=seg(p,.7,.7,7.6,.7),n=c.name,L=[[n+' ...','jeg kan lugte dig'],['Pssst, '+n,'vend dig om'],[n+' ...','du er den næste kop'],[n+' ...','jeg bor inde i kagen'],['Hej '+n,'vi ses i nat']][c.r%5];at(c,p,1,'kat_hvisk');at(c,p,3.6,'kat_hvisk');
    body(g,c);g.save();g.rotate(-k*.13);g.translate(0,k*8);g.scale(1+k*.1,1+k*.1);head(g,c,{look:k>.4?{x:0,y:.05}:null,pup:.75*k,lid:k*.12,noBlink:k>.4,mouth:k>.5&&S(c.T*13)>0&&p<6?'o':'w',keep:1});g.restore();if(k>.05)paw(g,96+(1-k)*40,176+(1-k)*200,-.4,.9);
    const z=c.inv/c.I.cam.z,y0=Math.max(-168,c.topY+122*z),jt=c.calm?0:1;L.forEach((s,i)=>{const q=s.slice(0,Math.floor(cl((p-1.1-i*2.5)/1.3)*s.length));if(!q||p>7.8)return;g.save();g.globalAlpha=1-ez((p-7.2)*2);txt(g,c,q,boil(c.T*.7,i,2)*jt,y0+(i*31-34)*z+boil(c.T*.7,i+4,2)*jt,i?23:27,i?'#ff9ec0':'#fff3dc');g.restore();});},9],
  lynlaas:[52,100,1.3,(g,c)=>{const p=c.p,z=ez((p-1)/1.3)*(p>8.4?1-ez((p-8.9)/.9):1),o=seg(p,2.4,1.3,8,.9)*(c.calm?1:1+S(c.T*2.2)*.05);at(c,p,1,'kat_lyn');at(c,p,2.6,'kat_drone');at(c,p,8.9,'kat_lyn');tail(g,c);body(g,c);
    if(o>.01){spr(g,'kat_koed',0,4,236,244,d=>{d.translate(0,-4);fleshArt(d);});const r=30+S(c.T*2.4)*3;g.save();g.clip(ellP(0,4,71,67));g.fillStyle='#ffc531';g.beginPath();g.arc(0,4,r+8,0,7);g.fill();g.fillStyle='#d9661a';g.beginPath();g.arc(0,4,r+8,-.8,2.4);g.fill();inkLine(g,ellP(0,4,r+8,r+8),4);g.fillStyle=INKC;g.beginPath();g.ellipse(0,4,9,r+3,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-14,-12,8,0,7);g.fill();g.restore();}
    for(const s of[-1,1]){g.save();g.translate(s*o*38,108);g.rotate(s*o*.36);g.translate(0,-108);g.beginPath();g.rect(s>0?-.5:-260,-200,260.5,420);g.clip();head(g,c,{lid:o*.35,brow:o*-.2,noBlink:o>.1,look:o>.2?{x:s*.9,y:-.3}:null});if(z>0){const q=new Path2D();for(let i=0;i<14;i++){const y=-104+i*16.5;if(y>-104+z*224)break;q.rect(s>0?0:-12,y+(s>0?0:8),12,8);}g.fillStyle='#ffc531';g.fill(q);inkLine(g,q,2.6);if(o>.01)inkLine(g,P2('M0,-108L0,122'),7);}g.restore();}if(z>0&&o<.05)K(g,rrP(-10,-110+z*224,20,30,6),'#cfd8de',{s:7});},10],
  langhals:[46,100,1.2,(g,c)=>{const k=c.calm?ez(c.t/3):ez((c.t-.5)/1.8),dn=ez((c.t-2.2)/2),sw=S(c.T*.9)*12,top=Math.max(-196,c.topY+38);cue(c,.5,'kat_gummi');cue(c,2.4,'kat_gab');tail(g,c);
    if(dn<=0){const y=-k*420;tube(g,P2(`M0,150C10,90 ${S(c.T*3)*16*k},${y+160} 0,${y+90}`),70);body(g,c);g.save();g.translate(0,y);head(g,c,{});g.restore();return;}
    const hx=-54+sw,hy=top+(-30-top)*dn-(1-dn)*160;tube(g,P2(`M20,150C90,80 104,${top+90} 72,${top+20}C50,${top-46} ${hx-10},${top-60} ${hx},${top+30}L${hx},${Math.min(hy-60,top+60)}`),58);body(g,c);g.save();g.translate(hx,hy);g.rotate(Math.PI+S(c.T*.9-.6)*.1);head(g,c,{mouth:dn>.9?'grin':'w',mf:ez((c.t-5)/3)*.9,keep:1,pup:.5,look:c.t%7>4?{x:0,y:0}:{x:-c.look.x,y:-c.look.y}});g.restore();},99],
  // --- særlige: vælges ikke tilfældigt ---
  skelet:[999,0,0,(g,c0)=>{const c=Object.assign(c0,{bone:1}),p=c.p,w=seg(p,2,.4,5,.5),h=S(c.t*7)*(c.calm?.3:1),pop=seg(p,6,.25,6.9,.35);at(c,p,2,'kat_knogle');tail(g,c);body(g,c);bone(g,74,150,146,150-w*60);bone(g,146,150-w*60,150+h*16*w,230-w*220);boneHand(g,150+h*16*w,224-w*230,h*.3*w);g.save();g.translate(0,-pop*34);g.rotate(S(c.T*1.1)*.05+pop*.25);skull(g,c,{jaw:w>.5?.2+Math.abs(S(c.t*8))*.8:undefined});g.restore();},8],
  e_laser:[999,0,0,(g,c)=>{const on=c.I.V.pr.some(q=>q.k==='kat_straale'),f=.5+.5*S(c.T*(c.calm?2:5));std(g,c,{k:'roed',noBlink:1,brow:.3,mouth:'grin',mf:.35,keep:1,pup:.05,back:.7});if(!on)for(const s of[-1,1]){g.globalAlpha=.25+f*.3;g.fillStyle=BLOOD;g.beginPath();g.arc(s*50,-2,40+f*8,0,7);g.fill();g.globalAlpha=1;}},99],
  e_kugle:[999,0,0,(g,c)=>{const on=c.I.V.pr.some(q=>q.k==='kat_kugle'),h=Math.pow(Math.abs(S(c.T*2.2)),6);if(!on&&h>.9&&!c.s.hk){c.s.hk=1;play('kat_host');}if(h<.5)c.s.hk=0;tail(g,c);body(g,c);g.save();g.translate(0,h*16);g.scale(1+h*.07,1-h*.07);head(g,c,{lid:on?0:.35+h*.4,brow:-.2,mouth:on?'x':'flad',keep:1,back:.6,noBlink:1});if(on)K(g,ellP(0,92,46,38),'#4a0626',{s:0,mid:false});else for(const s of[-1,1])K(g,ellP(s*(74+h*10),70,34+h*10,28+h*8),'#8fc64a',{s:18,midc:'#5f9a34',dark:'#2f6130'});g.restore();},99],
  e_skub:[999,0,0,(g,c)=>{const on=c.I.V.pr.some(q=>q.k==='kat_skub');std(g,c,{lid:.3,look:on?{x:0,y:.1}:{x:S(c.T*.9),y:.9},mouth:on?'grin':'w',mf:.4,keep:1});if(!on)for(const s of[-1,1]){const u=Math.max(0,S(c.T*3+s*1.57));paw(g,s*92,190-u*34,s*.1,.8,u>.5);}},99]
};
const POOL=Object.keys(ST).filter(k=>ST[k][0]<999),EV={kat_laser:'e_laser',kat_haar:'e_kugle',kat_skub:'e_skub'},PRK={kat_straale:'e_laser',kat_kugle:'e_kugle',kat_skub:'e_skub'};
// Kæden regnes fra tur 0, så de seneste tilstande aldrig gentages. Kun mseed, runde og tur indgår: ens på begge telefoner.
const memo={};
function pick(st,demo){const k=st.mseed+':'+st.round+':'+st.turn+(demo?'d':'');if(memo[k])return memo[k];const seen=[];let r=0;
  for(let t=0;t<=st.turn;t++){const R=lrand(st.mseed+t*7919),mad=demo?46:Math.min(100,(st.round-1)*22+t*4);R();const ok=POOL.filter(q=>ST[q][0]<=mad&&ST[q][1]>=mad),last=seen.slice(-Math.min(6,ok.length-1)),av=ok.filter(q=>!last.includes(q)),wt=q=>ST[q][2]*(ST[q][0]>=45?1+mad/60:1);let v=R()*av.reduce((a,q)=>a+wt(q),0),n=av[0];for(const q of av){v-=wt(q);if(v<=0){n=q;break;}}seen.push(n);r=Math.floor(R()*1e6);}
  return memo[k]={n:seen[seen.length-1],r};}

const R={boom:-9,hurt:-9,dead:-9,sum:0,world:-9,dn:0};let cur=null,old=null,trT=-9,trK=0,lastT=0,scr=null;const look={x:0,y:.3};
const liftOf=V=>{let m=999;for(let i=320;i<380;i+=6)m=Math.min(m,V.map.top[i]);return cl(m-440,-150,30);};
// plads og størrelse: hovedet krymper, så det kan ses under panelerne, når udsnittet er lavt (computer)
const geo=I=>{const ch=404+liftOf(I.V),b=cl((ch-I.toWorld(0,I.area.t).y)/298,.52,1.08);return{x:700+(I.cam.x-700)*.18,y:ch-122*b,b};};
CAT={force:null,states:ST,pick,
  eye(I,s){const q=geo(I);return{x:q.x+s*50*q.b,y:q.y-2*q.b};}, // øjets plads i verden, til laserstråler
  draw(g,I){const st=I.st,V=I.V,T=I.T,wd=WORLDS[st.world]||{},demo=!!(I.G&&I.G.mode==='demo'),calm=I.calm,dt=I.dt||.016,pk=pick(st,demo),o=V.pr.find(q=>PRK[q.k]);
    const n=CAT.force||(o?PRK[o.k]:st.ev&&st.ev.in<=0&&EV[st.ev.k])||(ST[wd.cat]?wd.cat:null)||pk.n,key=n+(n===pk.n?st.mseed+':'+st.turn:'');
    if(!cur||cur.key!==key){old=cur;cur={n,key,t0:T+(old?.35:0),lt:-1,r:pk.r};if(old){trT=T;trK=pk.r%5;}}
    const q=V.pr.find(q=>q.y!==undefined&&q.k!=='paw')||(I.aim&&I.ui==='aim'?st.pl[st.who]:null),{x:gx,y:gy,b:base}=geo(I),ly=liftOf(V),tx=q?cl((q.x-700)/380,-1,1):S(T*.3)*.6,ty=q?cl((q.y-270-ly)/330,-1,1):.35,kk=Math.min(1,dt*7);look.x+=(tx-look.x)*kk;look.y+=(ty-look.y)*kk;
    const rb=T-R.boom,rh=T-R.hurt,rd=T-R.dead,wide=Math.max(st.ev&&st.ev.k==='pote'?.55:0,cl(1.1-rb),cl(1.6-(T-R.world)),rd<2.5?1:0);
    g.save();g.translate(gx,gy);g.scale(base,base);
    const run=(u,t)=>{t=Math.max(0,t);const D=ST[u.n],p=t%D[4];D[3](g,{t,p,T,lt:u.lt,lp:u.lt<0?p:p-(t-u.lt),s:u,I,look,wide,flinch:calm?0:cl(1-rb*1.4),calm,bone:wd.cat==='skelet',r:u.r,name:st.pl[st.who].name,inv:1/base,topY:(I.toWorld(0,I.area.t).y-gy)/base});};
    const f=(T-trT)/(calm?.9:.7);if(!calm&&rb<.45)g.translate(0,-Math.abs(S(rb*14))*22*(1-rb/.45));
    if(old&&f<1&&f>=0){const a=f<.5,h=a?1-ez(f*2):ez(f*2-1),u=a?old:cur,t=T-u.t0;
      if(calm)g.globalAlpha=h;else if(trK===0)g.translate(0,(1-h)*330);else if(trK===1)g.scale(Math.max(.03,h),1);else if(trK===2){g.translate(0,200);g.scale(1+(1-h)*.7,Math.max(.03,h));g.translate(0,-200);}else if(trK===3){g.rotate((a?1:-1)*(1-h)*3.1);g.scale(Math.max(.05,h),Math.max(.05,h));}
      if(trK===4&&!calm)for(let i=0;i<5;i++){g.save();g.beginPath();g.rect(-420,-260+i*112,840,113);g.clip();g.translate((i%2?1:-1)*(1-h)*120,0);run(u,t);g.restore();}else run(u,t);u.lt=Math.max(0,t);}
    else{old=null;const t=Math.max(0,T-cur.t0);run(cur,t);cur.lt=t;}
    g.restore();
    // karakterskilt efter et træf
    if(!demo&&rh<2.3&&rh>.25&&!['vaek','langhals','pap','avis','vindue','e_laser','e_kugle','e_skub','hvisker'].includes(cur.n)){const u=seg(rh,.25,.25,1.9,.4),s=R.dn?'Farvel!':String(Math.min(10,Math.max(1,Math.round(R.sum/5.5)))),w=s.length>2?92:54;g.save();g.translate(gx,gy+((1-u)*160+119)*base);g.scale(base*.93,base*.93);if(wd.cat!=='skelet')for(const q of[-1,1])paw(g,q*(w+14),60,q*.12,.6);K(g,P2(`M${-w},-36L${w},-41L${w+4},34L${-w-3},38Z`),'#fff3dc',{s:11,midc:'#e0c39a',dark:'#a98a6a'});g.fillStyle=R.dn?BLOOD:INKC;g.font=(w>60?42:62)+'px Shrikhand,serif';g.textAlign='center';g.fillText(s,0,w>60?14:20);g.restore();}
    scr=cur.n==='vaek'?T-cur.t0:null;lastT=T;}
};
// ---------- "den er væk": hovedet rejser sig langsomt foran skærmen ----------
HOOK.draw.screen.push((g,I)=>{if(scr===null||(WORLDS[I.st.world]||{}).noCat)return;const t=scr,k=ez((t-3)/5)*(I.V.phase==='aim'?1:.75);if(k<=0)return;const vb=I.vh-I.area.b,zone=vb-I.area.t,w=Math.min(I.vw*.7,330),s=w/330,y=vb+150*s-k*Math.min(zone*.3,215*s);
  g.beginPath();g.rect(0,0,I.vw,vb+2);g.clip();g.translate(I.vw/2+(I.calm?0:S(I.T*.6)*4),y);g.scale(s,s);head(g,{T:I.T,t,look:{x:0,y:-.05},wide:0,flinch:0,calm:I.calm,bone:0},{k:'men',noBlink:1,lid:t%5<.16&&t>8?1:0,pup:.25+.75*ez((t-8)/3),mouth:'flad'});});
HOOK.ev.push(e=>{const T=lastT;if((e.k==='boom'&&e.r>12)||e.k==='laser'||e.k==='event')R.boom=T;if(e.k==='hurt'){if(T-R.hurt>2||T<R.hurt){R.sum=0;R.dn=0;R.hurt=T;}R.sum+=e.d;}if(e.k==='dead'){R.dead=T;if(T-R.hurt>2)R.hurt=T;R.dn=1;setTimeout(()=>play('kat_grin'),700);}
  if(typeof puff!=='function')return;if(e.k==='kat_brand'){puff(e.x,e.y,3,['#ffe07a','#ff7a2f'],120,{up:60,r:4,l:.5});puff(e.x,e.y,1,'rgba(40,16,40,.7)',30,{g:-90,r:9,l:.9});}if(e.k==='kat_haar'){puff(e.x,e.y,16,['#8fc64a','#c6f06a'],190,{up:80,r:5});puff(e.x,e.y,12,[FD,FM],150,{sh:1,r:6});}});
HOOK.world.push(()=>{R.world=lastT;});

// ===== HÆNDELSER med katten som aktør (deterministiske) =====
const topY=(w,x)=>Math.min(w.topAt(x),w.st.coffee),opx=(w,m,o)=>{w.op(...o);w.st.ops[w.st.ops.length-1][4]=m;}; // 5. felt = udseende
const zones=w=>w.st.pl.map(p=>clamp(Math.round(p.x+rnd(w.st)*50-25),215,1185));
EVENTS.kat_laser={n:'Kattens øjne tænder!',d:'Kattens øjne varmer op. Gå ud af de røde striber, inden den brænder dem af.',tier:2,make(w){return{xs:zones(w),dir:rnd(w.st)<.5?-1:1};},
  run(w,ev){w.sfx('kat_laser');ev.xs.forEach((x,i)=>{const a=x-65*ev.dir;w.pr.push({k:'kat_straale',i,a,b:x+65*ev.dir,x:a,y:topY(w,a),age:0,h:0});});},
  warn(g,ev,I){const f=I.calm?.5:.5+.5*S(I.T*5),h=I.toWorld(0,0).y;for(const x of ev.xs){const a=[];for(let q=-65;q<=65;q+=13)a.push([x+q,topY(I.V,x+q)]);const p=polyP(a,false);g.lineCap='butt';g.lineJoin='round';g.strokeStyle=INKC;g.lineWidth=15;g.stroke(p);g.strokeStyle=BLOOD;g.lineWidth=10;g.stroke(p);g.strokeStyle='#ffc531';g.setLineDash([12,12]);g.lineDashOffset=I.calm?0:-I.T*40*ev.dir;g.stroke(p);g.setLineDash([]);g.globalAlpha=.2+f*.12;g.fillStyle=BLOOD;g.fill(polyP([[x-65,h],[x+65,h],...a.reverse()]));g.globalAlpha=1;}}};
PROJ.kat_straale={step(w,o){const f=o.age<24?0:Math.min(1,(o.age-24)/78);o.x=o.a+(o.b-o.a)*f;const p=w.st.pl.find(q=>q.hp>0&&Math.abs(q.x-o.x)<20);o.y=p?p.y-26:topY(w,o.x);if(o.age<24)return;
    w.st.pl.forEach((q,i)=>{if(q.hp>0&&!(o.h&(1<<i))&&Math.abs(q.x-o.x)<20){o.h|=1<<i;w.hurt(i,13,-1);w.knock(i,(o.b>o.a?1:-1)*40,-90);}});
    if((o.age-24)%11===0){const y=w.topAt(o.x);if(y<w.st.coffee)opx(w,'b',[0,o.x,y+3,14]);}if(o.age%4===0)w.em('kat_brand',{x:o.x,y:o.y});if(o.age>102)w.kill(o);},
  draw(g,o,I){const e=CAT.eye(I,o.i?1:-1),j=I.calm?0:boil(I.T*2,o.i,3);if(!o.i)peek(g,I,o.age/16,(126-o.age)/20,{k:'roed',brow:.3,mouth:'grin',mf:.4,back:.7});const p=P2(`M${e.x},${e.y}L${o.x},${o.y}`);if(o.age<=20){g.globalAlpha=.7;inkLine(g,p,4,BLOOD);return;}inkLine(g,p,23+j);inkLine(g,p,17+j,BLOOD);inkLine(g,p,9+j,'#ff9d2e');inkLine(g,p,4,'#fffbe0');
    ink(g,starP(e.x,e.y,30,15,7,I.T*2,3),'#ffc531',{lw:3,s:0,hi:0});const k=I.calm?0:Math.floor(I.T*10);ink(g,starP(o.x,o.y,40+j*2,19,9,k,k%5+1),'#ffc531',{lw:3.5,s:0,hi:0});g.fillStyle='#fff';g.fill(starP(o.x,o.y,20,10,8,I.T*3,2));}};
// i verdener uden kat stikker hovedet alligevel frem
function peek(g,I,a,b,o){if(!(WORLDS[I.st.world]||{}).noCat)return;const q=geo(I),f=q.b*(I.calm?1:Math.max(.02,Math.min(el(a),ez(b))));g.save();g.translate(q.x,q.y);g.scale(f,f);head(g,{T:I.T,t:9,look:{x:0,y:.4},wide:0,flinch:0,calm:I.calm,bone:0},Object.assign({noBlink:1,keep:1},o));if(o.gab)K(g,ellP(0,92,46,38),'#4a0626',{s:0,mid:false});g.restore();}

EVENTS.kat_haar={n:'HRRRRK!',d:'Katten er ved at kaste op. Gå væk fra de grønne cirkler: hårboldene bliver til mure.',tier:0,make(w){return{xs:w.st.pl.map(p=>Math.round(p.x+(p.x<700?1:-1)*(66+rnd(w.st)*26)))};},
  run(w,ev){w.sfx('kat_opkast');ev.xs.forEach((x,i)=>w.pr.push({k:'kat_kugle',i,sy:340,tx:x,ty:topY(w,x)-10,x:700,y:340,age:-i*16}));},
  warn(g,ev,I){const f=I.calm?.5:.5+.5*S(I.T*4);for(const x of ev.xs){const y=topY(I.V,x)-20,p=ellP(x,y,44+f*4,44+f*4);g.setLineDash([13,9]);g.lineDashOffset=I.calm?0:I.T*30;inkLine(g,p,9);inkLine(g,p,5,'#a8f04a');g.setLineDash([]);g.globalAlpha=.8;spr(g,'kat_bold',x,y,110,110,ballArt,.5+f*.06);g.globalAlpha=1;}}};
function ballArt(d){const q=lrand(5),a=[];for(let i=0;i<34;i++){const t=i/34*PI2,r=(i%2?33:43)*(.92+q()*.16);a.push([C(t)*r,S(t)*r]);}fur(d,polyP(a),24);for(let i=0;i<9;i++){const x=q()*44-22,y=q()*44-22;inkLine(d,P2(`M${x},${y}q8,-13 17,-3t10,11`),2.4,i%3?INKC:'#c9aeea');}K(d,P2('M-34,4C-20,-6 -14,14 0,6C16,-4 22,16 34,4C36,26 26,30 22,24C16,40 8,40 4,28C-6,30 -8,48 -14,34C-28,34 -34,22 -34,4Z'),'#a8dc4a',{lw:3,s:10,midc:'#74ad38',dark:'#3b7330'});inkLine(d,P2('M-20,-20l12,-9M-14,-26l3,8M8,-24l14,4M14,-28l0,10'),3.5,BONE);}
PROJ.kat_kugle={step(w,o){if(o.age<0)return;const f=Math.min(1,o.age/62);o.x=700+(o.tx-700)*f;o.y=o.sy+(o.ty-o.sy)*f-560*f*(1-f);if(f<1)return;const x=o.tx,y=topY(w,x);w.kill(o);if(y>=w.st.coffee){w.em('splash',{x,y});return;}
    w.st.pl.forEach((p,i)=>{if(p.hp>0&&Math.abs(p.x-x)<44&&Math.abs(p.y-y)<70){w.hurt(i,9,-1);w.knock(i,(p.x<x?-1:1)*90,-120);}});
    opx(w,'h',[1,x,y-14,34]);opx(w,'h',[1,x-(o.i?-16:16),y+2,26]);opx(w,'h',[1,x+3,y-44,20]);w.em('kat_haar',{x,y:y-20});w.em('shake',{n:9});w.sfx('kat_plask');for(const p of w.st.pl){let k=0;while(p.hp>0&&w.hit3(p.x,p.y)&&k++<110)p.y--;}},
  draw(g,o,I){if(!o.i)peek(g,I,(o.age+4)/14,(62-o.age)/8,{brow:-.2,mouth:'x',gab:1});if(o.age<0)return;const f=o.age/62;g.translate(o.x,o.y);g.rotate(f*9*(o.i?1:-1));spr(g,'kat_bold',0,0,110,110,ballArt,.45+f*.5);}};

EVENTS.kat_skub={n:'Katten skubber til dig!',d:'Katten vil skubbe noget ned. Gå væk fra potemærkerne, ellers bliver du skubbet udad.',tier:1,make(w){return{xs:zones(w)};},
  run(w,ev){w.sfx('kat_mjau');ev.xs.forEach(x=>{const d=x<700?-1:1;w.pr.push({k:'kat_skub',d,tx:x,x:x-d*46,y:topY(w,x)-30,age:0,on:-1,go:0});});},
  warn(g,ev,I){const f=I.calm?.5:.5+.5*S(I.T*4),h=I.toWorld(0,0).y;for(const x of ev.xs){const y=topY(I.V,x),d=x<700?-1:1;g.globalAlpha=.18+f*.1;g.fillStyle='#ffc531';g.fillRect(x-46,h,92,y-h+8);g.globalAlpha=1;spr(g,'kat_spor',x,y+30,80,80,d2=>K(d2,pawPrint(),'#ffc531',{lw:3.5,s:7}),1+f*.1);for(let k=0;k<3;k++){const q=((I.calm?.5:I.T*.9)+k/3)%1,p=P2(`M${x+d*(29+q*56)},${y-52}l${d*13},13l${-d*13},13`);g.globalAlpha=1-Math.abs(q*2-1);inkLine(g,p,9);inkLine(g,p,4.5,'#ffc531');}g.globalAlpha=1;}}};
PROJ.kat_skub={step(w,o){if(o.age===34){let b=46;w.st.pl.forEach((p,i)=>{const d=Math.abs(p.x-o.tx);if(p.hp>0&&d<b){b=d;o.on=i;}});if(o.on>=0){w.hurt(o.on,6,-1);w.em('thud',{i:o.on,x:o.x,y:o.y});}else w.em('tap',{x:o.x,y:o.y+20});}
    if(o.age>34&&o.age<100){if(o.on>=0){const p=w.st.pl[o.on];if(p.hp>0){for(let k=0;k<2;k++){const nx=p.x+o.d;if(o.go<115&&nx>205&&nx<1195&&w.topAt(nx+o.d*24)<w.st.coffee-34&&w.walk(o.on,o.d))o.go++;}o.x=p.x-o.d*40;o.y=p.y-26;}}else o.x+=o.d*.5;}if(o.age>126)w.kill(o);},
  draw(g,o,I){if(o.d<0)peek(g,I,o.age/16,(126-o.age)/20,{lid:.3,mouth:'grin',mf:.4});const f=o.age<34?ez(o.age/34):o.age>100?1-ez((o.age-100)/26):1,bx=700+(I.cam.x-700)*.18+o.d*70,by=430+liftOf(I.V),x=bx+(o.x-bx)*f,y=by+(o.y-by)*f;if(f<.02)return;const up=Math.min(by,y)-90-60*f;tube(g,P2(`M${bx},${by+40}C${bx+o.d*20},${up} ${x-o.d*150*f},${up+10} ${x-o.d*16},${y-4}`),44);g.translate(x,y);g.rotate(o.d*(1.15+.12*S(o.age*.4)));spr(g,'kat_kloer',0,-36,110,40,clawArt,.8);
    spr(g,'kat_labben',0,0,110,100,d=>{fur(d,P2('M-40,14C-52,-30 -24,-40 -14,-34C-8,-42 8,-42 14,-34C24,-40 52,-30 40,14C30,38 -30,38 -40,14Z'),20);inkLine(d,P2('M-14,-32L-12,-12M14,-32L12,-12'),3.5);});}};

// hårboldterræn og brændemærker males på kagen, også når den gentegnes
if(typeof document!=='undefined'&&typeof Cake!=='undefined'){const org=Cake.prototype.op;Cake.prototype.op=function(o){org.call(this,o);const k=o[4];if(k!=='h'&&k!=='b')return;const g=this.g,[,x,y,r]=o,q=lrand(x*31+y);g.save();g.globalCompositeOperation='source-atop';
  if(k==='h'){const c=ellP(x,y,r+2,r+2);g.clip(c);g.fillStyle=FUR;g.fill(c);for(const[f,v]of[[.3,FM],[.62,FD]]){const h=new Path2D();h.rect(x-r-3,y-r-3,r*2+6,r*2+6);h.addPath(ellP(x-r*(f===.3?.5:.28),y-r*(f===.3?.42:.24),r*1.02,r*1.02));g.fillStyle=v;g.fill(h,'evenodd');}for(let i=0;i<r*.6;i++){const a=q()*6.28,d=Math.sqrt(q())*r;inkLine(g,P2(`M${x+C(a)*d},${y+S(a)*d}q${q()*14-7},${-6-q()*8} ${q()*20-10},${-q()*9}`),1.8,i%4===0?'#c9aeea':i%5===0?'#a8dc4a':INKC);}inkLine(g,c,4);}
  else{inkLine(g,P2(`M${x-r-3},${y}A${r+3},${r+3} 0 0 0 ${x+r+3},${y}`),8,'#1d0a12');inkLine(g,P2(`M${x-r-5},${y+5}A${r+7},${r+7} 0 0 0 ${x+r+5},${y+5}`),2.5,'#ff7a2f');}g.restore();};}

// ===== LYDE =====
Object.assign(SFX,{
  kat_pop:({tone})=>tone(260,900,.09,.12,'sine'),
  kat_tand:({tone})=>{tone(2600,3900,.3,.05);tone(3300,4400,.35,.04,'sine',.06);},
  kat_slik:({noise,tone})=>{noise(.5,.13,700,2400);tone(180,320,.5,.08,'sawtooth');},
  kat_papir:({noise})=>{noise(.22,.2,3500,1200,0,'bandpass');noise(.14,.14,5000,2000,.12,'highpass');},
  kat_lyn:({tone})=>{for(let i=0;i<16;i++)tone(700+i*70,900+i*80,.03,.05,'square',i*.045);},
  kat_knogle:({tone})=>{for(let i=0;i<9;i++)tone(900+((i*397)%700),500,.05,.12,'triangle',i*.07+(i%3)*.02);},
  kat_knaek:({noise,tone})=>{noise(.05,.32,2600,500);tone(190,80,.06,.16,'square');},
  kat_spind:({tone})=>{for(let i=0;i<14;i++)tone(62,48,.06,.2,'sawtooth',i*.07);},
  kat_bang:({noise,tone})=>{noise(.2,.35,900,120);tone(110,50,.2,.25);},
  kat_rap:({tone})=>{tone(420,250,.16,.13,'sawtooth');tone(630,360,.16,.06,'square');},
  kat_glas:({noise,tone})=>{noise(.12,.25,4200,900,0,'highpass');for(let i=0;i<5;i++)tone(2300+i*640,1700+i*300,.09,.06,'sine',i*.025);},
  kat_klap:({noise})=>noise(.09,.3,1900,700,0,'bandpass'),
  kat_gummi:({tone})=>{tone(300,760,.7,.07,'sawtooth');tone(304,900,.8,.05,'triangle',.2);},
  kat_sne:({noise})=>noise(.28,.16,6500,3000,0,'highpass'),
  kat_brum:({tone})=>{tone(58,44,1.8,.25,'sawtooth');tone(61,47,1.8,.2,'sawtooth');},
  kat_drone:({tone,noise})=>{tone(73,69,3,.2,'sawtooth');tone(77.5,73,3,.16,'sawtooth');tone(1244,1175,2.6,.02,'sine',.4);noise(2.4,.05,500,200);},
  kat_gab:({tone,noise})=>{tone(120,46,1.5,.26,'sawtooth');noise(1.4,.2,300,1400);},
  kat_mini:({tone})=>{tone(900,1500,.14,.1,'sawtooth');tone(1500,760,.3,.1,'sawtooth',.13);},
  kat_mini2:({tone})=>{tone(1900,2900,.1,.06,'sawtooth');tone(2900,1500,.2,.06,'sawtooth',.09);},
  kat_hvisk:({noise})=>{for(let i=0;i<8;i++)noise(.1+(i%3)*.05,.13,2400+((i*911)%2600),1500,i*.16,'bandpass');},
  kat_grin:({tone})=>{for(let i=0;i<7;i++)tone(520-i*34,360-i*24,.1,.13,'sawtooth',i*.13);},
  kat_host:({noise,tone})=>{noise(.16,.3,900,300);tone(170,90,.18,.2,'sawtooth');},
  kat_opkast:({noise,tone})=>{for(let i=0;i<3;i++){noise(.15,.3,900,260,i*.17);tone(150,95,.15,.2,'sawtooth',i*.17);}noise(.5,.35,500,1800,.52);tone(110,320,.5,.25,'sawtooth',.52);},
  kat_plask:({noise,tone})=>{noise(.4,.45,1500,140);tone(240,60,.3,.25);},
  kat_mjau:({tone})=>{tone(430,760,.3,.15,'sawtooth');tone(760,330,.7,.15,'sawtooth',.28);},
  kat_laser:({tone,noise})=>{tone(90,1500,.4,.14,'sawtooth');tone(1500,900,1.4,.1,'square',.4);tone(1512,890,1.4,.08,'sawtooth',.4);noise(1.4,.14,5200,2600,.4,'highpass');}
});
}
