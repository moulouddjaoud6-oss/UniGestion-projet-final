<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProfesseurStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { coursService } from '@/services'
import { nomProfesseur, formatDate } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import Avatar from '@/components/Avatar.vue'

const props = defineProps({ id: String })
const store = useProfesseurStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const prof = ref(null)
const cours = ref([])
const confirmer = ref(false)

onMounted(async () => {
  try {
    prof.value = await store.chargerUn(props.id)
    cours.value = (await coursService.listerTout()).filter((c) => c.professeurId === prof.value.id)
  } catch { /* affiché via store.erreur */ }
})

const champs = computed(() => [
  { label: 'Courriel', valeur: prof.value?.utilisateur?.email },
  { label: 'Spécialité', valeur: prof.value?.specialite },
  { label: 'Département', valeur: prof.value?.departement?.nom, lien: `/departements/${prof.value?.departementId}` },
  { label: 'Téléphone', valeur: prof.value?.telephone },
  { label: 'Adresse', valeur: prof.value?.adresse },
  { label: 'Ajouté le', valeur: formatDate(prof.value?.createdAt) }
])

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Professeur supprimé.'); router.push('/professeurs') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 900px">
    <RouterLink to="/professeurs" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Professeurs</RouterLink>
    <EtatChargement :chargement="store.chargement && !prof" :erreur="!prof ? store.erreur : null" />
    <template v-if="prof">
      <div class="card-ug p-4 mt-3">
        <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3 mb-4">
          <Avatar :src="prof.photo" :nom="nomProfesseur(prof)" :taille="88" />
          <div class="flex-grow-1">
            <h1 class="h3 fw-bold mb-1">{{ nomProfesseur(prof) }}</h1>
            <span class="badge text-bg-light border">Professeur</span>
          </div>
          <div v-if="auth.estAdmin" class="d-flex gap-2">
            <RouterLink :to="`/professeurs/${prof.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
            <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
          </div>
        </div>
        <FicheDetail :champs="champs" />
      </div>
      <div class="card-ug mt-4">
        <h2 class="h6 fw-bold p-3 border-bottom mb-0">Cours enseignés ({{ cours.length }})</h2>
        <ul class="list-group list-group-flush">
          <li v-for="c in cours" :key="c.id" class="list-group-item px-3 d-flex justify-content-between">
            <RouterLink :to="`/cours/${c.id}`">{{ c.code }} — {{ c.nom }}</RouterLink>
            <span class="badge text-bg-light border">{{ c.credits }} cr.</span>
          </li>
          <li v-if="!cours.length" class="list-group-item px-3 text-muted small">Aucun cours.</li>
        </ul>
      </div>
    </template>
    <ConfirmModal :visible="confirmer" :message="`Supprimer ${nomProfesseur(prof)} ?`" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
