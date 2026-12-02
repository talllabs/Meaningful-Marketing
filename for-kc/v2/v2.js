/* KC Brown v2. Photos and films come from /for-kc/media.js (window.KC_MEDIA).
   1. Logo: hidden until the hero scrolls away
   2. Photos, film stills and looping films
   3. Film grids (Stories, Silly Stuff, Product)
   4. Film player (lightbox)
   5. Scroll reveal */
(() => {
  const M = window.KC_MEDIA || {};
  const vimeoId = (url) => ((url || "").match(/vimeo\.com\/(?:video\/)?(\d+)/) || [])[1];
  const lookup = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), M);

  /* ---------- 1. Logo appears once the hero has scrolled away ---------- */
  const logo = document.getElementById("logo");
  const hero = document.getElementById("hero");
  if (logo && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => logo.classList.toggle("show", !e.isIntersecting),
      { rootMargin: "-74px 0px 0px 0px" }).observe(hero);
  } else if (logo) {
    logo.classList.add("show");
  }

  /* ---------- 2. Photos, stills and looping films ---------- */
  const addImage = (box, src, fallback) => {
    if (!src) return;
    const img = new Image();
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => { if (fallback) { img.onerror = null; img.src = fallback; } };
    img.src = src;
    box.prepend(img);
  };

  const stills = {};
  const vimeoStill = (id) =>
    (stills[id] ||= fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent("https://vimeo.com/" + id)}&width=1280`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d && d.thumbnail_url) || null)
      .catch(() => null));

  const fill = (root) => {
    root.querySelectorAll("[data-media]").forEach((box) => {
      const key = box.dataset.media;
      addImage(box, lookup(key), M.backups && M.backups[key]);
    });
    root.querySelectorAll("[data-vimeo]").forEach((box) => {
      vimeoStill(box.dataset.vimeo).then((src) => addImage(box, src));
    });
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startLoop = (box) => {
    const id = vimeoId(lookup(box.dataset.loop));
    if (!id || reduceMotion) return;
    const frame = document.createElement("iframe");
    frame.title = "";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.allow = "autoplay; fullscreen";
    frame.src = `https://player.vimeo.com/video/${id}?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1`;
    frame.addEventListener("load", () => setTimeout(() => frame.classList.add("on"), 700));
    box.appendChild(frame);
  };

  /* ---------- 3. Film grids ---------- */
  const allFilms = [...(M.featured || []), ...(M.more || [])];
  const byTitle = (title) => allFilms.find((f) => f.title === title);
  const GRIDS = {
    stories: ["Every Little Color", "Magic Bus", "Clare V", "Stand For Tomorrow", "Roll N Peace",
      "South Shore Drill Team - Jashon", "Rodney Lucas for TRVL LITE", "Your Next Big Step"],
    silly: ["Animal Act", "Spaceboy vs The House Warden", "Corporate International Incorporated",
      "Pit Stop", "Shoe Box Office", "TOMS Holiday Cheer"],
    product: ["Apple Watch Band", "Virtual Try On", "TRVL LITE", "The Venice Collection",
      "Spring/Summer '17", "SideChef - Step Into The Kitchen"]
  };

  document.querySelectorAll("[data-films]").forEach((grid) => {
    (GRIDS[grid.dataset.films] || []).map(byTitle).filter(Boolean).forEach((film) => {
      const id = vimeoId(film.watch);
      const card = document.createElement("article");
      card.className = "film-card reveal";
      card.innerHTML =
        `<button class="film" type="button" aria-label="Play ${film.title}">` +
        `<div class="media" data-vimeo="${id}"></div><span class="play ghost"></span></button>` +
        `<h3></h3>`;
      card.querySelector("h3").textContent = film.title;
      card.querySelector(".film").dataset.watch = film.watch;
      grid.appendChild(card);
    });
  });

  fill(document);
  document.querySelectorAll("[data-loop]").forEach(startLoop);

  /* ---------- 4. Film player ---------- */
  const box = document.getElementById("lightbox");
  const player = box.querySelector(".player");
  let lastFocus = null;

  const open = (url) => {
    const id = vimeoId(url || M.reel);
    if (!id) return;
    lastFocus = document.activeElement;
    const frame = document.createElement("iframe");
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.src = `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`;
    player.replaceChildren(frame);
    box.classList.add("open");
    document.body.style.overflow = "hidden";
    box.querySelector(".close").focus();
  };
  const close = () => {
    box.classList.remove("open");
    player.replaceChildren();
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-watch]");
    if (trigger) { e.preventDefault(); open(trigger.dataset.watch); }
  });
  box.querySelector(".close").addEventListener("click", close);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("open")) close(); });

  /* ---------- 5. Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
