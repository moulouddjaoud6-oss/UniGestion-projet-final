<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useNoteStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomEtudiant, classeNote } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'

const store = useNoteStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

onMounted(() => store.charger(1).catch(() => {}))

async function supprimer() {
  suppressionEnCours.value = true
  try { await store.supprimer(aSupprimer.value.id); notif.succes('Note supprimée.') }
  catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Notes" sous-titre="Résultats des étudiants par cours" icone="bi-clipboard-data">
      <RouterLink v-if="auth.estAdmin" to="/notes/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Saisir une note</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucune note." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Étudiant</th><th>Cours</th><th>Note</th><th>Appréciation</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="n in liste" :key="n.id">
              <td data-label="Étudiant" class="fw-semibold">{{ nomEtudiant(n.inscription?.etudiant) }}</td>
              <td data-label="Cours">{{ n.inscription?.cours?.code }} — {{ n.inscription?.cours?.nom }}</td>
              <td data-label="Note"><span class="badge fs-6" :class="classeNote(n.note)">{{ n.note }}</span></td>
              <td data-label="Appréciation" class="text-muted">{{ n.appreciation || '—' }}</td>
              <td class="text-end actions"><ActionsLigne :voir="`/notes/${n.id}`" :modifier="`/notes/${n.id}/modifier`" @supprimer="aSupprimer = n" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer la note de ${nomEtudiant(aSupprimer?.inscription?.etudiant)} ?`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
