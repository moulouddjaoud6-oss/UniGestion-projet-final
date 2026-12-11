<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCoursStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { professeurService, departementService } from '@/services'
import { nomProfesseur } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useCoursStore()
const notif = useNotificationStore()
const router = useRouter()

const form = reactive({ code: '', nom: '', description: '', credits: 3, professeurId: '', departementId: '' })
const { erreurs, valider, validerChamp } = useValidation(form, {
  code: [regles.requis('Le code est obligatoire.'), regles.pattern(/^[A-Z]{2,6}-?\d{2,5}[A-Z]?$/, 'Format attendu : lettres puis chiffres (ex. WEB101).')],
  nom: [regles.requis('Le nom est obligatoire.'), regles.minLongueur(3), regles.maxLongueur(150)],
  description: [regles.maxLongueur(2000)],
  credits: [regles.requis('Les crédits sont obligatoires.'), regles.entier(), regles.entre(1, 30, 'Entre 1 et 30 crédits.')],
  professeurId: [regles.requis('Choisissez un professeur.')],
  departementId: [regles.requis('Choisissez un département.')]
})

const professeurs = ref([])
const departements = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

// On propose d'abord les professeurs du département choisi
const professeursFiltres = computed(() =>
  form.departementId ? professeurs.value.filter((p) => p.departementId === Number(form.departementId)) : professeurs.value
)

onMounted(async () => {
  try {
    const [p, d] = await Promise.all([professeurService.listerTout(), departementService.listerTout()])
    professeurs.value = p
    departements.value = d
    if (estModification.value) {
      const c = await store.chargerUn(props.id)
      Object.assign(form, {
        code: c.code, nom: c.nom, description: c.description || '', credits: c.credits,
        professeurId: c.professeurId, departementId: c.departementId
      })
    }
  } catch { erreurServeur.value = store.erreur || 'Impossible de charger les données.' }
})

function changerDepartement() {
  validerChamp('departementId')
  // Si le professeur choisi n'appartient pas au département, on le retire
  if (form.professeurId && !professeursFiltres.value.some((p) => p.id === Number(form.professeurId))) form.professeurId = ''
}

async function soumettre() {
  erreurServeur.value = null
  form.code = form.code.trim().toUpperCase()
  if (!valider()) return
  enregistrement.value = true
  try {
    const donnees = { ...form, nom: form.nom.trim(), description: form.description.trim(), credits: Number(form.credits) }
    const r = estModification.value ? await store.modifier(props.id, donnees) : await store.creer(donnees)
    notif.succes(estModification.value ? 'Cours modifié.' : 'Cours créé.')
    router.push(`/cours/${r.id}`)
  } catch { erreurServeur.value = store.erreur }
  finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 820px">
    <PageHeader :titre="estModification ? 'Modifier le cours' : 'Nouveau cours'" icone="bi-journal-bookmark" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-sm-4">
            <label for="code" class="form-label required">Code</label>
            <input id="code" v-model="form.code" class="form-control text-uppercase" placeholder="WEB101" :class="{ 'is-invalid': erreurs.code }" @blur="form.code = form.code.toUpperCase(); validerChamp('code')" />
            <div class="invalid-feedback">{{ erreurs.code }}</div>
          </div>
          <div class="col-sm-8">
            <label for="nom" class="form-label required">Nom</label>
            <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" @blur="validerChamp('nom')" />
            <div class="invalid-feedback">{{ erreurs.nom }}</div>
          </div>
          <div class="col-12">
            <label for="desc" class="form-label">Description</label>
            <textarea id="desc" v-model="form.description" rows="3" class="form-control" :class="{ 'is-invalid': erreurs.description }" @blur="validerChamp('description')"></textarea>
            <div class="invalid-feedback">{{ erreurs.description }}</div>
          </div>
          <div class="col-sm-4">
            <label for="cr" class="form-label required">Crédits</label>
            <input id="cr" v-model="form.credits" type="number" min="1" max="30" class="form-control" :class="{ 'is-invalid': erreurs.credits }" @blur="validerChamp('credits')" />
            <div class="invalid-feedback">{{ erreurs.credits }}</div>
          </div>
          <div class="col-sm-8">
            <label for="d" class="form-label required">Département</label>
            <select id="d" v-model="form.departementId" class="form-select" :class="{ 'is-invalid': erreurs.departementId }" @change="changerDepartement">
              <option value="">— Choisir —</option>
              <option v-for="d in departements" :key="d.id" :value="d.id">{{ d.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.departementId }}</div>
          </div>
          <div class="col-12">
            <label for="p" class="form-label required">Professeur responsable</label>
            <select id="p" v-model="form.professeurId" class="form-select" :class="{ 'is-invalid': erreurs.professeurId }" @change="validerChamp('professeurId')">
              <option value="">— Choisir —</option>
              <option v-for="p in professeursFiltres" :key="p.id" :value="p.id">{{ nomProfesseur(p) }}<template v-if="p.specialite"> — {{ p.specialite }}</template></option>
            </select>
            <div class="invalid-feedback">{{ erreurs.professeurId }}</div>
            <div v-if="form.departementId && !professeursFiltres.length" class="form-text text-warning">Aucun professeur dans ce département.</div>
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
