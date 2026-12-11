<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNoteStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { nomEtudiant, formatDate, classeNote } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'

const props = defineProps({ id: String })
const store = useNoteStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const note = ref(null)
const confirmer = ref(false)

onMounted(async () => { try { note.value = await store.chargerUn(props.id) } catch { /* store.erreur */ } })

const champs = computed(() => {
  const i = note.value?.inscription
  return [
    { label: 'Étudiant', valeur: nomEtudiant(i?.etudiant), lien: `/etudiants/${i?.etudiantId}` },
    { label: 'Cours', valeur: i?.cours ? `${i.cours.code} — ${i.cours.nom}` : null, lien: `/cours/${i?.coursId}` },
    { label: 'Inscription', valeur: i ? `#${i.id}` : null, lien: `/inscriptions/${i?.id}` },
    { label: 'Appréciation', valeur: note.value?.appreciation },
    { label: 'Dernière modification', valeur: formatDate(note.value?.updatedAt) }
  ]
})

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Note supprimée.'); router.push('/notes') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <RouterLink to="/notes" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Notes</RouterLink>
    <EtatChargement :chargement="store.chargement && !note" :erreur="!note ? store.erreur : null" />
    <div v-if="note" class="card-ug p-4 mt-3">
      <div class="d-flex flex-column flex-sm-row justify-content-between gap-3 mb-4">
        <div class="d-flex align-items-center gap-3">
          <div class="rond" :class="classeNote(note.note)">{{ Number(note.note) }}</div>
          <div><h1 class="h4 fw-bold mb-0">Résultat</h1><span class="text-muted small">sur 100</span></div>
        </div>
        <div v-if="auth.estAdmin" class="d-flex gap-2 align-items-start">
          <RouterLink :to="`/notes/${note.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
          <button class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
        </div>
      </div>
      <FicheDetail :champs="champs" />
    </div>
    <ConfirmModal :visible="confirmer" message="Supprimer cette note ?" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>

<style scoped>
.rond { width: 72px; height: 72px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 700; }
</style>
