/* UXPA NYC site behaviour. Everything here is an enhancement: the pages read fine without it. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (hasGsap) { gsap.registerPlugin(ScrollTrigger); }

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function cellSize() { return window.innerWidth < 768 ? 40 : 60; }

  /* page width without the scrollbar, used by the footer wordmark */
  function setPageWidth() { root.style.setProperty('--pw', root.clientWidth + 'px'); }
  setPageWidth();
  window.addEventListener('resize', debounce(setPageWidth, 100));

  /* ---------- scramble ---------- */
  var POOL = 'XU4PA7N0Y9C3';
  function scramble(el) {
    if (reduced || el._busy) { return; }
    var target = el.getAttribute('data-text') || el.textContent;
    el.setAttribute('data-text', target);
    if (/^(H[1-6]|A|BUTTON)$/.test(el.tagName) && !el.closest('[aria-label]')) { el.setAttribute('aria-label', target); }
    el._busy = true;
    var frame = 0, hold = 5, step = Math.max(1, Math.ceil(target.length / 14)), n = 0;
    var timer = setInterval(function () {
      frame += 1;
      n = frame <= hold ? 0 : (frame - hold) * step;
      var out = '';
      for (var i = 0; i < target.length; i += 1) {
        var ch = target[i];
        out += (i < n || !/[A-Za-z0-9]/.test(ch)) ? ch : POOL[Math.floor(Math.random() * POOL.length)];
      }
      el.textContent = out;
      if (n >= target.length) { clearInterval(timer); el.textContent = target; el._busy = false; }
    }, 60);
  }
  var scrambles = $all('[data-scramble]');
  if (fine) { scrambles.forEach(function (el) { el.addEventListener('mouseenter', function () { scramble(el); }); }); }
  if ('IntersectionObserver' in window && !reduced) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { seen.unobserve(e.target); scramble(e.target); }
      });
    }, { threshold: 0.6 });
    scrambles.forEach(function (el) { if (!el.closest('.nav__panel')) { seen.observe(el); } });
  }

  /* ---------- hover tiles (hero and footer) ---------- */
  function fillTiles() {
    if (!fine) { return; }
    $all('.tiles').forEach(function (box) {
      var c = cellSize();
      var need = Math.ceil(box.offsetWidth / c) * Math.ceil(box.offsetHeight / c);
      if (box.children.length === need) { return; }
      var frag = document.createDocumentFragment();
      for (var i = 0; i < need; i += 1) { frag.appendChild(document.createElement('i')); }
      box.textContent = '';
      box.appendChild(frag);
    });
  }
  fillTiles();
  window.addEventListener('resize', debounce(fillTiles, 200));

  /* ---------- menu ---------- */
  var nav = $('.nav');
  var toggle = $('.nav__toggle');
  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { nav.classList.remove('is-compact'); }
    else { onScroll(); }
  }
  toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target)) { setOpen(false); }
  });

  var toneTicking = false;
  var heroEl = $('.hero');
  function updateTone() {
    toneTicking = false;
    var y = window.innerWidth < 768 ? 40 : 56;
    if (heroEl && heroEl.getBoundingClientRect().bottom > y) { nav.setAttribute('data-tone', heroEl.getAttribute('data-tone')); return; }
    nav.setAttribute('data-tone', root.classList.contains('t-night') ? 'night' : 'white');
  }
  function onScroll() {
    if (!nav.classList.contains('is-open')) { nav.classList.toggle('is-compact', window.scrollY > 80); }
    if (!toneTicking) { toneTicking = true; requestAnimationFrame(function () { checkTheme(); updateTone(); }); }
  }

  /* ---------- the whole page flips between black and white ----------
     Each section says which it is (data-theme). When the section under the middle of the window
     changes, the page takes its colours, and the background changes square by square: the new
     colour takes over from the bottom (scrolling down) or the top (scrolling up) in a ragged front,
     and a few squares at the front flash the logo colours. At rest there are no squares at all. */
  var bgfx = $('.bgfx');
  var themed = $all('[data-theme]');
  var THEME = { night: '#0A0C14', white: '#FFFFFF' };
  var ACCENTS = ['#42B500', '#00BDEC', '#CEEAB0', '#7EC4A7', '#6CC4E4'];
  var current = root.classList.contains('t-night') ? 'night' : 'white';
  var lastY = window.scrollY, themeReady = false;
  function checkTheme() {
    var y = window.innerHeight * 0.55, found = null;
    for (var i = 0; i < themed.length; i += 1) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { found = themed[i].getAttribute('data-theme'); }
    }
    var down = window.scrollY >= lastY;
    lastY = window.scrollY;
    if (found && found !== current) { setTheme(found, down, !themeReady); }
    themeReady = true;
  }
  function setTheme(t, down, instant) {
    var from = current;
    current = t;
    root.classList.remove('t-night', 't-white');
    root.classList.add('t-' + t);
    if (!instant && !reduced && bgfx) { dissolve(THEME[from], down); }
  }
  function dissolve(from, down) {
    var size = cellSize(), w = window.innerWidth, h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgfx.width = Math.round(w * dpr);
    bgfx.height = Math.round(h * dpr);
    var g = bgfx.getContext('2d');
    var cols = Math.ceil(w / size), rows = Math.ceil(h / size), cells = [];
    var JITTER = 0.5, FRONT = 0.08;
    for (var r = 0; r < rows; r += 1) {
      var edge = rows > 1 ? (down ? (rows - 1 - r) : r) / (rows - 1) : 0;
      for (var c = 0; c < cols; c += 1) {
        cells.push({
          x: Math.round(c * size * dpr), y: Math.round(r * size * dpr),
          w: Math.round((c + 1) * size * dpr) - Math.round(c * size * dpr),
          h: Math.round((r + 1) * size * dpr) - Math.round(r * size * dpr),
          t: (edge * (1 - JITTER) + Math.random() * JITTER) * (1 - FRONT),
          accent: Math.random() < 0.2 ? ACCENTS[Math.floor(Math.random() * ACCENTS.length)] : null
        });
      }
    }
    var start = performance.now(), duration = 700;
    cancelAnimationFrame(bgfx._raf);
    (function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      g.clearRect(0, 0, bgfx.width, bgfx.height);
      for (var i = 0; i < cells.length; i += 1) {
        var cell = cells[i], lead = p - cell.t;
        if (lead > 0 && !(cell.accent && lead < FRONT)) { continue; }
        g.fillStyle = lead > 0 ? cell.accent : from;
        g.fillRect(cell.x, cell.y, cell.w, cell.h);
      }
      if (p < 1) { bgfx._raf = requestAnimationFrame(frame); }
      else { g.clearRect(0, 0, bgfx.width, bgfx.height); }
    })(start);
  }

  /* photos are blue until you point at their event */
  if (fine) {
    $all('.hot').forEach(function (el) {
      el.addEventListener('mouseenter', function () { el.classList.add('is-hot'); });
      el.addEventListener('mouseleave', function () { el.classList.remove('is-hot'); });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- smooth scrolling ---------- */
  if (hasGsap && window.Lenis && !reduced) {
    var lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- home: hero folds into the punch card ---------- */
  var hero = $('.hero');
  if (hero && hasGsap && !reduced) {
    var card = $('.hero__card', hero);
    var holes = $all('.hero__holes i', hero);
    var poly = function (l, t, r, b, c) {
      return 'polygon(' + (l + c) + 'px ' + t + 'px, ' + r + 'px ' + t + 'px, ' + r + 'px ' + b + 'px, ' + l + 'px ' + b + 'px, ' + l + 'px ' + (t + c) + 'px)';
    };
    var inset = function () {
      var phone = window.innerWidth < 768;
      return { x: phone ? 24 : Math.min(120, window.innerWidth * 0.0833), y: phone ? 88 : 120, c: phone ? 36 : 48 };
    };
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=90%', scrub: 0.6, pin: true, invalidateOnRefresh: true,
        onUpdate: function (st) { hero.setAttribute('data-tone', st.progress > 0.45 ? 'night' : 'gradient'); onScroll(); }
      }
    });
    tl.fromTo(card,
      { clipPath: function () { return poly(0, 0, hero.offsetWidth, hero.offsetHeight, 0); } },
      { clipPath: function () { var i = inset(); return poly(i.x, i.y, hero.offsetWidth - i.x, hero.offsetHeight - i.y, i.c); }, ease: 'none' })
      .fromTo(holes, { opacity: 0 }, { opacity: 1, stagger: 0.05, duration: 0.3, ease: 'none' }, 0.6);
  }

  /* ---------- home: design, tech and research light up ---------- */
  var collide = $('#collide');
  if (collide) {
    var words = $all('.w', collide);
    var light = function () {
      if (reduced) { words.forEach(function (w) { w.classList.add('on'); }); return; }
      var r = collide.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (vh * 0.5);
      var lit = p <= 0 ? 0 : (p >= 1 ? 3 : Math.floor(p * 3));
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    };
    window.addEventListener('scroll', light, { passive: true });
    light();
  }

  /* ---------- events: the open event becomes the punch card ---------- */
  var events = $all('.ev');
  function activate(ev) {
    events.forEach(function (x) {
      var on = x === ev;
      x.classList.toggle('is-active', on);
      $('.ev__head', x).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  events.forEach(function (ev) {
    $('.ev__head', ev).addEventListener('click', function () { activate(ev); });
    if (fine) { ev.addEventListener('mouseenter', function () { activate(ev); }); }
  });

  /* ---------- event detail: sticky ticket bar on phones ---------- */
  var bar = $('.ticketbar');
  if (bar && 'IntersectionObserver' in window) {
    var railVisible = true, endVisible = false;
    var sync = function () { bar.classList.toggle('is-shown', !railVisible && !endVisible); };
    new IntersectionObserver(function (e) { railVisible = e[0].isIntersecting; sync(); }).observe($('.detail__rail'));
    var endCta = $('.detail__end-cta');
    var foot = $('.footer');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target._vis = e.isIntersecting; });
      endVisible = !!(endCta._vis || foot._vis);
      sync();
    });
    io.observe(endCta); io.observe(foot);
  }

  /* ---------- intro: plays once per visit, then squares clear to the hero ---------- */
  var intro = $('.intro');
  if (intro && root.classList.contains('intro-on')) {
    var video = $('.intro__video', intro);
    var done = false;
    var finish = function () {
      if (done) { return; }
      done = true;
      try { sessionStorage.setItem('uxpa-intro', '1'); } catch (e) {}
      var box = $('.intro__tiles', intro);
      var c = cellSize();
      var count = Math.ceil(window.innerWidth / c) * Math.ceil(window.innerHeight / c);
      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i += 1) { frag.appendChild(document.createElement('i')); }
      box.appendChild(frag);
      intro.classList.add('is-revealing');
      var end = function () {
        root.classList.remove('intro-on');
        intro.parentNode && intro.parentNode.removeChild(intro);
        if (hasGsap) { ScrollTrigger.refresh(); }
      };
      if (hasGsap) {
        gsap.to(box.children, { opacity: 0, duration: 0.12, ease: 'none', stagger: { amount: 0.4, from: 'random' }, onComplete: end });
      } else { end(); }
    };
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (type) {
      window.addEventListener(type, finish, { once: true, passive: true });
    });
    video.addEventListener('timeupdate', function () { if (video.currentTime >= 1.8) { finish(); } });
    video.addEventListener('ended', finish);
    var started = false;
    video.addEventListener('playing', function () { started = true; });
    var p = video.play();
    if (p && p.catch) { p.catch(finish); }
    setTimeout(function () { if (!started) { finish(); } }, 1500);
    setTimeout(finish, 4000);
  }

  if (hasGsap) {
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { ScrollTrigger.refresh(); }); }
  }
})();
