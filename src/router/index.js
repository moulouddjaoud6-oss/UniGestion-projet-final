import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import HomeView from '@/views/HomeView.vue'

// Génère les 4 routes CRUD d'une ressource :
// liste, création, détail et modification
function routesCrud(chemin, nom, dossier, composants, adminPourLire = false) {
  return [
    { path: `/${chemin}`, name: `${nom}-liste`, component: composants.liste, meta: { auth: true, admin: adminPourLire, titre: dossier } },
    { path: `/${chemin}/nouveau`, name: `${nom}-creer`, component: composants.form, meta: { auth: true, admin: true } },
    { path: `/${chemin}/:id(\\d+)`, name: `${nom}-detail`, component: composants.detail, props: true, meta: { auth: true, admin: adminPourLire } },
    { path: `/${chemin}/:id(\\d+)/modifier`, name: `${nom}-modifier`, component: composants.form, props: true, meta: { auth: true, admin: true } }
  ]
}

const routes = [
  { path: '/', name: 'accueil', component: HomeView },
  { path: '/connexion', name: 'connexion', component: () => import('@/views/auth/LoginView.vue'), meta: { invite: true } },
  { path: '/inscription', name: 'inscription', component: () => import('@/views/auth/RegisterView.vue'), meta: { invite: true } },
  { path: '/tableau-de-bord', name: 'tableau-de-bord', component: () => import('@/views/DashboardView.vue'), meta: { auth: true } },
  { path: '/profil', name: 'profil', component: () => import('@/views/ProfilView.vue'), meta: { auth: true } },

  ...routesCrud('departements', 'departements', 'Départements', {
    liste: () => import('@/views/departements/DepartementListView.vue'),
    form: () => import('@/views/departements/DepartementFormView.vue'),
    detail: () => import('@/views/departements/DepartementDetailView.vue')
  }),
  ...routesCrud('professeurs', 'professeurs', 'Professeurs', {
    liste: () => import('@/views/professeurs/ProfesseurListView.vue'),
    form: () => import('@/views/professeurs/ProfesseurFormView.vue'),
    detail: () => import('@/views/professeurs/ProfesseurDetailView.vue')
  }),
  ...routesCrud('etudiants', 'etudiants', 'Étudiants', {
    liste: () => import('@/views/etudiants/EtudiantListView.vue'),
    form: () => import('@/views/etudiants/EtudiantFormView.vue'),
    detail: () => import('@/views/etudiants/EtudiantDetailView.vue')
  }),
  ...routesCrud('cours', 'cours', 'Cours', {
    liste: () => import('@/views/cours/CoursListView.vue'),
    form: () => import('@/views/cours/CoursFormView.vue'),
    detail: () => import('@/views/cours/CoursDetailView.vue')
  }),
  ...routesCrud('inscriptions', 'inscriptions', 'Inscriptions', {
    liste: () => import('@/views/inscriptions/InscriptionListView.vue'),
    form: () => import('@/views/inscriptions/InscriptionFormView.vue'),
    detail: () => import('@/views/inscriptions/InscriptionDetailView.vue')
  }),
  ...routesCrud('notes', 'notes', 'Notes', {
    liste: () => import('@/views/notes/NoteListView.vue'),
    form: () => import('@/views/notes/NoteFormView.vue'),
    detail: () => import('@/views/notes/NoteDetailView.vue')
  }),
  // Les utilisateurs (comptes) ne sont visibles que par l'administrateur
  ...routesCrud('utilisateurs', 'utilisateurs', 'Utilisateurs', {
    liste: () => import('@/views/utilisateurs/UtilisateurListView.vue'),
    form: () => import('@/views/utilisateurs/UtilisateurFormView.vue'),
    detail: () => import('@/views/utilisateurs/UtilisateurDetailView.vue')
  }, true),
  { path: '/roles', name: 'roles', component: () => import('@/views/roles/RoleListView.vue'), meta: { auth: true, admin: true } },

  { path: '/acces-refuse', name: 'acces-refuse', component: () => import('@/views/ForbiddenView.vue') },
  { path: '/:pathMatch(.*)*', name: 'introuvable', component: () => import('@/views/NotFoundView.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

// Protection des routes (garde de navigation globale)
router.beforeEach((to) => {
  const auth = useAuthStore()

  // 1. Route protégée sans être connecté -> page de connexion
  if (to.meta.auth && !auth.estConnecte) {
    return { name: 'connexion', query: { redirection: to.fullPath } }
  }
  // 2. Route réservée à l'administrateur
  if (to.meta.admin && !auth.estAdmin) {
    return { name: 'acces-refuse' }
  }
  // 3. Connexion / inscription inutiles si déjà connecté
  if (to.meta.invite && auth.estConnecte) {
    return { name: 'tableau-de-bord' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.titre ? `${to.meta.titre} · UniGestion` : 'UniGestion'
})

export default router
