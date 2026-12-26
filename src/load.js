// node-indlæsning af regler + moduler (ingen DOM). Er et modul i stykker lige nu, springes det over med en advarsel, så andre kan arbejde videre.
const fs=require('fs'),path=require('path');// attrapper, så former på øverste niveau ikke vælter node
class Stub{constructor(){return new Proxy(this,{get:(t,k)=>k in t?t[k]:()=>{}});}}for(const k of['Path2D','DOMMatrix'])if(!globalThis[k])globalThis[k]=Stub;
const F=['reg.js','core.js','kit.js','art.js','weapons.js','lab.js','events.js','worlds_a.js','worlds_b.js','worlds_c.js','cat.js'];
const src=F.map(f=>path.join(__dirname,f)).filter(f=>fs.existsSync(f)).map(f=>{const s=fs.readFileSync(f,'utf8');try{new Function('"use strict";\n'+s);return s;}catch(e){console.error('SPRUNGET OVER',path.basename(f),e.message);return '';}}).join('\n;\n');
module.exports=new Function('"use strict";\n'+src+'\n;return{WORLDS,PROJ,STATUS,EVENTS,World,resolve,newMatch,botThink,botShop,setReady,startRound,POTS,WEAP,UPS,MAPS,genMap,flight,clone,buy,fuelOf,cleanState,price,avail,unlocks,nextUnlock,upCap,qty,income,rnd,LAB:typeof LAB==="undefined"?null:LAB};')();
