import { defineStore } from 'pinia'
import { ref } from 'vue'

// Petits messages (toasts) affichés en haut à droite
export const useNotificationStore = defineStore('notification', () => {
  const messages = ref([])
  let compteur = 0

  function afficher(texte, type = 'success', duree = 4000) {
    const id = ++compteur
    messages.value.push({ id, texte, type })
    setTimeout(() => retirer(id), duree)
  }
  function retirer(id) {
    messages.value = messages.value.filter((m) => m.id !== id)
  }

  const succes = (texte) => afficher(texte, 'success')
  const erreur = (texte) => afficher(texte, 'danger', 6000)

  return { messages, afficher, retirer, succes, erreur }
})
