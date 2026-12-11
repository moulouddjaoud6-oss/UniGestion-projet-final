<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEtudiantStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { useImage } from '@/composables/useImage'
import { utilisateurService } from '@/services'
import { nomPersonne } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import ChampImage from '@/components/ChampImage.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useEtudiantStore()
const notif = useNotificationStore()
const router = useRouter()

const form = reactive({ utilisateurId: '', matricule: '', dateNaissance: '', telephone: '', adresse: '' })
const imageActuelle = ref(null)
const { fichier, apercu, erreurImage, choisir } = useImage()
const { erreurs, valider, validerChamp } = useValidation(form, {
  utilisateurId: [regles.requis('Choisissez le compte utilisateur.')],
  matricule: [
    regles.requis('Le matricule est obligatoire.'),
    regles.pattern(/^[A-Z0-9-]{4,20}$/, 'Lettres majuscules, chiffres ou tirets (4 à 20 caractères). Ex. : ETU2026001')
  ],
  dateNaissance: [regles.datePassee('La date de naissance doit être dans le passé.')],
  telephone: [regles.telephone()],
  adresse: [regles.maxLongueur(255)]
})

const utilisateurs = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

// Seuls les comptes ayant le rôle Etudiant sont proposés
const comptesEtudiants = computed(() =>
  utilisateurs.value.filter((u) => !u.role || u.role.nom === 'Etudiant' || u.id === Number(form.utilisateurId))
)

onMounted(async () => {
  try {
    utilisateurs.value = await utilisateurService.listerTout()
    if (estModification.value) {
      const e = await store.chargerUn(props.id)
      Object.assign(form, {
        utilisateurId: e.utilisateurId, matricule: e.matricule, dateNaissance: e.dateNaissance || '',
        telephone: e.telephone || '', adresse: e.adresse || ''
      })
      imageActuelle.value = e.photo
    }
  } catch { erreurServeur.value = store.erreur || 'Impossible de charger les données.' }
})

async function soumettre() {
  erreurServeur.value = null
  form.matricule = form.matricule.trim().toUpperCase()
  if (!valider() || erreurImage.value) return
  enregistrement.value = true
  try {
    const donnees = { ...form, telephone: form.telephone.trim(), adresse: form.adresse.trim() }
    const r = estModification.value
      ? await store.modifier(props.id, donnees, fichier.value)
      : await store.creer(donnees, fichier.value)
    notif.succes(estModification.value ? 'Étudiant modifié.' : 'Étudiant ajouté.')
    router.push(`/etudiants/${r.id}`)
  } catch { erreurServeur.value = store.erreur }
  finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 820px">
    <PageHeader :titre="estModification ? 'Modifier l’étudiant' : 'Nouvel étudiant'" icone="bi-mortarboard" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-md-6">
            <label for="u" class="form-label required">Compte utilisateur</label>
            <select id="u" v-model="form.utilisateurId" class="form-select" :class="{ 'is-invalid': erreurs.utilisateurId }" @change="validerChamp('utilisateurId')">
              <option value="">— Choisir —</option>
              <option v-for="u in comptesEtudiants" :key="u.id" :value="u.id">{{ nomPersonne(u) }} ({{ u.email }})</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.utilisateurId }}</div>
            <div class="form-text">Le compte doit avoir le rôle Étudiant.</div>
          </div>
          <div class="col-md-6">
            <label for="m" class="form-label required">Matricule</label>
            <input id="m" v-model="form.matricule" class="form-control text-uppercase" placeholder="ETU2026001" :class="{ 'is-invalid': erreurs.matricule }" @blur="validerChamp('matricule')" />
            <div class="invalid-feedback">{{ erreurs.matricule }}</div>
          </div>
          <div class="col-md-6">
            <label for="dn" class="form-label">Date de naissance</label>
            <input id="dn" v-model="form.dateNaissance" type="date" class="form-control" :class="{ 'is-invalid': erreurs.dateNaissance }" @blur="validerChamp('dateNaissance')" />
            <div class="invalid-feedback">{{ erreurs.dateNaissance }}</div>
          </div>
          <div class="col-md-6">
            <label for="t" class="form-label">Téléphone</label>
            <input id="t" v-model="form.telephone" type="tel" class="form-control" :class="{ 'is-invalid': erreurs.telephone }" @blur="validerChamp('telephone')" />
            <div class="invalid-feedback">{{ erreurs.telephone }}</div>
          </div>
          <div class="col-12">
            <label for="a" class="form-label">Adresse</label>
            <input id="a" v-model="form.adresse" class="form-control" :class="{ 'is-invalid': erreurs.adresse }" @blur="validerChamp('adresse')" />
            <div class="invalid-feedback">{{ erreurs.adresse }}</div>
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
