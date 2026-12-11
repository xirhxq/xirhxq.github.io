// Prepare a clean upload bundle containing only the public website and licenses.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
const output = path.join(root,'dist');
execFileSync(process.execPath,[path.join(__dirname,'update-content.cjs')],{stdio:'inherit'});
execFileSync(process.execPath,[path.join(__dirname,'check-site.cjs')],{stdio:'inherit'});
fs.rmSync(output,{recursive:true,force:true});
fs.mkdirSync(output,{recursive:true});
fs.mkdirSync(path.join(output,'sandbox'),{recursive:true});
for(const file of ['index.html','style.css','app.js','content.js','gf-sandbox.js','404.html','robots.txt','sitemap.xml','.nojekyll','AMICRO-LICENSE.txt','sandbox/index.html']) fs.copyFileSync(path.join(root,file),path.join(output,file));
fs.cpSync(path.join(root,'assets'),path.join(output,'assets'),{recursive:true});
execFileSync(process.execPath,[path.join(__dirname,'check-site.cjs'),output],{stdio:'inherit'});
const files = [];
function walk(dir) { for(const entry of fs.readdirSync(dir,{withFileTypes:true})) { const full=path.join(dir,entry.name);if(entry.isDirectory())walk(full);else {const bytes=fs.readFileSync(full);files.push({path:path.relative(output,full),bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});} } }
walk(output);
fs.mkdirSync(path.join(root,'work'),{recursive:true});
fs.writeFileSync(path.join(root,'work','release-manifest.json'),JSON.stringify({url:'https://xirhxq.github.io/',publishingSource:'main:/',files},null,2)+'\n');
console.log(`Prepared ${files.length} public files (${files.reduce((sum,file)=>sum+file.bytes,0)} bytes) in dist/.`);
