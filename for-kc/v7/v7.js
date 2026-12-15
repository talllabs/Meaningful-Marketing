/* KC Brown v7: KC & Ken.
   Films come from /for-kc/media.js, project words from /for-kc/v3/projects.js.
   The lists below decide which films show on each side (match the film title). */
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vimeoId = (url) => (String(url).match(/vimeo\.com\/(\d+)/) || [])[1];

  /* ---------- What shows where ---------- */
  const KC_PRODUCT = ["Apple Watch Band", "Virtual Try On", "TRVL LITE", "Spring/Summer '17", "SideChef - Step Into The Kitchen"];
  const KC_STORIES = ["Every Little Color", "South Shore Drill Team", "South Shore Drill Team - Jashon", "Rodney Lucas for TRVL LITE", "Roll N Peace", "Your Next Big Step"];
  // Ken's wall: the film, a handwritten note, and a sticker. Rewrite the notes in Ken's voice.
  const KEN_WALL = [
    ["Camp TOMS", "No budget. No cast. Top secret.", "Fave!"],
    ["Animal Act", "Exhibit A.", "LOL"],
    ["Spaceboy vs The House Warden", "An epic. Sort of.", "Sci-fi!"],
    ["Corporate International Incorporated", "Very serious business.", "Ha"],
    ["Pit Stop", "Pit crew, assemble.", "Vroom"],
    ["Shoe Box Office", "A box office smash.", "Hit!"],
    ["TOMS Holiday Cheer", "’Tis the season.", "Ho ho"],
    ["James Petry - TOMS MoBro", "Mustache energy.", "Mo!"]
  ];
  // Metric slots shown on a campaign until KC adds real numbers in projects.js (results: [...])
  const METRIC_SLOTS = [["Views", "—"], ["Engagement", "—"], ["Sales or sign-ups", "—"]];

  const M = window.KC_MEDIA || { featured: [], more: [] };
  const P = window.KC_PROJECTS || { campaigns: [], others: [] };
  const FILMS = [...(M.featured || []), ...(M.more || [])];
  const film = (title) => FILMS.find((f) => f.title === title);
  const WORDS = {};
  [...P.campaigns, ...(P.others || [])].forEach((p) => { WORDS[vimeoId(p.watch)] = p; });

  /* ---------- Film stills from Vimeo ---------- */
  const stills = {};
  const loadStill = (el) => {
    const id = el.dataset.still;
    if (!id) return;
    (stills[id] ||= fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent("https://vimeo.com/" + id)}&width=1280`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.thumbnail_url) || "")
      .catch(() => ""))
      .then((src) => { if (src) el.style.backgroundImage = `url("${src}")`; });
  };

  /* ---------- KC: campaign cases ---------- */
  const resultsHTML = (p) => {
    const real = p.results && p.results.length;
    const rows = real ? p.results : METRIC_SLOTS;
    return `<div class="c-results"${real ? "" : ' title="Metrics to come"'}>` +
      rows.map(([label, value]) => `<div class="c-stat${real ? "" : " is-todo"}"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("") + "</div>";
  };
  const groups = { campaigns: [], product: [], stories: [], ken: [] };
  const casesWrap = $("[data-kc-cases]");
  P.campaigns.forEach((p, i) => {
    const num = String(i + 1).padStart(2, "0");
    const item = { ...p, tag: "Campaign " + num };
    groups.campaigns.push(item);
    if (!casesWrap) return;
    const row = document.createElement("article");
    row.className = "c-case";
    row.innerHTML =
      `<button class="c-film" type="button" data-group="campaigns" data-i="${i}" aria-label="Play ${esc(p.title)}">` +
      `<span class="still" data-still="${vimeoId(p.watch)}"></span><span class="c-film-num">${num}</span><span class="c-play">Watch the film</span></button>` +
      `<div class="c-copy"><span class="c-tag">Campaign ${num}</span><h3>${esc(p.title)}</h3>` +
      (p.client ? `<p class="c-client">${esc(p.client)}</p>` : "") +
      `<dl class="c-facts">` +
      `<div><dt>The brief</dt><dd>${(p.text || []).map(esc).join("<br><br>")}</dd></div>` +
      (p.role ? `<div><dt>My role</dt><dd>${esc(p.role)}</dd></div>` : "") +
      (p.facts || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("") +
      `</dl>${resultsHTML(p)}` +
      `<button class="c-watch" type="button" data-group="campaigns" data-i="${i}">Watch the film <svg><use href="#arrow"/></svg></button></div>`;
    casesWrap.appendChild(row);
  });

  /* ---------- KC: product + story grids ---------- */
  const fillGrid = (name, titles) => {
    const grid = $(`[data-kc-grid="${name}"]`);
    titles.map(film).filter(Boolean).forEach((f) => {
      const words = WORDS[vimeoId(f.watch)] || {};
      const i = groups[name].push({ title: f.title, watch: f.watch, ...words, tag: name === "product" ? "Product film" : "Brand story" }) - 1;
      if (!grid) return;
      const card = document.createElement("article");
      card.className = "c-card";
      card.innerHTML =
        `<button class="c-film" type="button" data-group="${name}" data-i="${i}" aria-label="Play ${esc(f.title)}">` +
        `<span class="still" data-still="${vimeoId(f.watch)}"></span><span class="c-play">Play</span></button><h3>${esc(f.title)}</h3>`;
      grid.appendChild(card);
    });
  };
  fillGrid("product", KC_PRODUCT);
  fillGrid("stories", KC_STORIES);

  /* ---------- Ken: the polaroid wall ---------- */
  const wall = $("[data-ken-wall]");
  KEN_WALL.forEach(([title, note, sticker]) => {
    const f = film(title);
    if (!f) return;
    const words = WORDS[vimeoId(f.watch)] || {};
    const i = groups.ken.push({ title: words.title || f.title, watch: f.watch, note, tag: sticker }) - 1;
    if (!wall) return;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "k-card";
    card.dataset.group = "ken";
    card.dataset.i = i;
    card.setAttribute("aria-label", "Play " + (words.title || f.title));
    card.innerHTML =
      `<span class="k-sticker" aria-hidden="true">${esc(sticker)}</span>` +
      `<span class="k-still" data-still="${vimeoId(f.watch)}"></span>` +
      `<span class="k-cap">${esc(words.title || f.title)}</span><span class="k-note">${esc(note)}</span>`;
    wall.appendChild(card);
  });
  if (wall) {
    // a slot for the home movies KC mentioned
    const slot = document.createElement("div");
    slot.className = "k-card k-slot";
    slot.innerHTML = `<span class="k-still k-still-empty"><span>🎬</span></span><span class="k-cap">Kid chaos</span><span class="k-note">Home movies coming soon.</span>`;
    wall.appendChild(slot);
  }
  const tape = $(".k-tape-track");
  if (tape) {
    const words = ["Silly", "✦", "Goofy", "✦", "Weird", "✦", "Made for fun", "✦", "Ken was here", "✦"];
    const run = words.map((w) => `<span>${w}</span>`).join("");
    tape.innerHTML = run + run + run + run;
  }

  // stills load as they come near the screen
  const stillEls = $$("[data-still]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { loadStill(e.target); io.unobserve(e.target); }
    }), { rootMargin: "400px" });
    stillEls.forEach((el) => io.observe(el));
  } else stillEls.forEach(loadStill);

  /* ---------- Parallax photos (KC side) ---------- */
  const para = $$("[data-parallax]");
  if (para.length && !reduceMotion) {
    let ticking = false;
    const move = () => {
      ticking = false;
      const vh = innerHeight;
      para.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.height || r.bottom < 0 || r.top > vh) return; // hidden side, or off screen
        const progress = (r.top + r.height / 2 - vh / 2) / (vh + r.height); // about -0.5 to 0.5
        const speed = Number(el.dataset.speed) || 0.2;
        el.firstElementChild.style.transform = `translate3d(0, ${(-progress * speed * r.height).toFixed(1)}px, 0)`;
      });
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    document.addEventListener("v7:side", ask);
    move();
  }

  /* ---------- Googly eyes follow the mouse ---------- */
  const eyes = $$(".eyes");
  if (eyes.length) {
    const tracks = matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion;
    if (!tracks) eyes.forEach((e) => { if (!reduceMotion) e.classList.add("is-idle"); });
    else {
      let mx = 0, my = 0, queued = false;
      const look = () => {
        queued = false;
        $$(".eyes i").forEach((eye) => {
          const r = eye.getBoundingClientRect();
          if (!r.width) return;
          const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
          const max = r.width / 2 - 8, d = Math.hypot(dx, dy) || 1, k = Math.min(max, d / 12) / d;
          eye.style.setProperty("--ex", (dx * k).toFixed(1) + "px");
          eye.style.setProperty("--ey", (dy * k).toFixed(1) + "px");
        });
      };
      addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; if (!queued) { queued = true; requestAnimationFrame(look); } }, { passive: true });
    }
  }

  /* ---------- Switching sides ---------- */
  const wipe = $("#wipe");
  const status = $("#sideStatus");
  const save = (side) => {
    try { localStorage.setItem("kc-v7-side", side); } catch (e) {}
    history.replaceState(null, "", "#" + side);
  };
  const syncButtons = () => $$(".flip-opt").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pick === root.dataset.side)));
  const apply = (side) => {
    root.dataset.side = side;
    syncButtons();
    status.textContent = side === "ken" ? "Now showing Ken, the silly side." : "Now showing KC, the campaign side.";
    window.scrollTo({ top: 0, behavior: "instant" });
    document.dispatchEvent(new Event("v7:side"));
  };

  const confetti = (x, y) => {
    if (reduceMotion) return;
    const colors = ["#ffd23f", "#8ec5de", "#F6F1EB", "#13243f", "#e4643b"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.style.background = colors[i % colors.length];
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 420;
      const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 260;
      c.animate([
        { transform: `translate(${x}px, ${y}px) rotate(0)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + dy + 700}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }
      ], { duration: 1400 + Math.random() * 900, easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = () => c.remove();
    }
  };

  let switching = false;
  const setSide = (side, from) => {
    if (switching || side === root.dataset.side) return;
    save(side);
    const r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : 40;
    if (reduceMotion || !wipe) { apply(side); return; }
    switching = true;
    wipe.style.setProperty("--wx", x + "px");
    wipe.style.setProperty("--wy", y + "px");
    wipe.className = "wipe to-" + side;
    $(".wipe-word", wipe).textContent = side === "ken" ? "Ken!" : "KC.";
    requestAnimationFrame(() => requestAnimationFrame(() => wipe.classList.add("is-in")));
    setTimeout(() => {
      apply(side);
      wipe.classList.add("is-out");
      if (side === "ken") confetti(innerWidth / 2, innerHeight * 0.45);
      setTimeout(() => { wipe.className = "wipe"; switching = false; }, 500);
    }, 800);
  };

  /* ---------- The split screen (first visit) ---------- */
  const split = $("#split");
  const closeSplit = (side, from) => {
    save(side);
    apply(side);
    split.classList.add("is-gone");
    root.classList.add("v7-split-leaving");
    if (side === "ken") {
      const r = from.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2);
    }
    setTimeout(() => { root.classList.add("v7-picked"); root.classList.remove("v7-split-leaving"); }, reduceMotion ? 0 : 900);
  };

  document.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    if (!pick) return;
    if (pick.closest("#split")) closeSplit(pick.dataset.pick, pick);
    else setSide(pick.dataset.pick, pick);
  });
  window.addEventListener("hashchange", () => {
    let m = (location.hash.match(/^#(kc|casey|ken)$/) || [])[1];
    if (m === "casey") m = "kc";
    if (m && m !== root.dataset.side) setSide(m);
  });
  syncButtons();

  /* ---------- Project popup ---------- */
  const pop = $("#pop");
  const filmBox = $(".pop-film", pop);
  const info = $(".pop-info", pop);
  const count = $(".pop-count", pop);
  let list = [], at = 0, lastFocus = null;
  const render = () => {
    const p = list[at];
    const id = vimeoId(p.watch);
    filmBox.innerHTML = `<iframe src="https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0&dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(p.title)}"></iframe>`;
    let html = `<span class="c-tag">${esc(p.tag || "")}</span><h2>${esc(p.title)}</h2>`;
    if (p.client) html += `<p class="c-client">${esc(p.client)}</p>`;
    if (p.note) html += `<p class="k-note">${esc(p.note)}</p>`;
    if (p.text && p.text.length) html += p.text.map((t) => `<p>${esc(t)}</p>`).join("");
    if (p.role) html += `<dl class="c-facts"><div><dt>My role</dt><dd>${esc(p.role)}</dd></div></dl>`;
    if (list === groups.campaigns) html += resultsHTML(p);
    info.innerHTML = html;
    info.parentElement.scrollTop = 0;
    count.textContent = String(at + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
  };
  const open = (group, i) => {
    list = groups[group] || [];
    if (!list[i]) return;
    at = i;
    lastFocus = document.activeElement;
    render();
    pop.hidden = false;
    requestAnimationFrame(() => pop.classList.add("is-shown"));
    document.body.style.overflow = "hidden";
    $(".pop-close", pop).focus();
  };
  const close = () => {
    pop.classList.remove("is-shown");
    filmBox.innerHTML = "";
    document.body.style.overflow = "";
    setTimeout(() => { pop.hidden = true; }, reduceMotion ? 0 : 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  const step = (d) => { at = (at + d + list.length) % list.length; render(); };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-group]");
    if (t && !pop.contains(t)) open(t.dataset.group, Number(t.dataset.i));
  });
  $(".pop-close", pop).addEventListener("click", close);
  $$("[data-step]", pop).forEach((b) => b.addEventListener("click", () => step(Number(b.dataset.step))));
  pop.addEventListener("click", (e) => { if (e.target === pop) close(); });
  document.addEventListener("keydown", (e) => {
    if (pop.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Tab") {
      const f = $$("button, iframe", pop);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
