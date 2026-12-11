<script setup>
import { useNotificationStore } from '@/stores/notification'
const notif = useNotificationStore()
</script>

<template>
  <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100; margin-top: 60px">
    <TransitionGroup name="fade">
      <div v-for="m in notif.messages" :key="m.id" class="toast show align-items-center border-0 text-white"
           :class="`bg-${m.type}`" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            <i class="bi me-2" :class="m.type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle'"></i>{{ m.texte }}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" @click="notif.retirer(m.id)"></button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>
