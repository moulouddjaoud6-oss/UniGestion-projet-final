<script setup>
// Carte de détail : liste de paires libellé / valeur
defineProps({ champs: { type: Array, required: true } })
</script>

<template>
  <dl class="row mb-0">
    <template v-for="c in champs" :key="c.label">
      <dt class="col-sm-4 text-muted fw-normal">{{ c.label }}</dt>
      <dd class="col-sm-8">
        <RouterLink v-if="c.lien && c.valeur" :to="c.lien">{{ c.valeur }}</RouterLink>
        <span v-else>{{ c.valeur ?? '—' }}</span>
      </dd>
    </template>
  </dl>
</template>
