/* =====================================================================
   LAV SARKARI — INTERACTIVE PORTFOLIO ENGINE (Pure Vanilla JS)
   Zero frameworks. Zero build step. Maximum craft.
   ===================================================================== */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none) or (pointer: coarse)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ---------- HTML Escaper ----------
  function escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Minimal Chessboard Diagonal Wave Loader ----------
  function initPreloader() {
    const loader = $('#chessLoader');
    const grid = $('#chessLoaderGrid');
    document.body.classList.remove('is-loading');

    if (!loader || !grid || prefersReduced) {
      loader?.remove();
      document.body.classList.add('is-ready', 'shot-settled');
      return;
    }

    const isMobile = window.innerWidth <= 760;
    const cols = isMobile ? 5 : 8;
    const rows = isMobile ? 8 : 5;
    const frag = document.createDocumentFragment();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tile = document.createElement('span');
        tile.className = `cl-tile ${(r + c) % 2 === 0 ? 'is-light' : ''}`;
        // Diagonal wave from bottom-left (a1) to top-right (h8)
        const diag = ((rows - 1 - r) + c) / ((rows - 1) + (cols - 1));
        tile.style.setProperty('--d', `${Math.round(diag * 620)}ms`);
        frag.appendChild(tile);
      }
    }
    grid.innerHTML = '';
    grid.appendChild(frag);

    const notationEl = $('#chessNotation');
    const steps = [
      { at: 120, text: '1. e4' },
      { at: 380, text: '1. e4  e5' },
      { at: 640, text: '1. e4  e5  ·  2. Nf3' }
    ];
    steps.forEach((s) => {
      setTimeout(() => {
        if (notationEl) notationEl.textContent = s.text;
      }, s.at);
    });

    requestAnimationFrame(() => {
      loader.classList.add('is-armed');
    });

    // Hold briefly after Knight lands and notation locks, then sweep the board open
    setTimeout(() => {
      loader.classList.add('is-clearing');
      document.body.classList.add('is-ready');
    }, 1020);

    setTimeout(() => {
      loader.classList.add('is-done');
      loader.remove();
      document.body.classList.add('shot-settled');
    }, 2400);
  }

  // ---------- Live IST Clock ----------
  function initClock() {
    const clockEl = $('#liveClock');
    if (!clockEl) return;

    const update = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        clockEl.textContent = fmt.format(new Date());
      } catch {
        clockEl.textContent = new Date().toLocaleTimeString();
      }
    };

    update();
    setInterval(update, 1000);
  }

  // ---------- Subtle Minimal Mouse & Scroll Motion ----------
  function initHeroCanvas() {
    // Monochrome mouse-following light on hero
    const hero = $('#hero');
    const light = $('#heroMouseLight');
    if (!hero || !light || isTouch || prefersReduced) return;

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      light.style.setProperty('--hx', `${e.clientX - rect.left}px`);
      light.style.setProperty('--hy', `${e.clientY - rect.top}px`);
    });
  }

  function initCursor() {
    if (isTouch || prefersReduced) return;
    const ring = $('#cursorRing');
    if (!ring) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let ready = false;

    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!ready) {
        ready = true;
        document.body.classList.add('cursor-ready');
      }
      const interactive = e.target.closest('a, button, [role="button"], input, textarea, select');
      ring.classList.toggle('is-hover', Boolean(interactive));
    });

    function animate() {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  function initMagnetics() {
    if (isTouch || prefersReduced) return;
    $$('.hero-ctas .btn, .nav-term-btn, .email-copy-btn').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  function bindSpotlights() {}

  function bindTiltCards(root = document) {
    if (isTouch || prefersReduced) return;
    $$('.pinned-card', root).forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-py * 2.4).toFixed(2)}deg) rotateY(${(px * 3).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ---------- Scroll Reveal, Progress Bar, Scroll-Spy & Roadmap Rail ----------
  function initScrollEffects() {
    const progressBar = $('#scrollProgress');
    const navPill = $('#siteHeader');
    const railFill = $('#roadmapRailFill');
    const roadmapWrap = $('.roadmap-wrap');
    const navLinks = $$('.nav-link');
    const sections = navLinks.map((l) => $(`#${l.dataset.section}`)).filter(Boolean);

    // Stagger reveal observer
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    $$('.reveal').forEach((el, idx) => {
      if (!el.closest('.hero')) {
        el.style.transitionDelay = `${Math.min((idx % 4) * 70, 240)}ms`;
      }
      revealObs.observe(el);
    });

    // Self-drawing hairline divider per chapter
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-frame');
          sectionObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    $$('.section').forEach((sec) => sectionObs.observe(sec));

    const heroLayout = $('.hero-layout');
    const chapterHud = $('#chapterHud');
    const chapterNum = $('#chapterNum');
    const chapterName = $('#chapterName');
    const chapterLabels = {
      about: ['01', 'ABOUT'],
      projects: ['02', 'PROJECTS'],
      archive: ['03', 'REPOS'],
      contact: ['04', 'CONTACT']
    };

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;
      if (navPill) navPill.classList.toggle('scrolled', scrollTop > 40);

      // Scroll-scrubbed swap: live clock fades up & out as "Lav Sarkari" rises into the nav
      const navBrand = $('.nav-brand');
      const navClock = $('#navClock');
      if (navBrand) {
        const start = 140;
        const end = 340;
        const t = Math.max(0, Math.min(1, (scrollTop - start) / (end - start)));
        const eased = 1 - Math.pow(1 - t, 3);
        navBrand.style.opacity = eased.toFixed(3);
        navBrand.style.transform = `translate3d(0, ${((1 - eased) * 14).toFixed(1)}px, 0)`;
        navBrand.classList.toggle('is-visible', t > 0.2);
        if (navClock) {
          navClock.style.opacity = (1 - eased).toFixed(3);
          navClock.style.transform = `translate3d(0, ${(-eased * 10).toFixed(1)}px, 0)`;
        }
      }

      // Subtle upward cinematic lift & smooth fade (never overlaps the section below)
      const heroPlate = $('.hero-ambient-plate');
      if (heroLayout && !prefersReduced) {
        const vh = window.innerHeight;
        const p = Math.max(0, Math.min(1, scrollTop / (vh * 0.8)));
        heroLayout.style.transform = `translate3d(0, ${(-p * 42).toFixed(1)}px, 0)`;
        heroLayout.style.opacity = (1 - Math.pow(p, 1.4)).toFixed(3);
        if (heroPlate) {
          heroPlate.style.transform = `translate3d(0, ${(p * 56).toFixed(1)}px, 0)`;
        }
      }

      // Gentle scroll-linked drift on section headers
      if (!prefersReduced) {
        const vh = window.innerHeight;
        $$('.section-head').forEach((head) => {
          const r = head.getBoundingClientRect();
          if (r.top < vh && r.bottom > 0) {
            const norm = (r.top / vh - 0.5) * 18;
            head.style.transform = `translate3d(0, ${norm.toFixed(1)}px, 0)`;
          }
        });
      }

      // Roadmap rail fill
      if (railFill && roadmapWrap) {
        const rect = roadmapWrap.getBoundingClientRect();
        const viewMid = window.innerHeight * 0.65;
        const progress = Math.max(0, Math.min(1, (viewMid - rect.top) / rect.height));
        railFill.style.height = `${(progress * 100).toFixed(1)}%`;
      }

      // Active nav link & mobile bottom dock
      let current = 'hero';
      for (const sec of sections) {
        if (scrollTop >= sec.offsetTop - 240) current = sec.id;
      }
      navLinks.forEach((l) => l.classList.toggle('active', l.dataset.section === current));
      $$('.dock-item').forEach((d) => d.classList.toggle('active', d.dataset.section === current));

      // Tuck floating mobile dock smoothly away when unified footer island is visible
      const mDock = $('#mobileDock');
      const footerEl = $('#siteFooter');
      if (mDock && footerEl) {
        const footerTop = footerEl.getBoundingClientRect().top;
        mDock.classList.toggle('is-docked', footerTop < window.innerHeight - 20);
      }

      if (chapterHud) {
        const show = scrollTop > window.innerHeight * 0.45 && current && chapterLabels[current];
        chapterHud.classList.toggle('show', Boolean(show));
        if (show) {
          chapterNum.textContent = chapterLabels[current][0];
          chapterName.textContent = chapterLabels[current][1];
        }
      }

      // Advance/rewind mini chess game smoothly based on scroll progress
      updateMiniChess(pct);
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          onScroll();
          scrollTicking = false;
        });
      }
    }, { passive: true });
    onScroll();
  }

  // ---------- Full 32-Piece Background Scroll-Synced Tense Chess Match ----------
  // Inspired by a sharp Italian / Fried Liver middlegame attack with real captures
  const initialPieces = [
    // Black back rank (r=0)
    { id: 'bR1', glyph: '♜', side: 'b', c: 0, r: 0 },
    { id: 'bN1', glyph: '♞', side: 'b', c: 1, r: 0 },
    { id: 'bB1', glyph: '♝', side: 'b', c: 2, r: 0 },
    { id: 'bQ',  glyph: '♛', side: 'b', c: 3, r: 0 },
    { id: 'bK',  glyph: '♚', side: 'b', c: 4, r: 0 },
    { id: 'bB2', glyph: '♝', side: 'b', c: 5, r: 0 },
    { id: 'bN2', glyph: '♞', side: 'b', c: 6, r: 0 },
    { id: 'bR2', glyph: '♜', side: 'b', c: 7, r: 0 },
    // Black pawns (r=1)
    { id: 'bP0', glyph: '♟', side: 'b', c: 0, r: 1 },
    { id: 'bP1', glyph: '♟', side: 'b', c: 1, r: 1 },
    { id: 'bP2', glyph: '♟', side: 'b', c: 2, r: 1 },
    { id: 'bP3', glyph: '♟', side: 'b', c: 3, r: 1 },
    { id: 'bP4', glyph: '♟', side: 'b', c: 4, r: 1 },
    { id: 'bP5', glyph: '♟', side: 'b', c: 5, r: 1 },
    { id: 'bP6', glyph: '♟', side: 'b', c: 6, r: 1 },
    { id: 'bP7', glyph: '♟', side: 'b', c: 7, r: 1 },
    // White pawns (r=6)
    { id: 'wP0', glyph: '♟', side: 'w', c: 0, r: 6 },
    { id: 'wP1', glyph: '♟', side: 'w', c: 1, r: 6 },
    { id: 'wP2', glyph: '♟', side: 'w', c: 2, r: 6 },
    { id: 'wP3', glyph: '♟', side: 'w', c: 3, r: 6 },
    { id: 'wP4', glyph: '♟', side: 'w', c: 4, r: 6 },
    { id: 'wP5', glyph: '♟', side: 'w', c: 5, r: 6 },
    { id: 'wP6', glyph: '♟', side: 'w', c: 6, r: 6 },
    { id: 'wP7', glyph: '♟', side: 'w', c: 7, r: 6 },
    // White back rank (r=7)
    { id: 'wR1', glyph: '♜', side: 'w', c: 0, r: 7 },
    { id: 'wN1', glyph: '♞', side: 'w', c: 1, r: 7 },
    { id: 'wB1', glyph: '♝', side: 'w', c: 2, r: 7 },
    { id: 'wQ',  glyph: '♛', side: 'w', c: 3, r: 7 },
    { id: 'wK',  glyph: '♚', side: 'w', c: 4, r: 7 },
    { id: 'wB2', glyph: '♝', side: 'w', c: 5, r: 7 },
    { id: 'wN2', glyph: '♞', side: 'w', c: 6, r: 7 },
    { id: 'wR2', glyph: '♜', side: 'w', c: 7, r: 7 }
  ];

  // Each step can move one or more pieces and optionally capture piece IDs
  const chessTimeline = [
    { at: 0,  moves: [], captures: [] },
    { at: 10, moves: [['wP4', 4, 4]], captures: [] },                          // 1. e4
    { at: 18, moves: [['bP4', 4, 3]], captures: [] },                          // 1... e5
    { at: 26, moves: [['wN2', 5, 5]], captures: [] },                          // 2. Nf3
    { at: 34, moves: [['bN1', 2, 2]], captures: [] },                          // 2... Nc6
    { at: 42, moves: [['wB2', 2, 4]], captures: [] },                          // 3. Bc4
    { at: 50, moves: [['bN2', 5, 2]], captures: [] },                          // 3... Nf6
    { at: 58, moves: [['wN2', 6, 3]], captures: [] },                          // 4. Ng5 (tension on f7!)
    { at: 66, moves: [['bP3', 3, 3]], captures: [] },                          // 4... d5
    { at: 74, moves: [['wP4', 3, 3]], captures: ['bP3'] },                     // 5. exd5
    { at: 82, moves: [['bN1', 0, 3]], captures: [] },                          // 5... Na5
    { at: 89, moves: [['wB2', 1, 3], ['wQ', 5, 5]], captures: [] },            // 6. Bb5+ / pressure
    { at: 95, moves: [['bB1', 3, 1], ['wN2', 5, 1]], captures: ['bP5'] }       // 6... Bd7, Nxf7 tension climax
  ];

  let bgcReady = false;
  let lastMoveStep = -1;

  function initMiniChess() {
    const board = $('#bgChessBoard');
    if (!board || bgcReady) return;
    bgcReady = true;

    const frag = document.createDocumentFragment();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = document.createElement('span');
        sq.className = `bgc-sq ${(r + c) % 2 === 0 ? 'light' : ''}`;
        sq.dataset.pos = `${c},${r}`;
        frag.appendChild(sq);
      }
    }
    initialPieces.forEach((p) => {
      const el = document.createElement('span');
      el.className = `bgc-piece ${p.side}`;
      el.id = `bgc-${p.id}`;
      el.textContent = p.glyph;
      el.style.transform = `translate3d(${p.c * 100}%, ${p.r * 100}%, 0)`;
      frag.appendChild(el);
    });
    board.appendChild(frag);
  }

  function updateMiniChess(pct) {
    const wrap = $('#bgChess');
    const board = $('#bgChessBoard');
    if (!wrap || !board || prefersReduced) return;
    initMiniChess();

    // On mobile the live auto-playing Opera Game controls the background board
    if (window.innerWidth <= 760) return;

    const visible = window.scrollY > window.innerHeight * 0.6;
    wrap.classList.toggle('show', visible);

    const shiftY = (pct - 50) * -0.45;
    const rot = -6 + (pct * 0.08);
    board.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;

    let step = 0;
    for (let i = 0; i < chessTimeline.length; i++) {
      if (pct >= chessTimeline[i].at) step = i;
    }
    if (step === lastMoveStep) return;
    lastMoveStep = step;

    const pos = {};
    const captured = new Set();
    initialPieces.forEach((p) => { pos[p.id] = [p.c, p.r]; });
    let lastSq = null;
    for (let i = 0; i <= step; i++) {
      chessTimeline[i].captures.forEach((id) => captured.add(id));
      chessTimeline[i].moves.forEach(([id, c, r]) => {
        pos[id] = [c, r];
        lastSq = `${c},${r}`;
      });
    }

    Object.entries(pos).forEach(([id, [c, r]]) => {
      const el = $(`#bgc-${id}`);
      if (!el) return;
      el.style.transform = `translate3d(${c * 100}%, ${r * 100}%, 0)`;
      el.classList.toggle('is-captured', captured.has(id));
    });

    $$('.bgc-sq.last').forEach((sq) => sq.classList.remove('last'));
    if (lastSq) {
      const target = $(`.bgc-sq[data-pos="${lastSq}"]`);
      if (target) target.classList.add('last');
    }
  }

  // ---------- Animated Count-Up Stats ----------
  function initCounters() {
    const statEls = $$('.stat-num[data-count]');
    if (!statEls.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count) || 0;
        obs.unobserve(el);

        if (prefersReduced) {
          el.textContent = target.toLocaleString();
          return;
        }

        const start = performance.now();
        const dur = 1150;
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(eased * target).toLocaleString();
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });

    statEls.forEach((el) => obs.observe(el));
  }

  // ---------- Persona Mode Switcher ----------
  function initModeSwitcher() {
    const modes = {
      systems: {
        html: `Mostly writing Python, TypeScript, and Bash. I like building small tools that save time, especially for recon and backend stuff.`,
        tags: ['Python', 'TypeScript', 'Bash', 'Kali Linux', 'Burp Suite']
      },
      security: {
        html: `Mostly keeping things in check these days. Built <strong>AstraRecon</strong> for recon workflows and <strong>PhishTrap</strong> to waste scammers' time.`,
        tags: ['Web Security', 'Recon', 'Automation', 'LLM Security', 'Linux']
      },
      builder: {
        html: `Finished my <strong>Diploma in IT (2024)</strong> and now doing <strong>B.Tech CSE (2025–)</strong>. I learn more from shipping broken prototypes than from slides.`,
        tags: ['B.Tech CSE', 'Diploma IT', 'Networks', 'Linux', 'Chess']
      }
    };

    const body = $('#bioBody');
    const btns = $$('.mode-btn');
    if (!body || !btns.length) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.mode;
        if (!modes[key]) return;

        btns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        body.classList.add('is-switching');
        setTimeout(() => {
          const m = modes[key];
          body.innerHTML = `
            <p class="bio-main">${m.html}</p>
            <div class="bio-tags">${m.tags.map((t) => `<span class="tag-pill">${escapeHTML(t)}</span>`).join('')}</div>
          `;
          body.classList.remove('is-switching');
        }, 170);
      });
    });
  }

  // ---------- Language Distribution Bar ----------
  function renderLanguageMix() {
    const bar = $('#langBar');
    const legend = $('#langLegend');
    const label = $('#langTotalLabel');
    if (!bar || !legend || !DATA) return;

    const counts = {};
    const colors = {
      Python: '#3572A5',
      TypeScript: '#3178c6',
      Shell: '#89e051',
      JavaScript: '#f1e05a',
      HTML: '#e34c26',
      CSS: '#a87dff',
      'C#': '#178600',
      'C++': '#f34b7d',
      Other: '#666560'
    };

    for (const r of DATA.repos) {
      const lang = r.language || 'Other';
      counts[lang] = (counts[lang] || 0) + 1;
      if (r.languageColor && !colors[lang]) colors[lang] = r.languageColor;
    }

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = DATA.repos.length;
    if (label) label.textContent = `${total} ORIGINAL`;

    bar.innerHTML = sorted.map(([lang, n]) => {
      const pct = (n / total) * 100;
      return `<div class="lang-seg" data-lang="${escapeHTML(lang)}" style="width:${pct.toFixed(2)}%;background:${colors[lang] || '#8b949e'}" title="${escapeHTML(lang)}: ${n} repos (${pct.toFixed(1)}%)"></div>`;
    }).join('');

    legend.innerHTML = sorted.slice(0, 6).map(([lang, n]) => {
      const pct = ((n / total) * 100).toFixed(0);
      return `
        <div class="lang-item" data-lang="${escapeHTML(lang)}">
          <span class="lang-item-left">
            <span class="lang-dot" style="background:${colors[lang] || '#8b949e'}"></span>
            <span>${escapeHTML(lang)}</span>
          </span>
          <span class="mono-tag muted">${n} · ${pct}%</span>
        </div>
      `;
    }).join('');

    // Cross-highlight matching language bar segment on legend hover
    $$('.lang-item', legend).forEach((item) => {
      const lang = item.dataset.lang;
      item.addEventListener('pointerenter', () => {
        bar.classList.add('has-focus');
        $$('.lang-seg', bar).forEach((seg) => seg.classList.toggle('is-focus', seg.dataset.lang === lang));
      });
      item.addEventListener('pointerleave', () => {
        bar.classList.remove('has-focus');
        $$('.lang-seg', bar).forEach((seg) => seg.classList.remove('is-focus'));
      });
    });
  }

  // ---------- 52-Week Contribution Heatmap (Animated & Live) ----------
  let heatmapObs = null;

  function renderHeatmap(animateNow = false) {
    const grid = $('#heatmapGrid');
    const tip = $('#heatmapTooltipText');
    if (!grid || !DATA?.heatmap?.length) return;

    const isMobileHm = window.innerWidth <= 760;
    const cells = DATA.heatmap.slice(isMobileHm ? -154 : -364); // 22 weeks on mobile (zero scroll), 52 weeks on desktop
    const maxCount = Math.max(1, ...cells.map((c) => c[1]));

    const frag = document.createDocumentFragment();
    cells.forEach(([date, count], idx) => {
      const cell = document.createElement('span');
      const col = Math.floor(idx / 7);
      let lvl = 0;
      if (count > 0) {
        const ratio = count / maxCount;
        if (ratio > 0.65 || count >= 14) lvl = 4;
        else if (ratio > 0.35 || count >= 7) lvl = 3;
        else if (ratio > 0.15 || count >= 3) lvl = 2;
        else lvl = 1;
      }
      cell.className = `hm-cell lvl-${lvl}`;
      cell.style.setProperty('--col', String(col));
      cell.dataset.date = date;
      cell.dataset.count = String(count);
      cell.setAttribute('aria-label', `${count} contributions on ${date}`);
      const row = idx % 7;
      cell.dataset.col = String(col);
      cell.dataset.row = String(row);
      cell.addEventListener('pointerenter', () => {
        if (tip) tip.textContent = `${count} contribution${count === 1 ? '' : 's'} on ${date}`;
        $$('.hm-cell.col-hover, .hm-cell.near-1, .hm-cell.near-2', grid).forEach((el) => {
          el.classList.remove('col-hover', 'near-1', 'near-2');
        });
        $$('.hm-cell', grid).forEach((el) => {
          const dc = Math.abs(Number(el.dataset.col) - col);
          const dr = Math.abs(Number(el.dataset.row) - row);
          const dist = Math.hypot(dc, dr);
          if (dc === 0) el.classList.add('col-hover');
          if (dist > 0 && dist <= 1.45) el.classList.add('near-1');
          else if (dist > 1.45 && dist <= 2.3) el.classList.add('near-2');
        });
      });
      frag.appendChild(cell);
    });

    grid.classList.remove('is-animated');
    grid.innerHTML = '';
    grid.appendChild(frag);
    grid.onpointerleave = () => {
      if (tip) tip.textContent = 'Hover a day';
      $$('.hm-cell.col-hover, .hm-cell.near-1, .hm-cell.near-2', grid).forEach((el) => {
        el.classList.remove('col-hover', 'near-1', 'near-2');
      });
    };

    if (prefersReduced || animateNow) {
      void grid.offsetWidth;
      grid.classList.add('is-animated');
      return;
    }

    if (!heatmapObs) {
      heatmapObs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          entries[0].target.classList.add('is-animated');
          heatmapObs.unobserve(entries[0].target);
        }
      }, { threshold: 0.2 });
    }
    heatmapObs.observe(grid);
  }

  async function tryLiveHeatmap() {
    try {
      const res = await fetch('https://github-contributions-api.jogruber.de/v4/LavSarkari?y=last');
      if (!res.ok) return;
      const json = await res.json();
      if (!Array.isArray(json?.contributions) || !json.contributions.length) return;

      DATA.heatmap = json.contributions.map((d) => [d.date, Number(d.count) || 0]);
      const total = json.total?.lastYear ?? DATA.heatmap.reduce((s, d) => s + d[1], 0);
      if (typeof total === 'number' && total > 0) {
        DATA.stats.totalContributions = total;
        const heroC = $('#heroContribCount');
        if (heroC) heroC.textContent = total.toLocaleString();
        const statC = $('#statContribs');
        if (statC) {
          statC.dataset.count = String(total);
          statC.textContent = total.toLocaleString();
        }
      }
      renderHeatmap(true);
    } catch {
      // Silently keep embedded snapshot on offline/rate-limit
    }
  }

  // ---------- Pinned Flagship Projects ----------
  function renderPinned() {
    const container = $('#pinnedGrid');
    if (!container || !DATA?.pinned?.length) return;

    container.innerHTML = DATA.pinned.map((p, i) => {
      const num = String(i + 1).padStart(2, '0');
      const topics = (p.topics || []).slice(0, 4).map((t) => `<span class="topic-chip">#${escapeHTML(t)}</span>`).join('');
      const isHero = i === 0;

      const visualHTML = '';

      return `
        <article class="pinned-card spotlight-card reveal" data-pinned-idx="${i}" data-cursor="VIEW" tabindex="0" role="button" aria-label="Open details for ${escapeHTML(p.name)}">
          <div class="pinned-main">
            <div class="pinned-num-row">
              <span class="pinned-num">${num} / PINNED</span>
              <span class="lang-badge">
                <span class="lang-dot" style="background:${p.languageColor || '#c6ff3a'}"></span>
                ${escapeHTML(p.language)}
              </span>
            </div>
            <h3 class="pinned-title">${escapeHTML(p.name)}</h3>
            <p class="pinned-desc">${escapeHTML(p.description || 'Featured open-source project by Lav Sarkari.')}</p>
            ${topics ? `<div class="pinned-topics">${topics}</div>` : ''}
            <div class="pinned-foot">
              <div class="pinned-stats">
                <span>★ ${p.stars}</span>
                <span>⑂ ${p.forks}</span>
              </div>
              <span class="pinned-arrow">INSPECT ↗</span>
            </div>
          </div>
          ${visualHTML}
        </article>
      `;
    }).join('');

    $$('.pinned-card', container).forEach((card) => {
      const open = () => {
        const idx = Number(card.dataset.pinnedIdx);
        const p = DATA.pinned[idx];
        const match = DATA.repos.find((r) => r.name === p.name);
        openModal({
          ...p,
          pushedAt: match?.pushedAt || '2026',
          label: `FLAGSHIP ${String(idx + 1).padStart(2, '0')}`
        });
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    bindSpotlights(container);
    bindTiltCards(container);
  }

  // ---------- Repository Archive Explorer ----------
  const archiveState = {
    lang: 'All',
    query: '',
    sort: 'pushed',
    view: 'grid',
    showAll: false,
    pageSize: window.innerWidth <= 760 ? 6 : 12
  };

  function initArchive() {
    const filterWrap = $('#filterPills');
    const searchInput = $('#repoSearch');
    const sortSelect = $('#repoSort');
    const viewBtns = $$('.view-btn');
    const loadMoreBtn = $('#loadMoreBtn');

    if (!DATA?.repos?.length) return;

    // Build filter pills
    const langCounts = {};
    DATA.repos.forEach((r) => {
      const l = r.language || 'Other';
      langCounts[l] = (langCounts[l] || 0) + 1;
    });
    const topLangs = ['All', ...Object.entries(langCounts).sort((a, b) => b[1] - a[1]).map((e) => e[0])];

    filterWrap.innerHTML = topLangs.map((lang) => {
      const count = lang === 'All' ? DATA.repos.length : langCounts[lang];
      return `<button type="button" class="filter-pill ${lang === 'All' ? 'active' : ''}" data-lang="${escapeHTML(lang)}">${escapeHTML(lang)} <span style="opacity:.6">(${count})</span></button>`;
    }).join('');

    $$('.filter-pill', filterWrap).forEach((pill) => {
      pill.addEventListener('click', () => {
        archiveState.lang = pill.dataset.lang;
        archiveState.showAll = false;
        $$('.filter-pill', filterWrap).forEach((b) => b.classList.toggle('active', b === pill));
        renderRepos();
      });
    });

    searchInput?.addEventListener('input', (e) => {
      archiveState.query = e.target.value.trim().toLowerCase();
      archiveState.showAll = true;
      renderRepos();
    });

    sortSelect?.addEventListener('change', (e) => {
      archiveState.sort = e.target.value;
      renderRepos();
    });

    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        archiveState.view = btn.dataset.view;
        viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
        $('#reposContainer')?.classList.toggle('list-view', archiveState.view === 'list');
      });
    });

    loadMoreBtn?.addEventListener('click', () => {
      archiveState.showAll = !archiveState.showAll;
      renderRepos();
    });

    // Keyboard `/` shortcut to focus search
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && !isInputFocused(e.target) && !$('#terminalBackdrop')?.classList.contains('open')) {
        e.preventDefault();
        searchInput?.focus();
      }
    });

    renderRepos();
    renderStarredStrip();
  }

  function renderRepos() {
    const container = $('#reposContainer');
    const showingLabel = $('#repoShowingLabel');
    const loadMoreBtn = $('#loadMoreBtn');
    const remainingBadge = $('#remainingBadge');
    if (!container) return;

    let list = DATA.repos.filter((r) => {
      if (archiveState.lang !== 'All' && (r.language || 'Other') !== archiveState.lang) return false;
      if (archiveState.query) {
        const hay = `${r.name} ${r.description} ${(r.topics || []).join(' ')} ${r.language}`.toLowerCase();
        if (!hay.includes(archiveState.query)) return false;
      }
      return true;
    });

    if (archiveState.sort === 'stars') {
      list.sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
    } else if (archiveState.sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => (b.pushedAt || '').localeCompare(a.pushedAt || ''));
    }

    const total = list.length;
    const shown = archiveState.showAll ? list : list.slice(0, archiveState.pageSize);
    const remaining = total - shown.length;

    if (showingLabel) {
      showingLabel.textContent = `Showing ${shown.length} of ${total} repositories`;
    }

    if (loadMoreBtn) {
      if (total <= archiveState.pageSize) {
        loadMoreBtn.classList.add('hidden');
      } else {
        loadMoreBtn.classList.remove('hidden');
        loadMoreBtn.querySelector('span').textContent = archiveState.showAll ? 'Collapse Archive' : 'Show All Repositories';
        if (remainingBadge) remainingBadge.textContent = archiveState.showAll ? '−' : `+${remaining}`;
      }
    }

    if (!shown.length) {
      container.innerHTML = `<div class="empty-state"><p class="mono-tag muted">NO MATCHES FOUND</p><p style="margin-top:.5rem">Try clearing your search or switching language filters.</p></div>`;
      return;
    }

    container.innerHTML = shown.map((r, i) => `
      <article class="repo-card spotlight-card anim-in" style="animation-delay:${Math.min(i * 32, 320)}ms" data-repo-name="${escapeHTML(r.name)}" data-cursor="OPEN" tabindex="0" role="button">
        <div class="repo-card-top">
          <h3 class="repo-name">${escapeHTML(r.name)}</h3>
          <span class="lang-dot" style="background:${r.languageColor || '#8b949e'}" title="${escapeHTML(r.language)}"></span>
        </div>
        <p class="repo-desc">${escapeHTML(r.description)}</p>
        <div class="repo-meta">
          <div class="repo-meta-left">
            <span>${escapeHTML(r.language)}</span>
            <span>★ ${r.stars}</span>
          </div>
          <span>${escapeHTML(r.pushedAt || '')}</span>
        </div>
      </article>
    `).join('');

    $$('.repo-card', container).forEach((card) => {
      const open = () => {
        const repo = DATA.repos.find((x) => x.name === card.dataset.repoName);
        if (repo) openModal({ ...repo, label: 'REPOSITORY' });
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    bindSpotlights(container);
  }

  function renderStarredStrip() {
    const wrap = $('#starredContainer');
    const note = $('#starredExternalNote');
    if (note && DATA?.stats?.starredCount) {
      note.textContent = `${DATA.stats.starredCount} starred repos on GitHub`;
    }
    if (!wrap || !DATA?.starredExternal?.length) return;

    wrap.innerHTML = DATA.starredExternal.map((s) => `
      <a href="${escapeHTML(s.url)}" target="_blank" rel="noopener" class="starred-card" data-cursor="STAR">
        <div class="repo-card-top">
          <strong>${escapeHTML(s.name)}</strong>
          <span class="mono-tag muted">★ ${s.stars}</span>
        </div>
        <p>${escapeHTML(s.description || 'Curated reference repository starred by Lav.')}</p>
      </a>
    `).join('');
  }

  // ---------- Project Modal ----------
  function openModal(item) {
    const modal = $('#projectModal');
    if (!modal) return;

    $('#modalIndex').textContent = item.label || 'PROJECT';
    $('#modalLang').innerHTML = `<span class="lang-dot" style="background:${item.languageColor || '#c6ff3a'}"></span> ${escapeHTML(item.language || 'Code')}`;
    $('#modalTitle').textContent = item.name;
    $('#modalDesc').textContent = item.description || 'Open this repository on GitHub to inspect the full source code and README.';
    $('#modalStars').textContent = String(item.stars ?? 0);
    $('#modalForks').textContent = String(item.forks ?? 0);
    $('#modalDate').textContent = item.pushedAt || '—';

    const topicsEl = $('#modalTopics');
    topicsEl.innerHTML = (item.topics || []).map((t) => `<span class="tag-pill">#${escapeHTML(t)}</span>`).join('');

    const ghLink = $('#modalGithubLink');
    ghLink.href = item.url;

    const liveLink = $('#modalLiveLink');
    if (item.homepage) {
      liveLink.href = item.homepage;
      liveLink.classList.remove('hidden');
    } else {
      liveLink.classList.add('hidden');
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    const modal = $('#projectModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!$('#terminalBackdrop')?.classList.contains('open')) {
      document.body.classList.remove('modal-open');
    }
  }

  function initModal() {
    $('#modalCloseBtn')?.addEventListener('click', closeModal);
    $('#projectModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'projectModal') closeModal();
    });
  }

  // ---------- Mobile Drawer ----------
  function initMobileNav() {
    const toggle = $('#menuToggle');
    const drawer = $('#mobileDrawer');
    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      toggle.classList.toggle('open', open);
      drawer.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('modal-open', open);
    };

    toggle.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    $$('.mobile-nav-link', drawer).forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
    $('#mobileTerminalBtn')?.addEventListener('click', () => {
      setOpen(false);
      openTerminal();
    });
  }

  // ---------- Copy Email & Contact Form ----------
  function initContact() {
    const copyBtn = $('#copyEmailBtn');
    const badge = $('#copyBadge');

    copyBtn?.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'luv.sarkari@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        if (badge) badge.textContent = 'COPIED!';
        showToast(`Copied ${email}`);
        setTimeout(() => { if (badge) badge.textContent = 'COPY'; }, 2000);
      } catch {
        showToast(email);
      }
    });

    const form = $('#contactForm');
    const status = $('#formStatus');
    const submitBtn = $('#submitFormBtn');

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!status || !submitBtn) return;

      const name = ($('#senderName')?.value || '').trim();
      const email = ($('#senderEmail')?.value || '').trim();
      const message = ($('#senderMessage')?.value || '').trim();
      const subject = `Message from ${name || 'Portfolio Visitor'}`;
      const bodyText = `${message}\n\n—\nFrom: ${name}\nReply to: ${email}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=luv.sarkari@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      const mailtoUrl = `mailto:luv.sarkari@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      status.classList.remove('error');
      status.textContent = 'Sending...';
      submitBtn.disabled = true;

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (res.ok) {
          status.textContent = 'Sent. I will get back to you soon.';
          form.reset();
          showToast('Message sent!');
        } else {
          throw new Error('Formspree returned non-OK');
        }
      } catch {
        // Fallback: open pre-filled Gmail compose so the message is never lost
        status.innerHTML = `Opening Gmail with your message... <a href="${gmailUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:var(--ink)">Open Gmail</a> · <a href="${mailtoUrl}" style="text-decoration:underline;color:var(--ink)">Mail app</a>`;
        showToast('Opening Gmail...');
        window.open(gmailUrl, '_blank', 'noopener');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // ---------- Interactive Hacker Terminal ----------
  const termHistory = [];
  let termHistIdx = -1;
  let termInitialized = false;

  function isInputFocused(el) {
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  }

  function printLine(html, cls = '') {
    const out = $('#terminalOutput');
    if (!out) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.innerHTML = html;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function openTerminal() {
    const bd = $('#terminalBackdrop');
    if (!bd) return;
    bd.classList.add('open');
    bd.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    if (!termInitialized) {
      termInitialized = true;
      printLine(`<span class="term-dim">Type 'help' for commands. Esc or 'exit' to close.</span>`);
      printLine('');
    }
    setTimeout(() => $('#terminalInput')?.focus(), 80);
  }

  function closeTerminal() {
    const bd = $('#terminalBackdrop');
    if (!bd) return;
    bd.classList.remove('open');
    bd.setAttribute('aria-hidden', 'true');
    if (!$('#projectModal')?.classList.contains('open')) {
      document.body.classList.remove('modal-open');
    }
  }

  function runCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    termHistory.unshift(cmd);
    termHistIdx = -1;

    printLine(`<span class="term-cmd">lav@github:~$</span> ${escapeHTML(cmd)}`);

    const [head, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(' ').trim();
    const lc = head.toLowerCase();

    switch (lc) {
      case 'help':
        printLine(`Available commands:`);
        printLine(`  <span class="term-cmd">whoami</span>              About Lav Sarkari`);
        printLine(`  <span class="term-cmd">stats</span>               Live GitHub telemetry snapshot`);
        printLine(`  <span class="term-cmd">projects</span>            List pinned flagship repos`);
        printLine(`  <span class="term-cmd">ls</span>                  List recent original repos`);
        printLine(`  <span class="term-cmd">open &lt;name&gt;</span>         Open repo dossier modal`);
        printLine(`  <span class="term-cmd">skills</span>              Tech stack &amp; security focus`);
        printLine(`  <span class="term-cmd">socials</span>             Links &amp; handles`);
        printLine(`  <span class="term-cmd">theme &lt;name&gt;</span>        Switch accent: obsidian | matrix | amber`);
        printLine(`  <span class="term-cmd">chess</span>               Chess.com challenge`);
        printLine(`  <span class="term-cmd">clear</span>               Clear terminal output`);
        printLine(`  <span class="term-cmd">exit</span>                Close terminal`);
        break;

      case 'whoami':
        printLine(`Lav Sarkari (@LavSarkari) — India`);
        printLine(`AI, Cybersecurity & Systems Engineering`);
        printLine(`Diploma IT (2024) • B.Tech CSE (2025–)`);
        break;

      case 'stats':
        printLine(`Public Repos   : ${DATA.stats.publicRepos} (${DATA.stats.originalRepos} original)`);
        printLine(`Contributions  : ${DATA.stats.totalContributions} (past 12 months)`);
        printLine(`Original Stars : ${DATA.stats.totalStars}`);
        printLine(`Followers      : ${DATA.stats.followers}`);
        printLine(`Starred Repos  : ${DATA.stats.starredCount}`);
        break;

      case 'projects':
        DATA.pinned.forEach((p, i) => {
          printLine(`  [${i + 1}] <span class="term-cmd">${escapeHTML(p.name)}</span> (${escapeHTML(p.language)}, ★${p.stars}) — ${escapeHTML((p.description || '').slice(0, 74))}...`);
        });
        break;

      case 'ls':
        printLine(DATA.repos.slice(0, 24).map((r) => escapeHTML(r.name)).join('   '));
        printLine(`<span class="term-dim">(${DATA.repos.length} total original repos — use 'open &lt;name&gt;' to inspect)</span>`);
        break;

      case 'open': {
        if (!arg) {
          printLine(`Usage: open &lt;repo-name&gt;  (e.g., open AstraRecon)`, 'term-err');
          break;
        }
        const match = DATA.repos.find((r) => r.name.toLowerCase() === arg.toLowerCase());
        if (!match) {
          printLine(`Repository '${escapeHTML(arg)}' not found. Try 'ls'.`, 'term-err');
        } else {
          printLine(`Opening dossier for <span class="term-cmd">${escapeHTML(match.name)}</span>...`);
          closeTerminal();
          openModal({ ...match, label: 'CLI INSPECT' });
        }
        break;
      }

      case 'skills':
        printLine(`Core   : Python, TypeScript, JavaScript, Bash, C#, C++`);
        printLine(`Sec    : Kali Linux, Burp Suite, Web Recon, AppSec, LLM Security`);
        printLine(`Focus  : Automation engines, AI honeypots, open-source security tooling`);
        break;

      case 'socials':
        printLine(`GitHub   : <a class="term-link" href="https://github.com/LavSarkari" target="_blank" rel="noopener">github.com/LavSarkari</a>`);
        printLine(`Twitter  : <a class="term-link" href="https://twitter.com/mrsarkarii" target="_blank" rel="noopener">@mrsarkarii</a>`);
        printLine(`LinkedIn : <a class="term-link" href="https://linkedin.com/in/lavsarkari" target="_blank" rel="noopener">linkedin.com/in/lavsarkari</a>`);
        printLine(`Discord  : <a class="term-link" href="https://discord.gg/s38aVM3XTg" target="_blank" rel="noopener">discord.gg/s38aVM3XTg</a>`);
        printLine(`Email    : luv.sarkari@gmail.com`);
        printLine(`Academic : lav.sarkariaiml24@smslucknow.ac.in`);
        break;

      case 'theme': {
        const valid = ['obsidian', 'matrix', 'amber'];
        if (!valid.includes(arg.toLowerCase())) {
          printLine(`Usage: theme obsidian | matrix | amber`, 'term-err');
        } else {
          document.documentElement.dataset.theme = arg.toLowerCase();
          printLine(`Theme switched to <span class="term-cmd">${escapeHTML(arg.toLowerCase())}</span>.`);
          showToast(`Accent: ${arg.toUpperCase()}`);
        }
        break;
      }

      case 'chess':
        printLine(`♟️  Challenge me on Chess.com: <a class="term-link" href="https://www.chess.com/member/lavontop" target="_blank" rel="noopener">chess.com/member/lavontop</a>`);
        break;

      case 'sudo':
        printLine(`Nice try. Authorization denied — you're not root here. 😏`, 'term-err');
        break;

      case 'clear':
        $('#terminalOutput').innerHTML = '';
        break;

      case 'exit':
      case 'quit':
        closeTerminal();
        break;

      default:
        printLine(`Command not found: ${escapeHTML(head)}. Type 'help' for available commands.`, 'term-err');
    }
  }

  function initTerminal() {
    $('#openTerminalBtn')?.addEventListener('click', openTerminal);
    $('#heroTermBtn')?.addEventListener('click', openTerminal);
    $('#termCloseBtn')?.addEventListener('click', closeTerminal);
    $('#termCloseDot')?.addEventListener('click', closeTerminal);
    $('#terminalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'terminalBackdrop') closeTerminal();
    });

    const form = $('#terminalForm');
    const input = $('#terminalInput');

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      runCommand(input.value);
      input.value = '';
    });

    input?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && termHistory.length) {
        e.preventDefault();
        termHistIdx = Math.min(termHistIdx + 1, termHistory.length - 1);
        input.value = termHistory[termHistIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        termHistIdx = Math.max(termHistIdx - 1, -1);
        input.value = termHistIdx >= 0 ? termHistory[termHistIdx] : '';
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const cmds = ['help', 'whoami', 'stats', 'projects', 'ls', 'open ', 'skills', 'socials', 'theme ', 'chess', 'clear', 'exit'];
        const val = input.value.toLowerCase();
        const found = cmds.find((c) => c.startsWith(val));
        if (found) input.value = found;
      }
    });

    // Global shortcuts: ~ opens terminal, Esc closes modals/terminal
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeTerminal();
      } else if ((e.key === '~' || e.key === '`') && !isInputFocused(e.target)) {
        e.preventDefault();
        const bd = $('#terminalBackdrop');
        if (bd?.classList.contains('open')) closeTerminal();
        else openTerminal();
      }
    });
  }

  // ---------- Live Chess.com Rating & Latest Repo "Now" Sync ----------
  async function tryChessSync() {
    try {
      const res = await fetch('https://api.chess.com/pub/player/lavontop/stats');
      if (!res.ok) return;
      const data = await res.json();
      const rapid = data?.chess_rapid?.last?.rating;
      const blitz = data?.chess_blitz?.last?.rating;
      if (rapid) {
        const el = $('#chessRapid');
        if (el) el.textContent = String(rapid);
      }
      if (blitz) {
        const el = $('#chessBlitz');
        if (el) el.textContent = String(blitz);
      }
      const nowChess = $('#nowChessText');
      if (nowChess && (rapid || blitz)) {
        const parts = [];
        if (rapid) parts.push(`${rapid} rapid`);
        if (blitz) parts.push(`${blitz} blitz`);
        nowChess.textContent = parts.join(' · ');
      }
    } catch {
      // Quietly keep embedded snapshot on offline/rate-limit
    }
  }

  async function tryLatestRepoSync() {
    // Seed from local snapshot first
    if (DATA?.repos?.length) {
      const latest = [...DATA.repos].sort((a, b) => (b.pushedAt || '').localeCompare(a.pushedAt || ''))[0];
      if (latest) {
        const link = $('#nowRepoLink');
        const name = $('#nowRepoName');
        const date = $('#nowRepoDate');
        if (link) link.href = latest.url;
        if (name) name.textContent = latest.name;
        if (date && latest.pushedAt) date.textContent = latest.pushedAt;
      }
    }
    try {
      const res = await fetch('https://api.github.com/users/LavSarkari/repos?sort=pushed&per_page=5', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) return;
      const repos = await res.json();
      const latest = repos.find((r) => !r.fork && r.name !== 'LavSarkari');
      if (latest) {
        const link = $('#nowRepoLink');
        const name = $('#nowRepoName');
        const date = $('#nowRepoDate');
        if (link) link.href = latest.html_url;
        if (name) name.textContent = latest.name;
        if (date && latest.pushed_at) date.textContent = latest.pushed_at.slice(0, 10);
      }
    } catch {
      // Keep local snapshot
    }
  }

  // ---------- Optional Live Public GitHub Refresh (No Token Needed) ----------
  async function tryLiveSync() {
    let synced = false;
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch('https://api.github.com/users/LavSarkari', { headers: { Accept: 'application/vnd.github+json' } }),
        fetch('https://api.github.com/users/LavSarkari/repos?per_page=100&sort=pushed', { headers: { Accept: 'application/vnd.github+json' } })
      ]);

      if (userRes.ok) {
        const u = await userRes.json();
        if (typeof u.public_repos === 'number') {
          $('#heroReposCount').textContent = String(u.public_repos);
          const sRepo = $('#statPublicRepos');
          if (sRepo) {
            sRepo.dataset.count = String(u.public_repos);
            sRepo.textContent = String(u.public_repos);
          }
          synced = true;
        }
        if (typeof u.followers === 'number') {
          const sFol = $('#statFollowers');
          if (sFol) {
            sFol.dataset.count = String(u.followers);
            sFol.textContent = String(u.followers);
          }
        }
      }

      if (reposRes.ok) {
        const rawRepos = await reposRes.json();
        const langColors = {
          Python: '#3572A5', TypeScript: '#3178c6', Shell: '#89e051',
          JavaScript: '#f1e05a', HTML: '#e34c26', CSS: '#a87dff',
          'C#': '#178600', 'C++': '#f34b7d', Other: '#8b949e'
        };
        const liveRepos = rawRepos
          .filter((r) => !r.fork && r.name !== 'LavSarkari' && r.name !== 'Kairav')
          .map((r) => {
            const isBlood = r.name.toLowerCase() === 'bloodlight';
            return {
              name: r.name,
              description: isBlood
                ? 'A fast, open-source Spotlight alternative and keyboard command launcher for Windows 10/11 — built from scratch in Blood (2.2 MB binary, ~15 ms index, 55 KB tray daemon).'
                : (r.description || 'No description provided yet — open on GitHub to inspect the source.'),
              url: r.html_url,
              homepage: r.homepage || null,
              stars: Number(r.stargazers_count) || 0,
              forks: Number(r.forks_count) || 0,
              language: isBlood ? 'Blood' : (r.language || 'Other'),
              languageColor: isBlood ? '#DC1F3A' : (langColors[r.language] || '#8b949e'),
              pushedAt: r.pushed_at ? r.pushed_at.slice(0, 10) : '',
              archived: Boolean(r.archived),
              topics: Array.isArray(r.topics) ? r.topics : []
            };
          });
        if (liveRepos.length) {
          DATA.repos = liveRepos;
          DATA.stats.originalRepos = liveRepos.length;
          const totalStars = liveRepos.reduce((sum, r) => sum + r.stars, 0);
          DATA.stats.totalStars = totalStars;
          const sStars = $('#statStars');
          if (sStars) {
            sStars.dataset.count = String(totalStars);
            sStars.textContent = String(totalStars);
          }
          renderLanguageMix();
          renderRepos();
          synced = true;
        }
      }

      if (synced) {
        const badge = $('#liveSyncBadge');
        if (badge) badge.innerHTML = `<span class="live-dot"></span>LIVE`;
      }
    } catch {
      // Quietly keep embedded snapshot on offline/rate-limit
    }
  }

  // ---------- Dynamic Title on Tab Blur ----------
  function initTabTitle() {
    const originalTitle = document.title;
    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden ? '// return to lavsarkari' : originalTitle;
    });
  }

  // ---------- Hydrate Static Numbers from Snapshot ----------
  function hydrateStats() {
    if (!DATA?.stats) return;
    $('#heroReposCount').textContent = String(DATA.stats.publicRepos);
    $('#heroContribCount').textContent = DATA.stats.totalContributions.toLocaleString();
    $('#statPublicRepos').dataset.count = String(DATA.stats.publicRepos);
    $('#statContribs').dataset.count = String(DATA.stats.totalContributions);
    $('#statStars').dataset.count = String(DATA.stats.totalStars);
    $('#statFollowers').dataset.count = String(DATA.stats.followers);
    const yr = $('#footerYear');
    if (yr) yr.textContent = String(new Date().getFullYear());
  }

  // ---------- Continuous Looping Real Chess Match (Mobile Hero Only, ~2 min loop) ----------
  // Based on Paul Morphy's Immortal Opera Game (1858) — 17 iconic moves ending in Qg8+ Nxg8 Rd8#!
  const operaGameMoves = [
    { moves: [['wP4', 4, 4]], captures: [] },                                    // 1. e4
    { moves: [['bP4', 4, 3]], captures: [] },                                    // 1... e5
    { moves: [['wN2', 5, 5]], captures: [] },                                    // 2. Nf3
    { moves: [['bP3', 3, 2]], captures: [] },                                    // 2... d6
    { moves: [['wP3', 3, 4]], captures: [] },                                    // 3. d4
    { moves: [['bB1', 6, 4]], captures: [] },                                    // 3... Bg4
    { moves: [['wP3', 4, 3]], captures: ['bP4'] },                               // 4. dxe5
    { moves: [['bB1', 5, 5]], captures: ['wN2'] },                               // 4... Bxf3
    { moves: [['wQ', 5, 5]], captures: ['bB1'] },                                // 5. Qxf3
    { moves: [['bP3', 4, 3]], captures: ['wP3'] },                               // 5... dxe5
    { moves: [['wB2', 2, 4]], captures: [] },                                    // 6. Bc4
    { moves: [['bN2', 5, 2]], captures: [] },                                    // 6... Nf6
    { moves: [['wQ', 1, 5]], captures: [] },                                     // 7. Qb3
    { moves: [['bQ', 4, 1]], captures: [] },                                     // 7... Qe7
    { moves: [['wN1', 2, 5]], captures: [] },                                    // 8. Nc3
    { moves: [['bP2', 2, 2]], captures: [] },                                    // 8... c6
    { moves: [['wB1', 6, 3]], captures: [] },                                    // 9. Bg5
    { moves: [['bP1', 1, 3]], captures: [] },                                    // 9... b5
    { moves: [['wN1', 1, 3]], captures: ['bP1'] },                               // 10. Nxb5
    { moves: [['bP2', 1, 3]], captures: ['wN1'] },                               // 10... cxb5
    { moves: [['wB2', 1, 3]], captures: ['bP2'] },                               // 11. Bxb5+
    { moves: [['bN1', 3, 1]], captures: [] },                                    // 11... Nbd7
    { moves: [['wK', 2, 7], ['wR1', 3, 7]], captures: [] },                      // 12. O-O-O
    { moves: [['bR1', 3, 0]], captures: [] },                                    // 12... Rd8
    { moves: [['wR1', 3, 1]], captures: ['bN1'] },                               // 13. Rxd7
    { moves: [['bR1', 3, 1]], captures: ['wR1'] },                               // 13... Rxd7
    { moves: [['wR2', 3, 7]], captures: [] },                                    // 14. Rd1
    { moves: [['bQ', 4, 2]], captures: [] },                                     // 14... Qe6
    { moves: [['wB2', 3, 1]], captures: ['bR1'] },                               // 15. Bxd7+
    { moves: [['bN2', 3, 1]], captures: ['wB2'] },                               // 15... Nxd7
    { moves: [['wQ', 1, 0]], captures: [] },                                     // 16. Qb8+ (Queen sacrifice!)
    { moves: [['bN2', 1, 0]], captures: ['wQ'] },                                // 16... Nxb8
    { moves: [['wR2', 3, 0]], captures: [] }                                     // 17. Rd8# (Checkmate!)
  ];

  let mobileChessTimer = null;

  function applyBoardStep(timeline, stepIdx) {
    const pos = {};
    const captured = new Set();
    initialPieces.forEach((p) => { pos[p.id] = [p.c, p.r]; });
    let lastSq = null;
    for (let i = 0; i <= stepIdx; i++) {
      if (!timeline[i]) break;
      (timeline[i].captures || []).forEach((id) => captured.add(id));
      (timeline[i].moves || []).forEach(([id, c, r]) => {
        pos[id] = [c, r];
        lastSq = `${c},${r}`;
      });
    }
    Object.entries(pos).forEach(([id, [c, r]]) => {
      const el = $(`#bgc-${id}`);
      if (!el) return;
      el.style.transform = `translate3d(${c * 100}%, ${r * 100}%, 0)`;
      el.classList.toggle('is-captured', captured.has(id));
    });
    $$('.bgc-sq.last').forEach((sq) => sq.classList.remove('last'));
    if (lastSq) {
      const target = $(`.bgc-sq[data-pos="${lastSq}"]`);
      if (target) target.classList.add('last');
    }
  }

  function initMobileAutoChess() {
    if (prefersReduced) return;
    const mq = window.matchMedia('(max-width: 760px)');

    function stopLoop() {
      if (mobileChessTimer) {
        clearInterval(mobileChessTimer);
        mobileChessTimer = null;
      }
    }

    function startLoop() {
      stopLoop();
      if (!mq.matches) return;
      initMiniChess();
      const wrap = $('#bgChess');
      if (wrap) wrap.classList.add('show');

      let step = -1;
      applyBoardStep(operaGameMoves, -1);

      // 34 half-moves * 3.2s ≈ 109s (~2 minutes) then cleanly resets & loops like a living GIF
      mobileChessTimer = setInterval(() => {
        step++;
        if (step >= operaGameMoves.length) {
          step = -1;
          applyBoardStep(operaGameMoves, -1);
          return;
        }
        applyBoardStep(operaGameMoves, step);
      }, 3200);
    }

    startLoop();
    if (mq.addEventListener) mq.addEventListener('change', startLoop);
    else if (mq.addListener) mq.addListener(startLoop);
  }

  // ---------- Smooth Breakpoint Morph (Desktop <-> Mobile) ----------
  function initViewportMorph() {
    const mq = window.matchMedia('(max-width: 760px)');
    let morphTimer = null;

    const handleChange = () => {
      if (!prefersReduced) {
        document.body.classList.remove('is-morphing');
        void document.body.offsetWidth;
        document.body.classList.add('is-morphing');
        clearTimeout(morphTimer);
        morphTimer = setTimeout(() => document.body.classList.remove('is-morphing'), 500);
      }
      // Refit heatmap (22 wks mobile / 52 wks desktop) & archive page size (6 mobile / 12 desktop)
      renderHeatmap(true);
      archiveState.pageSize = mq.matches ? 6 : 12;
      renderRepos();
    };

    if (mq.addEventListener) mq.addEventListener('change', handleChange);
    else if (mq.addListener) mq.addListener(handleChange);
  }

  // ---------- Boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    hydrateStats();
    initPreloader();
    initClock();
    initHeroCanvas();
    initCursor();
    initMagnetics();
    bindSpotlights();
    initModeSwitcher();
    renderLanguageMix();
    renderHeatmap();
    renderPinned();
    initArchive();
    initModal();
    initMobileNav();
    initContact();
    initTerminal();
    initScrollEffects();
    initCounters();
    initTabTitle();
    initViewportMorph();
    initMobileAutoChess();
    tryLiveSync();
    tryLiveHeatmap();
    tryChessSync();
    tryLatestRepoSync();
  });
})();
