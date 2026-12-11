<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDepartementStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { coursService, professeurService } from '@/services'
import { urlImage } from '@/services/api'
import { formatDate, nomProfesseur } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const props = defineProps({ id: String })
const store = useDepartementStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()

const departement = ref(null)
const cours = ref([])
const professeurs = ref([])
const confirmer = ref(false)

onMounted(async () => {
  try {
    departement.value = await store.chargerUn(props.id)
    // Éléments rattachés à ce département
    const [c, p] = await Promise.all([coursService.listerTout(), professeurService.listerTout()])
    cours.value = c.filter((x) => x.departementId === departement.value.id)
    professeurs.value = p.filter((x) => x.departementId === departement.value.id)
  } catch { /* erreur affichée par le store */ }
})

const champs = computed(() => [
  { label: 'Nom', valeur: departement.value?.nom },
  { label: 'Description', valeur: departement.value?.description },
  { label: 'Créé le', valeur: formatDate(departement.value?.createdAt) }
])

async function supprimer() {
  try {
    await store.supprimer(props.id)
    notif.succes('Département supprimé.')
    router.push('/departements')
  } catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap">
    <RouterLink to="/departements" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Départements</RouterLink>
    <EtatChargement :chargement="store.chargement && !departement" :erreur="!departement ? store.erreur : null" />

    <template v-if="departement">
      <div class="card-ug overflow-hidden mt-3">
        <img v-if="departement.image" :src="urlImage(departement.image)" class="w-100" style="max-height:240px;object-fit:cover" :alt="departement.nom" />
        <div class="p-4">
          <div class="d-flex flex-column flex-sm-row justify-content-between gap-2 mb-3">
            <h1 class="h3 fw-bold mb-0">{{ departement.nom }}</h1>
            <div v-if="auth.estAdmin" class="d-flex gap-2">
              <RouterLink :to="`/departements/${departement.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
              <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
            </div>
          </div>
          <FicheDetail :champs="champs" />
        </div>
      </div>

      <div class="row g-4 mt-1">
        <div class="col-lg-6">
          <div class="card-ug h-100">
            <h2 class="h6 fw-bold p-3 border-bottom mb-0">Professeurs ({{ professeurs.length }})</h2>
            <ul class="list-group list-group-flush">
              <li v-for="p in professeurs" :key="p.id" class="list-group-item px-3">
                <RouterLink :to="`/professeurs/${p.id}`">{{ nomProfesseur(p) }}</RouterLink>
                <span class="text-muted small ms-2">{{ p.specialite }}</span>
              </li>
              <li v-if="!professeurs.length" class="list-group-item px-3 text-muted small">Aucun professeur.</li>
            </ul>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="card-ug h-100">
            <h2 class="h6 fw-bold p-3 border-bottom mb-0">Cours ({{ cours.length }})</h2>
            <ul class="list-group list-group-flush">
              <li v-for="c in cours" :key="c.id" class="list-group-item px-3 d-flex justify-content-between">
                <RouterLink :to="`/cours/${c.id}`">{{ c.code }} — {{ c.nom }}</RouterLink>
                <span class="badge text-bg-light border">{{ c.credits }} cr.</span>
              </li>
              <li v-if="!cours.length" class="list-group-item px-3 text-muted small">Aucun cours.</li>
            </ul>
          </div>
        </div>
      </div>
    </template>

    <ConfirmModal :visible="confirmer" :message="`Supprimer le département « ${departement?.nom} » ?`" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
