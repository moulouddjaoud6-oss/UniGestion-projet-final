<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useInscriptionStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomEtudiant, formatDate, STATUTS } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'

const store = useInscriptionStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

onMounted(() => store.charger(1).catch(() => {}))

async function supprimer() {
  suppressionEnCours.value = true
  try { await store.supprimer(aSupprimer.value.id); notif.succes('Inscription supprimée.') }
  catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Inscriptions" sous-titre="Inscriptions des étudiants aux cours" icone="bi-card-checklist">
      <RouterLink v-if="auth.estAdmin" to="/inscriptions/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouvelle inscription</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucune inscription." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Étudiant</th><th>Cours</th><th>Date</th><th>Statut</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="i in liste" :key="i.id">
              <td data-label="Étudiant" class="fw-semibold">{{ nomEtudiant(i.etudiant) }}</td>
              <td data-label="Cours">{{ i.cours?.code }} — {{ i.cours?.nom }}</td>
              <td data-label="Date">{{ formatDate(i.dateInscription) }}</td>
              <td data-label="Statut"><span class="badge" :class="STATUTS[i.statut]?.classe">{{ STATUTS[i.statut]?.label }}</span></td>
              <td class="text-end actions"><ActionsLigne :voir="`/inscriptions/${i.id}`" :modifier="`/inscriptions/${i.id}/modifier`" @supprimer="aSupprimer = i" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer l’inscription de ${nomEtudiant(aSupprimer?.etudiant)} au cours ${aSupprimer?.cours?.code} ? La note associée sera aussi supprimée.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
