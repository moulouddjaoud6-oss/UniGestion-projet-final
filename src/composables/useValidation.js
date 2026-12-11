import { reactive, watch } from 'vue'

/**
 * Règles de validation réutilisables.
 * Chaque règle reçoit la valeur et retourne true (valide) ou un message d'erreur.
 */
const vide = (v) => v === null || v === undefined || String(v).trim() === ''

export const regles = {
  requis: (message = 'Ce champ est obligatoire.') => (v) => !vide(v) || message,

  email: (message = 'Adresse courriel invalide.') => (v) =>
    vide(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) || message,

  minLongueur: (n, message) => (v) =>
    vide(v) || String(v).length >= n || message || `Au moins ${n} caractères.`,

  maxLongueur: (n, message) => (v) =>
    vide(v) || String(v).length <= n || message || `Au plus ${n} caractères.`,

  entier: (message = 'Doit être un nombre entier.') => (v) =>
    vide(v) || /^-?\d+$/.test(String(v)) || message,

  nombre: (message = 'Doit être un nombre.') => (v) =>
    vide(v) || !isNaN(Number(v)) || message,

  entre: (min, max, message) => (v) =>
    vide(v) || (Number(v) >= min && Number(v) <= max) || message || `Doit être entre ${min} et ${max}.`,

  telephone: (message = 'Numéro de téléphone invalide (7 à 15 chiffres).') => (v) =>
    vide(v) || /^\+?[\d\s().-]{7,20}$/.test(String(v)) || message,

  // Mot de passe : 8 caractères, une majuscule, une minuscule, un chiffre
  motDePasseFort: (message = '8 caractères minimum, avec une majuscule, une minuscule et un chiffre.') => (v) =>
    vide(v) || /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(String(v)) || message,

  identique: (autreValeur, message = 'Les valeurs ne correspondent pas.') => (v) =>
    v === autreValeur() || message,

  datePassee: (message = 'La date doit être dans le passé.') => (v) =>
    vide(v) || new Date(v) < new Date() || message,

  pattern: (regex, message) => (v) => vide(v) || regex.test(String(v)) || message
}

/**
 * Composable de validation de formulaire.
 * @param form   objet réactif contenant les valeurs
 * @param schema { champ: [regle1, regle2, ...] }
 */
export function useValidation(form, schema) {
  const erreurs = reactive({})

  function validerChamp(champ) {
    const listeRegles = typeof schema === 'function' ? schema()[champ] : schema[champ]
    erreurs[champ] = null
    for (const regle of listeRegles || []) {
      const resultat = regle(form[champ])
      if (resultat !== true) {
        erreurs[champ] = resultat
        return false
      }
    }
    return true
  }

  function valider() {
    const champs = Object.keys(typeof schema === 'function' ? schema() : schema)
    let ok = true
    for (const champ of champs) if (!validerChamp(champ)) ok = false
    return ok
  }

  // Dès que l'utilisateur corrige un champ en erreur, on le revalide
  // (le message disparaît pendant la saisie)
  watch(
    () => ({ ...form }),
    (nouveau, ancien) => {
      for (const champ of Object.keys(nouveau)) {
        if (erreurs[champ] && nouveau[champ] !== ancien[champ]) validerChamp(champ)
      }
    }
  )

  function reinitialiser() {
    for (const cle of Object.keys(erreurs)) erreurs[cle] = null
  }

  return { erreurs, valider, validerChamp, reinitialiser }
}
