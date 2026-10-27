(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const data = window.siteContent;
  const icon = name => `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="assets/icons.svg#${name}"></use></svg>`;
  let contentObserver = null;
  const english = Object.fromEntries($$('[data-i18n]').map(el => [el.dataset.i18n, el.innerHTML]));
  Object.assign(english, {resumeMotion:'Resume motion',paper:'Paper ↗',cite:'Cite',copied:'Citation copied.',copyFailed:'Please select and copy the citation above.'});
  let language = 'en';
  try { language = localStorage.getItem('sy-language') === 'zh' ? 'zh' : 'en'; } catch { /* Storage is optional. */ }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let explicitlyPaused = false;
  let updateSwarm = () => {};
  const t = key => (language === 'zh' ? data.zh : english)[key] || english[key] || key;

  function renderContent() {
    const sections = window.renderSiteSections(data, language);
    for (const [name, html] of Object.entries(sections)) {
      const id = name === 'publications' ? 'publication-list' : name + '-list';
      document.getElementById(id).innerHTML = html;
    }
    observeContentReveals();
  }
  $('#publication-list').addEventListener('click', event => {
    const button = event.target.closest('[data-citation]');
    if (button) openCitation(Number(button.dataset.citation));
  });

  // Amicro scroll-reveal + use-stagger, adapted to one-shot native observers.
  function observeContentReveals() {
    if (!contentObserver) return;
    contentObserver.disconnect();
    for (const selector of ['#education-list', '#experience-list', '#practice-list']) {
      document.querySelectorAll(selector + ' article').forEach((el, index) => {
        el.classList.add('content-reveal');
        el.style.setProperty('--entry-delay', Math.min(index, 2) * 55 + 'ms');
        const box = el.getBoundingClientRect();
        if (paused || reducedMotion.matches || (box.top < innerHeight && box.bottom > 0)) el.classList.add('visible');
        else contentObserver.observe(el);
      });
    }
  }

  function wrapRevealLines() {
    const statement = $('#intro-title');
    const lines = statement.innerHTML.split(/<br\s*\/?\s*>/i);
    statement.innerHTML = lines.map((line, i) => `<span class="reveal-line"><span style="--line-index:${i}">${line}</span></span>`).join('');
  }
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    $('.language-button').textContent = next === 'zh' ? 'EN' : '中文';
    $('.language-button').setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换到中文');
    document.title = next === 'zh' ? '杨思远 — 让自主系统，安全走进世界。' : 'Siyuan Yang — Safe autonomy, out in the world.';
    $('.close-dialog').setAttribute('aria-label', next === 'zh' ? '关闭' : 'Close');
    $('.copy-status').textContent = '';
    $('.copy-citation').classList.remove('copied');
    renderContent(); wrapRevealLines(); updateMotionLabel();
    try { localStorage.setItem('sy-language', next); } catch { /* Storage is optional. */ }
  }
  $('.language-button').addEventListener('click', () => setLanguage(language === 'en' ? 'zh' : 'en'));
  function updateMotionLabel() {
    document.documentElement.classList.toggle('motion-paused', paused);
    $('.motion-toggle').setAttribute('aria-pressed', String(paused));
    $('.motion-toggle [data-i18n]').textContent = t(paused ? 'resumeMotion' : 'pauseMotion');
    $('.motion-icon').innerHTML = icon(paused ? 'play' : 'pause');
  }
  $('.motion-toggle').addEventListener('click', () => { paused = !paused; explicitlyPaused = true; updateMotionLabel(); updateSwarm(); if (paused) resetMagnets(); });
  reducedMotion.addEventListener('change', () => { if (!explicitlyPaused) { paused = reducedMotion.matches; updateMotionLabel(); updateSwarm(); } });
  setLanguage(language);

  const dialog = $('#citation-dialog');
  function openCitation(index) { $('#citation-text').textContent = data.publications[index].bibtex; $('.copy-status').textContent = ''; $('.copy-citation').classList.remove('copied'); dialog.showModal(); }
  $('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  $('.copy-citation').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#citation-text').textContent); $('.copy-status').textContent = t('copied'); $('.copy-citation').classList.add('copied'); }
    catch { $('.copy-status').textContent = t('copyFailed'); const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents($('#citation-text')); selection.removeAllRanges(); selection.addRange(range); }
  });
  $('#year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window) {
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); reveals.unobserve(entry.target); } }), {threshold:.1, rootMargin:'0px 0px -25px 0px'});
    $$('.reveal').forEach(el => reveals.observe(el));
    document.documentElement.classList.add('js-ready');
    contentObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); contentObserver.unobserve(entry.target); }
    }), {threshold:0.08, rootMargin:'0px 0px -18px 0px'});
    observeContentReveals();
    const navObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) $$('nav a').forEach(link => link.classList.toggle('active', link.hash === '#' + entry.target.id)); }); }, {rootMargin:'-15% 0px -55% 0px'});
    $$('#research, #publications, #about').forEach(el => navObserver.observe(el));
  }
  // Vanilla adaptation of Amicro's magnetic-button interaction. See THIRD_PARTY.md.
  // Keep the hit area stable; only the visible arrow follows the pointer.
  const magnets = $$('.round-link, .contact-button, .email-link').map(el => ({el,child:el.lastElementChild,x:0,y:0,vx:0,vy:0,tx:0,ty:0}));
  let magnetFrame = 0;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  function resetMagnets() { cancelAnimationFrame(magnetFrame); magnetFrame = 0; magnets.forEach(m => { m.x=m.y=m.vx=m.vy=m.tx=m.ty=0; m.child.style.transform=''; }); }
  function animateMagnets() {
    let moving = false;
    magnets.forEach(m => { m.vx=(m.vx+(m.tx-m.x)*.14)*.72; m.vy=(m.vy+(m.ty-m.y)*.14)*.72; m.x+=m.vx; m.y+=m.vy; m.child.style.transform=`translate(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px)`; if(Math.abs(m.vx)+Math.abs(m.vy)+Math.abs(m.tx-m.x)+Math.abs(m.ty-m.y)>.04) moving=true; });
    magnetFrame = moving ? requestAnimationFrame(animateMagnets) : 0;
  }
  magnets.forEach(m => { m.el.addEventListener('pointermove', e => { if (paused || !finePointer.matches || reducedMotion.matches) return; const r=m.el.getBoundingClientRect(); m.tx=(e.clientX-r.left-r.width/2)*.1; m.ty=(e.clientY-r.top-r.height/2)*.2; if(!magnetFrame) magnetFrame=requestAnimationFrame(animateMagnets); }); m.el.addEventListener('pointerleave', () => { m.tx=m.ty=0; if(!magnetFrame && !paused) magnetFrame=requestAnimationFrame(animateMagnets); }); });

  // Decorative, deterministic formation illustration; no experimental results.
  const canvas = $('#swarm-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width=0,height=0,frame=0,visible=false,last=0,time=0,px=0,py=0;
  function resize() {
    const r=canvas.getBoundingClientRect(); width=r.width; height=r.height;
    const dpr=Math.min(devicePixelRatio||1,2); canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0); draw();
  }
  function project(x,y,z) { const a=-.37+px*.12; const xx=x*Math.cos(a)-y*Math.sin(a);const yy=x*Math.sin(a)+y*Math.cos(a);return [width*.5+xx*width*.35,height*.47+yy*height*.26-z*height*.18+py*9]; }
  function point(i,j) { const x=(i-10)/8;const y=(j-10)/8;const z=Math.sin(x*2+time*.3)*.28+Math.cos(y*2-time*.22)*.3;return project(x,y,z); }
  function draw() {
    if(!width||!height)return;ctx.clearRect(0,0,width,height);
    ctx.lineWidth=.65;
    for(let j=0;j<=20;j++) { ctx.beginPath();for(let i=0;i<=20;i++){const p=point(i,j);if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p);}ctx.strokeStyle=`rgba(190,218,157,${.09+Math.sin(j/20*Math.PI)*.11})`;ctx.stroke(); }
    for(let i=0;i<=20;i++) { ctx.beginPath();for(let j=0;j<=20;j++){const p=point(i,j);if(j===0)ctx.moveTo(...p);else ctx.lineTo(...p);}ctx.strokeStyle='rgba(190,218,157,.13)';ctx.stroke(); }
    const nodes=[];for(let n=0;n<12;n++){const a=n*Math.PI*2/12+time*.045;const x=Math.cos(a)*(n%3===0?.8:1.05);const y=Math.sin(a)*.9;const z=Math.sin(x*2+time*.3)*.28+Math.cos(y*2-time*.22)*.3+.13;nodes.push(project(x,y,z));}
    nodes.forEach((p,i)=>{[1,3].forEach(offset=>{const q=nodes[(i+offset)%nodes.length];ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.strokeStyle='rgba(210,233,175,.22)';ctx.lineWidth=.8;ctx.stroke();});});
    nodes.forEach((p,i)=>{ctx.beginPath();ctx.arc(...p,12,0,Math.PI*2);ctx.strokeStyle='rgba(222,240,182,.28)';ctx.stroke();ctx.beginPath();ctx.arc(...p,3.2,0,Math.PI*2);ctx.fillStyle='#d9efb2';ctx.shadowColor='#d7f4ac';ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;});
  }
  function animate(now) { frame=0;if(!visible||paused||document.hidden)return; if(now-last>=32){if(last)time+=Math.min((now-last)/1000,.1);last=now;draw();}frame=requestAnimationFrame(animate); }
  updateSwarm = () => { cancelAnimationFrame(frame);frame=0;last=0;draw();if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(animate); };
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;updateSwarm();},{rootMargin:'100px'}).observe(canvas);else{visible=true;updateSwarm();}
  document.addEventListener('visibilitychange',()=>{resetMagnets();updateSwarm();});
  canvas.addEventListener('pointermove',e=>{if(paused||!finePointer.matches)return;const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/width-.5;py=(e.clientY-r.top)/height-.5;});canvas.addEventListener('pointerleave',()=>{px=py=0;});
  new ResizeObserver(resize).observe(canvas);resize();
})();
