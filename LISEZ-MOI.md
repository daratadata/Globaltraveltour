# Global Travel & Tours : mise en ligne

Comptez environ 30 minutes, sur un ordinateur. Aucun outil à installer.

## 1. Créer la base
1. Sur supabase.com, créez un **nouveau** projet, région **West EU (Paris)**, proche d'Abidjan.
2. Ouvrez **SQL Editor**, collez tout `supabase/schema.sql`, puis **Run**. Utilisez un projet vide : le script règle les droits de toutes les tables du projet.
3. Dans **Authentication > Sign In / Providers > Email**, **désactivez « Confirm email »**. On se connecte avec un numéro et un mot de passe, aucun courriel n'est envoyé.

## 2. Relier l'application
Dans **Project Settings > API**, copiez l'adresse du projet et la clé publique (`anon` ou `publishable`) dans `assets/js/config.js`.
Ne mettez jamais la clé `service_role` ou `secret` dans ce fichier.

## 3. Mettre en ligne
Déposez le dossier complet sur un hébergeur de sites statiques (Netlify, Vercel, Cloudflare Pages). L'adresse doit être en `https`.
- Clients : `https://votre-domaine/app/`
- Gérant : `https://votre-domaine/gerant/`

Dans Supabase, **Authentication > URL Configuration** : mettez l'adresse du site dans *Site URL*, et ajoutez `https://votre-domaine/app/` et `https://votre-domaine/gerant/` dans *Redirect URLs*.

## 4. Donner l'accès au gérant
1. Le gérant crée un compte normal dans `/app/` avec son numéro.
2. Dans SQL Editor, lancez `supabase/nommer-gerant.sql` avec ce numéro.
3. Il se connecte sur `/gerant/`, remplit **Réglages**, puis installe l'application.

### Bouton WhatsApp
Il utilise uniquement le **Numéro WhatsApp** des Réglages, avec `+` et l'indicatif du pays. Changer le numéro change le bouton. Vider le champ retire le bouton.

### Image de partage
Dans `app/index.html`, remplacez `../assets/icons/partage.png` (ligne `og:image`) par l'adresse complète, par exemple `https://votre-domaine/assets/icons/partage.png`, pour que l'image s'affiche quand le lien est envoyé sur WhatsApp ou Facebook.

## 5. Vérifier avant d'ouvrir aux clients
Faites un dossier complet avec deux comptes réels, un client et le gérant : demande, proposition, choix, paiement signalé, billet PDF ajouté puis ouvert par le client. Créez aussi un second client et vérifiez qu'il ne voit rien du premier.

## Déjà rempli
Nom, WhatsApp et adresse viennent du papier à en-tête. La monnaie par défaut est le franc CFA. Ajoutez dans **Réglages** le numéro mobile money, les horaires et le courriel.

## Le bandeau « Version d'essai »
Il disparaît tout seul dès que Supabase est relié dans `config.js`. Les offres et dossiers d'exemple disparaissent aussi.

## À prévoir
- **Numéros non vérifiés** : sans SMS, rien ne prouve qu'un numéro appartient à la personne qui crée le compte. Écrivez-lui sur WhatsApp avant d'envoyer un prix ou un billet. La vérification par SMS peut s'ajouter plus tard, avec un fournisseur payant.
- **Mots de passe oubliés** : le client écrit sur WhatsApp, le gérant en crée un nouveau dans Clients (icône clé). Pour le gérant : `supabase/mot-de-passe-gerant.sql`.
- **Sauvegardes** : vérifiez ce que couvre votre forfait Supabase.
- **Permis** : voir l'OPC au Québec ou le TICO en Ontario avant de vendre ou d'annoncer.

## Où modifier
| Élément | Fichier |
|---|---|
| Villes et continents | `assets/js/airports.js` |
| Couleurs | début de `assets/css/app.css` |
| Décor de l'accueil (tour du monde) | `assets/js/art.js` |
| Animations et proposition d'installation | `assets/js/fx.js` |
| Style immersif | `assets/css/immersif.css` |
| Espace client | `assets/js/client.js` |
| Espace gérant | `assets/js/gerant.js` |
| Tables et droits | `supabase/schema.sql` |
