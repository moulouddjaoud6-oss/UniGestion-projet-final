<script setup>
// Affiche le chargement, une erreur, ou un message "aucune donnée"
defineProps({ chargement: Boolean, erreur: String, vide: Boolean, messageVide: { type: String, default: 'Aucun élément pour le moment.' } })
</script>

<template>
  <div v-if="chargement" class="text-center py-5 text-muted">
    <div class="spinner-border text-primary mb-2"></div>
    <div>Chargement…</div>
  </div>
  <div v-else-if="erreur" class="alert alert-danger m-3"><i class="bi bi-x-circle me-2"></i>{{ erreur }}</div>
  <div v-else-if="vide" class="text-center py-5 text-muted">
    <i class="bi bi-inbox fs-1 d-block mb-2"></i>{{ messageVide }}
  </div>
</template>
