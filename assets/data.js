/* =========================================================
   Digital Academy — données de démonstration
   En production, ces données viendront de la base de données.
   ========================================================= */
(function () {
  const categories = [
    { id: "web", nom: "Développement web", icone: "</>" },
    { id: "marketing", nom: "Marketing digital", icone: "📣" },
    { id: "bureautique", nom: "Bureautique", icone: "📊" },
    { id: "design", nom: "Design graphique", icone: "🎨" },
    { id: "business", nom: "Entrepreneuriat", icone: "💼" }
  ];

  // Fabrique une formation à partir d'un plan simple : [titre module, [titres leçons]]
  function formation(id, o, plan) {
    let n = 0;
    const modules = plan.map(([titre, lecons], mi) => ({
      id: `${id}-m${mi + 1}`,
      titre,
      lecons: lecons.map((t, li) => {
        n++;
        return {
          id: `${id}-l${n}`,
          titre: t,
          duree: 4 + ((n * 7) % 11),
          essai: mi === 0 && li === 0, // première leçon gratuite pour tous
          texte:
            `<p>Dans cette leçon « ${t} », vous découvrez les notions essentielles puis vous les appliquez pas à pas.</p>` +
            `<p>Regardez la vidéo, lisez le résumé ci-dessous et téléchargez la fiche de travail. ` +
            `Terminez par le quiz pour vérifier ce que vous avez retenu.</p>` +
            `<ul><li>Objectif : comprendre ${t.toLowerCase()}.</li><li>Durée conseillée : 20 minutes avec les exercices.</li><li>Prérequis : la leçon précédente.</li></ul>`,
          fichiers: [
            { nom: "Support de cours.pdf", url: "files/support-cours.pdf", taille: "2 Ko" },
            { nom: "Fiche de leçon.txt", url: "files/fiche-lecon.txt", taille: "1 Ko" }
          ],
          quiz: [
            {
              q: `Quel est l'objectif principal de la leçon « ${t} » ?`,
              options: ["Comprendre et appliquer la notion présentée", "Installer un jeu vidéo", "Aucun objectif particulier"],
              bonne: 0
            },
            {
              q: "Que faire si vous avez une question sur cette leçon ?",
              options: ["Abandonner la formation", "La poser dans l'espace questions sous la leçon", "Envoyer un courrier postal"],
              bonne: 1
            }
          ]
        };
      })
    }));
    return Object.assign({ id, statut: "publie", modules, creeLe: "2026-10-01" }, o);
  }

  const formations = [
    formation("wordpress", {
      titre: "Créer un site avec WordPress",
      categorie: "web", niveau: "Débutant", gratuit: true, formateur: "u-formateur",
      couleur: ["#1d4ed8", "#38bdf8"],
      resume: "Installez WordPress, choisissez un thème et publiez votre premier site professionnel, sans coder."
    }, [
      ["Bien démarrer", ["Pourquoi WordPress ?", "Nom de domaine et hébergement", "Installer WordPress"]],
      ["Construire le site", ["Choisir et régler un thème", "Créer les pages essentielles", "Ajouter un menu et un pied de page"]],
      ["Mettre en ligne", ["Extensions indispensables", "Sécuriser et sauvegarder"]]
    ]),
    formation("marketing", {
      titre: "Marketing digital : les fondamentaux",
      categorie: "marketing", niveau: "Débutant", gratuit: true, formateur: "u-formateur",
      couleur: ["#1e3a8a", "#6366f1"],
      resume: "Comprenez votre client, construisez une stratégie et attirez vos premiers clients en ligne."
    }, [
      ["Les bases", ["Qu'est-ce que le marketing digital ?", "Définir son client idéal"]],
      ["Les canaux", ["Réseaux sociaux", "WhatsApp Business", "E-mail et SMS marketing"]],
      ["Mesurer", ["Les indicateurs clés", "Améliorer ses résultats"]]
    ]),
    formation("excel", {
      titre: "Excel du débutant à l'expert",
      categorie: "bureautique", niveau: "Tous niveaux", gratuit: false, formateur: "u-formateur",
      couleur: ["#0f766e", "#2563eb"],
      resume: "Formules, tableaux croisés dynamiques et graphiques pour gagner des heures chaque semaine."
    }, [
      ["Prise en main", ["Découvrir l'interface", "Saisir et mettre en forme"]],
      ["Formules", ["Les formules de base", "SI, RECHERCHEV et RECHERCHEX", "Formules imbriquées"]],
      ["Analyser", ["Tableaux croisés dynamiques", "Graphiques efficaces", "Tableau de bord complet"]]
    ]),
    formation("facebook-ads", {
      titre: "Publicité Facebook et Instagram",
      categorie: "marketing", niveau: "Intermédiaire", gratuit: false, formateur: "u-formatrice",
      couleur: ["#1d4ed8", "#a855f7"],
      resume: "Créez des campagnes rentables, ciblez les bonnes personnes et suivez chaque franc dépensé."
    }, [
      ["Préparer", ["Le gestionnaire de publicités", "Installer le pixel"]],
      ["Lancer", ["Créer sa première campagne", "Ciblage et audiences", "Créer des visuels qui vendent"]],
      ["Optimiser", ["Lire les statistiques", "Augmenter le budget sans perdre d'argent"]]
    ]),
    formation("canva", {
      titre: "Design graphique avec Canva",
      categorie: "design", niveau: "Débutant", gratuit: false, formateur: "u-formatrice",
      couleur: ["#0369a1", "#22d3ee"],
      resume: "Réalisez affiches, logos et visuels pour les réseaux sociaux avec un rendu professionnel."
    }, [
      ["Découvrir Canva", ["Créer son compte et un premier design", "Les règles d'un bon visuel"]],
      ["Pratique", ["Créer un logo", "Créer une affiche", "Visuels pour les réseaux sociaux"]]
    ]),
    formation("html-css", {
      titre: "HTML et CSS : votre premier site codé",
      categorie: "web", niveau: "Débutant", gratuit: false, formateur: "u-formateur",
      couleur: ["#1e40af", "#0ea5e9"],
      resume: "Apprenez les langages du web et publiez gratuitement votre site sur internet."
    }, [
      ["HTML", ["Structure d'une page", "Textes, liens et images", "Formulaires"]],
      ["CSS", ["Couleurs et polices", "Mise en page avec Flexbox", "Site adapté au téléphone"]],
      ["Publier", ["Mettre son site en ligne"]]
    ]),
    formation("ecommerce", {
      titre: "Lancer sa boutique en ligne",
      categorie: "business", niveau: "Intermédiaire", gratuit: false, formateur: "u-formatrice",
      couleur: ["#172554", "#3b82f6"],
      resume: "Du choix des produits au paiement mobile : vendez en ligne en Afrique et ailleurs."
    }, [
      ["Le projet", ["Trouver ses produits", "Étudier la concurrence"]],
      ["La boutique", ["Créer sa boutique", "Accepter Orange Money et MTN MoMo", "Livraison et service client"]],
      ["Vendre", ["Attirer ses premiers clients", "Fidéliser"]]
    ]),
    formation("word", {
      titre: "Word pour les documents professionnels",
      categorie: "bureautique", niveau: "Débutant", gratuit: false, formateur: "u-formateur",
      couleur: ["#1d4ed8", "#60a5fa"],
      resume: "CV, lettres, rapports : maîtrisez la mise en page et gagnez en efficacité.",
      statut: "en_attente", creeLe: "2026-11-28"
    }, [
      ["Les bases", ["Mise en forme du texte", "Styles et titres"]],
      ["Documents longs", ["Table des matières automatique", "En-têtes et numérotation"]]
    ])
  ];

  // Comptes de démonstration (connexion par numéro + code SMS)
  const utilisateurs = [
    { id: "u-admin", tel: "+237600000001", nom: "Administrateur", role: "admin" },
    { id: "u-formateur", tel: "+237600000002", nom: "Paul Ndongo", role: "formateur" },
    { id: "u-formatrice", tel: "+225070000003", nom: "Awa Koné", role: "formateur" },
    { id: "u-support", tel: "+237600000004", nom: "Service support", role: "support" },
    { id: "u-eleve", tel: "+237690000005", nom: "Élève démo", role: "eleve" },
    { id: "u-e2", tel: "+237677112233", nom: "Mireille", role: "eleve" },
    { id: "u-e3", tel: "+225050445566", nom: "Koffi", role: "eleve" },
    { id: "u-e4", tel: "+221771234567", nom: "Fatou", role: "eleve" },
    { id: "u-e5", tel: "+237655998877", nom: "Junior", role: "eleve" }
  ];

  const jour = 86400000;
  const now = Date.now();
  const abonnements = [
    { user: "u-eleve", plan: "mois", debut: now - 10 * jour, fin: now + 20 * jour },
    { user: "u-e2", plan: "an", debut: now - 40 * jour, fin: now + 325 * jour },
    { user: "u-e3", plan: "semaine", debut: now - 9 * jour, fin: now - 2 * jour },
    { user: "u-e4", plan: "vie", debut: now - 60 * jour, fin: null },
    { user: "u-e5", plan: "mois", debut: now - 28 * jour, fin: now + 2 * jour }
  ];
  const paiements = [
    { id: "PAY-1001", user: "u-e4", plan: "vie", montant: 100000, moyen: "carte", statut: "confirme", date: now - 60 * jour },
    { id: "PAY-1002", user: "u-e2", plan: "an", montant: 45000, moyen: "orange", statut: "confirme", date: now - 40 * jour },
    { id: "PAY-1003", user: "u-e5", plan: "mois", montant: 5000, moyen: "mtn", statut: "confirme", date: now - 28 * jour },
    { id: "PAY-1004", user: "u-eleve", plan: "mois", montant: 5000, moyen: "orange", statut: "confirme", date: now - 10 * jour },
    { id: "PAY-1005", user: "u-e3", plan: "semaine", montant: 1500, moyen: "mtn", statut: "confirme", date: now - 9 * jour },
    { id: "PAY-1006", user: "u-e3", plan: "mois", montant: 5000, moyen: "mtn", statut: "echoue", date: now - 1 * jour }
  ];
  // Progression : user -> { lessonId: { fini, position, appareil, maj } }
  const progression = {
    "u-eleve": { "excel-l1": { fini: true }, "excel-l2": { position: 14, appareil: "téléphone", maj: now - 3600000 } },
    "u-e2": { "excel-l1": { fini: true }, "excel-l2": { fini: true }, "facebook-ads-l1": { fini: true } },
    "u-e3": { "wordpress-l1": { fini: true }, "excel-l1": { fini: true } },
    "u-e4": { "ecommerce-l1": { fini: true }, "excel-l1": { fini: true }, "facebook-ads-l1": { fini: true } },
    "u-e5": { "marketing-l1": { fini: true }, "facebook-ads-l1": { fini: true } }
  };
  const questions = [
    { id: "q1", lecon: "excel-l3", user: "u-e2", texte: "Quelle est la différence entre RECHERCHEV et RECHERCHEX ?", date: now - 2 * jour,
      reponses: [{ user: "u-formateur", texte: "RECHERCHEX cherche dans les deux sens et gère les erreurs plus simplement. Je le montre à 3:20.", date: now - jour }] },
    { id: "q2", lecon: "wordpress-l2", user: "u-e3", texte: "Peut-on payer l'hébergement avec Orange Money ?", date: now - 5 * 3600000, reponses: [] }
  ];
  const tickets = [
    { id: "T-1", user: "u-e3", texte: "J'ai payé par MTN MoMo mais mon accès n'est pas actif.", date: now - 20 * 3600000, reponses: [] }
  ];

  window.DA_SEED = { version: 1, categories, formations, utilisateurs, abonnements, paiements, progression, questions, tickets, sms: [] };
})();
