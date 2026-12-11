import api from './api'

// Endpoint : GET /api/roles (lecture seule côté backend)
export default {
  lister: () => api.get('/roles', { params: { limit: 100 } }).then((r) => r.data),
  listerTout: () => api.get('/roles', { params: { limit: 100 } }).then((r) => r.data.donnees)
}
