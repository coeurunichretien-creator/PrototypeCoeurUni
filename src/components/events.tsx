"use client";

import { qrMatrix } from "@/lib/ticket";
import { MapPin, MegaphoneSimple, VideoCamera } from "@phosphor-icons/react";
import Link from "next/link";
import { CEvent, byId } from "@/lib/data";
import { useStore } from "@/lib/store";
import { hasPresale, isDoorPrice, isFeatured, priceLabel } from "@/lib/events";
import { cx, eventDate } from "@/lib/utils";
import { Portrait } from "./ui";

export function DateBlock({ at, tone = "white" }: { at: number; tone?: "white" | "brand" }) {
  const d = eventDate(at);
  return (
    <span className={cx("grid h-[58px] w-[52px] shrink-0 place-items-center rounded-2xl text-center", tone === "white" ? "bg-white text-brand-800 shadow-soft" : "bg-brand-50 text-brand-800")}>
      <span><span className="block font-display text-[22px] font-bold leading-none">{d.day}</span><span className="mt-0.5 block text-[12px] font-semibold lowercase text-brand-500">{d.month}</span></span>
    </span>
  );
}

export function seatsLabel(e: CEvent): { text: string; warn: boolean; full: boolean } {
  if (e.open) return { text: "Entrée libre, sans inscription", warn: false, full: false };
  const left = e.seats - e.taken;
  if (left <= 0) return { text: "Complet", warn: true, full: true };
  if (left <= 25) return { text: left === 1 ? "Plus qu'une place" : `Plus que ${left} places`, warn: true, full: false };
  return { text: `${left} places disponibles`, warn: false, full: false };
}

export function FriendsGoing({ e, light }: { e: CEvent; light?: boolean }) {
  const friends = useStore((s) => s.friends);
  const matches = useStore((s) => s.matches);
  const known = e.goingIds.filter((id) => friends[id] === "friend" || matches.some((m) => m.memberId === id)).map((id) => byId(id)!);
  const others = e.goingIds.filter((id) => !known.some((k) => k.id === id)).map((id) => byId(id)!);
  const faces = [...known, ...others].slice(0, 3);
  if (!faces.length) return null;
  return (
    <span className="flex items-center gap-2">
      <span className="flex -space-x-2">{faces.map((m) => <Portrait key={m.id} who={m} size={26} className={cx("ring-2", light ? "ring-brand-900" : "ring-white")} />)}</span>
      <span className={cx("text-[13.5px]", light ? "text-white/85" : "text-muted")}>{known.length ? e.taken > 2 ? `${known[0].firstName} et ${e.taken - 1} autres y vont` : `${known[0].firstName} y va` : `${e.taken} participants`}</span>
    </span>
  );
}

/** Marque d'un événement mis à la une par son organisateur. */
export function FeaturedBadge({ className }: { className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[12px] font-semibold text-white", className)}><MegaphoneSimple size={13} weight="fill" />À la une</span>;
}

export function EventCard({ e, big }: { e: CEvent; big?: boolean }) {
  const featured = isFeatured(e);
  const going = useStore((s) => s.tickets.some((t) => t.eventId === e.id));
  const seats = seatsLabel(e);
  const d = eventDate(e.at);
  if (big) {
    return (
      <Link href={`/evenements/${e.id}`} className="relative block h-[300px] overflow-hidden rounded-[26px] bg-brand-900 shadow-soft transition active:scale-[0.99]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.image} alt="" className="h-full w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/30 to-transparent" />
        <span className="absolute left-4 top-4"><DateBlock at={e.at} /></span>
        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold text-brand-800">{going ? "Vous participez" : hasPresale(e) ? (isDoorPrice(e) ? "Tarif jour J" : "Prévente ouverte") : e.category}</span>
        <span className="absolute inset-x-4 bottom-4 text-white">
          {featured && <FeaturedBadge className="mb-2" />}
          <span className="block font-display text-[23px] font-semibold leading-[1.12]">{e.title}</span>
          <span className="mt-1.5 flex items-center gap-1.5 text-[14px] text-white/85">{e.online ? <VideoCamera size={16} weight="fill" /> : <MapPin size={16} weight="fill" />}{e.online ? "En ligne" : `${e.place}, ${e.city}`}</span>
          <span className="mt-3 flex items-center justify-between gap-2"><FriendsGoing e={e} light /><span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[13.5px] font-bold text-brand-800">{priceLabel(e)}</span></span>
        </span>
      </Link>
    );
  }
  return (
    <Link href={`/evenements/${e.id}`} className="flex gap-3.5 rounded-[22px] bg-white p-3 shadow-soft transition active:scale-[0.99]">
      <span className="relative h-[104px] w-[96px] shrink-0 overflow-hidden rounded-[18px] bg-brand-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.image} alt="" className="h-full w-full object-cover" />
        {featured && <FeaturedBadge className="absolute left-1.5 top-1.5 px-2 py-0.5 text-[11px]" />}
        {e.pending && <span className="absolute inset-0 grid place-items-center bg-brand-900/55 px-1 text-center text-[11.5px] font-semibold leading-tight text-white">En attente de validation</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col py-0.5">
        <span className="block text-[13px] font-semibold text-brand-600 first-letter:uppercase">{d.weekday} {d.day} {d.month}, {d.time}</span>
        <span className="mt-0.5 line-clamp-2 font-display text-[16.5px] font-semibold leading-tight">{e.title}</span>
        <span className="mt-1 flex items-center gap-1 truncate text-[13.5px] text-muted">{e.online ? <VideoCamera size={14} /> : <MapPin size={14} />}{e.online ? "En ligne" : e.city}</span>
        <span className="mt-auto flex items-center gap-2 pt-1.5 text-[13px]">
          <span className="shrink-0 font-bold text-ink">{priceLabel(e)}</span>
          {going ? <span className="rounded-full bg-ok-50 px-2 py-0.5 font-semibold text-ok">Vous participez</span> : <span className={cx(seats.warn ? "font-semibold text-danger" : "text-muted")}>{seats.text}</span>}
        </span>
      </span>
    </Link>
  );
}

/** Motif décoratif de billet, dérivé du code (ce n'est pas un vrai QR code). */
export function TicketCode({ code, className = "h-28 w-28" }: { code: string; className?: string }) {
  const m = qrMatrix(code);
  return (
    <svg viewBox={`0 0 ${m.length} ${m.length}`} className={className} role="img" aria-label={`QR code du billet ${code}`} shapeRendering="crispEdges">
      {m.map((row, r) => row.map((on, c) => on && <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#281746" />))}
    </svg>
  );
}
