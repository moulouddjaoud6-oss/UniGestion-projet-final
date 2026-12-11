<script setup>
defineProps({
  titre: { type: String, required: true },
  sousTitre: String,
  icone: String
})
</script>

<template>
  <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
    <div>
      <h1 class="h3 fw-bold mb-1"><i v-if="icone" class="bi me-2 text-accent" :class="icone"></i>{{ titre }}</h1>
      <p v-if="sousTitre" class="text-muted mb-0">{{ sousTitre }}</p>
    </div>
    <div class="d-flex gap-2"><slot /></div>
  </div>
</template>
