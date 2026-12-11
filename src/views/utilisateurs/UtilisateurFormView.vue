<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUtilisateurStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { useValidation, regles } from '@/composables/useValidation'
import { useImage } from '@/composables/useImage'
import { roleService } from '@/services'
import PageHeader from '@/components/PageHeader.vue'
import ChampImage from '@/components/ChampImage.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useUtilisateurStore()
const notif = useNotificationStore()
const auth = useAuthStore()
const router = useRouter()

const form = reactive({ prenom: '', nom: '', email: '', motDePasse: '', roleId: '' })
const imageActuelle = ref(null)
const { fichier, apercu, erreurImage, choisir } = useImage()

// Le mot de passe est obligatoire à la création, facultatif à la modification
const { erreurs, valider, validerChamp } = useValidation(form, () => ({
  prenom: [regles.requis('Le prénom est obligatoire.'), regles.maxLongueur(80)],
  nom: [regles.requis('Le nom est obligatoire.'), regles.maxLongueur(80)],
  email: [regles.requis('Le courriel est obligatoire.'), regles.email(), regles.maxLongueur(150)],
  motDePasse: estModification.value ? [regles.motDePasseFort()] : [regles.requis('Le mot de passe est obligatoire.'), regles.motDePasseFort()],
  roleId: [regles.requis('Choisissez un rôle.')]
}))

const roles = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

onMounted(async () => {
  try {
    roles.value = await roleService.listerTout()
    if (estModification.value) {
      const u = await store.chargerUn(props.id)
      Object.assign(form, { prenom: u.prenom.trim(), nom: u.nom.trim(), email: u.email, roleId: u.roleId })
      imageActuelle.value = u.photo
    }
  } catch { erreurServeur.value = store.erreur || 'Impossible de charger les données.' }
})

async function soumettre() {
  erreurServeur.value = null
  if (!valider() || erreurImage.value) return
  enregistrement.value = true
  try {
    const donnees = { prenom: form.prenom.trim(), nom: form.nom.trim(), email: form.email.trim(), roleId: form.roleId }
    if (form.motDePasse) donnees.motDePasse = form.motDePasse // seulement s'il est saisi
    const r = estModification.value
      ? await store.modifier(props.id, donnees, fichier.value)
      : await store.creer(donnees, fichier.value)
    // Si l'admin modifie son propre compte, on met à jour la session
    if (r.id === auth.utilisateur?.id) await auth.rafraichir().catch(() => {})
    notif.succes(estModification.value ? 'Utilisateur modifié.' : 'Utilisateur créé.')
    router.push(`/utilisateurs/${r.id}`)
  } catch {
    erreurServeur.value = store.erreur?.includes('déjà utilisée') ? 'Ce courriel est déjà utilisé.' : store.erreur
  } finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 820px">
    <PageHeader :titre="estModification ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'" icone="bi-people" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-md-6">
            <label for="p" class="form-label required">Prénom</label>
            <input id="p" v-model="form.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" @blur="validerChamp('prenom')" />
            <div class="invalid-feedback">{{ erreurs.prenom }}</div>
          </div>
          <div class="col-md-6">
            <label for="n" class="form-label required">Nom</label>
            <input id="n" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" @blur="validerChamp('nom')" />
            <div class="invalid-feedback">{{ erreurs.nom }}</div>
          </div>
          <div class="col-md-6">
            <label for="e" class="form-label required">Courriel</label>
            <input id="e" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" @blur="validerChamp('email')" />
            <div class="invalid-feedback">{{ erreurs.email }}</div>
          </div>
          <div class="col-md-6">
            <label for="r" class="form-label required">Rôle</label>
            <select id="r" v-model="form.roleId" class="form-select" :class="{ 'is-invalid': erreurs.roleId }" @change="validerChamp('roleId')">
              <option value="">— Choisir —</option>
              <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.roleId }}</div>
          </div>
          <div class="col-md-6">
            <label for="m" class="form-label" :class="{ required: !estModification }">Mot de passe</label>
            <input id="m" v-model="form.motDePasse" type="password" autocomplete="new-password" class="form-control"
                   :placeholder="estModification ? 'Laisser vide pour ne pas changer' : ''"
                   :class="{ 'is-invalid': erreurs.motDePasse }" @blur="validerChamp('motDePasse')" />
            <div class="invalid-feedback">{{ erreurs.motDePasse }}</div>
          </div>
          <div class="col-12">
            <ChampImage :apercu="apercu" :image-actuelle="imageActuelle" :erreur="erreurImage" @choisir="choisir" />
          </div>
        </div>
        <div class="d-flex justify-content-end gap-2 mt-4">
          <button type="button" class="btn btn-light" @click="router.back()">Annuler</button>
          <button class="btn btn-primary" :disabled="enregistrement"><span v-if="enregistrement" class="spinner-border spinner-border-sm me-1"></span>Enregistrer</button>
        </div>
      </form>
    </div>
  </div>
</template>
