<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProfesseurStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { useImage } from '@/composables/useImage'
import { utilisateurService, departementService } from '@/services'
import { nomPersonne } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import ChampImage from '@/components/ChampImage.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useProfesseurStore()
const notif = useNotificationStore()
const router = useRouter()

const form = reactive({ utilisateurId: '', departementId: '', specialite: '', telephone: '', adresse: '' })
const imageActuelle = ref(null)
const { fichier, apercu, erreurImage, choisir } = useImage()
const { erreurs, valider, validerChamp } = useValidation(form, {
  utilisateurId: [regles.requis('Choisissez le compte utilisateur.')],
  departementId: [regles.requis('Choisissez un département.')],
  specialite: [regles.maxLongueur(120)],
  telephone: [regles.telephone()],
  adresse: [regles.maxLongueur(255)]
})

const utilisateurs = ref([])
const departements = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

// Seuls les comptes ayant le rôle Professeur sont proposés
const comptesProfesseurs = computed(() =>
  utilisateurs.value.filter((u) => !u.role || u.role.nom === 'Professeur' || u.id === Number(form.utilisateurId))
)

onMounted(async () => {
  try {
    const [u, d] = await Promise.all([utilisateurService.listerTout(), departementService.listerTout()])
    utilisateurs.value = u
    departements.value = d
    if (estModification.value) {
      const p = await store.chargerUn(props.id)
      Object.assign(form, {
        utilisateurId: p.utilisateurId, departementId: p.departementId,
        specialite: p.specialite || '', telephone: p.telephone || '', adresse: p.adresse || ''
      })
      imageActuelle.value = p.photo
    }
  } catch (e) {
    erreurServeur.value = store.erreur || 'Impossible de charger les données. (La liste des utilisateurs est réservée à l’administrateur.)'
  }
})

async function soumettre() {
  erreurServeur.value = null
  if (!valider() || erreurImage.value) return
  enregistrement.value = true
  try {
    const donnees = { ...form, specialite: form.specialite.trim(), telephone: form.telephone.trim(), adresse: form.adresse.trim() }
    const r = estModification.value
      ? await store.modifier(props.id, donnees, fichier.value)
      : await store.creer(donnees, fichier.value)
    notif.succes(estModification.value ? 'Professeur modifié.' : 'Professeur ajouté.')
    router.push(`/professeurs/${r.id}`)
  } catch { erreurServeur.value = store.erreur }
  finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 820px">
    <PageHeader :titre="estModification ? 'Modifier le professeur' : 'Nouveau professeur'" icone="bi-person-workspace" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-md-6">
            <label for="u" class="form-label required">Compte utilisateur</label>
            <select id="u" v-model="form.utilisateurId" class="form-select" :class="{ 'is-invalid': erreurs.utilisateurId }" @change="validerChamp('utilisateurId')">
              <option value="">— Choisir —</option>
              <option v-for="u in comptesProfesseurs" :key="u.id" :value="u.id">{{ nomPersonne(u) }} ({{ u.email }})</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.utilisateurId }}</div>
            <div class="form-text">Le compte doit avoir le rôle Professeur. <RouterLink to="/utilisateurs/nouveau">Créer un compte</RouterLink></div>
          </div>
          <div class="col-md-6">
            <label for="d" class="form-label required">Département</label>
            <select id="d" v-model="form.departementId" class="form-select" :class="{ 'is-invalid': erreurs.departementId }" @change="validerChamp('departementId')">
              <option value="">— Choisir —</option>
              <option v-for="d in departements" :key="d.id" :value="d.id">{{ d.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.departementId }}</div>
          </div>
          <div class="col-md-6">
            <label for="s" class="form-label">Spécialité</label>
            <input id="s" v-model="form.specialite" class="form-control" :class="{ 'is-invalid': erreurs.specialite }" @blur="validerChamp('specialite')" />
            <div class="invalid-feedback">{{ erreurs.specialite }}</div>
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
