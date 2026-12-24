// Refresh the default English HTML from the bilingual public-content source.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'content.js'),'utf8'), context);
let html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const sections = context.window.renderSiteSections(context.window.siteContent,'en');
for(const [name,content] of Object.entries(sections)) {
  const start = `<!-- content:${name}:start -->`;
  const end = `<!-- content:${name}:end -->`;
  const before = html.indexOf(start);
  const after = html.indexOf(end);
  if(before < 0 || after < before) throw new Error(`Missing content markers: ${name}`);
  html = html.slice(0,before + start.length) + '\n' + content + '\n' + html.slice(after);
}
fs.writeFileSync(path.join(root,'index.html'),html);
console.log('Updated stages, field, craft, opensource, publications, education, experience, honors, and practice.');
