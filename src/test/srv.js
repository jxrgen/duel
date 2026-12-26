// lokal server til net.py: node srv.js <html> <port>  (spillet på / og MQTT på samme port)
const {createRequire}=require('module'),q=createRequire('/tmp/mq/'),aedes=q('aedes')(),http=require('http'),ws=q('ws'),fs=require('fs');
const s=http.createServer((_,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(process.argv[2]));});
const w=new ws.WebSocketServer({server:s,handleProtocols:()=>'mqtt'});w.on('connection',c=>{c.on('error',()=>{});aedes.handle(ws.createWebSocketStream(c));});aedes.on('clientError',()=>{});aedes.on('connectionError',()=>{});s.listen(+process.argv[3]||8102,()=>console.log('klar'));
