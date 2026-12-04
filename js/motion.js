/* =====================================================
   MEANINGFUL MARKETING — MOTION LAYER
   Works with css/motion.css. Each part checks that what it needs is on
   the page, so it is safe to load anywhere after js/script.js.
    1 loading screen        2 hero letters rise     3 rolling text + arrows
    4 logo hover flipbook   5 full-screen menu      6 slideshow bars (CSS)
    7 drag gallery          8 strip + smooth scroll 9 floating navigator
   10 video project popup  11 custom cursor
   ===================================================== */
(function () {
  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var NAV_H = 72;
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function clean(el) { if (!el) return ''; var d = document.createElement('div'); d.innerHTML = el.innerHTML.replace(/<br\s*\/?>/gi, ' '); return d.textContent.replace(/\s+/g, ' ').trim(); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  root.classList.add('mm-on');

  /* ---------- Letter splitter (shared) ---------- */
  var ARROWS = /[→↓↗←↑]/;
  function splitLetters(text, cls) {
    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(text, function (c, i) {
      var s = document.createElement('span');
      s.className = cls + (ARROWS.test(c) ? ' mm-arrow' + (c === '↓' ? ' is-down' : '') : '');
      s.style.setProperty('--i', i);
      s.textContent = c === ' ' ? ' ' : c;
      s.setAttribute('data-c', s.textContent);
      frag.appendChild(s);
    });
    return frag;
  }

  /* ---------- 3. Rolling text + arrows ---------- */
  function makeRoll(el) {
    if (el.dataset.mmRoll || el.children.length) return; // plain text only
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    el.dataset.mmRoll = '1';
    var sr = document.createElement('span');
    sr.className = 'mm-sr';
    sr.textContent = text;
    var roll = document.createElement('span');
    roll.className = 'mm-roll';
    roll.setAttribute('aria-hidden', 'true');
    roll.appendChild(splitLetters(text, 'mm-rc'));
    el.replaceChildren(sr, roll);
  }
  $$('.nav__links a, .btn, .footer__nav a, .cs .btn, .mm-nav-pill__list a').forEach(makeRoll);

  /* ---------- 1. Loading screen (once per visit) ---------- */
  var pre = $('#mmPreloader');
  var countEl = $('#mmPreCount');
  function ready() {
    root.classList.add('mm-ready');
    try { sessionStorage.setItem('mm-loaded', '1'); } catch (e) {}
  }
  if (!pre || reduceMotion) {
    if (pre) pre.remove();
    requestAnimationFrame(function () { requestAnimationFrame(ready); });
  } else {
    var start = performance.now();
    var loaded = document.readyState === 'complete';
    window.addEventListener('load', function () { loaded = true; });
    var tick = function (now) {
      var t = now - start;
      var target = Math.min((t / 1300) * 100, loaded || t > 3200 ? 100 : 92); // always counts up visibly
      var shown = Math.min(100, Math.round(target));
      countEl.textContent = shown;
      if (shown >= 100 && t > 800) {
        pre.classList.add('is-done');
        setTimeout(ready, 260);
        setTimeout(function () { pre.remove(); }, 1000);
      } else {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }

  /* ---------- 2. Hero letters rise ---------- */
  var n = 0;
  $$('.hero__headline .stamp').forEach(function (stamp) {
    if (stamp.children.length) return;
    var text = stamp.textContent.trim();
    stamp.setAttribute('aria-label', text);
    stamp.classList.add('mm-kinetic');
    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(text, function (c) {
      var s = document.createElement('span');
      s.className = 'mm-ch';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', n++);
      s.textContent = c;
      frag.appendChild(s);
    });
    stamp.replaceChildren(frag);
  });

  /* ---------- 8a. Smooth scrolling ---------- */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    window.mmLenis = lenis; // js/script.js uses this for its anchor links
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    // Pop-ups on this site lock the page with body overflow:hidden.
    // Pause smooth scrolling while they are open, and let them scroll on their own.
    $$('#contactModal, #videoOverlay, #webPromo, #mobileMenu').forEach(function (el) { el.setAttribute('data-lenis-prevent', ''); });
    new MutationObserver(function () {
      if (body.style.overflow === 'hidden') lenis.stop(); else lenis.start();
    }).observe(body, { attributes: true, attributeFilter: ['style'] });
  }
  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - NAV_H;
    if (lenis) lenis.scrollTo(top, { duration: 1.3 });
    else window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ---------- 4. Logo hover flipbook (hero photos) ---------- */
  var logo = $('.nav__logo');
  if (logo) {
    var pop = document.createElement('span');
    pop.className = 'mm-logo-pop';
    pop.setAttribute('aria-hidden', 'true');
    ['hero1', 'hero5', 'hero7', 'hero8'].forEach(function (name, i) {
      var img = document.createElement('img');
      img.src = 'images/' + name + '.webp';
      img.alt = '';
      img.loading = 'lazy';
      img.style.setProperty('--i', i);
      pop.appendChild(img);
    });
    logo.appendChild(pop);
  }

  /* ---------- 5. Full-screen menu ---------- */
  var burger = $('#burger');
  var menu = $('#mobileMenu');
  var menuClose = $('#mobileClose');
  if (burger && menu && menuClose) {
    var lines = document.createElement('i');
    lines.className = 'mm-lines';
    $$('span', burger).forEach(function (s) { lines.appendChild(s); });
    var swap = document.createElement('i');
    swap.className = 'mm-swap';
    swap.innerHTML = '<b>Menu</b><b aria-hidden="true">Close</b>';
    burger.replaceChildren(swap, lines);
    $$('.mobile-nav-stamp__main', menu).forEach(makeRoll);
    var syncMenu = function () {
      var open = menu.classList.contains('open');
      root.classList.toggle('mm-menu-open', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    new MutationObserver(syncMenu).observe(menu, { attributes: true, attributeFilter: ['class'] });
    // The pill closes the menu when it is open (script.js only ever opens it)
    document.addEventListener('click', function (e) {
      if (e.target.closest('#burger') && menu.classList.contains('open')) {
        e.stopPropagation();
        menuClose.click();
        burger.focus();
      }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { menuClose.click(); burger.focus(); }
    });
  }

  /* ---------- 8b. Tilted SCROLL strip under the hero ---------- */
  var hero = $('#home');
  if (hero && !reduceMotion) {
    var wrap = document.createElement('div');
    wrap.className = 'mm-strip-wrap';
    wrap.setAttribute('aria-hidden', 'true');
    var bits = '';
    for (var k = 0; k < 8; k++) bits += '<span>Scroll</span><b>✦</b>';
    wrap.innerHTML = '<div class="mm-strip"><div class="mm-strip__track">' + bits + bits + '</div></div>';
    hero.insertAdjacentElement('afterend', wrap);
  }

  /* ---------- 7. Drag gallery: case studies at a glance ---------- */
  var work = $('#work');
  var studies = $$('#work .cs[id]');
  var COLORS = ['var(--black)', 'var(--navy)', 'var(--coral)', 'var(--teal-dark)', 'var(--forest)', 'var(--navy-dark)', 'var(--amber)', 'var(--coral-dark)'];
  var IMAGES = { cs01: 'images/bluesbackroads.png', cs06: 'images/lobiko%20case.png', cs08: 'images/lwr%20case.png' };
  if (work && studies.length > 1) {
    var items = studies.map(function (cs, i) {
      var label = $('.cs__label', cs);
      var title = $('.cs__title', cs);
      var client = $('.cs__client', cs);
      return {
        id: cs.id,
        num: String(i + 1).padStart(2, '0'),
        label: label ? label.textContent.trim() : 'Case Study',
        title: clean(title),
        client: client ? client.textContent.trim() : '',
        img: IMAGES[cs.id],
        color: COLORS[i % COLORS.length]
      };
    });
    var cardHTML = function (it, hidden) {
      return '<button type="button" class="mm-card" data-target="' + it.id + '"' + (hidden ? ' tabindex="-1" aria-hidden="true"' : '') + ' aria-label="' + esc(it.label + ': ' + it.title) + '">' +
        '<span class="mm-card__media" style="--c:' + it.color + '">' + (it.img ? '<img src="' + it.img + '" alt="" loading="lazy" draggable="false">' : '') + '<span class="mm-card__num">' + it.num + '</span></span>' +
        '<span class="mm-card__body"><span class="mm-card__label">' + esc(it.label) + '</span><span class="mm-card__title">' + esc(it.title) + '</span><span class="mm-card__client">' + esc(it.client) + '</span></span></button>';
    };
    var gallery = document.createElement('div');
    gallery.className = 'mm-gallery';
    gallery.innerHTML =
      '<div class="container mm-gallery__bar"><p class="mm-gallery__hint">Drag, scroll sideways, or use the arrows. Pick a project to jump to it.</p>' +
      '<button type="button" class="mm-gallery__btn" data-dir="-1" aria-label="Previous case studies">←</button>' +
      '<button type="button" class="mm-gallery__btn" data-dir="1" aria-label="Next case studies">→</button></div>' +
      '<div class="mm-drag" tabindex="0" data-cursor="drag" aria-label="Case studies at a glance. Use the left and right arrow keys to move.">' +
      '<div class="mm-drag__track">' + [0, 1, 2].map(function (copy) { return items.map(function (it) { return cardHTML(it, copy !== 1); }).join(''); }).join('') + '</div></div>';
    var intro = $('#work > .container');
    if (intro) intro.insertAdjacentElement('afterend', gallery); else work.prepend(gallery);

    var drag = $('.mm-drag', gallery);
    var track = $('.mm-drag__track', gallery);
    var setW = 0, x = 0, target = 0, dragging = false, moved = 0, startX = 0, startT = 0, lastX = 0, vel = 0, hovering = false, visible = false;
    var measure = function () { setW = track.scrollWidth / 3; if (!x) x = target = -setW; };
    var step = function () { var c = $('.mm-card', track); return (c ? c.offsetWidth : 300) + 18; };
    var loop = function () {
      if (!dragging && !hovering && visible && !reduceMotion) target -= 0.35; // gentle drift
      x += (target - x) * 0.12;
      if (setW) {
        while (x < -2 * setW) { x += setW; target += setW; }
        while (x > -setW + 1) { x -= setW; target -= setW; }
      }
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      requestAnimationFrame(loop);
    };
    drag.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      dragging = true; moved = 0; startX = lastX = e.clientX; startT = target; vel = 0;
      drag.classList.add('mm-dragging');
      cursorForce('dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      vel = e.clientX - lastX; lastX = e.clientX;
      target = x = startT + dx;
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      drag.classList.remove('mm-dragging');
      target += vel * 14;
      cursorForce(null);
    });
    drag.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; }
      var card = e.target.closest('.mm-card');
      if (card) scrollToEl(document.getElementById(card.dataset.target));
    }, true);
    drag.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target -= e.deltaX; }
    }, { passive: false });
    drag.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); target -= step(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); target += step(); }
    });
    $$('.mm-gallery__btn', gallery).forEach(function (b) { b.addEventListener('click', function () { target -= step() * Number(b.dataset.dir); }); });
    drag.addEventListener('mouseenter', function () { hovering = true; });
    drag.addEventListener('mouseleave', function () { hovering = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(drag);
    window.addEventListener('resize', function () { var old = setW; measure(); if (old) x = target = -setW - ((-x - old) % old); });
    window.addEventListener('load', measure);
    measure();
    requestAnimationFrame(loop);
  }

  /* ---------- 9. Floating navigator ---------- */
  var SECTIONS = [['services', 'Services'], ['work', 'Work'], ['about', 'About'], ['ai', 'AI'], ['videos', 'Videos'], ['testimonials', 'Kind Words']];
  var present = SECTIONS.filter(function (s) { return document.getElementById(s[0]); });
  var pill = null;
  if (present.length > 2) {
    pill = document.createElement('div');
    pill.className = 'mm-nav-pill';
    pill.innerHTML =
      '<ul class="mm-nav-pill__list" id="mmNavList" hidden>' +
      present.map(function (s) { return '<li><a href="#' + s[0] + '">' + s[1] + '</a></li>'; }).join('') +
      '<li><a href="#contact">Contact</a></li></ul>' +
      '<button type="button" class="mm-nav-pill__btn" aria-expanded="false" aria-controls="mmNavList">' +
      '<span class="mm-nav-pill__dot" aria-hidden="true"></span><span class="mm-nav-pill__label"></span><span class="mm-nav-pill__plus" aria-hidden="true">+</span></button>';
    body.appendChild(pill);
    var pillBtn = $('.mm-nav-pill__btn', pill);
    var pillList = $('.mm-nav-pill__list', pill);
    var pillLabel = $('.mm-nav-pill__label', pill);
    var setPill = function (open) {
      pill.classList.toggle('is-open', open);
      pillList.hidden = !open;
      pillBtn.setAttribute('aria-expanded', String(open));
    };
    var setLabel = function (text) {
      if (pillLabel.dataset.text === text) return;
      pillLabel.dataset.text = text;
      pillBtn.setAttribute('aria-label', 'Jump to a section. Now: ' + text);
      pillLabel.replaceChildren(splitLetters(text, 'mm-rc'));
      $$('a', pillList).forEach(function (a) { a.classList.toggle('is-current', a.textContent === text); });
    };
    setLabel('Explore');
    $$('a', pillList).forEach(makeRoll);
    pillBtn.addEventListener('click', function () { setPill(pillList.hidden); });
    pillList.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      setPill(false);
      if (a.getAttribute('href') === '#contact') return; // script.js opens the contact pop-up
      e.preventDefault();
      scrollToEl(document.querySelector(a.getAttribute('href')));
    });
    document.addEventListener('click', function (e) { if (!pill.contains(e.target)) setPill(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pillList.hidden) { setPill(false); pillBtn.focus(); } });
    if ('IntersectionObserver' in window) {
      var secIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var s = present.filter(function (p) { return p[0] === en.target.id; })[0];
          if (s) setLabel(s[1]);
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      present.forEach(function (s) { secIO.observe(document.getElementById(s[0])); });
      if (hero) new IntersectionObserver(function (en) { pill.classList.toggle('is-shown', !en[0].isIntersecting); }).observe(hero);
      else pill.classList.add('is-shown');
    } else {
      pill.classList.add('is-shown');
    }
  }

  /* ---------- 10. Video project popup + silent hover previews ---------- */
  var grid = $('#videoGrid');
  var popEl = null;
  if (grid) {
    popEl = document.createElement('div');
    popEl.className = 'mm-pop';
    popEl.setAttribute('role', 'dialog');
    popEl.setAttribute('aria-modal', 'true');
    popEl.setAttribute('aria-label', 'Video project');
    popEl.setAttribute('data-lenis-prevent', '');
    popEl.innerHTML =
      '<div class="mm-pop__card">' +
      '<button type="button" class="mm-pop__close">Close ✕</button>' +
      '<div class="mm-pop__film"><div class="mm-pop__player"></div></div>' +
      '<div class="mm-pop__side"><div class="mm-pop__info" aria-live="polite"></div>' +
      '<div class="mm-pop__nav"><button type="button" data-step="-1" aria-label="Previous video">←</button><span class="mm-pop__count"></span><button type="button" data-step="1" aria-label="Next video">→</button></div></div></div>';
    body.appendChild(popEl);
    var player = $('.mm-pop__player', popEl);
    var info = $('.mm-pop__info', popEl);
    var countLbl = $('.mm-pop__count', popEl);
    var lastFocus = null;
    var list = [];
    var at = 0;

    var srcFor = function (btn, preview) {
      var yt = btn.dataset.youtube, vm = btn.dataset.vimeo;
      if (yt) return 'https://www.youtube-nocookie.com/embed/' + yt + (preview
        ? '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + yt + '&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1'
        : '?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3');
      if (vm) return 'https://player.vimeo.com/video/' + vm + (preview ? '?background=1&autoplay=1&loop=1&muted=1&dnt=1' : '?autoplay=1&title=0&byline=0&portrait=0');
      return '';
    };
    var textOf = function (card, sel) { return clean($(sel, card)); };
    var render = function () {
      var card = list[at];
      var btn = $('.js-open-video', card);
      var frame = document.createElement('iframe');
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      frame.title = textOf(card, '.vid-card__title') || 'Video';
      frame.src = srcFor(btn, false);
      player.replaceChildren(frame);
      var html = '';
      var client = textOf(card, '.vid-card__client');
      if (client) html += '<span class="mm-pop__client">' + esc(client) + '</span>';
      html += '<h2 class="mm-pop__title">' + esc(textOf(card, '.vid-card__title')) + '</h2>';
      var desc = textOf(card, '.vid-card__desc');
      if (desc) html += '<p class="mm-pop__desc">' + esc(desc) + '</p>';
      var details = $('.vid-card__details', card);
      if (details) {
        html += '<div class="mm-pop__more">' + $$('p, li', details).map(function (p) { return '<p>' + esc(p.textContent.replace(/\s+/g, ' ').trim()) + '</p>'; }).join('') + '</div>';
      }
      var tags = $$('.vid-card__tag', card).map(function (t) { return '<span>' + esc(t.textContent.trim()) + '</span>'; }).join('');
      if (tags) html += '<div class="mm-pop__tags">' + tags + '</div>';
      info.innerHTML = html;
      info.parentElement.scrollTop = 0;
      countLbl.textContent = String(at + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    };
    var openPop = function (card) {
      // the videos currently showing (respects the type filter)
      list = $$('.vid-card', grid).filter(function (c) { return !c.classList.contains('is-hidden') && $('.js-open-video', c); });
      at = Math.max(0, list.indexOf(card));
      lastFocus = document.activeElement;
      render();
      popEl.classList.add('is-open');
      requestAnimationFrame(function () { popEl.classList.add('is-shown'); });
      body.style.overflow = 'hidden';
      root.classList.remove('mm-cursor-on');
      $('.mm-pop__close', popEl).focus();
    };
    var closePop = function () {
      popEl.classList.remove('is-open', 'is-shown');
      player.replaceChildren();
      body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    var stepPop = function (d) { at = (at + d + list.length) % list.length; render(); };

    // Video cards open this popup instead of the plain player (other videos keep the plain one)
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('#videoGrid .vid-card .js-open-video');
      if (!btn) return;
      e.stopPropagation();
      e.preventDefault();
      openPop(btn.closest('.vid-card'));
    }, true);
    $('.mm-pop__close', popEl).addEventListener('click', closePop);
    $$('[data-step]', popEl).forEach(function (b) { b.addEventListener('click', function () { stepPop(Number(b.dataset.step)); }); });
    popEl.addEventListener('click', function (e) { if (e.target === popEl) closePop(); });
    document.addEventListener('keydown', function (e) {
      if (!popEl.classList.contains('is-open')) return;
      if (e.key === 'Escape') closePop();
      else if (e.key === 'ArrowRight') stepPop(1);
      else if (e.key === 'ArrowLeft') stepPop(-1);
      else if (e.key === 'Tab') {
        var f = $$('button, iframe', popEl).filter(function (el) { return el.offsetParent !== null; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Silent preview while hovering a video thumbnail (mouse only)
    if (finePointer && !reduceMotion) {
      grid.addEventListener('mouseover', function (e) {
        var thumb = e.target.closest('.vid-card__thumb');
        if (!thumb || $('.mm-preview', thumb)) return;
        var btn = $('.js-open-video', thumb);
        var src = btn && srcFor(btn, true);
        if (!src) return;
        var timer = setTimeout(function () {
          var fr = document.createElement('iframe');
          fr.className = 'mm-preview';
          fr.tabIndex = -1;
          fr.setAttribute('aria-hidden', 'true');
          fr.allow = 'autoplay';
          fr.src = src;
          fr.addEventListener('load', function () { setTimeout(function () { fr.classList.add('is-on'); }, 700); });
          thumb.prepend(fr);
        }, 250); // a short wait so passing the mouse over doesn't load every video
        thumb.addEventListener('mouseleave', function () {
          clearTimeout(timer);
          var fr = $('.mm-preview', thumb);
          if (fr) fr.remove();
        }, { once: true });
      });
    }
  }

  /* ---------- 11. Custom cursor ---------- */
  var cursor = null, cLabel = null, hoverState = null, forced = null;
  function paintCursor() {
    if (!cursor) return;
    var s = forced || hoverState;
    cursor.className = 'mm-cursor' + (s ? ' is-' + s : '');
    cLabel.textContent = forced === 'dragging' ? '' : ({ play: 'Play', drag: 'Drag', view: 'View' }[s] || '');
  }
  function cursorForce(s) { forced = s; paintCursor(); }
  if (finePointer && !reduceMotion) {
    cursor = document.createElement('div');
    cursor.className = 'mm-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="mm-cursor__label"></span>';
    cLabel = cursor.firstChild;
    body.appendChild(cursor);
    var tx = -100, ty = -100, cx = -100, cy = -100;
    var anyOpen = function () {
      return (popEl && popEl.classList.contains('is-open')) ||
        $('#videoOverlay.is-open, #contactModal.is-open, #webPromo.is-open') !== null;
    };
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      // the normal cursor comes back over pop-ups, video players and forms
      root.classList.toggle('mm-cursor-on', !anyOpen());
    });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      var ctx = t.closest('[data-cursor]');
      if (ctx) hoverState = ctx.dataset.cursor;
      else if (t.closest('.vid-card__thumb, .js-open-video, .cs-video')) hoverState = 'play';
      else if (t.closest('.cs__visual a, .cs-mock a')) hoverState = 'view';
      else if (t.closest('a, button, input, textarea, select, label, [role="button"]')) hoverState = 'link';
      else hoverState = null;
      paintCursor();
    });
    document.addEventListener('mouseleave', function () { cursor.classList.add('is-hidden'); });
    document.addEventListener('mouseenter', function () { cursor.classList.remove('is-hidden'); });
    var follow = function () {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }
})();
