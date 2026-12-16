import { communityFields } from "./data";
import type { Me } from "./store";
import { wantsDating } from "./store";

export type Step = { key: string; label: string; weight: number; done: boolean };

/** Ce qui compose un profil complet, avec le poids de chaque information. Le total est ramené sur 100. */
export function profileSteps(me: Me): Step[] {
  const c = communityFields(me.confession);
  const steps: Step[] = [
    { key: "base", label: "Vos informations de base", weight: 20, done: me.firstName.trim().length >= 2 && !!me.city && !!me.confession && !!me.practice },
    { key: "photo", label: "Ajoutez une photo ou un avatar", weight: 10, done: !!me.photo || !!me.avatar },
    { key: "bio", label: "Écrivez votre présentation", weight: 15, done: me.bio.trim().length >= 30 },
    { key: "interests", label: "Choisissez vos centres d'intérêt", weight: 10, done: me.interests.length >= 2 },
    { key: "job", label: "Indiquez votre métier ou vos études", weight: 10, done: !!me.job.trim() },
    { key: "church", label: `Indiquez votre ${c.church.toLowerCase()}`, weight: 10, done: !!me.church.trim() },
    { key: "network", label: `Indiquez votre ${c.network.toLowerCase()}`, weight: 10, done: !!me.network?.trim() },
    { key: "cover", label: "Ajoutez une photo de couverture", weight: 5, done: !!me.cover },
    { key: "name", label: "Renseignez votre nom", weight: 5, done: !!me.lastName.trim() },
  ];
  if (wantsDating(me)) steps.push({ key: "project", label: "Décrivez votre projet de couple", weight: 15, done: !!me.intent && !!me.timeline && me.expectations.length > 0 });
  return steps;
}

export type Completion = { percent: number; missing: Step[]; title: string; text: string };

/** Pourcentage de complétion et message d'encouragement, qui change avec l'avancement. */
export function completion(me: Me): Completion {
  const steps = profileSteps(me);
  const total = steps.reduce((n, s) => n + s.weight, 0);
  const done = steps.filter((s) => s.done).reduce((n, s) => n + s.weight, 0);
  const missing = steps.filter((s) => !s.done).sort((a, b) => b.weight - a.weight);
  // 100 % seulement quand rien ne manque : l'arrondi ne doit pas l'annoncer trop tôt.
  const percent = missing.length ? Math.min(99, Math.round((done / total) * 100)) : 100;
  const n = missing.length;
  const [title, text] =
    percent >= 100 ? ["Votre profil est complet", "Il ne vous reste qu'à demander le badge de profil certifié : un selfie et une pièce d'identité suffisent."]
    : percent >= 80 ? ["Vous y êtes presque", `Plus que ${n} information${n > 1 ? "s" : ""} et votre profil sera prêt pour le badge de profil certifié.`]
    : percent >= 50 ? ["Votre profil prend forme", "Les profils complets inspirent confiance et reçoivent plus de réponses. Continuez pour viser le badge de profil certifié."]
    : percent >= 20 ? ["Un bon début", "Quelques informations de plus et les membres sauront qui vous êtes. Un profil complet ouvre la voie au badge de profil certifié."]
    : ["Présentez-vous", "Commencez par quelques informations : c'est la première étape vers le badge de profil certifié."];
  return { percent, missing, title, text };
}
