import axios from 'axios'

// URL du backend, définie dans le fichier .env (VITE_API_URL)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Instance axios partagée par tous les services
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { Accept: 'application/json' }
})

// Avant chaque requête : on ajoute le jeton JWT s'il existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Fonction appelée quand le serveur répond 401 (jeton expiré).
// Elle est fournie par main.js pour éviter une dépendance circulaire avec le store.
let onUnauthorized = null
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    if (error.response?.status === 401 && !url.includes('/auth/') && onUnauthorized) {
      onUnauthorized()
    }
    return Promise.reject(error)
  }
)

// Transforme une erreur axios en message lisible pour l'utilisateur
export function messageErreur(error) {
  if (!error.response) return 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.'
  const data = error.response.data || {}
  if (Array.isArray(data.erreurs) && data.erreurs.length) {
    const messages = data.erreurs.map((e) => {
      const texte = typeof e === 'string' ? e : e.msg
      // Traduction des erreurs d'unicité de Sequelize ("email must be unique")
      const doublon = /^(\w+) must be unique$/.exec(texte)
      return doublon ? `La valeur du champ « ${doublon[1]} » est déjà utilisée.` : texte
    })
    return [...new Set(messages)].join(' ')
  }
  return data.message || `Erreur ${error.response.status}`
}

// Adresse complète d'une image enregistrée par multer (/uploads/...)
export function urlImage(chemin) {
  if (!chemin) return null
  return chemin.startsWith('http') ? chemin : `${API_URL}${chemin}`
}

export default api
