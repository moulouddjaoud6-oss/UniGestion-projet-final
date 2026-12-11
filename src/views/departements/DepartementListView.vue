<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useDepartementStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { urlImage } from '@/services/api'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'

const store = useDepartementStore()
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
    notif.succes('Département supprimé.')
  } catch {
    notif.erreur(store.erreur)
  } finally {
    suppressionEnCours.value = false
    aSupprimer.value = null
  }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Départements" sous-titre="Les départements de l’université" icone="bi-building">
      <RouterLink v-if="auth.estAdmin" to="/departements/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouveau département</RouterLink>
    </PageHeader>

    <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucun département." />

    <div v-if="liste.length" class="row g-4">
      <div v-for="d in liste" :key="d.id" class="col-sm-6 col-lg-4">
        <div class="card-ug h-100 overflow-hidden d-flex flex-column">
          <img v-if="d.image" :src="urlImage(d.image)" class="w-100" style="height:150px;object-fit:cover" :alt="d.nom" />
          <div v-else class="d-flex align-items-center justify-content-center bg-ug text-white" style="height:150px">
            <i class="bi bi-building fs-1 opacity-50"></i>
          </div>
          <div class="p-3 d-flex flex-column flex-grow-1">
            <h2 class="h5 fw-bold">{{ d.nom }}</h2>
            <p class="text-muted small flex-grow-1">{{ d.description || 'Aucune description.' }}</p>
            <div class="d-flex justify-content-end">
              <ActionsLigne :voir="`/departements/${d.id}`" :modifier="`/departements/${d.id}/modifier`" @supprimer="aSupprimer = d" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="liste.length" class="card-ug mt-4">
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer le département « ${aSupprimer?.nom} » ? Ses professeurs et cours seront aussi supprimés.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
