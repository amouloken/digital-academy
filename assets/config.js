/* =========================================================
   Digital Academy — réglages de la plateforme
   Modifiez ces valeurs pour changer le comportement du site.
   ========================================================= */
window.DA_CONFIG = {
  nom: "Digital Academy",

  // Décision n°1 du cahier des choix (choix B) :
  // "validation" = le formateur soumet son cours, l'équipe le publie ou demande une correction.
  // "direct"     = le formateur publie lui-même immédiatement.
  publication: "validation",

  // Décision n°2 du cahier des choix (choix A) :
  // "complet" = sans compte : vidéos, texte, fichiers et quiz des formations gratuites.
  // "limite"  = sans compte : vidéos et texte seulement.
  // Dans les deux cas, un compte gratuit (SMS) est demandé pour la progression et les questions.
  accesGratuitSansCompte: "complet",

  devise: "FCFA",

  // Cinq durées d'abonnement, accès à toutes les vidéos (prix indicatifs, à ajuster).
  abonnements: [
    { id: "semaine", nom: "1 semaine", jours: 7,    prix: 1500 },
    { id: "mois",    nom: "1 mois",    jours: 30,   prix: 5000, populaire: true },
    { id: "6mois",   nom: "6 mois",    jours: 182,  prix: 25000 },
    { id: "an",      nom: "1 an",      jours: 365,  prix: 45000 },
    { id: "vie",     nom: "À vie",     jours: null, prix: 100000 }
  ],

  // Moyens de paiement prévus dès le lancement.
  // Le prestataire (agrégateur) sera choisi lors de la conception : en démo, le paiement est simulé.
  paiements: [
    { id: "orange", nom: "Orange Money", couleur: "#ff7900" },
    { id: "mtn",    nom: "MTN MoMo",     couleur: "#ffcb05" },
    { id: "carte",  nom: "Carte bancaire", couleur: "#1d4ed8" }
  ],

  // Indicatifs proposés à la connexion par SMS.
  pays: [
    { code: "+237", nom: "Cameroun" },
    { code: "+225", nom: "Côte d'Ivoire" },
    { code: "+221", nom: "Sénégal" },
    { code: "+229", nom: "Bénin" },
    { code: "+228", nom: "Togo" },
    { code: "+226", nom: "Burkina Faso" },
    { code: "+223", nom: "Mali" },
    { code: "+224", nom: "Guinée" },
    { code: "+241", nom: "Gabon" },
    { code: "+242", nom: "Congo" },
    { code: "+243", nom: "RD Congo" },
    { code: "+33",  nom: "France" },
    { code: "+32",  nom: "Belgique" }
  ],

  // Rappel SMS envoyé quand l'abonnement arrive à échéance (jours avant la fin).
  rappelJoursAvant: 3
};
