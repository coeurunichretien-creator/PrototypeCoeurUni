import { Member } from "./data";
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

export function applyFilters(list: Member[], f: Filters, premium: boolean) {
  return list.filter((m) =>
    (!f.country || m.country === f.country) && (!f.city || m.city === f.city) && m.age >= f.ageMin && m.age <= f.ageMax &&
    (!f.confession || m.confession === f.confession) && (!f.intent || m.intent === f.intent) &&
    (!premium || ((!f.certifiedOnly || m.certified) && (!f.onlineOnly || !!m.online) && (!f.practice || m.practice === f.practice))));
}
