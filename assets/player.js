/* =========================================================
   Digital Academy — lecteur vidéo
   - qualité adaptée à la connexion (Auto) + choix manuel
   - sous-titres, vitesse de lecture, plein écran
   - reprise à la position enregistrée
   En production, les vidéos seront servies en streaming adaptatif (HLS)
   par l'hébergeur vidéo ; ici trois fichiers MP4 de démonstration.
   ========================================================= */
window.DAPlayer = function (el, opts) {
  const qualites = opts.qualites; // { 240: url, 480: url, 720: url }
  const niveaux = Object.keys(qualites).map(Number).sort((a, b) => a - b);
  const vitesses = [0.5, 0.75, 1, 1.25, 1.5, 2];
  let mode = localStorage.getItem("da_qualite") || "auto";
  let courante = null;
  let menu = null;

  el.classList.add("player");
  el.innerHTML = `
    <video playsinline preload="metadata" crossorigin="anonymous">
      ${(opts.sousTitres || []).map((s, i) => `<track kind="subtitles" src="${s.src}" srclang="${s.lang}" label="${s.label}" ${i === 0 && opts.stActifs ? "default" : ""}>`).join("")}
    </video>
    <span class="pl-info"></span>
    <button class="pl-big" aria-label="Lecture"><span>▶</span></button>
    <div class="pl-bar">
      <input class="pl-seek" type="range" min="0" max="1000" value="0" aria-label="Position">
      <div class="pl-controls">
        <button data-a="play" aria-label="Lecture/pause">▶</button>
        <button data-a="back" aria-label="Reculer de 10 secondes">↺10</button>
        <button data-a="fwd" aria-label="Avancer de 10 secondes">10↻</button>
        <span class="pl-time">0:00 / 0:00</span>
        <button data-a="cc" aria-label="Sous-titres">CC</button>
        <button data-a="speed" aria-label="Vitesse">1×</button>
        <button data-a="quality" aria-label="Qualité">⚙ Auto</button>
        <button data-a="fs" aria-label="Plein écran">⛶</button>
      </div>
    </div>`;
  const v = el.querySelector("video");
  const seek = el.querySelector(".pl-seek");
  const time = el.querySelector(".pl-time");
  const info = el.querySelector(".pl-info");
  const btn = (a) => el.querySelector(`[data-a=${a}]`);
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // Qualité automatique : débit estimé de la connexion
  function qualiteAuto() {
    const c = navigator.connection;
    if (c && c.saveData) return niveaux[0];
    if (c && typeof c.downlink === "number") {
      if (c.downlink < 0.8 || /2g/.test(c.effectiveType)) return niveaux[0];
      if (c.downlink < 2.5 || c.effectiveType === "3g") return niveaux[Math.min(1, niveaux.length - 1)];
    }
    return niveaux[niveaux.length - 1];
  }
  function appliquerQualite(q, garderPosition) {
    if (q === courante) return;
    const t = v.currentTime, enLecture = !v.paused, vitesse = v.playbackRate;
    courante = q;
    v.src = qualites[q];
    v.load();
    if (garderPosition) {
      v.addEventListener("loadedmetadata", function f() { v.removeEventListener("loadedmetadata", f); v.currentTime = t; v.playbackRate = vitesse; if (enLecture) v.play().catch(() => {}); });
    }
    majInfos();
  }
  function majInfos() {
    btn("quality").textContent = "⚙ " + (mode === "auto" ? `Auto (${courante}p)` : `${courante}p`);
    info.textContent = `${courante}p${mode === "auto" ? " · auto" : ""}${opts.horsLigne && opts.horsLigne() ? " · hors connexion" : ""}`;
  }
  function choisirInitiale() {
    const hl = opts.qualiteHorsLigne && opts.qualiteHorsLigne();
    if (hl && !navigator.onLine) return hl;
    return mode === "auto" ? qualiteAuto() : Number(mode);
  }

  // Si la vidéo saccade en mode Auto, on baisse la qualité.
  let attentes = 0;
  v.addEventListener("waiting", () => {
    if (mode !== "auto" || v.currentTime < 1) return;
    attentes++;
    const i = niveaux.indexOf(courante);
    if (attentes >= 2 && i > 0) { attentes = 0; appliquerQualite(niveaux[i - 1], true); }
  });
  if (navigator.connection) navigator.connection.addEventListener("change", () => { if (mode === "auto") appliquerQualite(qualiteAuto(), true); });

  function fermerMenu() { if (menu) { menu.parentNode.removeChild(menu); menu = null; } }
  function ouvrirMenu(titre, items, onPick) {
    const deja = menu && menu.dataset.t === titre;
    fermerMenu();
    if (deja) return;
    menu = document.createElement("div");
    menu.className = "pl-menu";
    menu.dataset.t = titre;
    menu.innerHTML = `<h4>${titre}</h4>` + items.map((it) => `<button data-v="${it.v}" class="${it.on ? "on" : ""}">${it.l}</button>`).join("");
    menu.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; onPick(b.dataset.v); fermerMenu(); });
    el.appendChild(menu);
  }

  function lecture() { if (v.paused) v.play().catch(() => {}); else v.pause(); }
  el.querySelector(".pl-big").addEventListener("click", lecture);
  v.addEventListener("click", lecture);
  el.querySelector(".pl-controls").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.a;
    if (a === "play") lecture();
    if (a === "back") v.currentTime = Math.max(0, v.currentTime - 10);
    if (a === "fwd") v.currentTime = Math.min(v.duration || 0, v.currentTime + 10);
    if (a === "fs") { if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); }
    if (a === "speed") ouvrirMenu("Vitesse", vitesses.map((s) => ({ v: s, l: s === 1 ? "Normale" : s + "×", on: v.playbackRate === s })), (s) => { v.playbackRate = Number(s); localStorage.setItem("da_vitesse", s); btn("speed").textContent = s + "×"; });
    if (a === "quality") ouvrirMenu("Qualité", [{ v: "auto", l: `Auto (selon la connexion)`, on: mode === "auto" }, ...niveaux.slice().reverse().map((q) => ({ v: q, l: q + "p" + (q >= 720 ? " HD" : ""), on: mode === String(q) }))], (q) => {
      mode = q; localStorage.setItem("da_qualite", q);
      appliquerQualite(q === "auto" ? qualiteAuto() : Number(q), true); majInfos();
    });
    if (a === "cc") {
      const tracks = Array.from(v.textTracks);
      const actif = tracks.findIndex((t) => t.mode === "showing");
      ouvrirMenu("Sous-titres", [{ v: -1, l: "Désactivés", on: actif === -1 }, ...tracks.map((t, i) => ({ v: i, l: t.label, on: i === actif }))], (i) => {
        tracks.forEach((t, j) => (t.mode = j === Number(i) ? "showing" : "disabled"));
        btn("cc").classList.toggle("on", Number(i) >= 0);
        localStorage.setItem("da_st", i);
      });
    }
  });
  seek.addEventListener("input", () => { if (v.duration) v.currentTime = (seek.value / 1000) * v.duration; });
  v.addEventListener("timeupdate", () => {
    if (v.duration) seek.value = (v.currentTime / v.duration) * 1000;
    time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
    if (opts.onProgress) opts.onProgress(v.currentTime, v.duration);
  });
  v.addEventListener("play", () => { el.classList.add("playing"); btn("play").textContent = "❚❚"; });
  v.addEventListener("pause", () => { el.classList.remove("playing"); btn("play").textContent = "▶"; if (opts.onPause) opts.onPause(v.currentTime); });
  v.addEventListener("ended", () => opts.onEnded && opts.onEnded());
  let idle;
  el.addEventListener("mousemove", () => { el.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => el.classList.add("idle"), 2500); });
  document.addEventListener("click", (e) => { if (menu && !el.contains(e.target)) fermerMenu(); });
  el.tabIndex = 0;
  el.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "k") { e.preventDefault(); lecture(); }
    if (e.key === "ArrowLeft") v.currentTime -= 5;
    if (e.key === "ArrowRight") v.currentTime += 5;
    if (e.key === "f") btn("fs").click();
  });

  // Réglages mémorisés
  const vit = Number(localStorage.getItem("da_vitesse") || 1);
  appliquerQualite(choisirInitiale(), false);
  v.addEventListener("loadedmetadata", function init() {
    v.removeEventListener("loadedmetadata", init);
    v.playbackRate = vit; btn("speed").textContent = vit + "×";
    const st = Number(localStorage.getItem("da_st") ?? -1);
    Array.from(v.textTracks).forEach((t, j) => (t.mode = j === st ? "showing" : "disabled"));
    btn("cc").classList.toggle("on", st >= 0);
    if (opts.depart) v.currentTime = opts.depart;
  });

  return {
    video: v,
    qualite: () => courante,
    aller(t) { v.currentTime = t; },
    majInfos
  };
};
