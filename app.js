(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const data = window.siteContent;
  const icon = (name) => `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="assets/icons.svg#${name}"></use></svg>`;

  const english = Object.fromEntries($$('[data-i18n]').map((el) => [el.dataset.i18n, el.innerHTML]));
  Object.assign(english, {
    resumeMotion: 'Resume motion',
    videoTogglePlay: 'Play',
    copied: 'Copied.',
    copyFailed: 'Please select and copy the citation above.'
  });

  let language = 'en';
  try {
    language = localStorage.getItem('sy-language') === 'zh' ? 'zh' : 'en';
  } catch {
    /* Storage is optional. */
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = reducedMotion.matches;
  let explicitlyPaused = false;
  let activeStage = 0;
  let activeFilter = 'all';
  let plateMode = 'plate';
  let heroVideoPausedManually = Boolean(navigator.connection && navigator.connection.saveData);

  const t = (key) => (language === 'zh' ? data.zh : english)[key] || english[key] || key;

  function renderContent() {
    const sections = window.renderSiteSections(data, language, { activeStage, activeFilter, interactive: true });
    const mapping = {
      stages: 'stages-list',
      field: 'field-list',
      craft: 'craft-list',
      opensource: 'opensource-list',
      publications: 'publication-list',
      education: 'education-list',
      experience: 'experience-list',
      honors: 'honors-list',
      practice: 'practice-list'
    };
    for (const [key, id] of Object.entries(mapping)) {
      const target = document.getElementById(id);
      if (target && sections[key]) target.innerHTML = sections[key];
    }
    bindStageRail();
    bindHangarInteractions();
    updatePosterChapters();
    updateFilterCounts();
    observeReveals();
    if (researchRevealed) {
      const activePanel = $('.exhibit-panel.is-active');
      if (activePanel) {
        activePanel.querySelectorAll('.stat-num').forEach((el) => { el.dataset.statFinal = el.textContent; });
      }
    }
  }

  function updatePosterChapters() {
    const chapters = $$('.poster-chapter');
    chapters.forEach((btn, i) => {
      const stage = data.stages[i];
      if (!stage) return;
      const titleEl = btn.querySelector('.poster-ch-title');
      const qEl = btn.querySelector('.poster-ch-q');
      if (titleEl) titleEl.textContent = stage.name[language] || stage.name.en;
      if (qEl) qEl.textContent = stage.question[language] || stage.question.en;
    });
  }

  $$('.poster-chapter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpStage);
      setActiveStage(idx);
      $('#research')?.scrollIntoView({ behavior: paused ? 'auto' : 'smooth' });
    });
  });

  function setActiveStage(index) {
    activeStage = Math.max(0, Math.min(data.stages.length - 1, index));
    const tabs = $$('.rail-item');
    const panels = $$('.exhibit-panel');
    tabs.forEach((tab, i) => {
      const isSelected = i === activeStage;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });
    panels.forEach((panel, i) => {
      const isSelected = i === activeStage;
      panel.classList.toggle('is-active', isSelected);
      panel.hidden = !isSelected;
    });
    updateSimCaption();
    draw();
    if (researchRevealed) {
      const activePanel = panels[activeStage];
      if (activePanel) {
        decryptElement(activePanel.querySelector('.exhibit-venue'), 300);
        animateStatsInPanel(activePanel);
      }
    }
  }

  function bindStageRail() {
    const tabs = $$('.rail-item');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => setActiveStage(Number(tab.dataset.stageIndex)));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          event.preventDefault();
          const next = (Number(tab.dataset.stageIndex) + 1) % tabs.length;
          setActiveStage(next);
          tabs[next]?.focus();
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const prev = (Number(tab.dataset.stageIndex) - 1 + tabs.length) % tabs.length;
          setActiveStage(prev);
          tabs[prev]?.focus();
        }
      });
    });
  }

  // Exhibition Plate / Live Sim toggle
  function setPlateMode(mode) {
    plateMode = mode === 'sim' ? 'sim' : 'plate';
    $$('.plate-btn').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.plateMode === plateMode));
    const simStage = $('#sim-overlay');
    const plateWraps = $$('.exhibit-plate');
    if (simStage) simStage.hidden = plateMode !== 'sim';
    plateWraps.forEach((el) => { el.hidden = plateMode === 'sim'; });
    if (plateMode === 'sim') {
      resize();
      updateSwarm();
    }
  }

  $$('.plate-btn').forEach((btn) => {
    btn.addEventListener('click', () => setPlateMode(btn.dataset.plateMode));
  });

  function updateSimCaption() {
    const stage = data.stages[activeStage];
    const el = $('#hud-readout');
    if (stage && el) {
      const name = stage.name[language] || stage.name.en;
      const head = stage.headline[language] || stage.headline.en;
      const text = `${stage.num} ${name} — ${head}`;
      if (plateMode === 'sim') decryptElement(el, 280, text);
      else {
        el.dataset.decryptFinal = text;
        el.textContent = text;
      }
    }
  }

  // Publication filters
  function matchesFilter(paper, filter) {
    if (filter === 'all') return true;
    if (filter === 'first') return paper.role === 'first';
    return paper.type === filter;
  }

  function updateFilterCounts() {
    ['all', 'first', 'journal', 'conference', 'preprint'].forEach((f) => {
      const el = document.querySelector(`[data-count="${f}"]`);
      if (el) el.textContent = String(data.publications.filter((p) => matchesFilter(p, f)).length);
    });
    $$('.filter-tab').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.filter === activeFilter));
    $$('#publication-list .publication-row').forEach((row) => {
      const show = activeFilter === 'all' || (activeFilter === 'first' && row.dataset.role === 'first') || row.dataset.type === activeFilter;
      row.hidden = !show;
    });
  }

  $$('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter || 'all';
      updateFilterCounts();
    });
  });

  // Citation modal
  const citationDialog = $('#citation-dialog');
  $('#publication-list').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-citation]');
    if (!btn || !citationDialog) return;
    const paper = data.publications[Number(btn.dataset.citation)];
    if (!paper) return;
    $('#citation-text').textContent = paper.bibtex;
    $('.copy-status').textContent = '';
    $('.copy-citation').classList.remove('copied');
    citationDialog.showModal();
  });

  $('.close-dialog')?.addEventListener('click', () => citationDialog?.close());
  citationDialog?.addEventListener('click', (e) => { if (e.target === citationDialog) citationDialog.close(); });

  $('.copy-citation')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#citation-text').textContent);
      $('.copy-status').textContent = t('copied');
      $('.copy-citation').classList.add('copied');
    } catch {
      $('.copy-status').textContent = t('copyFailed');
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents($('#citation-text'));
      sel.removeAllRanges();
      sel.addRange(range);
    }
  });

  // Slide lightbox
  const lightbox = $('#slide-lightbox');
  let lightboxItems = [];
  let lightboxIndex = 0;

  function showLightboxAt(idx) {
    if (!lightboxItems.length || !lightbox) return;
    lightboxIndex = (idx + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[lightboxIndex];
    const img = $('#lightbox-img');
    img.src = item.src;
    img.alt = item.caption;
    $('#lightbox-caption').textContent = item.caption;
  }

  document.addEventListener('click', (event) => {
    const thumb = event.target.closest('[data-lightbox-src]');
    if (!thumb || !lightbox) return;
    lightboxItems = $$('[data-lightbox-src]').map((el) => ({ src: el.dataset.lightboxSrc, caption: el.dataset.lightboxCaption || '' }));
    const idx = lightboxItems.findIndex((it) => it.src === thumb.dataset.lightboxSrc);
    showLightboxAt(idx >= 0 ? idx : 0);
    lightbox.showModal();
  });

  $('#lightbox-prev')?.addEventListener('click', () => showLightboxAt(lightboxIndex - 1));
  $('#lightbox-next')?.addEventListener('click', () => showLightboxAt(lightboxIndex + 1));
  $('#lightbox-close')?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
  lightbox?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') showLightboxAt(lightboxIndex + 1);
    else if (e.key === 'ArrowLeft') showLightboxAt(lightboxIndex - 1);
  });

  // 3D Model Lightbox (Studio) & Perspective Hangar
  const modelLightbox = $('#model-lightbox');
  const modelViewerEl = $('#model-viewer-el');
  const modelFallback = $('#model-fallback');
  const modelFallbackImg = $('#model-fallback-img');
  let activeModelId = null;
  const fleetList = data.fleet || [];
  const fleetById = new Map(fleetList.map((item) => [item.id, item]));

  function syncModelViewerMotion() {
    if (!modelViewerEl) return;
    if (paused || reducedMotion.matches) modelViewerEl.removeAttribute('auto-rotate');
    else modelViewerEl.setAttribute('auto-rotate', '');
  }

  function renderModelLightbox() {
    if (!modelLightbox || !activeModelId) return;
    const item = fleetById.get(activeModelId);
    if (!item) return;
    const name = item.name[language] || item.name.en;
    const role = item.role[language] || item.role.en;
    const sizeText = item.sizeLabel ? (item.sizeLabel[language] || item.sizeLabel.en) : '';
    const idxEl = $('#model-index');
    const titleEl = $('#model-title');
    const ctrlEl = $('#model-controller');
    const sizeEl = $('#model-size');
    const roleEl = $('#model-role');
    const hintEl = $('#model-hint');
    if (idxEl) idxEl.textContent = item.index;
    if (titleEl) titleEl.textContent = name;
    if (ctrlEl) ctrlEl.textContent = item.controller;
    if (sizeEl) {
      sizeEl.textContent = sizeText;
      sizeEl.hidden = !sizeText;
    }
    if (roleEl) roleEl.textContent = role;

    const has3d = Boolean(item.model);
    if (hintEl) hintEl.hidden = !has3d;

    if (has3d) {
      if (modelFallback) modelFallback.hidden = true;
      if (modelViewerEl) {
        modelViewerEl.hidden = false;
        if (modelViewerEl.getAttribute('src') !== item.model) {
          modelViewerEl.setAttribute('src', item.model);
        }
        if (item.thumb) {
          modelViewerEl.setAttribute('poster', item.thumb);
        }
        modelViewerEl.setAttribute('alt', `${name} Studio 3D`);
        syncModelViewerMotion();
      }
    } else {
      if (modelViewerEl) {
        modelViewerEl.hidden = true;
        modelViewerEl.removeAttribute('src');
      }
      if (modelFallback) modelFallback.hidden = false;
      if (modelFallbackImg) {
        modelFallbackImg.src = item.fallbackPhoto;
        modelFallbackImg.alt = name;
      }
    }
  }

  function stepModelLightbox(delta) {
    if (!fleetList.length || !activeModelId) return;
    const idx = fleetList.findIndex((f) => f.id === activeModelId);
    const next = fleetList[(idx + delta + fleetList.length) % fleetList.length];
    if (!next) return;
    activeModelId = next.id;
    renderModelLightbox();
  }

  function bindHangarInteractions() {
    $$('[data-hangar-stage]').forEach((stage) => {
      let raf = 0;
      let tx = 0;
      let ty = 0;
      const items = [...stage.querySelectorAll('.hangar-item')];
      const clearHover = () => {
        stage.classList.remove('has-hover');
        items.forEach((it) => it.classList.remove('is-hovered'));
      };
      items.forEach((it) => {
        it.addEventListener('pointerenter', () => {
          stage.classList.add('has-hover');
          items.forEach((other) => other.classList.toggle('is-hovered', other === it));
        });
        it.addEventListener('focus', () => {
          stage.classList.add('has-hover');
          items.forEach((other) => other.classList.toggle('is-hovered', other === it));
        });
        it.addEventListener('blur', clearHover);
      });
      stage.addEventListener('pointermove', (e) => {
        if (!finePointer.matches || paused || reducedMotion.matches) return;
        const rect = stage.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
        ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        if (!raf) {
          raf = requestAnimationFrame(() => {
            stage.style.setProperty('--px', tx.toFixed(3));
            stage.style.setProperty('--py', ty.toFixed(3));
            raf = 0;
          });
        }
      });
      stage.addEventListener('pointerleave', () => {
        clearHover();
        stage.style.setProperty('--px', '0');
        stage.style.setProperty('--py', '0');
      });
    });
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-model-id]');
    if (!trigger || !modelLightbox) return;
    activeModelId = trigger.dataset.modelId;
    renderModelLightbox();
    document.body.classList.add('is-model-open');
    modelLightbox.showModal();
  });

  modelLightbox?.addEventListener('close', () => {
    document.body.classList.remove('is-model-open');
  });

  modelLightbox?.addEventListener('click', (event) => {
    if (event.target === modelLightbox) modelLightbox.close();
  });

  modelLightbox?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') stepModelLightbox(1);
    else if (event.key === 'ArrowLeft') stepModelLightbox(-1);
  });

  $('#model-prev')?.addEventListener('click', () => stepModelLightbox(-1));
  $('#model-next')?.addEventListener('click', () => stepModelLightbox(1));
  $('#model-close')?.addEventListener('click', () => modelLightbox?.close());

  // Language switcher
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    $$('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    const langBtn = $('.language-button');
    if (langBtn) {
      langBtn.textContent = next === 'zh' ? 'EN' : '中文';
      langBtn.setAttribute('aria-label', next === 'zh' ? 'Switch to English' : '切换到中文');
    }
    document.title = next === 'zh' ? '杨思远 — 安全无人集群自主控制' : 'Siyuan Yang — Safe Swarm Autonomy';
    $('.close-dialog')?.setAttribute('aria-label', next === 'zh' ? '关闭' : 'Close');
    $('#model-close')?.setAttribute('aria-label', next === 'zh' ? '关闭' : 'Close');
    renderContent();
    if (modelLightbox?.open) renderModelLightbox();
    setPlateMode(plateMode);
    updateSimCaption();
    updateMotionLabel();
    updateHeroVideoControls();
    initVariableProximity();
    window.dispatchEvent(new CustomEvent('sy:language', { detail: { language: next } }));
    try { localStorage.setItem('sy-language', next); } catch { /* Optional */ }
  }

  $('.language-button')?.addEventListener('click', () => setLanguage(language === 'en' ? 'zh' : 'en'));

  // Cinema video controller (poster renders first; video stream loads after initial page load)
  const heroVideo = $('#hero-video');
  const heroVideoToggle = $('#hero-video-toggle');
  const mobileMedia = matchMedia('(max-width: 768px)');
  let heroVisible = true;
  let heroVideoSrcLoaded = false;
  let pageLoaded = document.readyState === 'complete';
  let researchRevealed = false;
  const decryptFrames = new WeakMap();
  const countFrames = new WeakMap();
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-:.';

  function decryptElement(el, duration = 300, finalText) {
    if (!el) return;
    const prev = decryptFrames.get(el);
    if (prev) cancelAnimationFrame(prev);
    const target = typeof finalText === 'string'
      ? (el.dataset.decryptFinal = finalText)
      : (el.dataset.decryptFinal || (el.dataset.decryptFinal = el.textContent));
    if (paused || reducedMotion.matches) {
      el.textContent = target;
      return;
    }
    const chars = [...target];
    const start = performance.now();
    function step(now) {
      if (paused || reducedMotion.matches) {
        el.textContent = target;
        decryptFrames.delete(el);
        return;
      }
      const p = Math.min(1, (now - start) / duration);
      const locked = Math.floor(p * chars.length);
      el.textContent = chars.map((ch, idx) => {
        if (idx < locked || ch === ' ' || ch.charCodeAt(0) > 127) return ch;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      if (p < 1) decryptFrames.set(el, requestAnimationFrame(step));
      else {
        el.textContent = target;
        decryptFrames.delete(el);
      }
    }
    decryptFrames.set(el, requestAnimationFrame(step));
  }

  function animateStatsInPanel(panel) {
    if (!panel) return;
    panel.querySelectorAll('.stat-num').forEach((el) => {
      const prev = countFrames.get(el);
      if (prev) cancelAnimationFrame(prev);
      const finalText = el.dataset.statFinal || (el.dataset.statFinal = el.textContent);
      if (paused || reducedMotion.matches) {
        el.textContent = finalText;
        return;
      }
      const tokens = [];
      const re = /\d+(?:\.\d+)?/g;
      let match;
      while ((match = re.exec(finalText)) !== null) {
        tokens.push({
          start: match.index,
          end: match.index + match[0].length,
          value: Number(match[0]),
          decimals: match[0].includes('.') ? match[0].split('.')[1].length : 0
        });
      }
      if (!tokens.length) return;
      const t0 = performance.now();
      const duration = 560;
      function step(now) {
        if (paused || reducedMotion.matches) {
          el.textContent = finalText;
          countFrames.delete(el);
          return;
        }
        const p = Math.min(1, (now - t0) / duration);
        if (p >= 1) {
          el.textContent = finalText;
          countFrames.delete(el);
          return;
        }
        const eased = 1 - Math.pow(2, -10 * p);
        let out = '';
        let cursor = 0;
        for (const tok of tokens) {
          out += finalText.slice(cursor, tok.start) + (tok.value * eased).toFixed(tok.decimals);
          cursor = tok.end;
        }
        el.textContent = out + finalText.slice(cursor);
        countFrames.set(el, requestAnimationFrame(step));
      }
      countFrames.set(el, requestAnimationFrame(step));
    });
  }

  const revealObs = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -32px 0px' })
    : null;

  function observeReveals() {
    $$('.poster-chapter').forEach((el, i) => el.style.setProperty('--rb-delay', `${i * 75}ms`));
    $$('.craft-col').forEach((el, i) => el.style.setProperty('--rb-delay', `${i * 75}ms`));
    $$('.spread-wide, .diptych-left, .diptych-right, .spread-offset, .field-fleet, .film-inner, .craft-col, .oss-flagship, .oss-card, .cv-block, .poster-chapter').forEach((el) => {
      el.classList.add('rb-reveal');
      if (paused || reducedMotion.matches || !revealObs || el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add('is-inview');
      } else if (!el.classList.contains('is-inview')) {
        revealObs.observe(el);
      }
    });
  }

  const contactSection = $('#contact');
  const contactHeading = $('#contact h2');
  let vpChars = [];
  let vpFrame = 0;
  let vpPointer = null;

  function initVariableProximity() {
    if (!contactHeading) return;
    if (language === 'en' && finePointer.matches && !paused && !reducedMotion.matches) {
      const text = english.contactTitle || contactHeading.textContent;
      contactHeading.setAttribute('aria-label', text);
      contactHeading.innerHTML = [...text].map((ch) => (
        ch === ' '
          ? '<span class="vp-space" aria-hidden="true"> </span>'
          : `<span class="vp-char" aria-hidden="true">${ch}</span>`
      )).join('');
      vpChars = [...contactHeading.querySelectorAll('.vp-char')];
    } else {
      contactHeading.removeAttribute('aria-label');
      contactHeading.textContent = t('contactTitle');
      vpChars = [];
    }
  }

  if (contactSection) {
    contactSection.addEventListener('pointermove', (e) => {
      if (!vpChars.length || paused || reducedMotion.matches || !finePointer.matches) return;
      vpPointer = { x: e.clientX, y: e.clientY };
      if (!vpFrame) {
        vpFrame = requestAnimationFrame(() => {
          vpFrame = 0;
          if (!vpPointer) return;
          const radius = 160;
          vpChars.forEach((span) => {
            const r = span.getBoundingClientRect();
            const d = Math.hypot(vpPointer.x - (r.left + r.width / 2), vpPointer.y - (r.top + r.height / 2));
            const strength = Math.max(0, 1 - d / radius);
            span.style.setProperty('--vp-wght', String(Math.round(740 + strength * 160)));
          });
        });
      }
    });
    contactSection.addEventListener('pointerleave', () => {
      vpPointer = null;
      if (vpFrame) { cancelAnimationFrame(vpFrame); vpFrame = 0; }
      vpChars.forEach((span) => span.style.removeProperty('--vp-wght'));
    });
  }

  if (finePointer.matches) {
    document.addEventListener('pointermove', (e) => {
      if (paused || reducedMotion.matches) return;
      const card = e.target.closest('.rail-item, .exhibit-plate, .carbon-window');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
      }
      const mag = e.target.closest('.editorial-link-white, .poster-chapter, .email-link');
      if (mag) {
        const r = mag.getBoundingClientRect();
        const cap = mag.classList.contains('poster-chapter') ? 4 : 5;
        const dx = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2 * cap;
        const dy = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 2 * cap;
        mag.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        mag.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      }
    }, { passive: true });

    document.addEventListener('pointerout', (e) => {
      const mag = e.target.closest('.editorial-link-white, .poster-chapter, .email-link');
      if (mag && (!e.relatedTarget || !mag.contains(e.relatedTarget))) {
        mag.style.setProperty('--mag-x', '0px');
        mag.style.setProperty('--mag-y', '0px');
      }
    });

    $$('.sig-mono, .footer-sig').forEach((el) => {
      el.addEventListener('mouseenter', () => decryptElement(el, 240));
    });
  }

  function resetAllMotions() {
    $$('[data-decrypt-final]').forEach((el) => {
      const id = decryptFrames.get(el);
      if (id) cancelAnimationFrame(id);
      decryptFrames.delete(el);
      el.textContent = el.dataset.decryptFinal;
    });
    $$('.stat-num[data-stat-final]').forEach((el) => {
      const id = countFrames.get(el);
      if (id) cancelAnimationFrame(id);
      countFrames.delete(el);
      el.textContent = el.dataset.statFinal;
    });
    $$('.editorial-link-white, .poster-chapter, .email-link').forEach((el) => {
      el.style.setProperty('--mag-x', '0px');
      el.style.setProperty('--mag-y', '0px');
    });
    $$('.rb-reveal').forEach((el) => el.classList.add('is-inview'));
    $('#manifesto-title')?.classList.add('is-visible');
    initVariableProximity();
  }

  if ('IntersectionObserver' in window) {
    const manifestoEl = $('#manifesto');
    const manifestoTitle = $('#manifesto-title');
    if (manifestoEl && manifestoTitle) {
      if (paused || reducedMotion.matches || manifestoEl.getBoundingClientRect().top < window.innerHeight * 0.9) {
        manifestoTitle.classList.add('is-visible');
      } else {
        new IntersectionObserver((entries, obs) => {
          if (entries[0].isIntersecting) {
            manifestoTitle.classList.add('is-visible');
            obs.disconnect();
          }
        }, { threshold: 0.04 }).observe(manifestoEl);
      }
    }

    const researchEl = $('#research');
    if (researchEl) {
      const triggerResearchMotion = () => {
        if (researchRevealed) return;
        researchRevealed = true;
        const activePanel = $('.exhibit-panel.is-active');
        if (activePanel) {
          decryptElement(activePanel.querySelector('.exhibit-venue'), 320);
          animateStatsInPanel(activePanel);
        }
      };
      if (paused || reducedMotion.matches || researchEl.getBoundingClientRect().top < window.innerHeight * 0.9) {
        triggerResearchMotion();
      } else {
        new IntersectionObserver((entries, obs) => {
          if (entries[0].isIntersecting) {
            triggerResearchMotion();
            obs.disconnect();
          }
        }, { threshold: 0.12 }).observe(researchEl);
      }
    }

    $$('.sig-mono, .footer-sig').forEach((sigEl) => {
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
          decryptElement(sigEl, 280);
          obs.disconnect();
        }
      }, { threshold: 0.2 }).observe(sigEl);
    });
  } else {
    $('#manifesto-title')?.classList.add('is-visible');
    researchRevealed = true;
  }

  heroVideo?.addEventListener('playing', () => heroVideo.classList.add('is-ready'));

  function ensureHeroVideoLoaded() {
    if (!heroVideo || heroVideoSrcLoaded) return;
    const src = mobileMedia.matches
      ? (heroVideo.dataset.srcMobile || heroVideo.dataset.srcDesktop)
      : (heroVideo.dataset.srcDesktop || heroVideo.dataset.srcMobile);
    if (!src) return;
    heroVideo.src = src;
    heroVideo.preload = 'auto';
    heroVideo.load();
    heroVideoSrcLoaded = true;
  }

  function syncHeroVideoPlayback(forceLoad = false) {
    if (!heroVideo) return;
    const shouldPause = paused || reducedMotion.matches || heroVideoPausedManually || !heroVisible || document.hidden;
    if (shouldPause) {
      if (heroVideoSrcLoaded) heroVideo.pause();
    } else if (pageLoaded || forceLoad) {
      ensureHeroVideoLoaded();
      heroVideo.play().catch(() => {});
    }
    updateHeroVideoControls();
  }

  function updateHeroVideoControls() {
    if (!heroVideoToggle || !heroVideo) return;
    const isPaused = heroVideoPausedManually || paused || reducedMotion.matches;
    heroVideoToggle.setAttribute('aria-pressed', String(isPaused));
    const labelEl = heroVideoToggle.querySelector('[data-i18n]');
    if (labelEl) labelEl.textContent = t(isPaused ? 'videoTogglePlay' : 'videoTogglePause');
    const iconWrap = heroVideoToggle.querySelector('.video-toggle-icon');
    if (iconWrap) iconWrap.innerHTML = icon(isPaused ? 'play' : 'pause');
  }

  heroVideoToggle?.addEventListener('click', () => {
    heroVideoPausedManually = !heroVideoPausedManually;
    syncHeroVideoPlayback(true);
  });

  const filmVideos = $$('.film-band video');
  filmVideos.forEach((vid) => {
    vid.addEventListener('play', () => {
      filmVideos.forEach((other) => {
        if (other !== vid && !other.paused) other.pause();
      });
    });
  });

  if (!pageLoaded) {
    window.addEventListener('load', () => {
      pageLoaded = true;
      syncHeroVideoPlayback();
    }, { once: true });
  }

  function updateMotionLabel() {
    document.documentElement.classList.toggle('motion-paused', paused);
    document.documentElement.classList.toggle('motion-ready', !paused && !reducedMotion.matches);
    window.dispatchEvent(new CustomEvent('sy:motion', { detail: { paused } }));
    const toggle = $('.motion-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(paused));
      const lbl = toggle.querySelector('[data-i18n]');
      if (lbl) lbl.textContent = t(paused ? 'resumeMotion' : 'pauseMotion');
      const iconWrap = toggle.querySelector('.motion-icon');
      if (iconWrap) iconWrap.innerHTML = icon(paused ? 'play' : 'pause');
    }
    syncModelViewerMotion();
  }

  $('.motion-toggle')?.addEventListener('click', () => {
    paused = !paused;
    explicitlyPaused = true;
    updateMotionLabel();
    if (paused) resetAllMotions();
    else initVariableProximity();
    syncHeroVideoPlayback();
    updateSwarm();
  });

  reducedMotion.addEventListener('change', () => {
    if (!explicitlyPaused) {
      paused = reducedMotion.matches;
      updateMotionLabel();
      if (paused) resetAllMotions();
      else initVariableProximity();
      syncHeroVideoPlayback();
      updateSwarm();
    }
  });

  // Scroll progress & adaptive header & scroll-spy
  const progressEl = $('.scroll-progress');
  function updateScrollProgress() {
    if (!progressEl) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    progressEl.style.width = `${pct.toFixed(2)}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if ('IntersectionObserver' in window) {
    const header = $('.site-header');
    const homeEl = $('#home');
    if (header && homeEl) {
      new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
          header.classList.toggle('is-over-hero', entries[0].intersectionRatio > 0.72);
          syncHeroVideoPlayback();
        },
        { threshold: [0, 0.35, 0.72, 0.9] }
      ).observe(homeEl);
    }

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            $$('.site-header nav a').forEach((link) => {
              link.classList.toggle('active', link.hash === `#${entry.target.id}`);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -55% 0px' }
    );
    $$('#research, #field, #opensource, #papers, #cv').forEach((el) => navObs.observe(el));
  }

  // Interactive Live Sim Canvas (#swarm-canvas)
  const canvas = $('#swarm-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let width = 0, height = 0, frame = 0, canvasVisible = false, last = 0, time = 0, px = 0, py = 0;

  function resize() {
    if (!canvas || !ctx) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    width = r.width;
    height = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(14, 20, 27, 0.065)';
    ctx.lineWidth = 1;
    const step = 42;
    for (let x = step; x < width; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (let y = step; y < height; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
  }

  function drawCoupling() {
    const beacons = [[width * 0.24, height * 0.84], [width * 0.5, height * 0.84], [width * 0.76, height * 0.84]];
    const sway = Math.sin(time * 0.8) * 20 + px * 24;
    const lift = Math.cos(time * 0.6) * 9 + py * 14;
    const uavs = [
      [width * 0.34 + sway * 0.4, height * 0.6 + lift * 0.4],
      [width * 0.66 + sway * 0.4, height * 0.6 - lift * 0.4],
      [width * 0.28 + sway * 0.75, height * 0.38 + lift * 0.6],
      [width * 0.5 + sway * 0.7, height * 0.35 - lift * 0.5],
      [width * 0.72 + sway * 0.75, height * 0.38 + lift * 0.6],
      [width * 0.42 + sway, height * 0.18 + lift],
      [width * 0.6 + sway, height * 0.18 - lift]
    ];
    const links = [
      [beacons[0], uavs[0]], [beacons[1], uavs[0]], [beacons[1], uavs[1]], [beacons[2], uavs[1]],
      [uavs[0], uavs[2]], [uavs[0], uavs[3]], [uavs[1], uavs[3]], [uavs[1], uavs[4]],
      [uavs[2], uavs[5]], [uavs[3], uavs[5]], [uavs[3], uavs[6]], [uavs[4], uavs[6]]
    ];
    ctx.strokeStyle = 'rgba(36, 87, 214, 0.5)';
    ctx.lineWidth = 1.4;
    links.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
    beacons.forEach(([x, y]) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#0E141B';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    uavs.forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(217, 130, 43, 0.38)'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = '#1D4ED8'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawUncertainty() {
    const sway = Math.sin(time * 0.7) * 16 + px * 20;
    const rows = [
      { y: height * 0.84, r: 0, pts: [0.3, 0.5, 0.7], beacon: true },
      { y: height * 0.60, r: 18, pts: [0.32, 0.5, 0.68] },
      { y: height * 0.38, r: 30, pts: [0.28, 0.5, 0.72] },
      { y: height * 0.18, r: 44, pts: [0.36, 0.64] }
    ];
    rows.forEach((row, idx) => {
      row.pts.forEach((pxRatio, j) => {
        const x = width * pxRatio + sway * idx * 0.35;
        const y = row.y;
        if (!row.beacon) {
          const pulse = row.r + Math.sin(time * 1.4 + idx + j) * 3;
          ctx.beginPath(); ctx.ellipse(x, y, pulse * 1.25, pulse * 0.75, -0.35, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(14, 138, 224, 0.11)'; ctx.fill();
          ctx.strokeStyle = idx === 3 ? '#D9822B' : 'rgba(36, 87, 214, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#D9822B'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#0E141B'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      });
    });
  }

  function drawFeasibility() {
    const cx = width * 0.5, cy = height * 0.5, box = Math.min(width, height) * 0.58;
    ctx.strokeStyle = 'rgba(14, 20, 27, 0.35)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - box / 2, cy - box / 2, box, box);
    const rot = Math.sin(time * 0.65) * 0.22 + px * 0.25;
    const r = Math.max(20, box * (0.28 + Math.sin(time * 0.9) * 0.05));
    ctx.strokeStyle = 'rgba(36, 87, 214, 0.72)'; ctx.setLineDash([6, 5]);
    [rot, rot + 2.1, rot + 4.2].forEach((ang) => {
      const nx = Math.cos(ang), ny = Math.sin(ang);
      const px0 = cx + nx * (r + 14), py0 = cy + ny * (r + 14);
      ctx.beginPath(); ctx.moveTo(px0 - ny * 220, py0 + nx * 220); ctx.lineTo(px0 + ny * 220, py0 - nx * 220); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(217, 130, 43, 0.14)'; ctx.fill();
    ctx.strokeStyle = '#D9822B'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * 0.72, cy - r * 0.68); ctx.stroke();
    ctx.fillStyle = '#D9822B'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B45309';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('γ* > 0', cx + r + 12, cy + 5);
  }

  function drawReconfiguration() {
    const b1 = [width * 0.2, height * 0.84], b2 = [width * 0.5, height * 0.84], b3 = [width * 0.8, height * 0.84];
    const p1 = [width * 0.35, height * 0.56], p2 = [width * 0.65, height * 0.56];
    const phase = (Math.sin(time * 0.9) + 1) * 0.5;
    const mover = [width * (0.28 + phase * 0.28), height * (0.28 - Math.sin(phase * Math.PI) * 0.08)];
    ctx.strokeStyle = 'rgba(36, 87, 214, 0.55)'; ctx.lineWidth = 1.5;
    [[b1, p1], [b2, p1], [b2, p2], [b3, p2], [p1, p2]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(217, 130, 43, 0.85)'; ctx.setLineDash([5, 5]);
    [p1, p2, b2].forEach((ref) => { ctx.beginPath(); ctx.moveTo(ref[0], ref[1]); ctx.lineTo(mover[0], mover[1]); ctx.stroke(); });
    ctx.setLineDash([]);
    [b1, b2, b3].forEach(([x, y]) => {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#0E141B'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    [p1, p2].forEach(([x, y]) => { ctx.fillStyle = '#1D4ED8'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#D9822B'; ctx.beginPath(); ctx.arc(mover[0], mover[1], 7, 0, Math.PI * 2); ctx.fill();
  }

  function draw() {
    if (!ctx || !width || !height || plateMode !== 'sim') return;
    ctx.clearRect(0, 0, width, height);
    drawGrid();
    const id = data.stages[activeStage]?.id || 'coupling';
    if (id === 'coupling') drawCoupling();
    else if (id === 'uncertainty') drawUncertainty();
    else if (id === 'feasibility') drawFeasibility();
    else drawReconfiguration();
  }

  function animate(now) {
    frame = 0;
    if (!canvasVisible || paused || document.hidden || plateMode !== 'sim') return;
    if (now - last >= 30) {
      if (last) time += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function updateSwarm() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    draw();
    if (canvasVisible && !paused && !document.hidden && plateMode === 'sim') {
      frame = requestAnimationFrame(animate);
    }
  }

  if (canvas && ctx) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        canvasVisible = entries[0].isIntersecting;
        updateSwarm();
      }, { rootMargin: '120px' }).observe(canvas);
    } else {
      canvasVisible = true;
    }
    canvas.addEventListener('pointermove', (e) => {
      if (paused || !finePointer.matches) return;
      const r = canvas.getBoundingClientRect();
      px = (e.clientX - r.left) / width - 0.5;
      py = (e.clientY - r.top) / height - 0.5;
    });
    canvas.addEventListener('pointerleave', () => { px = 0; py = 0; });
    new ResizeObserver(resize).observe(canvas);
  }

  document.addEventListener('visibilitychange', () => {
    syncHeroVideoPlayback();
    updateSwarm();
  });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  setLanguage(language);
  syncHeroVideoPlayback();
})();
