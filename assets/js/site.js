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
    var stack = document.elementsFromPoint ? document.elementsFromPoint(window.innerWidth / 2, y) : [];
    for (var i = 0; i < stack.length; i += 1) {
      if (nav.contains(stack[i])) { continue; }
      if (stack[i].closest('.pixel-band')) { continue; }
      var owner = stack[i].closest('[data-theme]');
      if (owner) { nav.setAttribute('data-tone', owner.getAttribute('data-theme')); return; }
    }
  }
  function onScroll() {
    if (!nav.classList.contains('is-open')) { nav.classList.toggle('is-compact', window.scrollY > 80); }
    if (!toneTicking) { toneTicking = true; requestAnimationFrame(updateTone); }
  }

  /* photos are blue until you point at their event; pointing at an event also scrambles its title */
  if (fine) {
    $all('.hot').forEach(function (el) {
      var title = $('.feature__title', el);
      el.addEventListener('mouseenter', function () { el.classList.add('is-hot'); if (title) { scramble(title); } });
      el.addEventListener('mouseleave', function () { el.classList.remove('is-hot'); });
    });
    $all('.ev').forEach(function (el) {
      var title = $('.ev__title', el);
      el.addEventListener('mouseenter', function () { if (title) { scramble(title); } });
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
    var fitPhone = function (p) {
      if (window.innerWidth >= 768) { hero.style.removeProperty('--ux'); return; }
      var w = hero.offsetWidth, base = Math.min(w * 0.3385, 200), target = (w - 2 * (24 + 60)) / 2.58;
      hero.style.setProperty('--ux', (base + (target - base) * Math.min(1, p / 0.9)).toFixed(2) + 'px');
    };
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=90%', scrub: 0.6, pin: true, invalidateOnRefresh: true,
        onUpdate: function (st) { hero.setAttribute('data-tone', st.progress > 0.45 ? 'night' : 'gradient'); fitPhone(st.progress); onScroll(); }
      }
    });
    tl.fromTo(card,
      { clipPath: function () { return poly(0, 0, hero.offsetWidth, hero.offsetHeight, 0); } },
      { clipPath: function () { var i = inset(); return poly(i.x, i.y, hero.offsetWidth - i.x, hero.offsetHeight - i.y, i.c); }, ease: 'none' })
      .fromTo(holes, { opacity: 0 }, { opacity: 1, stagger: 0.05, duration: 0.3, ease: 'none' }, 0.6);
  }

  /* ---------- pixel bands ----------
     A band starts in its data-from colour; as it scrolls up through the window its squares switch to
     data-to from the bottom up in a ragged front, and a few squares at the front flash a logo colour.
     The pattern is fixed per visit, so scrolling back up plays it in reverse. */
  (function () {
    var bands = $all('.pixel-band');
    if (!bands.length) { return; }
    var ACCENTS = ['#42B500', '#00BDEC', '#CEEAB0', '#7EC4A7', '#6CC4E4'];
    var JITTER = 0.55, FRONT = 0.07, SHARE = 0.22, EDGE = 0.05;
    var seed = 1234567;
    var rand = function () { seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) | 0; return (seed >>> 0) / 4294967296; };
    var state = bands.map(function (el) { return { el: el, canvas: $('canvas', el), cells: [], last: -1 }; });
    function layout(st) {
      var grid = st.el.hasAttribute('data-grid');
      var size = window.innerWidth < 768 ? (grid ? 40 : 20) : (grid ? 60 : 30);
      st.el.style.height = '';
      var rowsFit = Math.max(1, Math.round(st.el.clientHeight / size));
      st.el.style.height = rowsFit * size + 'px';
      var w = st.el.clientWidth, h = st.el.clientHeight, dpr = window.devicePixelRatio || 1;
      st.canvas.width = Math.round(w * dpr);
      st.canvas.height = Math.round(h * dpr);
      var cols = Math.ceil(w / size), rows = Math.ceil(h / size);
      st.cells = [];
      for (var r = 0; r < rows; r += 1) {
        var fromBottom = (rows - 1 - r) / Math.max(1, rows - 1);
        for (var c = 0; c < cols; c += 1) {
          st.cells.push({ x: c * size, y: h - (rows - r) * size,
            t: (fromBottom * (1 - JITTER) + rand() * JITTER) * (1 - FRONT),
            accent: rand() < SHARE ? ACCENTS[Math.floor(rand() * ACCENTS.length)] : null });
        }
      }
      st.size = size; st.last = -1;
    }
    function draw(st, p) {
      if (Math.abs(p - st.last) < 0.001) { return; }
      st.last = p;
      var g = st.canvas.getContext('2d');
      var sx = st.canvas.width / st.el.clientWidth, sy = st.canvas.height / st.el.clientHeight;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = st.el.getAttribute('data-from');
      g.fillRect(0, 0, st.canvas.width, st.canvas.height);
      var to = st.el.getAttribute('data-to');
      for (var i = 0; i < st.cells.length; i += 1) {
        var cell = st.cells[i], lead = p - cell.t;
        if (lead <= 0) { continue; }
        var x0 = Math.round(cell.x * sx), x1 = Math.round((cell.x + st.size) * sx);
        var y0 = Math.round(cell.y * sy), y1 = Math.round((cell.y + st.size) * sy);
        g.fillStyle = cell.accent && lead < FRONT ? cell.accent : to;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      if (st.el.hasAttribute('data-grid')) {
        g.fillStyle = 'rgba(255,255,255,.08)';
        var w = st.el.clientWidth, h = st.el.clientHeight, line = Math.max(1, Math.round(sx));
        for (var gx = 0; gx < w; gx += st.size) { g.fillRect(Math.round(gx * sx), 0, line, st.canvas.height); }
        for (var gy = h % st.size; gy < h; gy += st.size) { g.fillRect(0, Math.round(gy * sy), st.canvas.width, line); }
      }
    }
    function progress(st) {
      var r = st.el.getBoundingClientRect(), vh = window.innerHeight;
      var span = vh * (1 - EDGE) + r.height;
      var p = st.el.getAttribute('data-timing') === 'out' ? (vh * (1 - EDGE) - r.top) / span : (vh - r.top) / span;
      return Math.min(1, Math.max(0, p));
    }
    var ticking = false;
    function update() { ticking = false; state.forEach(function (st) { draw(st, reduced ? 0.5 : progress(st)); }); }
    function relayout() { state.forEach(layout); update(); }
    relayout();
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', debounce(relayout, 150));
  })();

  /* ---------- home: 'Where NYC's' darkens as Our Team scrolls in, and lightens again on the way back ---------- */
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };

  /* ---------- home: "where nyc's..." stays dark, then fades to white as Our team comes in
     (fully white once Our team fills the lower half of the window) ---------- */
  var collideSec = $('.collide');
  if (collideSec) {
    var flip = function () {
      var vh = window.innerHeight;
      var k = 1 - clamp((vh * 0.9 - collideSec.getBoundingClientRect().bottom) / (vh * 0.4));
      collideSec.style.setProperty('--k', k.toFixed(3));
      collideSec.setAttribute('data-theme', k > 0.5 ? 'night' : 'white');
    };
    window.addEventListener('scroll', flip, { passive: true });
    window.addEventListener('resize', flip);
    flip();

    /* pointing at the illustration lights it up square by square, in the bright image's colours */
    var glow = document.createElement('canvas'), g = glow.getContext('2d'), bright = new Image(), lit = {}, running = false, CELL = 60;
    glow.className = 'collide__glow'; glow.setAttribute('aria-hidden', 'true');
    collideSec.insertBefore(glow, collideSec.firstChild);
    bright.src = collideSec.getAttribute('data-bright');
    var size = function () { var d = window.devicePixelRatio || 1; glow.width = collideSec.offsetWidth * d; glow.height = collideSec.offsetHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener('resize', size);
    var paint = function () {
      var W = collideSec.offsetWidth, H = collideSec.offsetHeight, now = performance.now(), alive = false;
      g.clearRect(0, 0, W, H);
      if (bright.complete && bright.naturalWidth) {
        var s = Math.max(W / bright.naturalWidth, H / bright.naturalHeight), ox = (W - bright.naturalWidth * s) / 2, oy = (H - bright.naturalHeight * s) / 2;
        Object.keys(lit).forEach(function (key) {
          var a = 1 - Math.max(0, now - lit[key] - 250) / 1100;
          if (a <= 0) { delete lit[key]; return; }
          alive = true;
          var ij = key.split(','), x = ij[0] * CELL, y = ij[1] * CELL;
          g.globalAlpha = a;
          g.drawImage(bright, (x - ox) / s, (y - oy) / s, CELL / s, CELL / s, x, y, CELL, CELL);
        });
        g.globalAlpha = 1;
      }
      running = alive;
      if (alive) { requestAnimationFrame(paint); }
    };
    collideSec.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') { return; }
      var r = collideSec.getBoundingClientRect();
      lit[Math.floor((e.clientX - r.left) / CELL) + ',' + Math.floor((e.clientY - r.top) / CELL)] = performance.now();
      if (!running) { running = true; requestAnimationFrame(paint); }
    });
  }

  /* ---------- home: event slides. ?stack=still, dim (default), shrink or off to compare ---------- */
  var stack = $('.stack');
  if (stack) {
    var pick = (location.search.match(/[?&]stack=(still|dim|shrink|off)/) || [])[1] || 'dim';
    if (reduced && pick !== 'off') { pick = 'still'; }
    root.classList.add('stack-' + pick);
    var slides = $all('.sec', stack).filter(function (s) { return s.parentNode === stack; });
    var place = function () {
      var vh = window.innerHeight;
      slides.forEach(function (s) {
        var h = s.offsetHeight;
        s.style.setProperty('--stick', Math.min(0, vh - h) + 'px');
        s.style.transformOrigin = '50% ' + Math.round(Math.max(h - vh / 2, h / 2)) + 'px';
      });
    };
    var cover = function () {
      var vh = window.innerHeight;
      slides.forEach(function (s, i) {
        var next = slides[i + 1];
        if (next) { s.style.setProperty('--cover', clamp((vh - next.getBoundingClientRect().top) / vh).toFixed(3)); }
      });
    };
    var dots = document.createElement('nav');
    dots.className = 'dots';
    dots.setAttribute('aria-label', 'Event slides');
    slides.forEach(function (s, i) {
      var b = document.createElement('button'), t = $('.feature__title', s);
      b.type = 'button';
      b.setAttribute('aria-label', (t ? t.textContent : 'Slide') + ' (' + (i + 1) + ' of ' + slides.length + ')');
      b.addEventListener('click', function () {
        var y = stack.getBoundingClientRect().top + window.pageYOffset;
        for (var k = 0; k < i; k++) { y += slides[k].offsetHeight; }
        if (typeof lenis !== 'undefined' && lenis) { lenis.scrollTo(y); } else { window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); }
      });
      dots.appendChild(b);
    });
    document.body.appendChild(dots);
    var markDots = function () {
      var vh = window.innerHeight, r = stack.getBoundingClientRect(), on = r.top <= vh * 0.5 && r.bottom >= vh * 0.5, at = 0;
      slides.forEach(function (s, i) { if (s.getBoundingClientRect().top <= vh * 0.5) { at = i; } });
      dots.classList.toggle('is-on', on);
      Array.prototype.forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === at ? 'true' : 'false'); });
    };
    window.addEventListener('scroll', markDots, { passive: true });
    window.addEventListener('resize', markDots);
    markDots();
    if (pick !== 'off') {
      place(); cover();
      window.addEventListener('scroll', cover, { passive: true });
      window.addEventListener('resize', function () { place(); cover(); });
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { place(); cover(); }); }
    }
  }

  /* ---------- dates: 01.17.27, and the month when you point at the event ---------- */
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  $all('.date').forEach(function (d) {
    var m = d.textContent.trim().match(/^(\d\d)\.(\d\d)\.(\d\d)$/);
    if (!m || +m[1] < 1 || +m[1] > 12) { return; }
    var num = document.createElement('span'), word = document.createElement('span');
    num.className = 'd-num'; while (d.firstChild) { num.appendChild(d.firstChild); }
    word.className = 'd-word'; word.setAttribute('aria-hidden', 'true');
    word.innerHTML = MONTHS[+m[1] - 1] + ' ' + (+m[2]) + '<span> \u2019' + m[3] + '</span>';
    d.appendChild(num); d.appendChild(word);
  });

  /* ---------- footer wordmark: fills the width between the grid's first and last columns,
     and the page ends at the bottom of the A's triangle ---------- */
  var mark = $('.footer__mark');
  if (mark) {
    var fitMark = function () {
      var span = $('span', mark), c = cellSize(), avail = root.clientWidth - 2 * c;
      mark.style.height = 'auto';
      mark.style.fontSize = '100px';
      var w = span.getBoundingClientRect().width;
      var fs = avail / (w / 100);
      mark.style.fontSize = fs + 'px';
      var probe = document.createElement('i');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      mark.appendChild(probe);
      var baseline = probe.getBoundingClientRect().top - mark.getBoundingClientRect().top;
      mark.removeChild(probe);
      mark.style.height = Math.round(baseline - fs * 0.13) + 'px';
    };
    fitMark();
    window.addEventListener('resize', debounce(fitMark, 150));
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitMark); }
  }

  /* ---------- home: the words light up one after another as you scroll: where nyc's, design, tech, research, worlds collide ---------- */
  var collide = $('#collide');
  if (collide) {
    var words = $all('.w', collide), STEPS = 5;
    var light = function () {
      if (reduced) { words.forEach(function (w) { w.classList.add('on'); }); return; }
      var r = collide.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.9 - r.top) / (vh * 0.6);   /* all lit once the heading is a third of the way down the window */
      var lit = p <= 0 ? 0 : (p >= 1 ? STEPS : Math.floor(p * STEPS));
      words.forEach(function (w) { w.classList.toggle('on', +w.getAttribute('data-step') < lit); });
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
