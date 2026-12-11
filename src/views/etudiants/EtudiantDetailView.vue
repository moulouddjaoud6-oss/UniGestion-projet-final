<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEtudiantStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { inscriptionService } from '@/services'
import { nomEtudiant, formatDate, STATUTS, classeNote } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import Avatar from '@/components/Avatar.vue'

const props = defineProps({ id: String })
const store = useEtudiantStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const etudiant = ref(null)
const inscriptions = ref([])
const confirmer = ref(false)

onMounted(async () => {
  try {
    etudiant.value = await store.chargerUn(props.id)
    inscriptions.value = (await inscriptionService.listerTout()).filter((i) => i.etudiantId === etudiant.value.id)
  } catch { /* store.erreur */ }
})

const champs = computed(() => [
  { label: 'Matricule', valeur: etudiant.value?.matricule },
  { label: 'Courriel', valeur: etudiant.value?.utilisateur?.email },
  { label: 'Date de naissance', valeur: formatDate(etudiant.value?.dateNaissance) },
  { label: 'Téléphone', valeur: etudiant.value?.telephone },
  { label: 'Adresse', valeur: etudiant.value?.adresse }
])

// Moyenne des notes de l'étudiant
const moyenne = computed(() => {
  const notes = inscriptions.value.filter((i) => i.note).map((i) => Number(i.note.note))
  return notes.length ? (notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(1) : null
})

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Étudiant supprimé.'); router.push('/etudiants') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 960px">
    <RouterLink to="/etudiants" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Étudiants</RouterLink>
    <EtatChargement :chargement="store.chargement && !etudiant" :erreur="!etudiant ? store.erreur : null" />
    <template v-if="etudiant">
      <div class="card-ug p-4 mt-3">
        <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3 mb-4">
          <Avatar :src="etudiant.photo" :nom="nomEtudiant(etudiant)" :taille="88" />
          <div class="flex-grow-1">
            <h1 class="h3 fw-bold mb-1">{{ nomEtudiant(etudiant) }}</h1>
            <span class="badge text-bg-light border me-1">Étudiant</span>
            <span v-if="moyenne" class="badge" :class="classeNote(moyenne)">Moyenne : {{ moyenne }} / 100</span>
          </div>
          <div v-if="auth.estAdmin" class="d-flex gap-2">
            <RouterLink :to="`/etudiants/${etudiant.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
            <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
          </div>
        </div>
        <FicheDetail :champs="champs" />
      </div>

      <div class="card-ug mt-4">
        <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
          <h2 class="h6 fw-bold mb-0">Inscriptions et résultats ({{ inscriptions.length }})</h2>
          <RouterLink v-if="auth.estAdmin" to="/inscriptions/nouveau" class="btn btn-sm btn-outline-primary"><i class="bi bi-plus"></i> Inscrire</RouterLink>
        </div>
        <div class="table-responsive">
          <table class="table table-ug table-responsive-cards mb-0">
            <thead><tr><th>Cours</th><th>Date</th><th>Statut</th><th>Note</th></tr></thead>
            <tbody>
              <tr v-for="i in inscriptions" :key="i.id">
                <td data-label="Cours"><RouterLink :to="`/cours/${i.coursId}`">{{ i.cours?.code }} — {{ i.cours?.nom }}</RouterLink></td>
                <td data-label="Date">{{ formatDate(i.dateInscription) }}</td>
                <td data-label="Statut"><span class="badge" :class="STATUTS[i.statut]?.classe">{{ STATUTS[i.statut]?.label }}</span></td>
                <td data-label="Note">
                  <span v-if="i.note" class="badge" :class="classeNote(i.note.note)">{{ i.note.note }}</span>
                  <span v-else class="text-muted small">—</span>
                </td>
              </tr>
              <tr v-if="!inscriptions.length"><td colspan="4" class="text-muted small text-center py-3">Aucune inscription.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
    <ConfirmModal :visible="confirmer" :message="`Supprimer ${nomEtudiant(etudiant)} ?`" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
