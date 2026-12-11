<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { messageErreur } from '@/services/api'

const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ email: '', motDePasse: '' })
const { erreurs, valider, validerChamp } = useValidation(form, {
  email: [regles.requis('Le courriel est obligatoire.'), regles.email()],
  motDePasse: [regles.requis('Le mot de passe est obligatoire.')]
})

const chargement = ref(false)
const erreurServeur = ref(null)
const voirMotDePasse = ref(false)

async function soumettre() {
  erreurServeur.value = null
  if (!valider()) return
  chargement.value = true
  try {
    await auth.connexion(form.email.trim(), form.motDePasse)
    notif.succes(`Bienvenue ${auth.utilisateur.prenom} !`)
    router.push(route.query.redirection || '/tableau-de-bord')
  } catch (e) {
    erreurServeur.value = messageErreur(e)
  } finally {
    chargement.value = false
  }
}
</script>

<template>
  <div class="container page-wrap d-flex justify-content-center">
    <div class="card-ug p-4 p-md-5 w-100" style="max-width: 440px">
      <div class="text-center mb-4">
        <i class="bi bi-mortarboard-fill text-accent display-5"></i>
        <h1 class="h4 fw-bold mt-2">Connexion</h1>
        <p class="text-muted small mb-0">Accédez à votre espace UniGestion</p>
      </div>

      <div v-if="erreurServeur" class="alert alert-danger py-2 small"><i class="bi bi-x-circle me-1"></i>{{ erreurServeur }}</div>

      <form novalidate @submit.prevent="soumettre">
        <div class="mb-3">
          <label for="email" class="form-label">Courriel</label>
          <input id="email" v-model="form.email" type="email" class="form-control" autocomplete="email"
                 :class="{ 'is-invalid': erreurs.email }" @blur="validerChamp('email')" />
          <div class="invalid-feedback">{{ erreurs.email }}</div>
        </div>
        <div class="mb-4">
          <label for="mdp" class="form-label">Mot de passe</label>
          <div class="input-group has-validation">
            <input id="mdp" v-model="form.motDePasse" :type="voirMotDePasse ? 'text' : 'password'" class="form-control"
                   autocomplete="current-password" :class="{ 'is-invalid': erreurs.motDePasse }" @blur="validerChamp('motDePasse')" />
            <button type="button" class="btn btn-outline-secondary" @click="voirMotDePasse = !voirMotDePasse" :title="voirMotDePasse ? 'Masquer' : 'Afficher'">
              <i class="bi" :class="voirMotDePasse ? 'bi-eye-slash' : 'bi-eye'"></i>
            </button>
            <div class="invalid-feedback">{{ erreurs.motDePasse }}</div>
          </div>
        </div>
        <button class="btn btn-primary w-100 py-2" :disabled="chargement">
          <span v-if="chargement" class="spinner-border spinner-border-sm me-1"></span>Se connecter
        </button>
      </form>

      <p class="text-center small text-muted mt-4 mb-0">
        Pas encore de compte ? <RouterLink to="/inscription">Créer un compte</RouterLink>
      </p>
    </div>
  </div>
</template>
