# CoeurUni, prototype V1

Prototype interactif de l'application mobile CoeurUni (rencontres chrétiennes et communauté), construit avec Next.js. Il sert à valider les parcours et le design avant le développement : il n'y a pas de serveur, toutes les données sont fictives et enregistrées dans le navigateur.

## Lancer le prototype

```bash
pnpm install
pnpm dev
```

Puis ouvrir http://localhost:3000. Sur ordinateur, l'application s'affiche dans un cadre de téléphone ; sur mobile, elle occupe tout l'écran.

## Pour la démonstration

- L'écran d'accueil propose deux comptes de démonstration déjà remplis (David ou Marie).
- Pour une inscription par e-mail, le code de vérification est `123456`.
- Après une déconnexion, le compte de démonstration se rouvre avec `demo@coeuruni.app` et le mot de passe `demo1234`.
- Sur un écran large (1280 px et plus), le panneau « Outils de démonstration » permet de recevoir un like, valider un filleul, activer Premium, simuler l'échéance de l'abonnement, vider les quotas ou tout réinitialiser.
- Des likes, commentaires, soutiens de prière et demandes d'ami arrivent tout seuls pendant la navigation.

## Ce qui est simulé

- Paiements (Orange Money, Wave, MTN MoMo, carte) : aucun débit réel.
- Vérification d'identité de la certification : validée automatiquement après quelques secondes.
- Connexions Google et Apple, envoi d'e-mails, partage par WhatsApp ou SMS.
- Réponses des autres membres dans la messagerie.

## Périmètre

V1 du cahier des charges : compte, profil guidé, certification, rencontres, messagerie entre matchs, Premium, Boost Match, communauté, fil d'actualité, stories, intentions de prière, spiritualité, quiz, vidéos (liens YouTube), parrainage, notifications et paramètres. Les événements (billets par type, prix prévente et jour J, frais de service de 5 % payés par l'acheteur, mise à la une payante pour l'organisateur) remplacent l'assistant IA. CoeurUni Pro, l'offre des organisateurs : événements illimités, validation prioritaire, tableau de bord des ventes, contrôle des entrées par QR code, mise à la une à -30 %. Le compte de démonstration organise déjà un événement dont les ventes arrivent en direct.

## Organisation du code

- `src/lib/data.ts` : données fictives (membres, publications, événements, quiz, vidéos).
- `src/lib/store.ts` : état de l'application et « serveur » simulé, enregistré dans le navigateur.
- `src/components/` : composants partagés (boutons, feuilles, cartes, paiement).
- `src/app/` : un dossier par écran.
