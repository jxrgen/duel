// node-indlæsning af regler + moduler (ingen DOM)
const fs=require('fs'),path=require('path');const F=['reg.js','core.js','kit.js','art.js','weapons.js','events.js','worlds_a.js','worlds_b.js','worlds_c.js','cat.js'];
const src=F.map(f=>path.join(__dirname,f)).filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n;\n');
module.exports=new Function('"use strict";\n'+src+'\n;return{WORLDS,PROJ,STATUS,EVENTS,World,resolve,newMatch,botThink,botShop,setReady,startRound,POTS,WEAP,UPS,MAPS,genMap,flight,clone,buy,fuelOf,cleanState,price,rnd};')();
