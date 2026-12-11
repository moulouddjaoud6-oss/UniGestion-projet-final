import api from './api'

/**
 * Prépare le corps d'une requête POST/PUT.
 * - Sans fichier : JSON (les chaînes vides deviennent null).
 * - Avec fichier : multipart/form-data, champ "photo" (attendu par multer).
 */
function preparerDonnees(donnees, fichier) {
  if (!fichier) {
    const json = {}
    for (const [cle, valeur] of Object.entries(donnees)) {
      json[cle] = valeur === '' ? null : valeur
    }
    return json
  }
  const formData = new FormData()
  for (const [cle, valeur] of Object.entries(donnees)) {
    if (valeur !== '' && valeur !== null && valeur !== undefined) formData.append(cle, valeur)
  }
  formData.append('photo', fichier)
  return formData
}

/**
 * Crée un service CRUD pour une ressource du backend.
 * Chaque ressource expose : GET /, GET /:id, POST /, PUT /:id, DELETE /:id
 */
export function creerServiceCrud(ressource) {
  return {
    lister: (page = 1, limite = 10) =>
      api.get(`/${ressource}`, { params: { page, limit: limite } }).then((r) => r.data),

    // Récupère jusqu'à 100 éléments (utile pour remplir les listes déroulantes)
    listerTout: () =>
      api.get(`/${ressource}`, { params: { page: 1, limit: 100 } }).then((r) => r.data.donnees),

    obtenir: (id) => api.get(`/${ressource}/${id}`).then((r) => r.data),

    creer: (donnees, fichier = null) =>
      api.post(`/${ressource}`, preparerDonnees(donnees, fichier)).then((r) => r.data),

    modifier: (id, donnees, fichier = null) =>
      api.put(`/${ressource}/${id}`, preparerDonnees(donnees, fichier)).then((r) => r.data),

    supprimer: (id) => api.delete(`/${ressource}/${id}`).then((r) => r.data)
  }
}
