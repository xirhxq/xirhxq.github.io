// Validate the actual publishing files independently of the content renderer.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const errors = [];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const contentSource = read('content.js');
const svg = read('assets/icons.svg');
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const symbols = new Set([...svg.matchAll(/<symbol\s+id="([^"]+)"/g)].map(m => m[1]));

function checkRef(ref, source) {
  if (/^(?:https?:|mailto:|data:)/.test(ref)) return;
  if (ref.startsWith('#')) {
    if (source === 'index.html' && !ids.has(ref.slice(1))) errors.push(`Missing anchor ${ref}`);
    return;
  }
  const [file, fragment] = ref.split('#');
  const sourceDir = path.dirname(path.resolve(root, source));
  let target = file === '/' ? path.join(root, 'index.html') : path.resolve(sourceDir, file.replace(/^\/+/, ''));
  if (fs.existsSync(target) && fs.statSync(target).isDirectory() && fs.existsSync(path.join(target, 'index.html'))) {
    target = path.join(target, 'index.html');
  }
  if ((target !== root && !target.startsWith(root + path.sep)) || !fs.existsSync(target)) errors.push(`${source}: missing ${ref}`);
  if (file.endsWith('icons.svg') && fragment && !symbols.has(fragment)) errors.push(`Missing icon ${fragment}`);
}

for (const file of ['index.html', '404.html', 'sandbox/index.html']) {
  const page = read(file);
  for (const ref of page.matchAll(/(?:href|src|poster|data-src-desktop|data-src-mobile)="([^"]+)"/g)) checkRef(ref[1], file);
}
for (const match of read('style.css').matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^'"\)\s][^\)]*))\s*\)/g)) {
  checkRef(match[1] ?? match[2] ?? match[3], 'style.css');
}
for (const file of ['app.js', 'content.js', 'gf-sandbox.js']) execFileSync(process.execPath, ['--check', path.join(root, file)]);

// Editorial discipline checks: zero middle dots and zero internal codenames/versions.
const sandboxSource = fs.existsSync(path.join(root, 'gf-sandbox.js')) ? read('gf-sandbox.js') : '';
const sandboxHtml = fs.existsSync(path.join(root, 'sandbox/index.html')) ? read('sandbox/index.html') : '';
for (const [name, source] of [['index.html', html], ['sandbox/index.html', sandboxHtml], ['content.js', contentSource], ['gf-sandbox.js', sandboxSource]]) {
  if (source.includes('·')) errors.push(`${name}: forbidden middle dot (·) found`);
  for (const term of ['v5.0', '011725', 'OctDemo', 'Stage A', 'Stage B', 'Stage C', 'Stage D', '720p', 'SRATC']) {
    if (source.includes(term)) errors.push(`${name}: forbidden internal term "${term}" found`);
  }
}

const context = { window: {} };
vm.runInNewContext(contentSource, context);
const data = context.window.siteContent;
const seen = new Set();
for (const paper of data.publications) {
  if (seen.has(paper.url)) errors.push(`Duplicate paper URL: ${paper.url}`);
  seen.add(paper.url);
  if (!paper.authors.includes('Siyuan Yang')) errors.push(`Author missing: ${paper.title}`);
  if (!paper.bibtex?.startsWith('@')) errors.push(`Missing BibTeX: ${paper.title}`);
  if (paper.url.startsWith('https://doi.org/')) {
    const doi = paper.bibtex.match(/\bdoi\s*=\s*\{([^}]+)\}/i)?.[1];
    if (doi?.toLowerCase() !== paper.url.slice(16).toLowerCase()) errors.push(`DOI mismatch: ${paper.title}`);
  }
  if (paper.url.startsWith('https://arxiv.org/abs/')) {
    const id = paper.bibtex.match(/\beprint\s*=\s*\{([^}]+)\}/i)?.[1];
    if (id !== paper.url.split('/').pop()) errors.push(`arXiv mismatch: ${paper.title}`);
  }
}
for (const key of [...html.matchAll(/data-i18n="([^"]+)"/g), ...sandboxHtml.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1])) {
  if (!data.zh[key]) errors.push(`Missing Chinese text: ${key}`);
}
for (const section of ['stages', 'field', 'craft', 'opensource', 'publications', 'education', 'experience', 'honors', 'practice']) {
  const start = `<!-- content:${section}:start -->`;
  const end = `<!-- content:${section}:end -->`;
  const a = html.indexOf(start), b = html.indexOf(end);
  if (a < 0 || b < a || !html.slice(a, b).includes('<')) errors.push(`Incomplete static content: ${section}`);
}
if (html.includes('http-equiv="refresh"')) errors.push('Old redirect still present');
if (!fs.existsSync(path.join(root, '.nojekyll'))) errors.push('Missing .nojekyll');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Publishing checks passed: ${data.publications.length} papers, ${data.craft.length} craft columns, ${symbols.size} icons/marks, zero middle dots, zero internal terms.`);
