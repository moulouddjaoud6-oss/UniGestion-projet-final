<script setup>
import { ref, onMounted } from 'vue'
import { roleService } from '@/services'
import { messageErreur } from '@/services/api'
import PageHeader from '@/components/PageHeader.vue'
import EtatChargement from '@/components/EtatChargement.vue'

// Les rôles sont en lecture seule (GET /api/roles)
const roles = ref([])
const chargement = ref(true)
const erreur = ref(null)

onMounted(async () => {
  try { roles.value = await roleService.listerTout() }
  catch (e) { erreur.value = messageErreur(e) }
  finally { chargement.value = false }
})
</script>

<template>
  <div class="container page-wrap" style="max-width: 860px">
    <PageHeader titre="Rôles" sous-titre="Rôles disponibles dans l’application (lecture seule)" icone="bi-shield-lock" />
    <EtatChargement :chargement="chargement" :erreur="erreur" :vide="!chargement && !erreur && !roles.length" />
    <div class="row g-3">
      <div v-for="r in roles" :key="r.id" class="col-md-4">
        <div class="card-ug p-4 h-100">
          <i class="bi fs-2 text-accent" :class="{ Administrateur: 'bi-shield-lock', Professeur: 'bi-person-workspace', Etudiant: 'bi-mortarboard' }[r.nom] || 'bi-person-badge'"></i>
          <h2 class="h5 fw-bold mt-2">{{ r.nom }}</h2>
          <p class="text-muted small mb-0">{{ r.description || '—' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
