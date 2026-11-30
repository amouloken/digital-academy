/* =========================================================
   Digital Academy — logique commune (version de démonstration)
   Les données sont stockées dans le navigateur (localStorage).
   En production : API + base de données, envoi réel des SMS,
   prestataire de paiement (Orange Money, MTN MoMo, carte).
   ========================================================= */
(function () {
  const C = window.DA_CONFIG;
  const KEY = "da_db_v1";
  const JOUR = 86400000;

  /* ---------- Base de données locale ---------- */
  function load() {
    let db = null;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!db || db.version !== window.DA_SEED.version) {
      db = JSON.parse(JSON.stringify(window.DA_SEED));
      save(db);
    }
    return db;
  }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  let db = load();
  function commit() { save(db); }
  function reset() { localStorage.removeItem(KEY); localStorage.removeItem("da_session"); location.href = "index.html"; }

  /* ---------- Utilitaires ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const prix = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ") + " " + C.devise;
  const date = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const dateHeure = (t) => new Date(t).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const param = (k) => new URLSearchParams(location.search).get(k);
  const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 8);
  const telFormat = (t) => {
    const p = (C.pays || []).map((x) => x.code).sort((a, b) => b.length - a.length).find((c) => t.startsWith(c));
    if (!p) return t;
    const r = t.slice(p.length);
    const debut = r.length % 2 ? r.slice(0, 1) + " " : "";
    return p + " " + debut + (r.slice(debut ? 1 : 0).match(/\d{2}/g) || []).join(" ");
  };
  const mmss = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  function toast(msg, type) {
    let box = $("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast " + (type || "");
    t.innerHTML = msg;
    box.appendChild(t);
    setTimeout(() => t.classList.add("out"), type === "sms" ? 9000 : 4000);
    setTimeout(() => t.remove(), type === "sms" ? 9600 : 4600);
  }

  /* ---------- SMS (simulés) ---------- */
  function envoyerSMS(tel, texte) {
    db.sms.unshift({ id: uid("sms"), tel, texte, date: Date.now() });
    commit();
    toast(`<strong>📱 SMS simulé vers ${esc(telFormat(tel))}</strong><br>${esc(texte)}`, "sms");
  }

  /* ---------- Session et rôles ---------- */
  function moi() {
    const id = localStorage.getItem("da_session");
    return db.utilisateurs.find((u) => u.id === id) || null;
  }
  function connecter(user) { localStorage.setItem("da_session", user.id); }
  function deconnecter() { localStorage.removeItem("da_session"); location.href = "index.html"; }
  function trouverParTel(tel) { return db.utilisateurs.find((u) => u.tel === tel) || null; }
  function creerEleve(tel) {
    const u = { id: uid("u"), tel, nom: "", role: "eleve", creeLe: Date.now() };
    db.utilisateurs.push(u); commit(); return u;
  }
  const ROLES = { admin: "Administrateur", formateur: "Formateur", support: "Support", eleve: "Élève" };
  function exigerRole(roles) {
    const u = moi();
    if (!u) { location.href = "connexion.html?retour=" + encodeURIComponent(location.pathname.split("/").pop() + location.search); return null; }
    if (!roles.includes(u.role)) { document.body.innerHTML = '<div class="container page"><div class="card"><h1>Accès réservé</h1><p>Cette page est réservée aux rôles : ' + roles.map((r) => ROLES[r]).join(", ") + '.</p><a class="btn" href="index.html">Retour à l\'accueil</a></div></div>'; return null; }
    return u;
  }

  /* ---------- Abonnements ---------- */
  function abonnement(userId) {
    const list = db.abonnements.filter((a) => a.user === userId).sort((a, b) => b.debut - a.debut);
    return list[0] || null;
  }
  function estActif(a) { return !!a && (a.fin === null || a.fin > Date.now()); }
  function abonne(userId) { return estActif(abonnement(userId)); }
  function plan(id) { return C.abonnements.find((p) => p.id === id); }
  function activerAbonnement(userId, planId) {
    const p = plan(planId);
    const actuel = abonnement(userId);
    // Un renouvellement avant échéance s'ajoute à la période restante.
    const depart = estActif(actuel) && actuel.fin ? actuel.fin : Date.now();
    const a = { user: userId, plan: planId, debut: Date.now(), fin: p.jours === null ? null : depart + p.jours * JOUR };
    db.abonnements.push(a); commit();
    return a;
  }
  // Rappel SMS avant l'échéance : l'élève décide lui-même de renouveler.
  function verifierRappels() {
    const u = moi();
    if (!u) return;
    const a = abonnement(u.id);
    if (!a || a.fin === null) return;
    const reste = a.fin - Date.now();
    const cle = "rappel-" + a.fin;
    if (a[cle]) return;
    if (reste > 0 && reste < C.rappelJoursAvant * JOUR) {
      a[cle] = true; commit();
      envoyerSMS(u.tel, `${C.nom} : votre abonnement se termine le ${date(a.fin)}. Renouvelez quand vous voulez sur le site ; votre progression est conservée.`);
    } else if (reste <= 0 && reste > -30 * JOUR) {
      a[cle] = true; commit();
      envoyerSMS(u.tel, `${C.nom} : votre abonnement est terminé. Renouvelez pour retrouver toutes les vidéos ; votre progression est conservée.`);
    }
  }

  /* ---------- Formations et accès ---------- */
  const formationsPubliees = () => db.formations.filter((f) => f.statut === "publie");
  const formation = (id) => db.formations.find((f) => f.id === id);
  const toutesLecons = (f) => f.modules.flatMap((m) => m.lecons.map((l) => Object.assign({ module: m }, l)));
  const categorie = (id) => db.categories.find((c) => c.id === id) || { nom: id, icone: "•" };
  const dureeTotale = (f) => toutesLecons(f).reduce((s, l) => s + (l.duree || 0), 0);

  // Que peut faire l'utilisateur courant sur cette leçon ?
  function droits(f, lecon) {
    const u = moi();
    const staff = u && (u.role === "admin" || u.role === "support" || (u.role === "formateur" && f.formateur === u.id));
    const video = staff || f.gratuit || lecon.essai || (u && abonne(u.id));
    const ressources = video && (!!u || C.accesGratuitSansCompte === "complet" || !f.gratuit);
    return {
      video,
      texte: video,
      fichiers: ressources,
      quiz: ressources,
      progression: video && !!u,
      questions: video && !!u,
      raison: video ? null : (u ? "abonnement" : "abonnement-compte")
    };
  }
  function progressionDe(userId) { return (db.progression[userId] = db.progression[userId] || {}); }
  function avancement(userId, f) {
    const p = progressionDe(userId);
    const ls = toutesLecons(f);
    const finies = ls.filter((l) => p[l.id] && p[l.id].fini).length;
    return { finies, total: ls.length, pct: ls.length ? Math.round((finies / ls.length) * 100) : 0 };
  }
  function suivisParFormation() {
    const res = {};
    db.formations.forEach((f) => {
      const ids = new Set(toutesLecons(f).map((l) => l.id));
      res[f.id] = Object.values(db.progression).filter((p) => Object.keys(p).some((k) => ids.has(k))).length;
    });
    return res;
  }

  /* ---------- Couverture des formations ---------- */
  function couverture(f) {
    if (f.image) return `<img class="cover-img" src="${esc(f.image)}" alt="">`;
    const [a, b] = f.couleur || ["#1d4ed8", "#38bdf8"];
    const cat = categorie(f.categorie);
    return `<div class="cover-gen" style="background:linear-gradient(135deg,${a},${b})"><span class="cover-ico">${esc(cat.icone)}</span><span class="cover-title">${esc(f.titre)}</span></div>`;
  }
  function carteFormation(f) {
    const u = moi();
    const av = u ? avancement(u.id, f) : null;
    return `<a class="course-card" href="formation.html?id=${encodeURIComponent(f.id)}">
      <div class="course-cover">${couverture(f)}<span class="badge ${f.gratuit ? "badge-free" : "badge-sub"}">${f.gratuit ? "Gratuite" : "Abonnés"}</span></div>
      <div class="course-body">
        <span class="course-cat">${esc(categorie(f.categorie).nom)} · ${esc(f.niveau)}</span>
        <h3>${esc(f.titre)}</h3>
        <p>${esc(f.resume)}</p>
        <div class="course-meta"><span>${f.modules.length} modules</span><span>${toutesLecons(f).length} leçons</span><span>${Math.round(dureeTotale(f) / 6) / 10} h</span></div>
        ${av && av.finies ? `<div class="progress"><div style="width:${av.pct}%"></div></div><small class="muted">${av.pct} % terminé</small>` : ""}
      </div></a>`;
  }

  /* ---------- En-tête et pied de page ---------- */
  const LOGO = `<img class="logo-mark" src="assets/logo-mark.jpg" alt="" width="36" height="36">`;
  function entete() {
    const u = moi();
    const liens = [`<a href="catalogue.html">Catalogue</a>`, `<a href="abonnement.html">Abonnements</a>`];
    if (u && u.role === "formateur") liens.push(`<a href="formateur.html">Espace formateur</a>`);
    if (u && (u.role === "admin" || u.role === "support")) liens.push(`<a href="admin.html">Tableau de bord</a>`);
    const compte = u
      ? `<a class="btn btn-small btn-ghost" href="compte.html">Mon compte</a>`
      : `<a class="btn btn-small" href="connexion.html">Se connecter</a>`;
    const h = document.createElement("header");
    h.className = "site-header";
    h.innerHTML = `<div class="container">
      <a class="logo" href="index.html">${LOGO}<span>Digital <b>Academy</b></span></a>
      <button class="burger" aria-label="Menu" onclick="document.body.classList.toggle('menu-open')">☰</button>
      <nav class="nav">${liens.join("")}${compte}</nav></div>`;
    document.body.prepend(h);
    const f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML = `<div class="container footer-grid">
      <div><a class="logo" href="index.html">${LOGO}<span>Digital <b>Academy</b></span></a><p class="muted">Formations vidéo en ligne, accessibles sur téléphone et ordinateur.</p></div>
      <div><strong>Plateforme</strong><a href="catalogue.html">Catalogue</a><a href="abonnement.html">Abonnements</a><a href="connexion.html">Connexion par SMS</a></div>
      <div><strong>Équipe</strong><a href="formateur.html">Espace formateur</a><a href="admin.html">Tableau de bord</a><a href="demo.html">Comptes de démonstration</a></div>
      <div><strong>Paiement</strong><span class="pay-chips">${C.paiements.map((p) => `<span class="chip" style="--c:${p.couleur}">${esc(p.nom)}</span>`).join("")}</span></div>
    </div>
    <div class="container footer-bottom"><span>© ${new Date().getFullYear()} ${esc(C.nom)} — version de démonstration</span><button class="linklike" onclick="DA.reset()">Réinitialiser la démo</button></div>`;
    document.body.appendChild(f);
  }

  window.DA = {
    C, JOUR, get db() { return db; }, commit, reset,
    $, $$, esc, prix, date, dateHeure, param, uid, telFormat, mmss, toast,
    envoyerSMS, moi, connecter, deconnecter, trouverParTel, creerEleve, ROLES, exigerRole,
    abonnement, estActif, abonne, plan, activerAbonnement, verifierRappels,
    formationsPubliees, formation, toutesLecons, categorie, dureeTotale, droits, progressionDe, avancement, suivisParFormation,
    couverture, carteFormation, entete, LOGO
  };

  document.addEventListener("DOMContentLoaded", () => {
    entete();
    verifierRappels();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  });
})();
