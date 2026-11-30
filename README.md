# Digital Academy

Première version de l'application **Digital Academy**, construite d'après le *cahier des choix, version 1*.
Site statique (HTML, CSS, JavaScript) publié sur GitHub Pages, couleur principale : bleu.

**Version de démonstration** : les SMS et les paiements sont simulés et les données sont stockées dans le navigateur.
Pour tester chaque rôle, ouvrez la page `demo.html` (comptes de démonstration).

## Ce que couvre le site

| Partie du cahier | Pages |
| --- | --- |
| Accès public : catalogue, catégories, recherche, filtres, programme, leçon gratuite | `index.html`, `catalogue.html`, `formation.html` |
| Formations gratuites : la formation entière est gratuite, badge « Gratuite » / « Abonnés » | catalogue, formation, leçon |
| Comptes et rôles : téléphone + code SMS ; administrateur, formateurs, support, élèves | `connexion.html`, `admin.html` (onglet Équipe) |
| Abonnements : 1 semaine, 1 mois, 6 mois, 1 an, à vie ; Orange Money, MTN MoMo, carte ; accès activé à la confirmation | `abonnement.html` |
| Rappel SMS avant la fin, renouvellement par l'élève, progression conservée | `compte.html` |
| Leçon : vidéo, texte, fichiers, quiz, questions | `lecon.html` |
| Lecteur : qualité auto + choix manuel, sous-titres, vitesse, hors connexion, reprise sur un autre appareil | `assets/player.js`, `sw.js` |
| Publication : brouillon, couverture, modules, import vidéo, aperçu téléphone, soumission | `formateur.html` |
| Gestion et support : élève par numéro, vérifier le paiement, rétablir l'accès, répondre ; indicateurs | `admin.html` |

## Décisions prises (questions en attente du cahier)

1. **Qui peut mettre un cours en ligne ?** Choix **B** : le formateur soumet son cours, l'équipe le publie ou demande une correction.
2. **Visiteur sans compte dans une formation gratuite ?** Choix **A** : vidéos, texte, fichiers et quiz ; compte gratuit par SMS pour enregistrer la progression ou poser une question.

Les deux réglages se changent dans `assets/config.js` (`publication` et `accesGratuitSansCompte`), avec les prix des abonnements.

## Reste à brancher pour la production

- Fournisseur d'envoi de SMS (codes de connexion, rappels).
- Prestataire de paiement Orange Money / MTN MoMo / carte (à choisir lors de la conception).
- Base de données et API (comptes, abonnements, progression synchronisée entre appareils).
- Hébergeur vidéo avec streaming adaptatif (HLS) et sous-titres réels.
- Nom de domaine (le logo définitif est intégré : `assets/logo-mark.jpg`, `assets/logo.svg`).

## Modifier le site

Chaque page est un fichier `.html` autonome ; le style commun est dans `assets/style.css` et la logique dans `assets/app.js`.
