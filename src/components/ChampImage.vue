<script setup>
// Champ de choix d'image avec aperçu (utilise le composable useImage)
import { urlImage } from '@/services/api'
defineProps({ apercu: String, imageActuelle: String, erreur: String, label: { type: String, default: 'Photo' } })
const emit = defineEmits(['choisir'])
</script>

<template>
  <div>
    <label class="form-label">{{ label }}</label>
    <div class="d-flex align-items-center gap-3">
      <img v-if="apercu || imageActuelle" :src="apercu || urlImage(imageActuelle)" class="rounded border" style="width:84px;height:84px;object-fit:cover" alt="Aperçu" />
      <div v-else class="rounded border bg-light d-flex align-items-center justify-content-center text-muted" style="width:84px;height:84px">
        <i class="bi bi-image fs-3"></i>
      </div>
      <div class="flex-grow-1">
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control" :class="{ 'is-invalid': erreur }" @change="emit('choisir', $event)" />
        <div v-if="erreur" class="invalid-feedback">{{ erreur }}</div>
        <div class="form-text">JPEG, PNG, WebP ou GIF — 5 Mo maximum.</div>
      </div>
    </div>
  </div>
</template>
