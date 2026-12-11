<script setup>
import { useAuthStore } from '@/stores/auth'
import Avatar from '@/components/Avatar.vue'
import FicheDetail from '@/components/FicheDetail.vue'
import { formatDate } from '@/utils/format'
import { computed } from 'vue'

const auth = useAuthStore()
const champs = computed(() => [
  { label: 'Nom', valeur: auth.utilisateur?.nom },
  { label: 'Prénom', valeur: auth.utilisateur?.prenom },
  { label: 'Courriel', valeur: auth.utilisateur?.email },
  { label: 'Rôle', valeur: auth.role },
  { label: 'Membre depuis', valeur: formatDate(auth.utilisateur?.createdAt) }
])
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <div class="card-ug p-4">
      <div class="d-flex align-items-center gap-3 mb-4">
        <Avatar :src="auth.utilisateur?.photo" :nom="auth.nomComplet" :taille="80" />
        <div>
          <h1 class="h4 fw-bold mb-1">{{ auth.nomComplet }}</h1>
          <span class="badge text-bg-light border">{{ auth.role }}</span>
        </div>
      </div>
      <FicheDetail :champs="champs" />
      <p v-if="auth.role === 'Etudiant'" class="alert alert-info small mt-3 mb-0">
        <i class="bi bi-info-circle me-1"></i>Pour compléter votre dossier étudiant (matricule, coordonnées), contactez l’administration.
      </p>
    </div>
  </div>
</template>
