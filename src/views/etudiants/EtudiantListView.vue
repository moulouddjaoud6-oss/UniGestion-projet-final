<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useEtudiantStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomEtudiant, formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'
import Avatar from '@/components/Avatar.vue'

const store = useEtudiantStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

onMounted(() => store.charger(1).catch(() => {}))

async function supprimer() {
  suppressionEnCours.value = true
  try { await store.supprimer(aSupprimer.value.id); notif.succes('Étudiant supprimé.') }
  catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Étudiants" sous-titre="Les dossiers étudiants" icone="bi-mortarboard">
      <RouterLink v-if="auth.estAdmin" to="/etudiants/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouvel étudiant</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucun étudiant." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Étudiant</th><th>Matricule</th><th>Date de naissance</th><th>Téléphone</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="e in liste" :key="e.id">
              <td data-label="Étudiant">
                <div class="d-flex align-items-center gap-2">
                  <Avatar :src="e.photo" :nom="nomEtudiant(e)" />
                  <div class="text-start">
                    <div class="fw-semibold">{{ nomEtudiant(e) }}</div>
                    <div class="small text-muted">{{ e.utilisateur?.email }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Matricule"><code>{{ e.matricule }}</code></td>
              <td data-label="Naissance">{{ formatDate(e.dateNaissance) }}</td>
              <td data-label="Téléphone">{{ e.telephone || '—' }}</td>
              <td class="text-end actions"><ActionsLigne :voir="`/etudiants/${e.id}`" :modifier="`/etudiants/${e.id}/modifier`" @supprimer="aSupprimer = e" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer l’étudiant ${nomEtudiant(aSupprimer)} ? Ses inscriptions et notes seront aussi supprimées.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
