<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Avatar from './Avatar.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const menuOuvert = ref(false)   // menu mobile (hamburger)
const profilOuvert = ref(false) // menu déroulant du profil

// Ferme les menus quand on change de page
watch(() => route.fullPath, () => { menuOuvert.value = false; profilOuvert.value = false })

const liens = computed(() => {
  if (!auth.estConnecte) return []
  const base = [
    { to: '/tableau-de-bord', label: 'Tableau de bord', icon: 'bi-speedometer2' },
    { to: '/departements', label: 'Départements', icon: 'bi-building' },
    { to: '/professeurs', label: 'Professeurs', icon: 'bi-person-workspace' },
    { to: '/etudiants', label: 'Étudiants', icon: 'bi-mortarboard' },
    { to: '/cours', label: 'Cours', icon: 'bi-journal-bookmark' },
    { to: '/inscriptions', label: 'Inscriptions', icon: 'bi-card-checklist' },
    { to: '/notes', label: 'Notes', icon: 'bi-clipboard-data' }
  ]
  return base
})

function deconnexion() {
  auth.deconnexion()
  router.push({ name: 'accueil' })
}
</script>

<template>
  <nav class="navbar navbar-expand-xl navbar-dark bg-ug sticky-top shadow-sm">
    <div class="container-fluid px-3 px-lg-4">
      <RouterLink class="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
        <i class="bi bi-mortarboard-fill text-accent fs-4"></i> UniGestion
      </RouterLink>

      <button class="navbar-toggler" type="button" :aria-expanded="menuOuvert" aria-label="Ouvrir le menu"
              @click="menuOuvert = !menuOuvert">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" :class="{ show: menuOuvert }">
        <ul class="navbar-nav me-auto mb-2 mb-xl-0">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/" exact-active-class="active"><i class="bi bi-house me-1"></i>Accueil</RouterLink>
          </li>
          <li v-for="l in liens" :key="l.to" class="nav-item">
            <RouterLink class="nav-link" :to="l.to" active-class="active"><i class="bi me-1" :class="l.icon"></i>{{ l.label }}</RouterLink>
          </li>
        </ul>

        <!-- Visiteur -->
        <div v-if="!auth.estConnecte" class="d-flex gap-2 pb-2 pb-xl-0">
          <RouterLink to="/connexion" class="btn btn-outline-light btn-sm">Connexion</RouterLink>
          <RouterLink to="/inscription" class="btn btn-accent btn-sm">Créer un compte</RouterLink>
        </div>

        <!-- Utilisateur connecté -->
        <div v-else class="position-relative pb-2 pb-xl-0">
          <button class="btn btn-link text-white text-decoration-none d-flex align-items-center gap-2 p-0"
                  @click="profilOuvert = !profilOuvert">
            <Avatar :src="auth.utilisateur?.photo" :nom="auth.nomComplet" :taille="34" />
            <span class="text-start lh-sm">
              <span class="d-block small fw-semibold">{{ auth.nomComplet }}</span>
              <span class="d-block" style="font-size:.72rem;opacity:.75">{{ auth.role }}</span>
            </span>
            <i class="bi bi-chevron-down small"></i>
          </button>
          <ul v-if="profilOuvert" class="dropdown-menu dropdown-menu-end show mt-2" style="right:0;left:auto">
            <li><RouterLink class="dropdown-item" to="/profil"><i class="bi bi-person me-2"></i>Mon profil</RouterLink></li>
            <template v-if="auth.estAdmin">
              <li><hr class="dropdown-divider"></li>
              <li><h6 class="dropdown-header">Administration</h6></li>
              <li><RouterLink class="dropdown-item" to="/utilisateurs"><i class="bi bi-people me-2"></i>Utilisateurs</RouterLink></li>
              <li><RouterLink class="dropdown-item" to="/roles"><i class="bi bi-shield-lock me-2"></i>Rôles</RouterLink></li>
            </template>
            <li><hr class="dropdown-divider"></li>
            <li><button class="dropdown-item text-danger" @click="deconnexion"><i class="bi bi-box-arrow-right me-2"></i>Déconnexion</button></li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.nav-link { font-size: .93rem; border-radius: 8px; }
.nav-link.active { background: rgba(255, 255, 255, .12); }
</style>
