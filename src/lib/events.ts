import { CEvent, TicketTier } from "./data";
import { fcfa } from "./utils";

/** Vrai quand la prévente est terminée : les billets passent au tarif jour J. */
export const isDoorPrice = (e: CEvent, now = Date.now()) => now >= e.presaleEnd;
export const tierPrice = (e: CEvent, t: TicketTier, now = Date.now()) => (isDoorPrice(e, now) ? t.door : t.presale);
/** Vrai une fois l'événement terminé. */
export const hasEnded = (e: CEvent, now = Date.now()) => e.at + e.durationH * 3600_000 < now;
export const tierLeft = (t: TicketTier) => Math.max(0, t.seats - t.taken);
/** Vrai si au moins un billet coûte plus cher le jour J qu'en prévente. */
export const hasPresale = (e: CEvent) => e.tiers.some((t) => t.door !== t.presale);

/** Prix le plus bas encore disponible, 0 pour un événement gratuit. */
export function fromPrice(e: CEvent, now = Date.now()): number {
  if (!e.tiers.length) return 0;
  const open = e.tiers.filter((t) => tierLeft(t) > 0);
  return Math.min(...(open.length ? open : e.tiers).map((t) => tierPrice(e, t, now)));
}

export function priceLabel(e: CEvent): string {
  const p = fromPrice(e);
  if (!p) return "Gratuit";
  return e.tiers.length > 1 ? `Dès ${fcfa(p)}` : fcfa(p);
}
