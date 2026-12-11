<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import {
  departementService, professeurService, etudiantService, coursService, inscriptionService, noteService, utilisateurService
} from '@/services'
import { messageErreur } from '@/services/api'
import { nomPersonne } from '@/utils/format'

const auth = useAuthStore()
const chargement = ref(true)
const erreur = ref(null)
const derniersCours = ref([])

const cartes = ref([
  { cle: 'departements', label: 'Départements', icone: 'bi-building', couleur: '#3b82f6', service: departementService, total: 0 },
  { cle: 'professeurs', label: 'Professeurs', icone: 'bi-person-workspace', couleur: '#8b5cf6', service: professeurService, total: 0 },
  { cle: 'etudiants', label: 'Étudiants', icone: 'bi-mortarboard', couleur: '#10b981', service: etudiantService, total: 0 },
  { cle: 'cours', label: 'Cours', icone: 'bi-journal-bookmark', couleur: '#f59e0b', service: coursService, total: 0 },
  { cle: 'inscriptions', label: 'Inscriptions', icone: 'bi-card-checklist', couleur: '#ef4444', service: inscriptionService, total: 0 },
  { cle: 'notes', label: 'Notes', icone: 'bi-clipboard-data', couleur: '#0ea5e9', service: noteService, total: 0 }
])
if (auth.estAdmin) {
  cartes.value.push({ cle: 'utilisateurs', label: 'Utilisateurs', icone: 'bi-people', couleur: '#64748b', service: utilisateurService, total: 0 })
}

onMounted(async () => {
  try {
    // On demande 1 seul élément par ressource : seul le total nous intéresse
    const resultats = await Promise.all(cartes.value.map((c) => c.service.lister(1, 1)))
    resultats.forEach((r, i) => { cartes.value[i].total = r.pagination.total })
    derniersCours.value = (await coursService.lister(1, 5)).donnees
  } catch (e) {
    erreur.value = messageErreur(e)
  } finally {
    chargement.value = false
  }
})
</script>

<template>
  <div class="container page-wrap">
    <div class="mb-4">
      <h1 class="h3 fw-bold mb-1">Bonjour, {{ auth.utilisateur?.prenom }} 👋</h1>
      <p class="text-muted mb-0">Connecté en tant que <span class="badge text-bg-light border">{{ auth.role }}</span></p>
    </div>

    <div v-if="erreur" class="alert alert-danger">{{ erreur }}</div>

    <div class="row g-3 mb-4">
      <div v-for="c in cartes" :key="c.cle" class="col-6 col-md-4 col-xl-3">
        <RouterLink :to="`/${c.cle}`" class="card-ug p-3 d-flex align-items-center gap-3 text-decoration-none text-reset h-100 stat">
          <div class="pastille" :style="{ background: c.couleur + '1a', color: c.couleur }"><i class="bi" :class="c.icone"></i></div>
          <div>
            <div class="fs-4 fw-bold lh-1">
              <span v-if="chargement" class="placeholder col-6 rounded"></span><span v-else>{{ c.total }}</span>
            </div>
            <div class="small text-muted">{{ c.label }}</div>
          </div>
        </RouterLink>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card-ug">
          <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
            <h2 class="h6 fw-bold mb-0">Derniers cours ajoutés</h2>
            <RouterLink to="/cours" class="small">Tout voir</RouterLink>
          </div>
          <div v-if="!chargement && !derniersCours.length" class="p-4 text-muted text-center">Aucun cours.</div>
          <ul class="list-group list-group-flush">
            <li v-for="c in derniersCours" :key="c.id" class="list-group-item d-flex justify-content-between align-items-center px-3">
              <div>
                <RouterLink :to="`/cours/${c.id}`" class="fw-semibold text-decoration-none">{{ c.code }} — {{ c.nom }}</RouterLink>
                <div class="small text-muted">{{ c.departement?.nom || '—' }}</div>
              </div>
              <span class="badge text-bg-light border">{{ c.credits }} crédits</span>
            </li>
          </ul>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card-ug p-3">
          <h2 class="h6 fw-bold mb-3">Actions rapides</h2>
          <div v-if="auth.estAdmin" class="d-grid gap-2">
            <RouterLink to="/etudiants/nouveau" class="btn btn-outline-primary text-start"><i class="bi bi-person-plus me-2"></i>Ajouter un étudiant</RouterLink>
            <RouterLink to="/cours/nouveau" class="btn btn-outline-primary text-start"><i class="bi bi-journal-plus me-2"></i>Créer un cours</RouterLink>
            <RouterLink to="/inscriptions/nouveau" class="btn btn-outline-primary text-start"><i class="bi bi-card-checklist me-2"></i>Nouvelle inscription</RouterLink>
            <RouterLink to="/notes/nouveau" class="btn btn-outline-primary text-start"><i class="bi bi-clipboard-plus me-2"></i>Saisir une note</RouterLink>
          </div>
          <div v-else class="d-grid gap-2">
            <RouterLink to="/cours" class="btn btn-outline-primary text-start"><i class="bi bi-journal-bookmark me-2"></i>Consulter les cours</RouterLink>
            <RouterLink to="/notes" class="btn btn-outline-primary text-start"><i class="bi bi-clipboard-data me-2"></i>Consulter les notes</RouterLink>
            <RouterLink to="/profil" class="btn btn-outline-primary text-start"><i class="bi bi-person me-2"></i>Mon profil</RouterLink>
            <p class="small text-muted mb-0 mt-2"><i class="bi bi-info-circle me-1"></i>Les modifications sont réservées à l’administrateur.</p>
          </div>
        </div>
        <div class="card-ug p-3 mt-3 small text-muted">
          <i class="bi bi-person-circle me-1"></i>{{ nomPersonne(auth.utilisateur) }} · {{ auth.utilisateur?.email }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pastille { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0; }
.stat { transition: transform .15s ease, box-shadow .15s ease; }
.stat:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(16,24,40,.08); }
</style>
