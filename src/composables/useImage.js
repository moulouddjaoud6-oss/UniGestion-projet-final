import { ref } from 'vue'

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const TAILLE_MAX = 5 * 1024 * 1024 // 5 Mo, comme dans le backend

// Gère le choix d'une image (validation + aperçu)
export function useImage() {
  const fichier = ref(null)
  const apercu = ref(null)
  const erreurImage = ref(null)

  function choisir(event) {
    const f = event.target.files?.[0]
    erreurImage.value = null
    if (!f) { fichier.value = null; apercu.value = null; return }
    if (!TYPES.includes(f.type)) {
      erreurImage.value = 'Format accepté : JPEG, PNG, WebP ou GIF.'
      event.target.value = ''
      return
    }
    if (f.size > TAILLE_MAX) {
      erreurImage.value = 'Image trop lourde (5 Mo maximum).'
      event.target.value = ''
      return
    }
    fichier.value = f
    apercu.value = URL.createObjectURL(f)
  }

  return { fichier, apercu, erreurImage, choisir }
}
