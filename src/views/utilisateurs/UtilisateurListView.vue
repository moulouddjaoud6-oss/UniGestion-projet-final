<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useUtilisateurStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import { nomPersonne, formatDate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import EtatChargement from '@/components/EtatChargement.vue'
import ActionsLigne from '@/components/ActionsLigne.vue'
import Avatar from '@/components/Avatar.vue'

const store = useUtilisateurStore()
const { liste, pagination, chargement, erreur } = storeToRefs(store)
const auth = useAuthStore()
const notif = useNotificationStore()
const aSupprimer = ref(null)
const suppressionEnCours = ref(false)

const couleursRoles = { Administrateur: 'text-bg-danger', Professeur: 'text-bg-info', Etudiant: 'text-bg-success' }

onMounted(() => store.charger(1).catch(() => {}))

function demanderSuppression(u) {
  if (u.id === auth.utilisateur?.id) return notif.erreur('Vous ne pouvez pas supprimer votre propre compte.')
  aSupprimer.value = u
}

async function supprimer() {
  suppressionEnCours.value = true
  try { await store.supprimer(aSupprimer.value.id); notif.succes('Utilisateur supprimé.') }
  catch { notif.erreur(store.erreur) }
  finally { suppressionEnCours.value = false; aSupprimer.value = null }
}
</script>

<template>
  <div class="container page-wrap">
    <PageHeader titre="Utilisateurs" sous-titre="Comptes de connexion et rôles" icone="bi-people">
      <RouterLink to="/utilisateurs/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nouvel utilisateur</RouterLink>
    </PageHeader>

    <div class="card-ug">
      <EtatChargement :chargement="chargement && !liste.length" :erreur="erreur" :vide="!chargement && !erreur && !liste.length" message-vide="Aucun utilisateur." />
      <div v-if="liste.length" class="table-responsive">
        <table class="table table-hover table-ug table-responsive-cards mb-0">
          <thead><tr><th>Utilisateur</th><th>Courriel</th><th>Rôle</th><th>Créé le</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="u in liste" :key="u.id">
              <td data-label="Utilisateur">
                <div class="d-flex align-items-center gap-2">
                  <Avatar :src="u.photo" :nom="nomPersonne(u)" />
                  <span class="fw-semibold">{{ nomPersonne(u) }}</span>
                  <span v-if="u.id === auth.utilisateur?.id" class="badge text-bg-light border">vous</span>
                </div>
              </td>
              <td data-label="Courriel">{{ u.email }}</td>
              <td data-label="Rôle"><span class="badge" :class="couleursRoles[u.role?.nom] || 'text-bg-secondary'">{{ u.role?.nom || `#${u.roleId}` }}</span></td>
              <td data-label="Créé le">{{ formatDate(u.createdAt) }}</td>
              <td class="text-end actions"><ActionsLigne :voir="`/utilisateurs/${u.id}`" :modifier="`/utilisateurs/${u.id}/modifier`" @supprimer="demanderSuppression(u)" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <PaginationBar :pagination="pagination" @changer="store.charger($event)" />
    </div>

    <ConfirmModal :visible="!!aSupprimer" :chargement="suppressionEnCours"
                  :message="`Supprimer le compte de ${nomPersonne(aSupprimer)} ? Son profil étudiant ou professeur sera aussi supprimé.`"
                  @annuler="aSupprimer = null" @confirmer="supprimer" />
  </div>
</template>
