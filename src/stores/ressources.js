import { creerStoreRessource } from './creerStoreRessource'
import {
  utilisateurService, etudiantService, professeurService, departementService,
  coursService, inscriptionService, noteService
} from '@/services'

// Un store Pinia par table du backend
export const useUtilisateurStore = creerStoreRessource('utilisateurs', utilisateurService)
export const useEtudiantStore = creerStoreRessource('etudiants', etudiantService)
export const useProfesseurStore = creerStoreRessource('professeurs', professeurService)
export const useDepartementStore = creerStoreRessource('departements', departementService)
export const useCoursStore = creerStoreRessource('cours', coursService)
export const useInscriptionStore = creerStoreRessource('inscriptions', inscriptionService)
export const useNoteStore = creerStoreRessource('notes', noteService)
