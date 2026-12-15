import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const M={'.html':'text/html','.js':'text/javascript','.frag':'text/plain','.ttf':'font/ttf','.m4a':'audio/mp4','.mp4':'video/mp4','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json'};
export const serve=(port,hook)=>new Promise(ok=>{const s=http.createServer((q,r)=>{
  if(hook?.(q,r))return;const u=new URL(q.url,'http://x');const f=path.join(ROOT,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
  if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404).end();return;}
  r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);
}).listen(port,'127.0.0.1',()=>ok(s));});
if(process.argv[1]===fileURLToPath(import.meta.url)){await serve(8000);console.log('http://127.0.0.1:8000');}
