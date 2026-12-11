// Fonctions d'affichage partagées

export const nomPersonne = (u) => (u ? `${u.prenom ?? ''} ${u.nom ?? ''}`.trim() : '—')

export function formatDate(valeur) {
  if (!valeur) return '—'
  const d = new Date(valeur.length === 10 ? `${valeur}T00:00:00` : valeur)
  return isNaN(d) ? valeur : d.toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' })
}

export const STATUTS = {
  active: { label: 'Active', classe: 'text-bg-success' },
  annulee: { label: 'Annulée', classe: 'text-bg-secondary' },
  terminee: { label: 'Terminée', classe: 'text-bg-primary' }
}

export function classeNote(note) {
  const n = Number(note)
  if (n >= 80) return 'text-bg-success'
  if (n >= 60) return 'text-bg-warning'
  return 'text-bg-danger'
}

// Nom d'un professeur / étudiant (le backend inclut l'utilisateur associé)
export const nomProfesseur = (p) => (!p ? '—' : p.utilisateur ? nomPersonne(p.utilisateur) : `Professeur #${p.id}`)
export const nomEtudiant = (e) => (!e ? '—' : e.utilisateur ? nomPersonne(e.utilisateur) : e.matricule || `Étudiant #${e.id}`)
