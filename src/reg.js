// ===== REGISTRE: her hænger alle moduler deres indhold op (se CONTRACT.md) =====
const WORLDS={},PROJ={},STATUS={},EVENTS={},SFX={},AMB={};
const HOOK={draw:{wall:[],back:[],mid:[],front:[],over:[],screen:[]},ev:[],frame:[],world:[],turn:[],ui:[]};
WORLDS.kage={n:'Kagen',d:'Alt er normalt. Næsten.',tier:0,rules:{}};

// ro på scenen: kun ÉN overraskende ting ad gangen, og en pause imellem. Kun visning, aldrig regler.
// if(SCENE.take('kat',3)) { ... må fylde i 3 sek. } - false betyder: vent, en anden er på, eller der er pause
// SCENE.done(n): færdig før tid. SCENE.hush(sek): ingen må begynde på noget det næste stykke tid. SCENE.force(n,sek): hændelser fra reglerne, som ikke kan vente
const SCENE={who:null,left:0,gap:4,pause:5,
  take(n,sec){if(this.who===n)return true;if(this.who||this.gap>0)return false;this.who=n;this.left=sec;return true;},
  done(n){if(this.who===n){this.who=null;this.left=0;this.gap=Math.max(this.gap,this.pause);}},
  force(n,sec){this.who=n;this.left=sec;this.gap=0;},hush(sec){this.gap=Math.max(this.gap,sec);},
  tick(dt){if(this.who){this.left-=dt;if(this.left<=0)this.done(this.who);}else if(this.gap>0)this.gap-=dt;}};
