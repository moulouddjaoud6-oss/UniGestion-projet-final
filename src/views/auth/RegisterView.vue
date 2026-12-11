<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { messageErreur } from '@/services/api'

const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()

const form = reactive({ nom: '', prenom: '', email: '', motDePasse: '', confirmation: '' })
const { erreurs, valider, validerChamp } = useValidation(form, {
  nom: [regles.requis('Le nom est obligatoire.'), regles.maxLongueur(80)],
  prenom: [regles.requis('Le prénom est obligatoire.'), regles.maxLongueur(80)],
  email: [regles.requis('Le courriel est obligatoire.'), regles.email(), regles.maxLongueur(150)],
  motDePasse: [regles.requis('Le mot de passe est obligatoire.'), regles.motDePasseFort()],
  confirmation: [regles.requis('Confirmez le mot de passe.'), regles.identique(() => form.motDePasse, 'Les mots de passe ne correspondent pas.')]
})

const chargement = ref(false)
const erreurServeur = ref(null)

async function soumettre() {
  erreurServeur.value = null
  if (!valider()) return
  chargement.value = true
  try {
    const { confirmation, ...donnees } = form
    await auth.inscription({ ...donnees, nom: donnees.nom.trim(), prenom: donnees.prenom.trim(), email: donnees.email.trim() })
    notif.succes('Compte créé ! Vous pouvez maintenant vous connecter.')
    router.push({ name: 'connexion' })
  } catch (e) {
    erreurServeur.value = messageErreur(e)
  } finally {
    chargement.value = false
  }
}
</script>

<template>
  <div class="container page-wrap d-flex justify-content-center">
    <div class="card-ug p-4 p-md-5 w-100" style="max-width: 560px">
      <div class="text-center mb-4">
        <h1 class="h4 fw-bold">Créer un compte étudiant</h1>
        <p class="text-muted small mb-0">Votre compte recevra automatiquement le rôle Étudiant.</p>
      </div>

      <div v-if="erreurServeur" class="alert alert-danger py-2 small"><i class="bi bi-x-circle me-1"></i>{{ erreurServeur }}</div>

      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-sm-6">
            <label for="prenom" class="form-label required">Prénom</label>
            <input id="prenom" v-model="form.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" @blur="validerChamp('prenom')" />
            <div class="invalid-feedback">{{ erreurs.prenom }}</div>
          </div>
          <div class="col-sm-6">
            <label for="nom" class="form-label required">Nom</label>
            <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" @blur="validerChamp('nom')" />
            <div class="invalid-feedback">{{ erreurs.nom }}</div>
          </div>
          <div class="col-12">
            <label for="email" class="form-label required">Courriel</label>
            <input id="email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" @blur="validerChamp('email')" />
            <div class="invalid-feedback">{{ erreurs.email }}</div>
          </div>
          <div class="col-sm-6">
            <label for="mdp" class="form-label required">Mot de passe</label>
            <input id="mdp" v-model="form.motDePasse" type="password" autocomplete="new-password" class="form-control" :class="{ 'is-invalid': erreurs.motDePasse }" @blur="validerChamp('motDePasse')" />
            <div class="invalid-feedback">{{ erreurs.motDePasse }}</div>
          </div>
          <div class="col-sm-6">
            <label for="conf" class="form-label required">Confirmation</label>
            <input id="conf" v-model="form.confirmation" type="password" autocomplete="new-password" class="form-control" :class="{ 'is-invalid': erreurs.confirmation }" @blur="validerChamp('confirmation')" />
            <div class="invalid-feedback">{{ erreurs.confirmation }}</div>
          </div>
        </div>
        <button class="btn btn-primary w-100 py-2 mt-4" :disabled="chargement">
          <span v-if="chargement" class="spinner-border spinner-border-sm me-1"></span>Créer mon compte
        </button>
      </form>

      <p class="text-center small text-muted mt-4 mb-0">Déjà inscrit ? <RouterLink to="/connexion">Se connecter</RouterLink></p>
    </div>
  </div>
</template>
