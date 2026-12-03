/* KC Brown v3. Photos and films come from /for-kc/media.js (window.KC_MEDIA).
   The numbers match the feature list in index.html:
    1 preloader            2 kinetic hero type      3 split-text rollover
    4 icon rollover (CSS)  5 menu overlay           6 smooth scrolling (Lenis)
    7/8 marquees           9 logo GIF swap (CSS)    10 looping doodles (CSS)
    11 featured carousel   12 custom cursor         13 draggable gallery
    14 category switcher   + film grids, player, scroll reveal */
(() => {
  const M = window.KC_MEDIA || {};
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const vimeoId = (url) => ((url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/) || [])[1];
  const lookup = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), M);
  const HEADER = 74;

  /* ---------- Shared: photos, film stills, looping films ---------- */
  const addImage = (box, src, fallback) => {
    if (!src) return;
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.onerror = () => { if (fallback) { img.onerror = null; img.src = fallback; } };
    img.src = src;
    box.prepend(img);
    return img;
  };
  const stills = {};
  const vimeoStill = (id) =>
    (stills[id] ||= fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent("https://vimeo.com/" + id)}&width=1280`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.thumbnail_url) || null)
      .catch(() => null));
  const fillMedia = (scope) => {
    $$("[data-media]", scope).forEach((box) => addImage(box, lookup(box.dataset.media), M.backups && M.backups[box.dataset.media]));
    $$("[data-vimeo]", scope).forEach((box) => vimeoStill(box.dataset.vimeo).then((src) => addImage(box, src)));
  };
  const loopFrame = (id) => {
    const frame = document.createElement("iframe");
    frame.title = "";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.allow = "autoplay; fullscreen";
    frame.src = `https://player.vimeo.com/video/${id}?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1`;
    frame.addEventListener("load", () => setTimeout(() => frame.classList.add("on"), 600));
    return frame;
  };

  /* ---------- Film lists ---------- */
  const allFilms = [...(M.featured || []), ...(M.more || [])];
  const film = (title) => allFilms.find((f) => f.title === title);

  const SHOWCASE = [
    { title: "South Shore Drill Team", line: "A Chicago drill team that turned discipline into joy." },
    { title: "Camp TOMS", line: "A secret film made at the CEO’s request, with no budget and no cast." },
    { title: "Every Mother Counts", line: "TOMS and Every Mother Counts, on safe pregnancy and childbirth care." },
    { title: "Madefor - Why It Works", name: "Why It Works", line: "Madefor’s programme, explained as a story." }
  ];
  // project words live in /for-kc/v3/projects.js
  const P = window.KC_PROJECTS || { campaigns: [], others: [] };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const PROJECTS = {};
  P.campaigns.forEach((p, i) => { PROJECTS[vimeoId(p.watch)] = { ...p, index: i, tag: p.tag || "Campaign " + String(i + 1).padStart(2, "0") }; });
  (P.others || []).forEach((p) => { PROJECTS[vimeoId(p.watch)] = { ...p, index: -1 }; });
  const CAMPAIGNS = P.campaigns.map((p) => ({ title: p.title, sub: [p.client, p.role].filter(Boolean).join(" · "), f: { watch: p.watch } }));
  const GRIDS = {
    stories: ["Every Little Color", "Magic Bus", "Clare V", "Stand For Tomorrow", "Roll N Peace",
      "South Shore Drill Team - Jashon", "Rodney Lucas for TRVL LITE", "Your Next Big Step"],
    silly: ["Animal Act", "Spaceboy vs The House Warden", "Corporate International Incorporated",
      "Pit Stop", "Shoe Box Office", "TOMS Holiday Cheer"],
    product: ["Apple Watch Band", "Virtual Try On", "TRVL LITE", "The Venice Collection",
      "Spring/Summer '17", "SideChef - Step Into The Kitchen"]
  };

  /* ---------- Campaign rows: video, details and results ---------- */
  const resultsHTML = (p) => (p.results && p.results.length)
    ? `<div class="results">${p.results.map(([label, value]) => `<div class="stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("")}</div>`
    : "";
  $$("[data-cases]").forEach((wrap) => {
    P.campaigns.forEach((p, i) => {
      const num = String(i + 1).padStart(2, "0");
      const row = document.createElement("article");
      row.className = "case-row reveal";
      row.innerHTML =
        `<button class="case-media" type="button" data-watch="${esc(p.watch)}" data-cursor="play" aria-label="Play ${esc(p.title)}">` +
        `<span class="slide-num">${num}</span><div class="media" data-vimeo="${vimeoId(p.watch)}"></div><span class="play ghost"></span></button>` +
        `<div class="case-copy"><span class="tag navy">Campaign ${num}</span><h3>${esc(p.title)}</h3>` +
        (p.client ? `<p class="m-client">${esc(p.client)}</p>` : "") +
        (p.role ? `<dl class="m-facts"><dt>KC’s role</dt><dd>${esc(p.role)}</dd></dl>` : "") +
        (p.text || []).map((t) => `<p class="m-text">${esc(t)}</p>`).join("") +
        resultsHTML(p) +
        `<button class="text-link as-btn" type="button" data-watch="${esc(p.watch)}">Watch the film <svg><use href="#arrow"/></svg></button></div>`;
      wrap.appendChild(row);
    });
  });

  /* ---------- Film grids ---------- */
  $$("[data-films]").forEach((grid) => {
    (GRIDS[grid.dataset.films] || []).map(film).filter(Boolean).forEach((f) => {
      const card = document.createElement("article");
      card.className = "film-card reveal";
      card.innerHTML = `<button class="film" type="button" data-cursor="play"><div class="media" data-vimeo="${vimeoId(f.watch)}"></div><span class="play ghost"></span></button><h3></h3>`;
      card.querySelector("h3").textContent = f.title;
      const btn = card.querySelector(".film");
      btn.dataset.watch = f.watch;
      btn.setAttribute("aria-label", "Play " + f.title);
      grid.appendChild(card);
    });
  });

  /* ---------- 3. Split-text rollover (and the letter splitter it shares) ---------- */
  const splitInto = (el, cls) => {
    const text = el.textContent;
    const frag = document.createDocumentFragment();
    [...text].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = cls;
      s.style.setProperty("--i", i);
      s.textContent = c === " " ? " " : c;
      s.dataset.c = s.textContent;
      frag.appendChild(s);
    });
    return { text, frag };
  };
  const makeRoll = (el) => {
    const { text, frag } = splitInto(el, "rc");
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    const roll = document.createElement("span");
    roll.className = "roll";
    roll.setAttribute("aria-hidden", "true");
    roll.appendChild(frag);
    el.replaceChildren(sr, roll);
  };

  /* ---------- 2. Kinetic hero type ---------- */
  let n = 0;
  $$(".kinetic .line").forEach((line) => {
    const chars = [...line.textContent].map((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", n++);
      s.textContent = c;
      return s;
    });
    line.setAttribute("aria-hidden", "true");
    line.replaceChildren(...chars);
  });

  /* ---------- 1. Preloader (shown once per visit) ---------- */
  const pre = $("#preloader");
  const count = $("#preCount");
  let seen = false;
  try { seen = sessionStorage.getItem("kc-v3-loaded") === "1"; } catch (e) {}
  const ready = () => {
    root.classList.add("is-ready");
    try { sessionStorage.setItem("kc-v3-loaded", "1"); } catch (e) {}
  };
  if (!pre || seen || reduceMotion) {
    if (pre) pre.remove();
    requestAnimationFrame(ready);
  } else {
    const start = performance.now();
    let loaded = document.readyState === "complete";
    window.addEventListener("load", () => { loaded = true; });
    const tick = (now) => {
      const t = now - start;
      // counts up over ~1.2s, waits for the page if it is slow, never longer than 3.5s
      const target = loaded || t > 3500 ? 100 : Math.min(92, (t / 1200) * 92);
      const shown = Math.min(100, Math.round(target));
      count.textContent = shown;
      if (shown >= 100 && t > 900) {
        pre.classList.add("done");
        setTimeout(ready, 250);
        setTimeout(() => pre.remove(), 1000);
      } else {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }

  /* ---------- 6. Smooth scrolling ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -HEADER, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER, behavior: reduceMotion ? "auto" : "smooth" });
  };
  const lockScroll = (on) => {
    if (lenis) on ? lenis.stop() : lenis.start();
    document.body.style.overflow = on ? "hidden" : "";
  };

  /* ---------- 5. Menu overlay ---------- */
  const menu = $("#menu");
  const menuBtn = $("#menuBtn");
  const preview = $("#menuPreview");
  let menuOpen = false;
  const setMenu = (open) => {
    menuOpen = open;
    root.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    lockScroll(open);
    if (open) {
      menu.hidden = false;
      setTimeout(() => { const first = $(".menu-links a", menu); if (first) first.focus({ preventScroll: true }); }, 350);
    } else {
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 800);
    }
  };
  menuBtn.addEventListener("click", () => setMenu(!menuOpen));
  const showPreview = (a) => {
    let src = null;
    if (a.dataset.previewGif) src = Promise.resolve(a.dataset.previewGif);
    else if (a.dataset.previewImg) src = Promise.resolve(lookup(a.dataset.previewImg));
    else if (a.dataset.preview) src = vimeoStill(a.dataset.preview);
    if (!src) return;
    src.then((s) => { if (s) { preview.replaceChildren(); addImage(preview, s); } });
  };
  $$(".menu-links a").forEach((a) => {
    a.addEventListener("mouseenter", () => showPreview(a));
    a.addEventListener("focus", () => showPreview(a));
  });
  const firstPreview = $(".menu-links a");
  if (firstPreview) showPreview(firstPreview);

  /* In-page links: close the menu, then glide to the section */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.pathname !== location.pathname || a.target) return;
    const id = a.hash.slice(1);
    const target = id ? document.getElementById(id) : document.body;
    if (!target) return;
    e.preventDefault();
    const wasOpen = menuOpen;
    if (menuOpen) setMenu(false);
    setSwitch(false);
    setTimeout(() => scrollToEl(target), wasOpen ? 450 : 0);
  });

  /* ---------- 7 + 8. Marquees: repeat the content so the loop has no gap ---------- */
  $$("[data-marquee]").forEach((track) => {
    const original = [...track.children];
    const setWidth = track.scrollWidth || 1;
    const copies = Math.max(1, Math.ceil(window.innerWidth / setWidth));
    for (let i = 1; i < copies; i++) original.forEach((el) => track.appendChild(el.cloneNode(true)));
    [...track.children].forEach((el) => { const c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    const half = track.scrollWidth / 2;
    track.style.setProperty("--dur", Math.max(12, half / 70) + "s");
  });

  if ($("#showSlides")) {
  /* ---------- 11. Featured carousel with timed progress bars ---------- */
  const slidesBox = $("#showSlides");
  const list = $("#showList");
  const titleEl = $("#showTitle");
  const lineEl = $("#showLine");
  const stage = $(".show-stage");
  const shows = SHOWCASE.map((s) => ({ ...s, f: film(s.title) })).filter((s) => s.f);
  let current = -1;
  shows.forEach((s, i) => {
    const slide = document.createElement("div");
    slide.className = "show-slide";
    slide.innerHTML = `<div class="media" data-vimeo="${vimeoId(s.f.watch)}"></div>`;
    slidesBox.appendChild(slide);
    s.slide = slide;
    const li = document.createElement("li");
    li.innerHTML = `<button type="button"><span class="bar"><i></i></span><small>0${i + 1}</small><strong></strong></button>`;
    li.querySelector("strong").textContent = s.name || s.title;
    li.querySelector("button").addEventListener("click", () => go(i, true));
    li.querySelector(".bar i").addEventListener("animationend", () => go((i + 1) % shows.length));
    list.appendChild(li);
    s.li = li;
  });
  const go = (i, user) => {
    if (i === current || !shows[i]) return;
    const prev = shows[current];
    if (prev) { prev.slide.classList.remove("on"); prev.li.classList.remove("on"); const fr = prev.slide.querySelector("iframe"); if (fr) fr.remove(); }
    current = i;
    const s = shows[i];
    s.slide.classList.add("on");
    void s.li.offsetWidth; // restart the bar animation
    s.li.classList.add("on");
    stage.dataset.watch = s.f.watch;
    stage.setAttribute("aria-label", "Play " + (s.name || s.title));
    titleEl.innerHTML = `<span class="swap"></span>`;
    titleEl.firstChild.textContent = s.name || s.title;
    lineEl.innerHTML = `<span class="swap"></span>`;
    lineEl.firstChild.textContent = s.line;
    if (!reduceMotion) s.slide.querySelector(".media").appendChild(loopFrame(vimeoId(s.f.watch)));
    if (user) s.li.querySelector("button").focus({ preventScroll: true });
  };
  if (shows.length) {
    stage.tabIndex = 0;
    stage.setAttribute("role", "button");
    stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFilm(stage.dataset.watch); } });
    const pause = (on) => shows.forEach((s) => s.li.classList.toggle("paused", on));
    stage.addEventListener("mouseenter", () => pause(true));
    stage.addEventListener("mouseleave", () => pause(false));
    if (reduceMotion) pause(true);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { if (!reduceMotion) pause(!e.isIntersecting); }).observe(stage);
    }
    go(0);
  }

  }

  if ($("#drag")) {
  /* ---------- 13. Draggable, endless campaign gallery ---------- */
  const drag = $("#drag");
  const track = $("#dragTrack");
  const camps = CAMPAIGNS;
  const slideHTML = (c, i, hidden) =>
    `<article class="slide"${hidden ? ' aria-hidden="true"' : ""}>` +
    `<button class="slide-media" type="button" data-watch="${c.f.watch}" data-cursor="drag"${hidden ? ' tabindex="-1"' : ""} aria-label="Play ${esc(c.title)}">` +
    `<span class="slide-num">${String(i + 1).padStart(2, "0")}</span><div class="media" data-vimeo="${vimeoId(c.f.watch)}"></div></button>` +
    `<h3>${esc(c.title)}</h3><p>${esc(c.sub)}</p></article>`;
  // three copies: we always show the middle one and quietly jump when we drift into another
  track.innerHTML = [0, 1, 2].map((k) => camps.map((c, i) => slideHTML(c, i, k !== 1)).join("")).join("");
  let setW = 0, x = 0, target = 0, dragging = false, moved = 0, startX = 0, startT = 0, lastX = 0, vel = 0, hovering = false;
  const measure = () => {
    setW = track.scrollWidth / 3;
    if (!x) { x = target = -setW; }
  };
  const wrap = () => {
    if (!setW) return;
    while (x < -2 * setW) { x += setW; target += setW; }
    while (x > -setW + 1) { x -= setW; target -= setW; }
  };
  const loop = () => {
    if (!dragging && !hovering && !reduceMotion && drag.dataset.visible === "1") target -= 0.4; // gentle drift
    x += (target - x) * 0.12;
    wrap();
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    requestAnimationFrame(loop);
  };
  const step = () => (track.querySelector(".slide") || { offsetWidth: 300 }).offsetWidth + 22;
  drag.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true; moved = 0; startX = lastX = e.clientX; startT = target; vel = 0;
    drag.classList.add("dragging");
    cursorState("dragging");
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    vel = e.clientX - lastX;
    lastX = e.clientX;
    target = startT + dx;
    x = target;
  });
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    drag.classList.remove("dragging");
    target += vel * 14; // throw
    cursorState(null);
  });
  // a drag should not count as a click on a film
  drag.addEventListener("click", (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
  drag.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target -= e.deltaX; }
  }, { passive: false });
  drag.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); target -= step(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); target += step(); }
  });
  $$(".drag-btn").forEach((b) => b.addEventListener("click", () => { target -= step() * Number(b.dataset.dir); }));
  drag.addEventListener("mouseenter", () => { hovering = true; });
  drag.addEventListener("mouseleave", () => { hovering = false; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { drag.dataset.visible = e.isIntersecting ? "1" : "0"; }).observe(drag);
  }
  window.addEventListener("resize", () => { const old = setW; measure(); if (old) { x = target = -setW - ((-x - old) % old); } });
  measure();
  requestAnimationFrame(loop);
  window.addEventListener("load", measure);

  }

  /* ---------- Looping video preview when hovering any film ---------- */
  if (finePointer && !reduceMotion) {
    document.addEventListener("mouseover", (e) => {
      const m = e.target.closest(".slide-media, .film, .case-media");
      if (!m || m.querySelector("iframe") || document.querySelector(".drag.dragging")) return;
      const id = vimeoId(m.dataset.watch);
      const holder = m.querySelector(".media");
      if (!id || !holder) return;
      holder.appendChild(loopFrame(id));
      m.addEventListener("mouseleave", () => { const fr = m.querySelector("iframe"); if (fr) fr.remove(); }, { once: true });
    });
  }

  /* ---------- 12. Context-aware custom cursor ---------- */
  const cursor = $("#cursor");
  const label = $("#cursorLabel");
  const LABELS = { play: "Play", drag: "Drag", view: "View" };
  let cx = -100, cy = -100, tx = -100, ty = -100, hoverState = null, forced = null;
  function cursorState(s) { forced = s; paintCursor(); }
  function paintCursor() {
    const s = forced || hoverState;
    cursor.className = "cursor" + (s ? " is-" + s : "");
    label.textContent = forced === "dragging" ? "" : (LABELS[s] || "");
  }
  if (finePointer && !reduceMotion) {
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      // the password screen keeps the normal cursor
      root.classList.toggle("has-cursor", !root.classList.contains("tc-locked") && !$("#lightbox").classList.contains("open"));
    });
    document.addEventListener("mouseover", (e) => {
      const ctx = e.target.closest("[data-cursor]");
      if (ctx) hoverState = ctx.dataset.cursor;
      else if (e.target.closest("a, button, [role=button], input, label")) hoverState = "link";
      else hoverState = null;
      paintCursor();
    });
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));
    const follow = () => {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  }

  /* ---------- 14. Category switcher ---------- */
  const switcher = $("#switcher");
  const switchBtn = $("#switchBtn");
  const switchList = $("#switchList");
  const switchLabel = $("#switchLabel");
  let switchOpen = false;
  function setSwitch(open) {
    switchOpen = open;
    switchList.hidden = !open;
    switcher.classList.toggle("switch-open", open);
    switchBtn.setAttribute("aria-expanded", String(open));
  }
  const setLabel = (text) => {
    if (switchLabel.dataset.text === text) return;
    switchLabel.dataset.text = text;
    switchLabel.setAttribute("aria-label", text);
    switchLabel.replaceChildren(splitInto({ textContent: text }, "rc").frag);
    $$("a", switchList).forEach((a) => a.classList.toggle("current", a.textContent === text));
  };
  setLabel(document.body.dataset.page || "Work");
  switchBtn.addEventListener("click", () => setSwitch(!switchOpen));
  document.addEventListener("click", (e) => { if (switchOpen && !switcher.contains(e.target)) setSwitch(false); });

  /* ---------- Logo + switcher appear once the hero has scrolled away ---------- */
  const logo = $("#logo");
  const hero = $("#hero");
  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver(([e]) => {
      logo.classList.toggle("show", !e.isIntersecting);
      switcher.classList.toggle("show", !e.isIntersecting);
    }, { rootMargin: `-${HEADER}px 0px 0px 0px` }).observe(hero);
  } else {
    logo.classList.add("show");
    switcher.classList.add("show");
  }

  /* ---------- Project popup: the film plus its details ---------- */
  const box = $("#lightbox");
  const player = $(".player", box);
  const info = $("#modalInfo");
  const nav = $("#modalNav");
  let lastFocus = null;
  let openIndex = -1;
  const filmTitle = (id) => { const f = allFilms.find((x) => vimeoId(x.watch) === id); return f ? f.title : ""; };

  const renderInfo = (id) => {
    const p = PROJECTS[id];
    openIndex = p ? p.index : -1;
    if (!p) {
      const t = filmTitle(id) || (id === vimeoId(M.reel) ? "KC Brown reel" : "");
      info.innerHTML = t ? `<h2 class="m-title">${esc(t)}</h2>` : "";
    } else {
      let html = `<span class="tag ${p.index >= 0 ? "navy" : "orange"}">${esc(p.tag)}</span>`;
      html += `<h2 class="m-title">${esc(p.title)}</h2>`;
      if (p.client) html += `<p class="m-client">${esc(p.client)}</p>`;
      const rows = [];
      if (p.role) rows.push(["KC’s role", p.role]);
      (p.facts || []).forEach((f) => rows.push(f));
      if (rows.length) html += `<dl class="m-facts">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
      (p.text || []).forEach((t) => { html += `<p class="m-text">${esc(t)}</p>`; });
      html += resultsHTML(p);
      info.innerHTML = html;
    }
    nav.hidden = openIndex < 0;
    if (openIndex >= 0) {
      const count = P.campaigns.length;
      $(".m-count", nav).textContent = `${String(openIndex + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
    }
    info.parentElement.scrollTop = 0;
  };

  const loadFilm = (id) => {
    const frame = document.createElement("iframe");
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.title = (PROJECTS[id] && PROJECTS[id].title) || filmTitle(id) || "Film";
    frame.src = `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`;
    player.replaceChildren(frame);
    renderInfo(id);
  };

  function openFilm(url) {
    const id = vimeoId(url || M.reel);
    if (!id) return;
    lastFocus = document.activeElement;
    loadFilm(id);
    box.classList.add("open");
    root.classList.remove("has-cursor");
    lockScroll(true);
    $(".close", box).focus();
  }
  const stepFilm = (dir) => {
    if (openIndex < 0) return;
    const n = P.campaigns.length;
    loadFilm(vimeoId(P.campaigns[(openIndex + dir + n) % n].watch));
  };
  const closeFilm = () => {
    box.classList.remove("open");
    player.replaceChildren();
    lockScroll(false);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-watch]");
    if (t && !e.defaultPrevented) { e.preventDefault(); openFilm(t.dataset.watch); }
  });
  $(".close", box).addEventListener("click", closeFilm);
  $$("[data-step]", nav).forEach((b) => b.addEventListener("click", () => stepFilm(Number(b.dataset.step))));
  box.addEventListener("click", (e) => { if (e.target === box) closeFilm(); });
  document.addEventListener("keydown", (e) => {
    if (box.classList.contains("open")) {
      if (e.key === "Escape") closeFilm();
      else if (e.key === "ArrowRight" && openIndex >= 0) stepFilm(1);
      else if (e.key === "ArrowLeft" && openIndex >= 0) stepFilm(-1);
      else if (e.key === "Tab") {
        // keep keyboard focus inside the popup
        const f = $$("button, a[href], iframe", box).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key !== "Escape") return;
    if (menuOpen) { setMenu(false); menuBtn.focus(); }
    else if (switchOpen) { setSwitch(false); switchBtn.focus(); }
  });

  /* ---------- Split text on every [data-roll], then load media ---------- */
  $$("[data-roll]").forEach(makeRoll);
  fillMedia(document);
  $$("[data-loop]").forEach((b) => { if (!reduceMotion) { const id = vimeoId(lookup(b.dataset.loop)); if (id) b.appendChild(loopFrame(id)); } });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
