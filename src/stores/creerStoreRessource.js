import { defineStore } from 'pinia'
import { ref } from 'vue'
import { messageErreur } from '@/services/api'

/**
 * Fabrique un store Pinia pour une ressource CRUD.
 * Il garde la liste, la pagination, l'élément courant, l'état de chargement
 * et l'erreur, et appelle le service correspondant.
 */
export function creerStoreRessource(nom, service) {
  return defineStore(nom, () => {
    const liste = ref([])
    const courant = ref(null)
    const pagination = ref({ total: 0, page: 1, limite: 10, pages: 1 })
    const chargement = ref(false)
    const erreur = ref(null)

    async function executer(action) {
      chargement.value = true
      erreur.value = null
      try {
        return await action()
      } catch (e) {
        erreur.value = messageErreur(e)
        throw e
      } finally {
        chargement.value = false
      }
    }

    // READ : liste paginée
    const charger = (page = pagination.value.page, limite = pagination.value.limite) =>
      executer(async () => {
        const data = await service.lister(page, limite)
        liste.value = data.donnees
        pagination.value = data.pagination
        // Si on a supprimé le dernier élément d'une page, on revient à la page précédente
        if (!data.donnees.length && page > 1) return charger(page - 1, limite)
      })

    // READ : un élément
    const chargerUn = (id) =>
      executer(async () => {
        courant.value = await service.obtenir(id)
        return courant.value
      })

    // CREATE
    const creer = (donnees, fichier) => executer(() => service.creer(donnees, fichier))

    // UPDATE
    const modifier = (id, donnees, fichier) => executer(() => service.modifier(id, donnees, fichier))

    // DELETE
    const supprimer = (id) =>
      executer(async () => {
        await service.supprimer(id)
        await charger()
      })

    return { liste, courant, pagination, chargement, erreur, charger, chargerUn, creer, modifier, supprimer }
  })
}
