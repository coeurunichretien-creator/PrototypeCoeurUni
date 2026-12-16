import { Member } from "./data";
import { DEFAULT_FILTERS } from "./store";
import type { Filters, Me } from "./store";

/** Points communs affichés sur une carte de profil. */
export function commonPoints(me: Me, m: Member): string[] {
  const out: string[] = [];
  if (m.confession === me.confession) out.push("Même confession");
  if (m.city === me.city) out.push(`Vit aussi à ${m.city}`);
  else if (m.country === me.country) out.push("Même pays");
  const shared = m.interests.filter((i) => me.interests.includes(i));
  if (shared.length) out.push(shared.slice(0, 2).join(", "));
  if (m.intent === me.intent) out.push("Même projet");
  return out;
}

/** Comparaison souple pour les champs saisis à la main : sans accents ni majuscules. */
const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const has = (value: string | undefined, wanted: string) => !fold(wanted) || fold(value ?? "").includes(fold(wanted));

export function applyFilters(list: Member[], f: Filters, premium: boolean) {
  return list.filter((m) =>
    (!f.country || m.country === f.country) && (!f.city || m.city === f.city) && m.age >= f.ageMin && m.age <= f.ageMax &&
    (!f.confession || (m.confession === f.confession && (!premium || (has(m.church, f.church) && has(m.network, f.network))))) && (!f.intent || m.intent === f.intent) &&
    (!premium || ((!f.certifiedOnly || m.certified) && (!f.onlineOnly || !!m.online) && (!f.practice || m.practice === f.practice) && (!f.timeline || m.timeline === f.timeline) && (!f.interests?.length || m.interests.some((x) => f.interests!.includes(x))))));
}

const PREMIUM_ONLY = ["church", "network", "certifiedOnly", "onlineOnly", "practice", "timeline", "interests"];
/** Nombre de filtres réglés par le membre, pour la pastille du bouton Filtres. */
export const activeFilters = (f: Filters, premium: boolean) =>
  (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]).filter((k) => (Array.isArray(DEFAULT_FILTERS[k]) ? !!(f[k] as string[] | undefined)?.length : (f[k] ?? DEFAULT_FILTERS[k]) !== DEFAULT_FILTERS[k]) && (premium || !PREMIUM_ONLY.includes(k))).length;
