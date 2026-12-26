/* سيرفر محلي بضغط gzip — عشان القياس يبقى زي اللايف مش زي سيرفر بلا ضغط */
import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const PORT=+process.argv[2]||9490, ROOT=process.cwd();
const TYPES={'.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const CACHE=new Map();
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]); if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);
  fs.readFile(f,(e,buf)=>{
    if(e){ res.writeHead(404); res.end('no'); return; }
    const ext=path.extname(f).toLowerCase(); const type=TYPES[ext]||'application/octet-stream';
    const gz=/text|javascript|json|svg/.test(type);
    if(gz){ const hit=CACHE.get(f); if(hit){ res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip','Content-Length':hit.length}); res.end(hit); return; }
      zlib.gzip(buf,(e2,out)=>{ if(e2){res.writeHead(200,{'Content-Type':type});res.end(buf);return;} CACHE.set(f,out);
      res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip','Content-Length':out.length}); res.end(out); }); }
    else { res.writeHead(200,{'Content-Type':type,'Content-Length':buf.length}); res.end(buf); }
  });
}).listen(PORT,'0.0.0.0');
