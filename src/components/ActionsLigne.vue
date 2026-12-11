<script setup>
// Boutons Voir / Modifier / Supprimer d'une ligne de tableau
import { useAuthStore } from '@/stores/auth'
defineProps({ voir: [String, Object], modifier: [String, Object] })
const emit = defineEmits(['supprimer'])
const auth = useAuthStore()
</script>

<template>
  <div class="btn-group btn-group-sm">
    <RouterLink v-if="voir" :to="voir" class="btn btn-outline-secondary" title="Voir"><i class="bi bi-eye"></i></RouterLink>
    <template v-if="auth.estAdmin">
      <RouterLink v-if="modifier" :to="modifier" class="btn btn-outline-primary" title="Modifier"><i class="bi bi-pencil"></i></RouterLink>
      <button class="btn btn-outline-danger" title="Supprimer" @click="emit('supprimer')"><i class="bi bi-trash"></i></button>
    </template>
  </div>
</template>
