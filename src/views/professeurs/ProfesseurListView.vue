<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProfesseurStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomProfesseur } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'
import Avatar from '@/components/Avatar.vue'

const store = useProfesseurStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

onMounted(() => store.charger(1).catch(() => {}))

async function supprimer() {
  suppressionEnCours.value = true
  try {
    await store.supprimer(aSupprimer.value.id)
    notif.succes('Professeur supprimé.')
  } catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Professeurs" sous-titre="Le corps enseignant" icone="bi-person-workspace">
      <RouterLink v-if="auth.estAdmin" to="/professeurs/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouveau professeur</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucun professeur." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Professeur</th><th>Spécialité</th><th>Département</th><th>Téléphone</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="p in liste" :key="p.id">
              <td data-label="Professeur">
                <div class="d-flex align-items-center gap-2">
                  <Avatar :src="p.photo" :nom="nomProfesseur(p)" />
                  <div class="text-start">
                    <div class="fw-semibold">{{ nomProfesseur(p) }}</div>
                    <div class="small text-muted">{{ p.utilisateur?.email }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Spécialité">{{ p.specialite || '—' }}</td>
              <td data-label="Département">{{ p.departement?.nom || '—' }}</td>
              <td data-label="Téléphone">{{ p.telephone || '—' }}</td>
              <td class="text-end actions"><ActionsLigne :voir="`/professeurs/${p.id}`" :modifier="`/professeurs/${p.id}/modifier`" @supprimer="aSupprimer = p" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer le professeur ${nomProfesseur(aSupprimer)} ? Ses cours seront aussi supprimés.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
