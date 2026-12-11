import api from './api'

// Routes d'authentification du backend
export default {
  // POST /api/auth/connexion -> { token, utilisateur }
  connexion: (email, motDePasse) =>
    api.post('/auth/connexion', { email, motDePasse }).then((r) => r.data),

  // POST /api/auth/inscription -> crée un compte avec le rôle Etudiant
  inscription: (donnees) => api.post('/auth/inscription', donnees).then((r) => r.data),

  // GET /api/auth/moi -> utilisateur connecté (avec son rôle)
  moi: () => api.get('/auth/moi').then((r) => r.data)
}
