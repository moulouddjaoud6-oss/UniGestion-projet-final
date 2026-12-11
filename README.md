# UniGestion — Frontend (Vue 3, Composition API)

Interface web de l'API `universite-api` (partie 1 : Express + Sequelize + MySQL).

## Technologies
- **Vue 3** (Composition API, `<script setup>`) + **Vite**
- **Vue Router** : navigation et protection des routes
- **Pinia** : gestion d'état (authentification, ressources, notifications)
- **Axios** : communication avec le backend (services)
- **Bootstrap 5** + Bootstrap Icons : design responsive

## Installation
1. Démarrer le backend (`universite-api`) sur `http://localhost:3000`.
   Appliquer d'abord les petites corrections du dossier `backend-modifications/` (voir son README).
2. Dans ce dossier :
   ```bash
   cp .env.example .env      # sous Windows : copy .env.example .env
   npm install
   npm run dev
   ```
3. Ouvrir `http://localhost:5173`.

Compte de démonstration (créé par `npm run db:seed` du backend) :
- Administrateur : `admin@universite.local` / `Admin12345!`
- Étudiant : `ahmed.benali@test.com` / `Ahmed12345!`

## Structure
```
src/
├── main.js                 # création de l'app, Pinia, router
├── App.vue                 # gabarit : barre de navigation + pages + pied de page
├── router/index.js         # routes + garde de navigation (auth / admin)
├── services/               # appels axios vers chaque endpoint du backend
│   ├── api.js              # instance axios, intercepteurs (JWT, 401), erreurs
│   ├── crudService.js      # fabrique GET/POST/PUT/DELETE (JSON ou multipart)
│   ├── authService.js      # connexion, inscription, /auth/moi
│   └── <ressource>Service.js
├── stores/                 # Pinia
│   ├── auth.js             # jeton, utilisateur, rôle, connexion/déconnexion
│   ├── creerStoreRessource.js # fabrique de store CRUD (liste, pagination, chargement, erreur)
│   ├── ressources.js       # un store par table
│   └── notification.js     # messages (toasts)
├── composables/
│   ├── useValidation.js    # règles et validation des formulaires
│   └── useImage.js         # choix d'image + aperçu + contrôle type/taille
├── components/             # NavBar, Pagination, ConfirmModal, Avatar, ...
├── utils/format.js         # dates, noms, couleurs des notes/statuts
└── views/                  # pages (une liste, un formulaire, un détail par table)
```

## Fonctionnalités et exigences
| Exigence | Où |
|---|---|
| Page d'accueil + barre/menus de navigation | `views/HomeView.vue`, `components/NavBar.vue` |
| Connexion, inscription, déconnexion | `views/auth/*`, `stores/auth.js` |
| Protection des routes | `router/index.js` (`meta.auth`, `meta.admin`, `beforeEach`) |
| Autorisations par rôle | Administrateur : CRUD complet. Professeur/Étudiant : lecture seule (boutons masqués + routes bloquées) |
| CRUD pour chaque table | `views/<table>/` : liste paginée, détail, création, modification, suppression |
| Services axios pour tous les endpoints | `services/` |
| Store Pinia | `stores/` |
| Validations | `composables/useValidation.js` (requis, courriel, longueur, nombres, téléphone, mot de passe fort, dates...) |
| Images (multer) | départements, étudiants, professeurs, utilisateurs (`ChampImage.vue`, `useImage.js`) |
| Pagination | `components/PaginationBar.vue` (paramètres `page` et `limit` du backend) |
| Responsive | Bootstrap + tableaux transformés en cartes sur mobile (`assets/main.css`) |

## Tables gérées
Rôles (lecture), Utilisateurs, Départements, Professeurs, Étudiants, Cours, Inscriptions, Notes.
