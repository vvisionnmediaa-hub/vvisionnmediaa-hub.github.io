(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover)").matches;

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Hero: vídeo atrás de vidro canelado (sliced mirror) ---------- */
  const canvas = document.querySelector(".hero__canvas");
  const video = document.querySelector(".hero__video");
  const poster = new Image();
  poster.src = video.poster;

  const ctx = canvas.getContext("2d");
  const ribShade = document.createElement("canvas");
  let W = 0, H = 0, ribs = 24, ribW = 0;
  let mouse = 0.5, mouseTarget = 0.5, heroVisible = true;

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
    W = canvas.width = Math.round(canvas.clientWidth * scale);
    H = canvas.height = Math.round(canvas.clientHeight * scale);
    ribs = Math.max(10, Math.round(canvas.clientWidth / 64));
    ribW = W / ribs;

    // sombreamento de uma nervura do vidro, desenhado uma vez
    ribShade.width = Math.ceil(ribW);
    ribShade.height = 1;
    const s = ribShade.getContext("2d");
    const g = s.createLinearGradient(0, 0, ribW, 0);
    g.addColorStop(0, "rgba(255,255,255,0.20)");
    g.addColorStop(0.18, "rgba(255,255,255,0.03)");
    g.addColorStop(0.7, "rgba(0,0,0,0.10)");
    g.addColorStop(0.94, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0.10)");
    s.fillStyle = g;
    s.fillRect(0, 0, ribW, 1);
    draw(performance.now());
  }

  function source() {
    if (video.readyState >= 2 && video.videoWidth) return [video, video.videoWidth, video.videoHeight];
    if (poster.complete && poster.naturalWidth) return [poster, poster.naturalWidth, poster.naturalHeight];
    return null;
  }

  function draw(t) {
    const src = source();
    if (!src || !W) return;
    const [el, vw, vhFull] = src;
    // usa só a parte de cima do quadro (a de baixo tem legendas)
    const vh = vhFull * 0.74;
    const canvasAspect = W / H;
    let sw = vw, sh = vh;
    if (vw / vh > canvasAspect) sw = vh * canvasAspect; else sh = vw / canvasAspect;
    const sx0 = (vw - sw) / 2, sy0 = (vh - sh) / 2;

    const time = reduceMotion ? 0 : t / 1000;
    const k = 1.9 + (mouse - 0.5) * 1.4; // quanto cada nervura "comprime" a imagem
    const srcRibW = (sw / ribs) * k;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < ribs; i++) {
      const dx = i * ribW;
      const wave = Math.sin(i * 0.55 + time * 0.6) * srcRibW * 0.25;
      let cx = sx0 + ((i + 0.5) / ribs) * sw + wave + (mouse - 0.5) * sw * 0.08;
      let sx = Math.min(Math.max(cx - srcRibW / 2, 0), vw - srcRibW);
      ctx.save();
      // cada nervura espelha o que está atrás dela
      ctx.translate(dx + ribW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(el, sx, sy0, srcRibW, sh, 0, 0, ribW + 1, H);
      ctx.restore();
      ctx.drawImage(ribShade, dx, 0, ribW + 1, H);
    }
  }

  let last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!heroVisible || t - last < 33) return; // ~30fps
    last = t;
    mouse += (mouseTarget - mouse) * 0.06;
    draw(t);
  }

  poster.onload = () => draw(0);
  video.addEventListener("loadeddata", () => draw(0));
  if (reduceMotion) {
    video.pause();
    video.removeAttribute("autoplay");
  } else {
    video.play().catch(() => {});
    requestAnimationFrame(loop);
  }
  addEventListener("resize", resize);
  resize();

  if (canHover && !reduceMotion) {
    document.querySelector(".hero").addEventListener("pointermove", (e) => {
      mouseTarget = e.clientX / innerWidth;
    });
  }
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (reduceMotion) return;
    heroVisible ? video.play().catch(() => {}) : video.pause();
  }).observe(canvas);

  /* ---------- Timecode ---------- */
  const tc = document.querySelector("[data-timecode]");
  const start = performance.now();
  const pad = (n) => String(n).padStart(2, "0");
  if (!reduceMotion) {
    setInterval(() => {
      const f = Math.floor(((performance.now() - start) / 1000) * 24);
      tc.textContent = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    }, 1000 / 24);
  }

  /* ---------- Revelar ao rolar ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Prévia em hover nos vídeos locais ---------- */
  if (canHover && !reduceMotion) {
    document.querySelectorAll("video[data-hover]").forEach((v) => {
      const card = v.closest(".card");
      card.addEventListener("mouseenter", () => { v.preload = "auto"; v.play().catch(() => {}); });
      card.addEventListener("mouseleave", () => v.pause());
    });
  }

  /* ---------- Cursor "Play" ---------- */
  const cursor = document.querySelector(".cursor");
  if (canHover) {
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; });
    (function follow() {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cursor.style.translate = `${cx}px ${cy}px`;
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll(".card").forEach((c) => {
      c.addEventListener("mouseenter", () => cursor.classList.add("is-on"));
      c.addEventListener("mouseleave", () => cursor.classList.remove("is-on"));
    });
  }

  /* ---------- Player ---------- */
  const dialog = document.querySelector(".player");
  const stage = dialog.querySelector(".player__stage");
  const title = dialog.querySelector(".player__title");

  function open(card) {
    const type = card.dataset.play;
    stage.innerHTML = "";
    dialog.classList.toggle("player--vertical", type === "instagram");
    title.textContent = card.dataset.title || "";
    let ext = null;

    if (type === "youtube") {
      const f = document.createElement("iframe");
      f.className = "yt";
      f.src = `https://www.youtube-nocookie.com/embed/${card.dataset.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      f.allowFullscreen = true;
      f.title = card.dataset.title;
      stage.append(f);
    } else if (type === "instagram") {
      const f = document.createElement("iframe");
      f.src = `https://www.instagram.com/reel/${card.dataset.id}/embed`;
      f.allow = "autoplay; encrypted-media; fullscreen";
      f.title = card.dataset.title;
      stage.append(f);
      ext = Object.assign(document.createElement("a"), {
        href: `https://www.instagram.com/reel/${card.dataset.id}/`,
        target: "_blank", rel: "noopener",
        className: "player__ext mono",
        textContent: "Abrir no Instagram ↗",
      });
    } else {
      const v = document.createElement("video");
      v.src = card.dataset.src;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      stage.append(v);
    }
    dialog.querySelector(".player__ext")?.remove();
    if (ext) dialog.append(ext);
    dialog.showModal();
    cursor.classList.remove("is-on");
  }

  function close() {
    dialog.close();
  }
  // o evento "close" chega depois; se outro vídeo já foi aberto, não apaga
  dialog.addEventListener("close", () => { if (!dialog.open) stage.innerHTML = ""; });
  dialog.querySelector(".player__close").addEventListener("click", close);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  document.querySelectorAll("[data-play]").forEach((c) => c.addEventListener("click", () => open(c)));
})();
