<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCoursStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomProfesseur } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'

const store = useCoursStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

onMounted(() => store.charger(1).catch(() => {}))

async function supprimer() {
  suppressionEnCours.value = true
  try { await store.supprimer(aSupprimer.value.id); notif.succes('Cours supprimé.') }
  catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Cours" sous-titre="Le catalogue des cours" icone="bi-journal-bookmark">
      <RouterLink v-if="auth.estAdmin" to="/cours/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouveau cours</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucun cours." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Code</th><th>Nom</th><th>Crédits</th><th>Professeur</th><th>Département</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="c in liste" :key="c.id">
              <td data-label="Code"><span class="badge text-bg-primary">{{ c.code }}</span></td>
              <td data-label="Nom" class="fw-semibold">{{ c.nom }}</td>
              <td data-label="Crédits">{{ c.credits }}</td>
              <td data-label="Professeur">{{ nomProfesseur(c.professeur) }}</td>
              <td data-label="Département">{{ c.departement?.nom || '—' }}</td>
              <td class="text-end actions"><ActionsLigne :voir="`/cours/${c.id}`" :modifier="`/cours/${c.id}/modifier`" @supprimer="aSupprimer = c" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer le cours ${aSupprimer?.code} ? Les inscriptions et notes associées seront aussi supprimées.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
