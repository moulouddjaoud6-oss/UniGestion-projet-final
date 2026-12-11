<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInscriptionStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { nomEtudiant, formatDate, STATUTS, classeNote } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const props = defineProps({ id: String })
const store = useInscriptionStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const inscription = ref(null)
const confirmer = ref(false)

onMounted(async () => { try { inscription.value = await store.chargerUn(props.id) } catch { /* store.erreur */ } })

const champs = computed(() => [
  { label: 'Étudiant', valeur: nomEtudiant(inscription.value?.etudiant), lien: `/etudiants/${inscription.value?.etudiantId}` },
  { label: 'Matricule', valeur: inscription.value?.etudiant?.matricule },
  { label: 'Cours', valeur: inscription.value?.cours ? `${inscription.value.cours.code} — ${inscription.value.cours.nom}` : null, lien: `/cours/${inscription.value?.coursId}` },
  { label: 'Date d’inscription', valeur: formatDate(inscription.value?.dateInscription) }
])

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Inscription supprimée.'); router.push('/inscriptions') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <RouterLink to="/inscriptions" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Inscriptions</RouterLink>
    <EtatChargement :chargement="store.chargement && !inscription" :erreur="!inscription ? store.erreur : null" />
    <div v-if="inscription" class="card-ug p-4 mt-3">
      <div class="d-flex flex-column flex-sm-row justify-content-between gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Inscription #{{ inscription.id }}</h1>
          <span class="badge" :class="STATUTS[inscription.statut]?.classe">{{ STATUTS[inscription.statut]?.label }}</span>
        </div>
        <div v-if="auth.estAdmin" class="d-flex gap-2 align-items-start">
          <RouterLink :to="`/inscriptions/${inscription.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
          <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
        </div>
      </div>
      <FicheDetail :champs="champs" />
      <hr />
      <div class="d-flex justify-content-between align-items-center">
        <span class="text-muted">Note</span>
        <span v-if="inscription.note">
          <RouterLink :to="`/notes/${inscription.note.id}`" class="badge fs-6 text-decoration-none" :class="classeNote(inscription.note.note)">{{ inscription.note.note }} / 100</RouterLink>
        </span>
        <RouterLink v-else-if="auth.estAdmin" :to="{ path: '/notes/nouveau', query: { inscription: inscription.id } }" class="btn btn-sm btn-outline-primary"><i class="bi bi-plus"></i> Saisir la note</RouterLink>
        <span v-else class="text-muted small">Pas encore de note</span>
      </div>
    </div>
    <ConfirmModal :visible="confirmer" message="Supprimer cette inscription ?" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
