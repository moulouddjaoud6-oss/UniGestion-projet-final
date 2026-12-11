<script setup>
import { computed } from 'vue'
import { urlImage } from '@/services/api'

const props = defineProps({
  src: String,
  nom: { type: String, default: '' },
  taille: { type: Number, default: 40 }
})
const initiales = computed(() =>
  props.nom.trim().split(/\s+/).map((m) => m[0]).slice(0, 2).join('').toUpperCase() || '?'
)
const style = computed(() => ({ width: `${props.taille}px`, height: `${props.taille}px`, fontSize: `${props.taille * 0.38}px` }))
</script>

<template>
  <img v-if="src" :src="urlImage(src)" :alt="nom" class="avatar" :style="style" />
  <span v-else class="avatar" :style="style">{{ initiales }}</span>
</template>
