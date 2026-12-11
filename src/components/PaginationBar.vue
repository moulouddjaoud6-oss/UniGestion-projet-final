<script setup>
import { computed } from 'vue'

const props = defineProps({ pagination: { type: Object, required: true } })
const emit = defineEmits(['changer'])

// Pages affichées autour de la page courante
const pages = computed(() => {
  const { page, pages } = props.pagination
  const debut = Math.max(1, page - 2)
  const fin = Math.min(pages, page + 2)
  return Array.from({ length: fin - debut + 1 }, (_, i) => debut + i)
})
const premier = computed(() => (props.pagination.page - 1) * props.pagination.limite + 1)
const dernier = computed(() => Math.min(props.pagination.page * props.pagination.limite, props.pagination.total))
</script>

<template>
  <div v-if="pagination.total > 0" class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 px-3 py-3 border-top">
    <small class="text-muted">{{ premier }}–{{ dernier }} sur {{ pagination.total }}</small>
    <nav v-if="pagination.pages > 1" aria-label="Pagination">
      <ul class="pagination pagination-sm mb-0">
        <li class="page-item" :class="{ disabled: pagination.page === 1 }">
          <button class="page-link" @click="emit('changer', pagination.page - 1)" aria-label="Précédent"><i class="bi bi-chevron-left"></i></button>
        </li>
        <li v-for="p in pages" :key="p" class="page-item" :class="{ active: p === pagination.page }">
          <button class="page-link" @click="emit('changer', p)">{{ p }}</button>
        </li>
        <li class="page-item" :class="{ disabled: pagination.page === pagination.pages }">
          <button class="page-link" @click="emit('changer', pagination.page + 1)" aria-label="Suivant"><i class="bi bi-chevron-right"></i></button>
        </li>
      </ul>
    </nav>
  </div>
</template>
