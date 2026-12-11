import { createApp } from 'vue'
import { createPinia } from 'pinia'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './assets/main.css'

import App from './App.vue'
import router from './router'
import { setUnauthorizedHandler } from './services/api'
import { useAuthStore } from './stores/auth'
import { useNotificationStore } from './stores/notification'

const app = createApp(App)
app.use(createPinia())
app.use(router)

// Jeton expiré ou invalide : on déconnecte et on renvoie vers la connexion
setUnauthorizedHandler(() => {
  const auth = useAuthStore()
  if (!auth.estConnecte) return
  auth.deconnexion()
  useNotificationStore().erreur('Votre session a expiré. Veuillez vous reconnecter.')
  router.push({ name: 'connexion', query: { redirection: router.currentRoute.value.fullPath } })
})

app.mount('#app')
