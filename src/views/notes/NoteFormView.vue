<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useNoteStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { inscriptionService } from '@/services'
import { nomEtudiant } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)
const store = useNoteStore()
const notif = useNotificationStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ inscriptionId: route.query.inscription ? Number(route.query.inscription) : '', note: '', appreciation: '' })
const { erreurs, valider, validerChamp } = useValidation(form, {
  inscriptionId: [regles.requis('Choisissez une inscription.')],
  note: [regles.requis('La note est obligatoire.'), regles.nombre(), regles.entre(0, 100, 'La note doit être entre 0 et 100.'),
    regles.pattern(/^\d+([.,]\d{1,2})?$/, 'Deux décimales au maximum.')],
  appreciation: [regles.maxLongueur(255)]
})

const inscriptions = ref([])
const enregistrement = ref(false)
const erreurServeur = ref(null)

// Une inscription ne peut avoir qu'une seule note : on cache celles déjà notées
const inscriptionsDisponibles = computed(() =>
  inscriptions.value.filter((i) => !i.note || i.id === Number(form.inscriptionId))
)

onMounted(async () => {
  try {
    inscriptions.value = await inscriptionService.listerTout()
    if (estModification.value) {
      const n = await store.chargerUn(props.id)
      Object.assign(form, { inscriptionId: n.inscriptionId, note: n.note, appreciation: n.appreciation || '' })
    }
  } catch { erreurServeur.value = store.erreur || 'Impossible de charger les données.' }
})

async function soumettre() {
  erreurServeur.value = null
  form.note = String(form.note).replace(',', '.')
  if (!valider()) return
  enregistrement.value = true
  try {
    const donnees = { inscriptionId: form.inscriptionId, note: Number(form.note), appreciation: form.appreciation.trim() }
    const r = estModification.value ? await store.modifier(props.id, donnees) : await store.creer(donnees)
    notif.succes(estModification.value ? 'Note modifiée.' : 'Note enregistrée.')
    router.push(`/notes/${r.id}`)
  } catch {
    erreurServeur.value = store.erreur?.includes('déjà utilisée') ? 'Cette inscription a déjà une note.' : store.erreur
  } finally { enregistrement.value = false }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <PageHeader :titre="estModification ? 'Modifier la note' : 'Saisir une note'" icone="bi-clipboard-data" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="row g-3">
          <div class="col-12">
            <label for="i" class="form-label required">Inscription (étudiant — cours)</label>
            <select id="i" v-model="form.inscriptionId" class="form-select" :class="{ 'is-invalid': erreurs.inscriptionId }" @change="validerChamp('inscriptionId')">
              <option value="">— Choisir —</option>
              <option v-for="i in inscriptionsDisponibles" :key="i.id" :value="i.id">{{ nomEtudiant(i.etudiant) }} — {{ i.cours?.code }} {{ i.cours?.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.inscriptionId }}</div>
            <div v-if="!inscriptionsDisponibles.length" class="form-text text-warning">Toutes les inscriptions ont déjà une note.</div>
          </div>
          <div class="col-sm-4">
            <label for="n" class="form-label required">Note (/100)</label>
            <input id="n" v-model="form.note" inputmode="decimal" class="form-control" :class="{ 'is-invalid': erreurs.note }" @blur="validerChamp('note')" />
            <div class="invalid-feedback">{{ erreurs.note }}</div>
          </div>
          <div class="col-sm-8">
            <label for="a" class="form-label">Appréciation</label>
            <input id="a" v-model="form.appreciation" class="form-control" placeholder="Ex. : Bon travail" :class="{ 'is-invalid': erreurs.appreciation }" @blur="validerChamp('appreciation')" />
            <div class="invalid-feedback">{{ erreurs.appreciation }}</div>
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
