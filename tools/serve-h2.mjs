import http2 from 'http2'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const PORT=+process.argv[2]||9443, ROOT=process.cwd();
const TYPES={'.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const CACHE=new Map();
for(const f of fs.readdirSync(ROOT)){ if(!/\.(js|css|html|json)$/.test(f)) continue;
  try{ CACHE.set(ROOT+'/'+f, zlib.gzipSync(fs.readFileSync(ROOT+'/'+f))); }catch(e){} }
const srv=http2.createSecureServer({key:fs.readFileSync('/tmp/k.pem'),cert:fs.readFileSync('/tmp/c.pem'),allowHTTP1:true});
srv.on('stream',(stream,headers)=>{
  let p=decodeURIComponent((headers[':path']||'/').split('?')[0]); if(p==='/')p='/index.html';
  const f=path.join(ROOT,p);
  let buf=null; try{ buf=fs.readFileSync(f); }catch(e){ stream.respond({':status':404}); stream.end('no'); return; }
  const type=TYPES[path.extname(f).toLowerCase()]||'application/octet-stream';
  const gz=CACHE.get(f);
  if(gz){ stream.respond({':status':200,'content-type':type,'content-encoding':'gzip','content-length':gz.length}); stream.end(gz); }
  else { stream.respond({':status':200,'content-type':type,'content-length':buf.length}); stream.end(buf); }
});
srv.listen(PORT,'0.0.0.0');
