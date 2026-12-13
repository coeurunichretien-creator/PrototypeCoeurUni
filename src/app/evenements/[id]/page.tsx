"use client";

import { ArrowLeft, BookmarkSimple, CalendarPlus, Clock, MapPin, ShareFat, Ticket, UsersThree, VideoCamera } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { DateBlock, FriendsGoing, TicketCode, seatsLabel } from "@/components/events";
import { PaySheet, shareLink } from "@/components/shared";
import { Btn, Portrait, Sheet } from "@/components/ui";
import { byId } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx, eventDate, fcfa } from "@/lib/utils";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const e = useStore((s) => s.events.find((x) => x.id === id));
  const ticket = useStore((s) => s.tickets.find((t) => t.eventId === id));
  const saved = useStore((s) => s.interested.includes(id));
  const me = useStore((s) => s.me);
  const { rsvp, cancelRsvp, toggleInterested, say } = useStore.getState();
  const [pay, setPay] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [cancel, setCancel] = useState(false);
  if (!e) return null;
  const d = eventDate(e.at);
  const seats = seatsLabel(e);
  const organizer = e.organizerId ? byId(e.organizerId) : null;
  const book = () => {
    if (e.price > 0) return setPay(true);
    rsvp(e.id);
    say("Votre place est réservée");
    setShowTicket(true);
  };
  const duration = e.durationH >= 24 ? `${Math.round(e.durationH / 24)} jours` : `${e.durationH} h`;

  return (
    <div className="min-h-full bg-white">
      <div className="relative h-[290px] bg-brand-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/50 via-transparent to-transparent" />
        <div className="absolute inset-x-3 top-3 flex gap-2">
          <button aria-label="Retour" onClick={() => router.back()} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ArrowLeft size={21} /></button>
          <span className="flex-1" />
          <button aria-label={saved ? "Retirer de mes événements" : "Ça m'intéresse"} aria-pressed={saved} onClick={() => { toggleInterested(e.id); say(saved ? "Retiré de vos événements" : "Ajouté à vos événements"); }} className={cx("grid h-10 w-10 place-items-center rounded-full backdrop-blur", saved ? "bg-white text-brand-600" : "bg-white/20 text-white")}><BookmarkSimple size={20} weight={saved ? "fill" : "regular"} /></button>
          <button aria-label="Partager" onClick={() => shareLink(e.title, say)} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ShareFat size={20} /></button>
        </div>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pb-36 pt-5">
        <div className="flex gap-4">
          <DateBlock at={e.at} tone="brand" />
          <div className="min-w-0 flex-1">
            <span className="text-[13.5px] font-semibold text-brand-600">{e.category}{e.pending && ", en attente de validation"}</span>
            <h1 className="mt-0.5 font-display text-[24px] font-semibold leading-[1.15]">{e.title}</h1>
          </div>
        </div>

        <ul className="mt-5 space-y-3.5">
          <li className="flex items-center gap-3 text-[15.5px]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Clock size={19} /></span><span><span className="block font-medium first-letter:uppercase">{d.full}</span><span className="block text-[14px] text-muted">À partir de {d.time}, durée {duration}</span></span></li>
          <li className="flex items-center gap-3 text-[15.5px]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">{e.online ? <VideoCamera size={19} /> : <MapPin size={19} />}</span><span><span className="block font-medium">{e.place}</span><span className="block text-[14px] text-muted">{e.online ? "Le lien vous est envoyé après inscription" : `${e.city}, ${e.country}`}</span></span></li>
          <li className="flex items-center gap-3 text-[15.5px]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><UsersThree size={19} /></span><span><span className="block font-medium">{e.taken} participants</span><span className={cx("block text-[14px]", seats.warn ? "font-semibold text-danger" : "text-muted")}>{seats.text}</span></span></li>
        </ul>

        {ticket && (
          <button onClick={() => setShowTicket(true)} className="mt-5 flex w-full items-center gap-3 rounded-[20px] bg-ok-50 p-4 text-left transition active:scale-[0.99]">
            <Ticket size={26} weight="duotone" className="text-ok" />
            <span className="flex-1"><span className="block text-[15.5px] font-semibold text-ok">Vous participez</span><span className="block text-[14px] text-ink/70">Billet {ticket.code}, touchez pour l'afficher</span></span>
          </button>
        )}

        <h2 className="mt-7 font-display text-[18px] font-semibold">À propos</h2>
        <p className="mt-2 text-[16px] leading-[1.6]">{e.description}</p>

        {e.program.length > 0 && (
          <>
            <h2 className="mt-7 font-display text-[18px] font-semibold">Programme</h2>
            <ol className="mt-3">
              {e.program.map((p, i) => {
                const [when, what] = p.split(" — ");
                return (
                  <li key={p} className="relative flex gap-3.5 pb-4 last:pb-0">
                    {i < e.program.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-brand-200" />}
                    <span className="relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full bg-brand-500 ring-4 ring-brand-100" />
                    <span className="text-[15.5px]"><span className="font-semibold text-brand-700">{when}</span>{what && <span className="block text-ink">{what}</span>}</span>
                  </li>
                );
              })}
            </ol>
          </>
        )}

        <h2 className="mt-7 font-display text-[18px] font-semibold">Organisé par</h2>
        <div className="mt-3 flex items-center gap-3 rounded-[20px] bg-mist p-3.5">
          {e.mine ? <Portrait who={me} size={44} /> : organizer ? <Portrait who={organizer} size={44} /> : <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-500 font-display text-[17px] font-semibold text-white">{e.organizer[0]}</span>}
          <span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-semibold">{e.organizer}</span><span className="block text-[13.5px] text-muted">{e.mine ? "Proposé par vous" : "Organisateur vérifié par CoeurUni"}</span></span>
        </div>
        {e.goingIds.length > 0 && <div className="mt-5"><FriendsGoing e={e} /></div>}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b">
        <div><div className="font-display text-[20px] font-semibold leading-none">{fcfa(e.price)}</div><div className="mt-1 text-[12.5px] text-muted">{e.price > 0 ? "par personne" : "Entrée libre"}</div></div>
        {e.pending ? <Btn disabled className="flex-1">En attente de validation</Btn>
          : ticket ? <Btn tone="soft" className="flex-1" onClick={() => setShowTicket(true)}><Ticket size={20} />Voir mon billet</Btn>
          : seats.full ? <Btn tone="soft" className="flex-1" onClick={() => { toggleInterested(e.id); say(saved ? "Retiré de vos événements" : "Nous vous préviendrons si une place se libère"); }}>{saved ? "Alerte activée" : "Complet, me prévenir"}</Btn>
          : <Btn className="flex-1" onClick={book}>{e.price > 0 ? "Réserver ma place" : "Je participe"}</Btn>}
      </div>

      <PaySheet open={pay} onClose={() => { setPay(false); if (useStore.getState().tickets.some((t) => t.eventId === e.id)) setShowTicket(true); }} label={e.title} amount={e.price} onPaid={() => rsvp(e.id)} />
      <Sheet open={showTicket && !!ticket} onClose={() => setShowTicket(false)} title="Votre billet">
        {ticket && (
          <>
            <div className="overflow-hidden rounded-[24px] bg-brand-50">
              <div className="p-5">
                <p className="text-[13.5px] font-semibold text-brand-600">{e.category}</p>
                <p className="mt-1 font-display text-[20px] font-semibold leading-tight">{e.title}</p>
                <p className="mt-2 text-[14.5px] first-letter:uppercase text-ink/80">{d.full}, {d.time}</p>
                <p className="text-[14.5px] text-ink/80">{e.online ? e.place : `${e.place}, ${e.city}`}</p>
              </div>
              <div className="relative border-t-2 border-dashed border-brand-200">
                <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-white" /><span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white" />
              </div>
              <div className="flex items-center gap-5 p-5">
                <span className="rounded-2xl bg-white p-2.5"><TicketCode code={ticket.code} /></span>
                <span><span className="block text-[13px] text-muted">Participant</span><span className="block text-[16px] font-semibold">{me?.firstName} {me?.lastName}</span><span className="mt-2 block text-[13px] text-muted">Référence</span><span className="block font-display text-[19px] font-semibold tracking-wide text-brand-800">{ticket.code}</span></span>
              </div>
            </div>
            <Btn full tone="soft" className="mt-4" onClick={() => say("Ajouté à votre agenda")}><CalendarPlus size={20} />Ajouter à mon agenda</Btn>
            <button onClick={() => { setShowTicket(false); setCancel(true); }} className="mt-2 w-full py-2.5 text-center text-[14.5px] font-medium text-danger">Annuler ma participation</button>
          </>
        )}
      </Sheet>
      <Sheet open={cancel} onClose={() => setCancel(false)} title="Annuler votre participation ?">
        <p className="text-[15px] leading-relaxed text-muted">Votre place sera proposée à un autre membre.{e.price > 0 && " Le remboursement suit les conditions de l'organisateur."}</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setCancel(false)}>Garder ma place</Btn><Btn tone="danger" className="flex-1" onClick={() => { cancelRsvp(e.id); setCancel(false); say("Participation annulée"); }}>Annuler</Btn></div>
      </Sheet>
    </div>
  );
}
