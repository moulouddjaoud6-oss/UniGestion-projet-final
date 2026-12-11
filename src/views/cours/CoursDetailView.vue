<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCoursStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { inscriptionService } from '@/services'
import { nomProfesseur, nomEtudiant, formatDate, STATUTS, classeNote } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const props = defineProps({ id: String })
const store = useCoursStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const cours = ref(null)
const inscriptions = ref([])
const confirmer = ref(false)

onMounted(async () => {
  try {
    cours.value = await store.chargerUn(props.id)
    inscriptions.value = (await inscriptionService.listerTout()).filter((i) => i.coursId === cours.value.id)
  } catch { /* store.erreur */ }
})

const champs = computed(() => [
  { label: 'Code', valeur: cours.value?.code },
  { label: 'Crédits', valeur: cours.value?.credits },
  { label: 'Professeur', valeur: nomProfesseur(cours.value?.professeur), lien: `/professeurs/${cours.value?.professeurId}` },
  { label: 'Département', valeur: cours.value?.departement?.nom, lien: `/departements/${cours.value?.departementId}` },
  { label: 'Description', valeur: cours.value?.description }
])

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Cours supprimé.'); router.push('/cours') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 960px">
    <RouterLink to="/cours" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Cours</RouterLink>
    <EtatChargement :chargement="store.chargement && !cours" :erreur="!cours ? store.erreur : null" />
    <template v-if="cours">
      <div class="card-ug p-4 mt-3">
        <div class="d-flex flex-column flex-sm-row justify-content-between gap-2 mb-3">
          <div>
            <span class="badge text-bg-primary mb-2">{{ cours.code }}</span>
            <h1 class="h3 fw-bold mb-0">{{ cours.nom }}</h1>
          </div>
          <div v-if="auth.estAdmin" class="d-flex gap-2 align-items-start">
            <RouterLink :to="`/cours/${cours.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
            <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
          </div>
        </div>
        <FicheDetail :champs="champs" />
      </div>

      <div class="card-ug mt-4">
        <h2 class="h6 fw-bold p-3 border-bottom mb-0">Étudiants inscrits ({{ inscriptions.length }})</h2>
        <div class="table-responsive">
          <table class="table table-ug table-responsive-cards mb-0">
            <thead><tr><th>Étudiant</th><th>Date</th><th>Statut</th><th>Note</th></tr></thead>
            <tbody>
              <tr v-for="i in inscriptions" :key="i.id">
                <td data-label="Étudiant"><RouterLink :to="`/etudiants/${i.etudiantId}`">{{ nomEtudiant(i.etudiant) }}</RouterLink></td>
                <td data-label="Date">{{ formatDate(i.dateInscription) }}</td>
                <td data-label="Statut"><span class="badge" :class="STATUTS[i.statut]?.classe">{{ STATUTS[i.statut]?.label }}</span></td>
                <td data-label="Note"><span v-if="i.note" class="badge" :class="classeNote(i.note.note)">{{ i.note.note }}</span><span v-else class="text-muted small">—</span></td>
              </tr>
              <tr v-if="!inscriptions.length"><td colspan="4" class="text-muted small text-center py-3">Aucun étudiant inscrit.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
    <ConfirmModal :visible="confirmer" :message="`Supprimer le cours ${cours?.code} ?`" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
