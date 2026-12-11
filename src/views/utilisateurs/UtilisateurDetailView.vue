<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUtilisateurStore } from '@/stores/ressources'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { nomPersonne, formatDate } from '@/utils/format'
import FicheDetail from '@/components/FicheDetail.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import Avatar from '@/components/Avatar.vue'

const props = defineProps({ id: String })
const store = useUtilisateurStore()
const auth = useAuthStore()
const notif = useNotificationStore()
const router = useRouter()
const utilisateur = ref(null)
const confirmer = ref(false)
const estMoi = computed(() => utilisateur.value?.id === auth.utilisateur?.id)

onMounted(async () => { try { utilisateur.value = await store.chargerUn(props.id) } catch { /* store.erreur */ } })

const champs = computed(() => [
  { label: 'Prénom', valeur: utilisateur.value?.prenom },
  { label: 'Nom', valeur: utilisateur.value?.nom },
  { label: 'Courriel', valeur: utilisateur.value?.email },
  { label: 'Rôle', valeur: utilisateur.value?.role?.nom },
  { label: 'Créé le', valeur: formatDate(utilisateur.value?.createdAt) }
])

async function supprimer() {
  try { await store.supprimer(props.id); notif.succes('Utilisateur supprimé.'); router.push('/utilisateurs') }
  catch { notif.erreur(store.erreur) }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <RouterLink to="/utilisateurs" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Utilisateurs</RouterLink>
    <EtatChargement :chargement="store.chargement && !utilisateur" :erreur="!utilisateur ? store.erreur : null" />
    <div v-if="utilisateur" class="card-ug p-4 mt-3">
      <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3 mb-4">
        <Avatar :src="utilisateur.photo" :nom="nomPersonne(utilisateur)" :taille="80" />
        <div class="flex-grow-1">
          <h1 class="h4 fw-bold mb-1">{{ nomPersonne(utilisateur) }}</h1>
          <span class="badge text-bg-light border">{{ utilisateur.role?.nom }}</span>
        </div>
        <div class="d-flex gap-2">
          <RouterLink :to="`/utilisateurs/${utilisateur.id}/modifier`" class="btn btn-outline-primary btn-sm"><i class="bi bi-pencil me-1"></i>Modifier</RouterLink>
          <button v-if="!estMoi" class="btn btn-outline-danger btn-sm" @click="confirmer = true"><i class="bi bi-trash me-1"></i>Supprimer</button>
        </div>
      </div>
      <FicheDetail :champs="champs" />
    </div>
    <ConfirmModal :visible="confirmer" :message="`Supprimer le compte de ${nomPersonne(utilisateur)} ?`" @annuler="confirmer = false" @confirmer="supprimer" />
  </div>
</template>
