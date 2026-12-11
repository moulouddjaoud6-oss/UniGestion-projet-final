import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services'

// Store d'authentification : jeton JWT + utilisateur connecté
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'))
  const utilisateur = ref(JSON.parse(localStorage.getItem('utilisateur') || 'null'))

  // Getters
  const estConnecte = computed(() => !!token.value)
  const role = computed(() => utilisateur.value?.role?.nom || null)
  const estAdmin = computed(() => role.value === 'Administrateur')
  const nomComplet = computed(() =>
    utilisateur.value ? `${utilisateur.value.prenom} ${utilisateur.value.nom}`.trim() : ''
  )

  function enregistrerSession(nouveauToken, nouvelUtilisateur) {
    token.value = nouveauToken
    utilisateur.value = nouvelUtilisateur
    localStorage.setItem('token', nouveauToken)
    localStorage.setItem('utilisateur', JSON.stringify(nouvelUtilisateur))
  }

  // Actions
  async function connexion(email, motDePasse) {
    const data = await authService.connexion(email, motDePasse)
    enregistrerSession(data.token, data.utilisateur)
    return data
  }

  async function inscription(donnees) {
    return authService.inscription(donnees)
  }

  // Rafraîchit les infos de l'utilisateur (ex. si son rôle a changé)
  async function rafraichir() {
    if (!token.value) return
    const data = await authService.moi()
    utilisateur.value = data
    localStorage.setItem('utilisateur', JSON.stringify(data))
  }

  function deconnexion() {
    token.value = null
    utilisateur.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('utilisateur')
  }

  return { token, utilisateur, estConnecte, role, estAdmin, nomComplet, connexion, inscription, rafraichir, deconnexion }
})
