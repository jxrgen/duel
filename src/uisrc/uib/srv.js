module.paths.push('/tmp/mq/node_modules');
const aedes=require('/tmp/mq/node_modules/aedes')(),http=require('http'),ws=require('/tmp/mq/node_modules/ws'),fs=require('fs');
const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync('/tmp/uiall.html'));});
const w=new ws.WebSocketServer({server:s,handleProtocols:()=>'mqtt'});w.on('connection',c=>aedes.handle(ws.createWebSocketStream(c)));s.listen(8101);
