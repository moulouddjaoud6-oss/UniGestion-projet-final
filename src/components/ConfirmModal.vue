<script setup>
defineProps({
  visible: Boolean,
  titre: { type: String, default: 'Confirmer la suppression' },
  message: { type: String, default: 'Cette action est irréversible.' },
  chargement: Boolean
})
const emit = defineEmits(['confirmer', 'annuler'])
</script>

<template>
  <Transition name="fade">
    <div v-if="visible" class="modal d-block" tabindex="-1" style="background: rgba(15, 23, 42, .45)" @click.self="emit('annuler')">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title"><i class="bi bi-exclamation-triangle text-danger me-2"></i>{{ titre }}</h5>
            <button type="button" class="btn-close" @click="emit('annuler')"></button>
          </div>
          <div class="modal-body">{{ message }}</div>
          <div class="modal-footer border-0 pt-0">
            <button class="btn btn-light" @click="emit('annuler')">Annuler</button>
            <button class="btn btn-danger" :disabled="chargement" @click="emit('confirmer')">
              <span v-if="chargement" class="spinner-border spinner-border-sm me-1"></span>Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
