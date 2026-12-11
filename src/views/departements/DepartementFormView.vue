<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDepartementStore } from '@/stores/ressources'
import { useNotificationStore } from '@/stores/notification'
import { useValidation, regles } from '@/composables/useValidation'
import { useImage } from '@/composables/useImage'
import PageHeader from '@/components/PageHeader.vue'
import ChampImage from '@/components/ChampImage.vue'

const props = defineProps({ id: String })
const estModification = computed(() => !!props.id)

const store = useDepartementStore()
const notif = useNotificationStore()
const router = useRouter()

const form = reactive({ nom: '', description: '' })
const imageActuelle = ref(null)
const { fichier, apercu, erreurImage, choisir } = useImage()
const { erreurs, valider, validerChamp } = useValidation(form, {
  nom: [regles.requis('Le nom est obligatoire.'), regles.minLongueur(2), regles.maxLongueur(120)],
  description: [regles.maxLongueur(1000)]
})

const enregistrement = ref(false)
const erreurServeur = ref(null)

onMounted(async () => {
  if (!estModification.value) return
  try {
    const d = await store.chargerUn(props.id)
    Object.assign(form, { nom: d.nom, description: d.description || '' })
    imageActuelle.value = d.image
  } catch {
    erreurServeur.value = store.erreur
  }
})

async function soumettre() {
  erreurServeur.value = null
  if (!valider() || erreurImage.value) return
  enregistrement.value = true
  try {
    const donnees = { nom: form.nom.trim(), description: form.description.trim() }
    const resultat = estModification.value
      ? await store.modifier(props.id, donnees, fichier.value)
      : await store.creer(donnees, fichier.value)
    notif.succes(estModification.value ? 'Département modifié.' : 'Département créé.')
    router.push(`/departements/${resultat.id}`)
  } catch {
    erreurServeur.value = store.erreur
  } finally {
    enregistrement.value = false
  }
}
</script>

<template>
  <div class="container page-wrap" style="max-width: 760px">
    <PageHeader :titre="estModification ? 'Modifier le département' : 'Nouveau département'" icone="bi-building" />
    <div class="card-ug p-4">
      <div v-if="erreurServeur" class="alert alert-danger">{{ erreurServeur }}</div>
      <form novalidate @submit.prevent="soumettre">
        <div class="mb-3">
          <label for="nom" class="form-label required">Nom</label>
          <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" @blur="validerChamp('nom')" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="mb-3">
          <label for="desc" class="form-label">Description</label>
          <textarea id="desc" v-model="form.description" rows="4" class="form-control" :class="{ 'is-invalid': erreurs.description }" @blur="validerChamp('description')"></textarea>
          <div class="invalid-feedback">{{ erreurs.description }}</div>
        </div>
        <ChampImage label="Image" :apercu="apercu" :image-actuelle="imageActuelle" :erreur="erreurImage" @choisir="choisir" />
        <div class="d-flex justify-content-end gap-2 mt-4">
          <button type="button" class="btn btn-light" @click="router.back()">Annuler</button>
          <button class="btn btn-primary" :disabled="enregistrement">
            <span v-if="enregistrement" class="spinner-border spinner-border-sm me-1"></span>Enregistrer
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
