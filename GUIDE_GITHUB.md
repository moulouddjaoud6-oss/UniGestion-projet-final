# Guide GitHub — branches, commits et fusions

L'énoncé exige **au moins deux branches par membre**, avec des commits et des fusions (merges).
Chaque membre doit le faire **avec son propre compte GitHub** : c'est ce que le professeur vérifie.

## 1. Mise en place (une seule personne)
```bash
# Créer un dépôt VIDE sur GitHub : universite-frontend (différent du dépôt backend)
cd universite-frontend
git init
git add .gitignore package.json package-lock.json vite.config.js index.html .env.example public README.md
git commit -m "Initialisation du projet Vue 3 + Vite"
git branch -M main
git remote add origin https://github.com/<compte>/universite-frontend.git
git push -u origin main
```
Puis : Settings → Collaborators → ajouter les membres **et le professeur**.

**Important :** gardez le dossier livré à part (ex. `livraison/`). Le dépôt part d'un `main` presque vide,
et chaque membre copie **ses** fichiers depuis `livraison/` dans **sa** branche, au fur et à mesure.

## 2. Répartition proposée (4 membres)
| Membre | Branche 1 | Branche 2 |
|---|---|---|
| A | `feature/structure-services` (api.js, crudService, tous les services, main.js, App.vue) | `feature/auth` (store auth, LoginView, RegisterView, garde du router) |
| B | `feature/accueil-navigation` (HomeView, NavBar, AppFooter, main.css) | `feature/departements-professeurs` (vues départements + professeurs) |
| C | `feature/composants-validation` (components/, useValidation, useImage) | `feature/etudiants-cours` (vues étudiants + cours) |
| D | `feature/stores-dashboard` (stores ressources/notification, DashboardView, Profil) | `feature/inscriptions-notes-utilisateurs` (vues inscriptions, notes, utilisateurs, rôles) |

À 3 membres : D fusionne avec les autres (ex. A prend aussi les stores, C prend inscriptions/notes).

## 3. Travail de chaque membre
```bash
git clone https://github.com/<compte>/universite-frontend.git
cd universite-frontend
git checkout -b feature/auth          # créer sa branche
# ... ajouter ses fichiers ...
git add src/stores/auth.js
git commit -m "Ajout du store d'authentification"
git add src/views/auth
git commit -m "Pages de connexion et d'inscription avec validation"
git push -u origin feature/auth
```
Faites **plusieurs petits commits** avec des messages clairs (pas un seul gros commit).

## 4. Fusion (merge)
Sur GitHub : **Pull request** `feature/auth` → `main`, un autre membre relit puis « Merge ».
Ou en ligne de commande :
```bash
git checkout main
git pull
git merge feature/auth
git push
```
Avant de commencer une nouvelle branche : `git checkout main && git pull`.

## 5. Ordre conseillé
1. `feature/structure-services` (tout le monde en dépend)
2. `feature/composants-validation` et `feature/stores-dashboard`
3. `feature/auth`, `feature/accueil-navigation`
4. Les branches des pages (en parallèle)

## Backend
Les corrections du backend (dossier `backend-modifications/`) vont dans le **dépôt backend**,
sur une branche `fix/compatibilite-frontend`, puis fusion dans `main`.
