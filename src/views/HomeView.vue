<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()

const fonctionnalites = [
  { icone: 'bi-building', titre: 'Départements', texte: 'Organisez les départements de l’université et leurs équipes.' },
  { icone: 'bi-person-workspace', titre: 'Professeurs', texte: 'Gérez les profils, spécialités et rattachements des professeurs.' },
  { icone: 'bi-mortarboard', titre: 'Étudiants', texte: 'Suivez les dossiers étudiants, du matricule aux coordonnées.' },
  { icone: 'bi-journal-bookmark', titre: 'Cours', texte: 'Créez le catalogue des cours avec crédits et responsables.' },
  { icone: 'bi-card-checklist', titre: 'Inscriptions', texte: 'Inscrivez les étudiants aux cours et suivez leur statut.' },
  { icone: 'bi-clipboard-data', titre: 'Notes', texte: 'Saisissez les résultats et les appréciations par inscription.' }
]
</script>

<template>
  <!-- Bandeau principal -->
  <section class="hero text-white">
    <div class="container py-5">
      <div class="row align-items-center g-5 py-lg-5">
        <div class="col-lg-6">
          <span class="badge rounded-pill bg-light text-dark mb-3 px-3 py-2"><i class="bi bi-stars text-warning me-1"></i>Plateforme de gestion universitaire</span>
          <h1 class="display-5 fw-bold mb-3">Toute la vie académique, <span class="text-accent">au même endroit</span>.</h1>
          <p class="lead opacity-75 mb-4">UniGestion centralise les départements, les professeurs, les étudiants, les cours, les inscriptions et les notes de votre établissement.</p>
          <div class="d-flex flex-wrap gap-2">
            <template v-if="!auth.estConnecte">
              <RouterLink to="/connexion" class="btn btn-accent btn-lg px-4">Se connecter</RouterLink>
              <RouterLink to="/inscription" class="btn btn-outline-light btn-lg px-4">Créer un compte</RouterLink>
            </template>
            <RouterLink v-else to="/tableau-de-bord" class="btn btn-accent btn-lg px-4">
              Accéder au tableau de bord <i class="bi bi-arrow-right ms-1"></i>
            </RouterLink>
          </div>
        </div>
        <div class="col-lg-6 d-none d-md-block">
          <div class="illustration">
            <div class="carte c1"><i class="bi bi-mortarboard-fill"></i><div><strong>Étudiants</strong><small>dossiers centralisés</small></div></div>
            <div class="carte c2"><i class="bi bi-journal-bookmark-fill"></i><div><strong>Cours</strong><small>inscriptions en ligne</small></div></div>
            <div class="carte c3"><i class="bi bi-shield-check"></i><div><strong>Accès sécurisé</strong><small>connexion par JWT</small></div></div>
            <i class="bi bi-bank2 grand"></i>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Fonctionnalités -->
  <section class="container py-5">
    <div class="text-center mb-5">
      <h2 class="fw-bold">Ce que vous pouvez gérer</h2>
      <p class="text-muted">Six modules reliés entre eux, accessibles selon votre rôle.</p>
    </div>
    <div class="row g-4">
      <div v-for="f in fonctionnalites" :key="f.titre" class="col-sm-6 col-lg-4">
        <div class="card-ug p-4 h-100">
          <div class="icone mb-3"><i class="bi" :class="f.icone"></i></div>
          <h3 class="h5 fw-semibold">{{ f.titre }}</h3>
          <p class="text-muted mb-0">{{ f.texte }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Rôles -->
  <section class="bg-white py-5">
    <div class="container">
      <div class="row g-4 align-items-center">
        <div class="col-lg-5">
          <h2 class="fw-bold">Un accès adapté à chaque rôle</h2>
          <p class="text-muted">Chaque compte est protégé par un jeton sécurisé (JWT). Les droits dépendent du rôle attribué.</p>
        </div>
        <div class="col-lg-7">
          <div class="row g-3">
            <div class="col-md-4"><div class="role p-3 h-100"><i class="bi bi-shield-lock fs-3 text-accent"></i><h4 class="h6 mt-2 fw-bold">Administrateur</h4><p class="small text-muted mb-0">Crée, modifie et supprime toutes les données.</p></div></div>
            <div class="col-md-4"><div class="role p-3 h-100"><i class="bi bi-person-workspace fs-3 text-accent"></i><h4 class="h6 mt-2 fw-bold">Professeur</h4><p class="small text-muted mb-0">Consulte les cours, étudiants et résultats.</p></div></div>
            <div class="col-md-4"><div class="role p-3 h-100"><i class="bi bi-mortarboard fs-3 text-accent"></i><h4 class="h6 mt-2 fw-bold">Étudiant</h4><p class="small text-muted mb-0">Consulte les cours, inscriptions et notes.</p></div></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { background: radial-gradient(circle at 80% 20%, #2d5286 0%, var(--ug-primary) 45%, var(--ug-primary-dark) 100%); }
.icone {
  width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
  background: #fff6df; color: #b7820f; font-size: 1.5rem;
}
.role { border: 1px solid #e5e7eb; border-radius: var(--ug-radius); }
.illustration { position: relative; height: 340px; }
.illustration .grand { position: absolute; right: 12%; top: 18%; font-size: 13rem; color: rgba(255,255,255,.08); }
.carte {
  position: absolute; display: flex; gap: .9rem; align-items: center; background: #fff; color: var(--ug-text);
  padding: .9rem 1.2rem; border-radius: 14px; box-shadow: 0 18px 40px rgba(0,0,0,.25);
}
.carte i { font-size: 1.6rem; color: var(--ug-primary); }
.carte strong { display: block; font-size: 1.25rem; line-height: 1.1; }
.carte small { color: var(--ug-muted); }
.c1 { top: 8%; left: 6%; }
.c2 { top: 42%; right: 4%; }
.c3 { bottom: 4%; left: 20%; }
</style>
