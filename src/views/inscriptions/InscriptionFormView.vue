<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInscriptionStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { etudiantService, coursService } from '@/services'
import { nomEtudiant, STATUTS } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useInscriptionStore()
const notif = useNotificationStore()
const router = useRouter()

const aujourdhui = new Date().toISOString().slice(0, 10)
const form = reactive({ etudiantId: '', coursId: '', dateInscription: aujourdhui, statut: 'active' })
const { erreurs, valider, validerChamp } = useValidation(form, {
  etudiantId: [regles.requis('Choisissez un étudiant.')],
  coursId: [regles.requis('Choisissez un cours.')],
  dateInscription: [regles.requis('La date est obligatoire.')],
  statut: [regles.requis('Le statut est obligatoire.')]
})

const etudiants = ref([])
const cours = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

onMounted(async () => {
  try {
    const [e, c] = await Promise.all([etudiantService.listerTout(), coursService.listerTout()])
    etudiants.value = e
    cours.value = c
    if (estModification.value) {
      const i = await store.chargerUn(props.id)
      Object.assign(form, { etudiantId: i.etudiantId, coursId: i.coursId, dateInscription: i.dateInscription, statut: i.statut })
    }
  } catch { erreurServeur.value = store.erreur || 'Impossible de charger les données.' }
})

async function soumettre() {
  erreurServeur.value = null
  if (!valider()) return
  enregistrement.value = true
  try {
    const r = estModification.value ? await store.modifier(props.id, { ...form }) : await store.creer({ ...form })
    notif.succes(estModification.value ? 'Inscription modifiée.' : 'Inscription créée.')
    router.push(`/inscriptions/${r.id}`)
  } catch {
    erreurServeur.value = store.erreur?.includes('déjà utilisée')
      ? 'Cet étudiant est déjà inscrit à ce cours.'
      : store.erreur
  } finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <PageHeader :titre="estModification ? 'Modifier l’inscription' : 'Nouvelle inscription'" icone="bi-card-checklist" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-md-6">
            <label for="e" class="form-label required">Étudiant</label>
            <select id="e" v-model="form.etudiantId" class="form-select" :class="{ 'is-invalid': erreurs.etudiantId }" @change="validerChamp('etudiantId')">
              <option value="">— Choisir —</option>
              <option v-for="e in etudiants" :key="e.id" :value="e.id">{{ nomEtudiant(e) }} ({{ e.matricule }})</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.etudiantId }}</div>
          </div>
          <div class="col-md-6">
            <label for="c" class="form-label required">Cours</label>
            <select id="c" v-model="form.coursId" class="form-select" :class="{ 'is-invalid': erreurs.coursId }" @change="validerChamp('coursId')">
              <option value="">— Choisir —</option>
              <option v-for="c in cours" :key="c.id" :value="c.id">{{ c.code }} — {{ c.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.coursId }}</div>
          </div>
          <div class="col-md-6">
            <label for="d" class="form-label required">Date d’inscription</label>
            <input id="d" v-model="form.dateInscription" type="date" class="form-control" :class="{ 'is-invalid': erreurs.dateInscription }" @blur="validerChamp('dateInscription')" />
            <div class="invalid-feedback">{{ erreurs.dateInscription }}</div>
          </div>
          <div class="col-md-6">
            <label for="s" class="form-label required">Statut</label>
            <select id="s" v-model="form.statut" class="form-select" :class="{ 'is-invalid': erreurs.statut }">
              <option v-for="(s, cle) in STATUTS" :key="cle" :value="cle">{{ s.label }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.statut }}</div>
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
