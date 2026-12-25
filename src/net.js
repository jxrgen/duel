// ===== NETVÆRK: krypterede beskeder over åbne MQTT-relæer. Ingen konto, ingen database. =====
const BROKERS=window.__BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const utf=new TextEncoder(),unutf=new TextDecoder();
class Mqtt{ // lille MQTT 3.1.1-klient, kun QoS 0
  constructor(url,topic,onmsg,onstate){Object.assign(this,{url,topic,onmsg,onstate,up:false,tries:0,stop:false});this.open();}
  str(s){const b=utf.encode(s);return[b.length>>8,b.length&255,...b];}
  pkt(h,parts,payload){const n=parts.length+(payload?payload.length:0),len=[];let q=n;do{let d=q%128;q=Math.floor(q/128);if(q)d|=128;len.push(d);}while(q);
    const u=new Uint8Array(1+len.length+n);u[0]=h;u.set(len,1);u.set(parts,1+len.length);if(payload)u.set(payload,1+len.length+parts.length);return u;}
  open(){if(this.stop)return;clearTimeout(this.rt);let ws;try{ws=new WebSocket(this.url,'mqtt');}catch(e){return this.retry();}
    this.ws=ws;ws.binaryType='arraybuffer';this.buf=new Uint8Array(0);
    ws.onopen=()=>ws.send(this.pkt(0x10,[...this.str('MQTT'),4,2,0,50,...this.str('tp'+Math.random().toString(36).slice(2,14))]));
    ws.onmessage=e=>{if(ws===this.ws)this.data(new Uint8Array(e.data));};
    ws.onclose=ws.onerror=()=>{if(ws!==this.ws)return;this.ws=null;clearInterval(this.ping);if(this.up){this.up=false;this.onstate();}this.retry();};
    this.to=setTimeout(()=>{if(!this.up&&ws===this.ws)ws.close();},9000);}
  retry(){if(this.stop)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),Math.min(15000,1000*Math.pow(1.7,this.tries++)));}
  data(d){const b=new Uint8Array(this.buf.length+d.length);b.set(this.buf);b.set(d,this.buf.length);let p=0;
    while(p+2<=b.length){let q=p+1,m=1,len=0,c;do{if(q>=b.length){this.buf=b.slice(p);return;}c=b[q++];len+=(c&127)*m;m*=128;}while(c&128);
      if(q+len>b.length)break;const type=b[p]>>4,body=b.subarray(q,q+len);p=q+len;
      if(type===2){if(body[1]===0)this.ws.send(this.pkt(0x82,[0,1,...this.str(this.topic),0]));else this.ws.close();}
      else if(type===9){this.up=true;this.tries=0;this.ping=setInterval(()=>{try{this.ws.send(new Uint8Array([0xC0,0]));}catch(e){}},25000);this.onstate();}
      else if(type===3){const tl=body[0]*256+body[1];this.onmsg(body.slice(2+tl));}}
    this.buf=b.slice(p);}
  send(u){if(this.up&&this.ws&&this.ws.readyState===1)this.ws.send(this.pkt(0x30,this.str(this.topic),u));}
  close(){this.stop=true;clearTimeout(this.rt);clearInterval(this.ping);if(this.ws){const w=this.ws;this.ws=null;w.close();}}
}
const newCode=()=>{const a='abcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(14));return[...r].map(x=>a[x%a.length]).join('');};
// Link: nummererede beskeder, der gensendes, til modparten har fået dem. Tåler at telefonen sover.
class Link{
  constructor(s,cb){this.s=s;this.cb=cb;this.seen=new Set();this.buf={};this.peer=0;this.ms=[];this.boot();}
  async boot(){const h=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode(x)));
    this.key=await crypto.subtle.importKey('raw',await h('nøgle:'+this.s.code),'AES-GCM',false,['encrypt','decrypt']);
    const topic='storm-i-en-tepotte/'+[...(await h('emne:'+this.s.code))].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('');
    if(this.dead)return;this.ms=BROKERS.map(u=>new Mqtt(u,topic,m=>this.raw(m),()=>{this.cb.state();if(this.online())this.hb();}));
    this.iv=setInterval(()=>{this.hb();this.cb.state();},4000);
    this.vis=()=>{if(!document.hidden){for(const m of this.ms)if(!m.up&&!m.ws){m.tries=0;m.open();}this.hb();}};document.addEventListener('visibilitychange',this.vis);}
  online(){return this.ms.some(m=>m.up);}
  peerOn(){return Date.now()-this.peer<11000;}
  async tx(o){o.id=Math.random().toString(36).slice(2);o.side=this.s.side;o.cid=this.s.cid;if(!this.key)return;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,utf.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);for(const m of this.ms)m.send(u);}
  hb(){this.tx({k:'hb',sent:this.s.sent,got:this.s.got,name:this.s.name});}
  push(d){this.s.out.push({i:this.s.sent++,d});this.cb.save();this.tx({k:'m',i:this.s.sent-1,d});}
  blip(d){this.tx({k:'u',d});}
  async raw(u){let o;try{o=JSON.parse(unutf.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},this.key,u.slice(12))));}catch(e){return;}
    if(o.cid===this.s.cid||this.seen.has(o.id)||this.dead)return;this.seen.add(o.id);if(this.seen.size>600)this.seen=new Set([...this.seen].slice(-200));
    if(o.k==='full'){if(o.to===this.s.cid&&this.s.side===1)this.cb.full();return;}
    if(o.side===this.s.side)return;
    if(this.s.pcid!==o.cid){ // ny modpart på linket
      if(this.s.side===0&&this.s.pcid){if(this.peerOn()){this.tx({k:'full',to:o.cid});return;}
        this.s.out=[];this.s.sent=0;this.s.got=0;this.buf={};this.s.pcid=o.cid;this.cb.takeover();}
      this.s.pcid=o.cid;this.cb.save();}
    const was=this.peerOn();this.peer=Date.now();if(!was)this.cb.state();
    if(o.k==='hb'){if(o.name)this.s.pname=String(o.name).slice(0,14);const n=this.s.out.length;this.s.out=this.s.out.filter(x=>x.i>=o.got);if(n!==this.s.out.length)this.cb.save();
      const now=Date.now();if(this.s.out.length&&now-(this.rs||0)>1500){this.rs=now;for(const x of this.s.out)this.tx({k:'m',i:x.i,d:x.d});}
      if(!was||o.sent>this.s.got)this.hb();this.cb.state();}
    else if(o.k==='m'){if(o.i>=this.s.got)this.buf[o.i]=o.d;let any=false;while(this.buf[this.s.got]!==undefined){const d=this.buf[this.s.got];delete this.buf[this.s.got];this.s.got++;any=true;this.cb.msg(d);}if(any){this.cb.save();this.hb();}else if(o.i<this.s.got)this.hb();}
    else if(o.k==='u')this.cb.blip(o.d);}
  close(){this.dead=true;clearInterval(this.iv);document.removeEventListener('visibilitychange',this.vis);for(const m of this.ms)m.close();}
}
