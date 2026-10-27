const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const port = Number(process.env.PORT || 4173);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
http.createServer((req,res) => {
  let pathname; try { pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch {res.writeHead(400);res.end();return;}
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(root,relative);
  if (!file.startsWith(root + path.sep) || !(['index.html','style.css','content.js','app.js','404.html','robots.txt','sitemap.xml','AMICRO-LICENSE.txt'].includes(relative) || relative.startsWith('assets/'))) {res.writeHead(404,{'Content-Type':types['.html']});res.end(fs.existsSync(path.join(root,'404.html')) ? fs.readFileSync(path.join(root,'404.html')) : 'Not found');return;}
  fs.stat(file, (error,stat) => {
    if(error || !stat.isFile()){res.writeHead(404,{'Content-Type':types['.html']});res.end(fs.existsSync(path.join(root,'404.html')) ? fs.readFileSync(path.join(root,'404.html')) : 'Not found');return;}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    if(req.method === 'HEAD')res.end();else fs.createReadStream(file).pipe(res);
  });
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
