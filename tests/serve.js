// static server that behaves like GitHub Pages: gzip, 10 minute cache. BLANK=1 removes the database address (local mode).
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
module.exports=(root,port,{blank=false,key=null}={})=>{const cache={};const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
 return new Promise(r=>{const s=http.createServer((q,a)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end('nf '+p)}
  const e=path.extname(f);let c=cache[f];if(!c){let b=fs.readFileSync(f);if(e==='.html'&&blank)b=Buffer.from(b.toString().replace(/https:\/\/bxnxbyulbjnlkydcmppn\.supabase\.co/g,blank===true?'':blank));
   const z=/html|js|css|json|manifest|svg/.test(e);c=cache[f]={b:z?zlib.gzipSync(b,{level:6}):b,z}}
  const h={'content-type':T[e]||'application/octet-stream','cache-control':'max-age=600','content-length':c.b.length};if(c.z)h['content-encoding']='gzip';a.writeHead(200,h);a.end(c.b)}).listen(port,()=>r(s))})};
