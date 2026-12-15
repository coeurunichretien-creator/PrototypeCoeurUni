"use client";

import { ArrowLeft, Briefcase, BookmarkSimple, CalendarPlus, CaretRight, ChartBar, Clock, Info, MapPin, MapTrifold, MegaphoneSimple, Minus, NavigationArrow, Plus, ShareFat, Ticket, UsersThree, VideoCamera } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { DateBlock, FeaturedBadge, FriendsGoing, TicketCode, seatsLabel } from "@/components/events";
import { seatCode, ticketImage } from "@/lib/ticket";
import { PaySheet, VideoThumb, shareLink } from "@/components/shared";
import { Btn, Missing, Portrait, Sheet } from "@/components/ui";
import { FEATURE_PLANS, PRO_FEATURE_DISCOUNT, SERVICE_FEE, byId } from "@/lib/data";
import Link from "next/link";
import { fromPrice, hasEnded, hasPresale, isDoorPrice, isFeatured, serviceFee, tierLeft, tierPrice } from "@/lib/events";
import { isPro, useStore } from "@/lib/store";
import { cx, eventDate, fcfa, youtubeId } from "@/lib/utils";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const e = useStore((s) => s.events.find((x) => x.id === id));
  const ticket = useStore((s) => s.tickets.find((t) => t.eventId === id));
  const saved = useStore((s) => s.interested.includes(id));
  const me = useStore((s) => s.me);
  const pro = useStore(isPro);
  const { rsvp, cancelRsvp, toggleInterested, withdrawEvent, featureEvent, say } = useStore.getState();
  const [pay, setPay] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [choose, setChoose] = useState(false);
  const [tierId, setTierId] = useState("");
  const [qty, setQty] = useState(1);
  const [withdraw, setWithdraw] = useState(false);
  const [seat, setSeat] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [promote, setPromote] = useState(false);
  const [promoteDays, setPromoteDays] = useState(FEATURE_PLANS[1].days);
  const [promotePay, setPromotePay] = useState(false);
  const [feeInfo, setFeeInfo] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  if (!e) return <Missing title="Événement introuvable" text="Il a peut-être été retiré par son organisateur." />;
  const d = eventDate(e.at);
  const seats = seatsLabel(e);
  const organizer = e.organizerId ? byId(e.organizerId) : null;
  const paid = e.tiers.length > 0;
  const door = isDoorPrice(e);
  const presale = hasPresale(e);
  const tier = e.tiers.find((t) => t.id === tierId && tierLeft(t) > 0) ?? e.tiers.find((t) => tierLeft(t) > 0);
  const maxQty = tier ? Math.min(6, tierLeft(tier)) : 1;
  const count = Math.min(qty, maxQty);
  const total = tier ? tierPrice(e, tier) * count : 0;
  const fee = tier ? serviceFee(tierPrice(e, tier)) * count : 0;
  const featured = isFeatured(e);
  // Les organisateurs Pro paient la mise à la une moins cher.
  const plans = FEATURE_PLANS.map((p) => ({ ...p, full: p.price, price: pro ? Math.round((p.price * (1 - PRO_FEATURE_DISCOUNT)) / 10) * 10 : p.price }));
  const plan = plans.find((p) => p.days === promoteDays) ?? plans[1];
  const dayMonth = (t: number) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const ended = hasEnded(e);
  const canBook = !e.pending && !ticket && !seats.full && !ended && !e.open;
  const vid = e.video ? youtubeId(e.video) : null;
  const canPromote = !!e.mine && !e.pending && !ended;
  const back = () => (window.history.length > 1 ? router.back() : router.replace("/evenements"));
  const toAgenda = () => {
    const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const esc = (t: string) => t.replace(/([,;\\])/g, "\\$1");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CoeurUni//FR", "BEGIN:VEVENT", `UID:${e.id}@coeuruni`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(e.at)}`, `DTEND:${stamp(e.at + e.durationH * 3600_000)}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.online ? e.place : `${e.place}, ${e.city}`)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "evenement-coeuruni.ics";
    a.click();
    URL.revokeObjectURL(a.href);
    say("Fichier agenda téléchargé");
  };
  const places = ticket?.qty ?? 1;
  const shareTicket = async () => {
    if (!ticket) return;
    const k = Math.min(seat, places - 1);
    setSharing(true);
    const blob = await ticketImage({ category: e.category, title: e.title, when: `${d.full.charAt(0).toUpperCase()}${d.full.slice(1)}, ${d.time}`, where: e.online ? e.place : `${e.place}, ${e.city}`, holder: `${me?.firstName ?? ""} ${me?.lastName ?? ""}`.trim(), tier: ticket.tierName, index: k, qty: places, code: seatCode(ticket.code, k, places) });
    setSharing(false);
    if (!blob) return say("Le billet n'a pas pu être préparé", "warn");
    const file = new File([blob], `billet-coeuruni-${seatCode(ticket.code, k, places)}.png`, { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `Billet pour ${e.title}`, text: `Voici ton billet pour « ${e.title} », ${d.full} à ${d.time}.` });
        return say("Billet partagé");
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(a.href);
    say("Billet enregistré en image, prêt à être envoyé");
  };
  const presaleEnd = eventDate(e.presaleEnd - 60_000);
  const pick = (id?: string) => {
    if (!canBook) return;
    if (id) setTierId(id);
    setQty(1);
    setChoose(true);
  };
  const book = () => {
    if (paid) return pick();
    rsvp(e.id);
    say("Votre place est réservée");
    setShowTicket(true);
  };
  // Lien vers l'application de cartes : Plans sur iPhone, Google Maps ailleurs.
  const maps = (() => {
    const q = encodeURIComponent(`${e.place}, ${e.city}, ${e.country}`);
    const apple = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && "ontouchend" in document;
    return {
      view: apple ? `https://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`,
      route: apple ? `https://maps.apple.com/?daddr=${q}` : `https://www.google.com/maps/dir/?api=1&destination=${q}`,
      embed: `https://maps.google.com/maps?q=${q}&z=15&output=embed`,
    };
  })();
  const duration = e.durationH >= 24 ? `${Math.round(e.durationH / 24)} jours` : `${e.durationH} h`;

  return (
    <div className="min-h-full bg-white">
      <div className="relative h-[290px] bg-brand-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/50 via-transparent to-transparent" />
        <div className="absolute inset-x-3 top-3 flex gap-2">
          <button aria-label="Retour" onClick={back} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ArrowLeft size={21} /></button>
          <span className="flex-1" />
          <button aria-label={saved ? "Retirer de mes événements" : "Ça m'intéresse"} aria-pressed={saved} onClick={() => { toggleInterested(e.id); say(saved ? "Retiré de vos événements" : "Ajouté à vos événements"); }} className={cx("grid h-10 w-10 place-items-center rounded-full backdrop-blur", saved ? "bg-white text-brand-600" : "bg-white/20 text-white")}><BookmarkSimple size={20} weight={saved ? "fill" : "regular"} /></button>
          <button aria-label="Partager" onClick={() => shareLink(e.title, say)} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ShareFat size={20} /></button>
        </div>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pb-36 pt-5">
        <div className="flex gap-4">
          <DateBlock at={e.at} tone="brand" />
          <div className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-brand-600">{e.category}{e.pending && ", en attente de validation"}{featured && <FeaturedBadge className="px-2 py-0.5" />}</span>
            <h1 className="mt-0.5 font-display text-[24px] font-semibold leading-[1.15]">{e.title}</h1>
          </div>
        </div>

        <ul className="mt-5 space-y-3.5">
          <li className="flex items-center gap-3 text-[15.5px]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Clock size={19} /></span><span><span className="block font-medium first-letter:uppercase">{d.full}</span><span className="block text-[14px] text-muted">À partir de {d.time}, durée {duration}</span></span></li>
          <li className="flex items-center gap-3 text-[15.5px]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">{e.online ? <VideoCamera size={19} /> : <MapPin size={19} />}</span>
            <span className="min-w-0 flex-1"><span className="block font-medium">{e.place}</span><span className="block text-[14px] text-muted">{e.online ? "Le lien vous est envoyé après inscription" : `${e.city}, ${e.country}`}</span></span>
            {!e.online && <a href={maps.route} target="_blank" rel="noreferrer" className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-3.5 text-[14px] font-semibold text-brand-700 transition active:scale-95"><NavigationArrow size={17} weight="fill" />Itinéraire</a>}
          </li>
          <li className="flex items-center gap-3 text-[15.5px]"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><UsersThree size={19} /></span><span><span className="block font-medium">{e.open ? "Entrée libre" : `${e.taken} participants`}</span><span className={cx("block text-[14px]", seats.warn ? "font-semibold text-danger" : "text-muted")}>{e.open ? "Sans billet ni inscription" : seats.text}</span></span></li>
        </ul>

        {e.mine && !e.pending && !e.open && (
          <div className="mt-5 rounded-[20px] bg-brand-50 p-4">
            <Link href={`/evenements/${e.id}/gestion`} className="flex items-center gap-3 transition active:scale-[0.99]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-600"><ChartBar size={20} weight="fill" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-semibold text-brand-800">{e.taken} {paid ? "billets vendus" : "inscrits"} sur {e.seats}</span>
                <span className="block text-[14px] text-ink/70">{pro ? "Ventes, entrées et participants" : "Ouvrir le tableau de bord"}</span>
              </span>
              <CaretRight size={18} className="shrink-0 text-brand-600" />
            </Link>
          </div>
        )}
        {canPromote && (
          <div className="mt-2.5 rounded-[20px] bg-brand-50 p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-600"><MegaphoneSimple size={20} weight="fill" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-semibold text-brand-800">{featured ? `À la une jusqu'au ${dayMonth(e.featuredUntil!)}` : "Faites connaître votre événement"}</span>
                <span className="mt-0.5 block text-[14px] leading-snug text-ink/70">{featured ? "Il apparaît en tête des événements et sur l'accueil des membres." : "Mettez-le à la une : il passe en tête des événements et sur l'accueil des membres."}</span>
              </span>
            </div>
            <Btn full tone={featured ? "line" : undefined} className="mt-3" onClick={() => setPromote(true)}>{featured ? "Prolonger la mise à la une" : "Mettre à la une"}</Btn>
          </div>
        )}
        {e.mine && e.pending && <p className="mt-5 rounded-[20px] bg-mist p-4 text-[14px] leading-snug text-muted">Une fois votre événement validé, vous pourrez le mettre à la une pour qu'il soit vu par plus de membres.</p>}

        {ticket && (
          <button onClick={() => setShowTicket(true)} className="mt-5 flex w-full items-center gap-3 rounded-[20px] bg-ok-50 p-4 text-left transition active:scale-[0.99]">
            <Ticket size={26} weight="duotone" className="text-ok" />
            <span className="flex-1"><span className="block text-[15.5px] font-semibold text-ok">Vous participez</span><span className="block text-[14px] text-ink/70">{ticket.tierName ? `${ticket.qty} billet${ticket.qty > 1 ? "s" : ""} ${ticket.tierName}` : `Billet ${ticket.code}`}, touchez pour l'afficher</span></span>
          </button>
        )}

        {paid && (
          <section className="mt-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[18px] font-semibold">Billets</h2>
              {presale && <span className={cx("rounded-full px-3 py-1 text-[13px] font-semibold", door ? "bg-brand-800 text-white" : "bg-ok-50 text-ok")}>{door ? "Tarif jour J" : "Prévente ouverte"}</span>}
            </div>
            {presale && <p className="mt-1.5 text-[14.5px] leading-snug text-muted">{door ? "La prévente est terminée. Les billets sont vendus au tarif du jour J." : `Tarif prévente jusqu'au ${presaleEnd.weekday} ${presaleEnd.day} ${presaleEnd.month} à minuit, plus cher le jour J.`}</p>}
            <ul className="mt-3 space-y-2.5">
              {e.tiers.map((t) => {
                const left = tierLeft(t);
                return (
                  <li key={t.id}>
                    <button disabled={!canBook || left === 0} onClick={() => pick(t.id)} className={cx("flex w-full items-start gap-3 rounded-[20px] border border-line p-4 text-left transition enabled:active:scale-[0.99]", left === 0 && "bg-mist")}>
                      <span className="min-w-0 flex-1">
                        <span className={cx("block text-[16.5px] font-semibold", left === 0 && "text-muted")}>{t.name}</span>
                        {t.perks && <span className="mt-0.5 block text-[14px] leading-snug text-muted">{t.perks}</span>}
                        {left === 0 ? <span className="mt-1.5 block text-[13.5px] font-semibold text-danger">Épuisé</span> : left <= 25 && <span className="mt-1.5 block text-[13.5px] font-semibold text-danger">Plus que {left}</span>}
                      </span>
                      <span className="shrink-0 text-right">
                        <span className={cx("block font-display text-[17px] font-semibold", left === 0 && "text-muted")}>{fcfa(tierPrice(e, t))}</span>
                        {t.door !== t.presale && (door
                          ? <span className="block text-[13px] text-muted">Prévente <s>{fcfa(t.presale)}</s></span>
                          : <span className="block text-[13px] text-muted">{fcfa(t.door)} le jour J</span>)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <h2 className="mt-7 font-display text-[18px] font-semibold">À propos</h2>
        <p className="mt-2 whitespace-pre-line text-[16px] leading-[1.6]">{e.description}</p>
        {vid && (
          <>
            <h2 className="mt-7 font-display text-[18px] font-semibold">En vidéo</h2>
            <VideoThumb id={vid} title={e.title} className="mt-3 rounded-[20px]" />
          </>
        )}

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
          {(e.mine ? pro : e.pro) && <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[12.5px] font-semibold text-brand-700"><Briefcase size={13} weight="fill" />Pro</span>}
        </div>
        {e.goingIds.length > 0 && <div className="mt-5"><FriendsGoing e={e} /></div>}
        {!e.online && (
          <>
          <h2 className="mt-7 font-display text-[18px] font-semibold">Accès</h2>
          <p className="mt-1 text-[14.5px] text-muted">{e.place}, {e.city}, {e.country}</p>
          <a href={maps.view} target="_blank" rel="noreferrer" aria-label={`Voir ${e.place} sur la carte`} className="group relative mt-3 block h-[180px] overflow-hidden rounded-[20px] bg-brand-50 ring-1 ring-line">
            {/* Aperçu de la carte ; toucher ouvre l'application de cartes du téléphone. */}
            <iframe title={`Carte : ${e.place}`} src={maps.embed} loading="lazy" tabIndex={-1} className="pointer-events-none h-full w-full border-0" />
            <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13.5px] font-semibold text-brand-700 shadow-soft transition group-active:scale-95"><MapTrifold size={16} weight="fill" />Ouvrir dans Maps</span>
          </a>
          </>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b">
        <div><div className="font-display text-[20px] font-semibold leading-none">{e.tiers.length > 1 && <span className="mr-1 text-[13px] font-medium text-muted">Dès</span>}{fcfa(fromPrice(e))}</div><div className="mt-1 text-[12.5px] text-muted">{e.open ? "Sans inscription" : !paid ? "Sur inscription" : !presale ? "par personne" : door ? "tarif jour J" : "tarif prévente"}</div></div>
        {e.pending ? <Btn tone="soft" className="flex-1" onClick={() => setWithdraw(true)}>Retirer ma proposition</Btn>
          : ended ? <Btn disabled className="flex-1">Événement terminé</Btn>
          : e.mine ? <Btn className="flex-1" onClick={() => shareLink(e.title, say, `/evenements/${e.id}`)}><ShareFat size={20} />Partager mon événement</Btn>
          : ticket ? <Btn tone="soft" className="flex-1" onClick={() => setShowTicket(true)}><Ticket size={20} />{places > 1 ? "Voir mes billets" : "Voir mon billet"}</Btn>
          : seats.full ? <Btn tone="soft" className="flex-1" onClick={() => { toggleInterested(e.id); say(saved ? "Retiré de vos événements" : "Nous vous préviendrons si une place se libère"); }}>{saved ? "Alerte activée" : "Complet, me prévenir"}</Btn>
          : e.open ? <Btn tone={saved ? "soft" : undefined} className="flex-1" onClick={() => { toggleInterested(e.id); say(saved ? "Retiré de vos événements" : "Ajouté à vos événements"); }}><BookmarkSimple size={20} weight={saved ? "fill" : "regular"} />{saved ? "Dans mes événements" : "Ça m'intéresse"}</Btn>
          : <Btn className="flex-1" onClick={book}>{paid ? "Choisir mon billet" : "Je participe"}</Btn>}
      </div>

      <PaySheet open={pay} onClose={() => { setPay(false); if (useStore.getState().tickets.some((t) => t.eventId === e.id)) setShowTicket(true); }} label={tier ? `${count} billet${count > 1 ? "s" : ""} ${tier.name}` : e.title} amount={total + fee} onPaid={() => rsvp(e.id, tier?.id, count)} />
      <Sheet open={promote} onClose={() => setPromote(false)} title={featured ? "Prolonger la mise à la une" : "Mettre à la une"}>
        <p className="text-[14.5px] leading-snug text-muted">Votre événement passe en tête de la liste des événements et s'affiche sur l'accueil des membres, avec la mention « À la une ».</p>
        <div className="mt-4 space-y-2">
          {plans.map((p) => {
            const on = p.days === plan.days;
            return (
              <button key={p.days} aria-pressed={on} onClick={() => setPromoteDays(p.days)} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition", on ? "border-brand-500 bg-brand-50/60" : "border-line")}>
                <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand-500" : "border-line")}>{on && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}</span>
                <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold">{p.days === 1 ? "1 jour" : `${p.days} jours`}</span>{p.days > 1 && <span className="block text-[13.5px] text-muted">{fcfa(Math.round(p.price / p.days / 10) * 10)} par jour</span>}</span>
                <span className="shrink-0 text-right">{pro && <s className="block text-[12.5px] text-muted">{fcfa(p.full)}</s>}<span className="font-display text-[16px] font-semibold">{fcfa(p.price)}</span></span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[13.5px] leading-snug text-muted">La mise à la une s'arrête au plus tard au début de l'événement.</p>
        {pro ? <p className="mt-2 flex items-center gap-1.5 text-[13.5px] font-medium text-brand-700"><Briefcase size={15} weight="fill" />Tarif Pro : -{Math.round(PRO_FEATURE_DISCOUNT * 100)} % appliqué</p>
          : <Link href="/pro" className="mt-2 flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-700"><Briefcase size={15} weight="fill" />-{Math.round(PRO_FEATURE_DISCOUNT * 100)} % avec CoeurUni Pro</Link>}
        <Btn full className="mt-4" onClick={() => { setPromote(false); setPromotePay(true); }}>Payer {fcfa(plan.price)}</Btn>
      </Sheet>
      <PaySheet open={promotePay} onClose={() => setPromotePay(false)} label={`À la une, ${plan.days === 1 ? "1 jour" : `${plan.days} jours`}`} amount={plan.price} onPaid={() => featureEvent(e.id, plan.days)} />
      <Sheet open={choose} onClose={() => setChoose(false)} title="Choisir mon billet">
        <div className="space-y-2">
          {e.tiers.map((t) => {
            const left = tierLeft(t);
            const on = tier?.id === t.id;
            return (
              <button key={t.id} disabled={left === 0} aria-pressed={on} onClick={() => { setTierId(t.id); setQty(1); }} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition", on ? "border-brand-500 bg-brand-50/60" : "border-line", left === 0 && "opacity-50")}>
                <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand-500" : "border-line")}>{on && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}</span>
                <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold">{t.name}</span><span className="block truncate text-[13.5px] text-muted">{left === 0 ? "Épuisé" : t.perks}</span></span>
                <span className="shrink-0 font-display text-[16px] font-semibold">{fcfa(tierPrice(e, t))}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-mist px-4 py-3">
          <span><span className="block text-[15.5px] font-medium">Nombre de billets</span><span className="block text-[13px] text-muted">{maxQty} maximum par commande</span></span>
          <span className="flex items-center gap-3">
            <button aria-label="Retirer un billet" disabled={count <= 1} onClick={() => setQty(count - 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-soft disabled:opacity-40"><Minus size={16} weight="bold" /></button>
            <span className="w-5 text-center font-display text-[18px] font-semibold" aria-live="polite">{count}</span>
            <button aria-label="Ajouter un billet" disabled={count >= maxQty} onClick={() => setQty(count + 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-soft disabled:opacity-40"><Plus size={16} weight="bold" /></button>
          </span>
        </div>
        <dl className="mt-4 space-y-1.5 px-1 text-[15px]">
          <div className="flex justify-between"><dt className="text-muted">{count} × {tier ? fcfa(tierPrice(e, tier)) : ""}{presale ? (door ? ", tarif jour J" : ", tarif prévente") : ""}</dt><dd>{fcfa(total)}</dd></div>
          <div className="flex justify-between">
            <dt><button onClick={() => setFeeInfo(!feeInfo)} aria-expanded={feeInfo} className="flex items-center gap-1 text-muted">Frais de service<Info size={15} /></button></dt>
            <dd>{fcfa(fee)}</dd>
          </div>
          {feeInfo && <p className="rounded-xl bg-mist px-3 py-2 text-[13.5px] leading-snug text-muted">{Math.round(SERVICE_FEE.rate * 100)} % du prix du billet, {fcfa(SERVICE_FEE.min)} minimum par billet. Ils financent le paiement sécurisé, les billets à QR code et le service CoeurUni. Ils ne sont pas remboursés en cas d'annulation.</p>}
          <div className="flex items-baseline justify-between border-t border-line pt-2"><dt className="font-medium">Total</dt><dd className="font-display text-[22px] font-semibold">{fcfa(total + fee)}</dd></div>
        </dl>
        <Btn full className="mt-4" disabled={!tier} onClick={() => { setChoose(false); setPay(true); }}>Payer {fcfa(total + fee)}</Btn>
      </Sheet>
      <Sheet open={showTicket && !!ticket} onClose={() => setShowTicket(false)} title={places > 1 ? "Vos billets" : "Votre billet"}>
        {ticket && (
          <>
            {places > 1 && <p className="mb-3 text-[14.5px] leading-snug text-muted">Vous avez {places} billets. Chaque place a son propre QR code : faites glisser pour les voir, et envoyez le sien à chaque personne.</p>}
            <div ref={rail} onScroll={(ev) => setSeat(Math.round(ev.currentTarget.scrollLeft / ev.currentTarget.clientWidth))} className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto">
              {Array.from({ length: places }, (_, k) => {
                const code = seatCode(ticket.code, k, places);
                return (
                  <div key={code} className="w-full shrink-0 snap-center px-4" aria-label={places > 1 ? `Billet ${k + 1} sur ${places}` : undefined}>
                    <div className="overflow-hidden rounded-[24px] bg-brand-50">
                      <div className="p-5">
                        <p className="flex items-center justify-between text-[13.5px] font-semibold text-brand-600"><span>{e.category}</span>{places > 1 && <span className="rounded-full bg-white px-2.5 py-1 text-brand-700">Billet {k + 1} sur {places}</span>}</p>
                        <p className="mt-1 font-display text-[20px] font-semibold leading-tight">{e.title}</p>
                        <p className="mt-2 text-[14.5px] first-letter:uppercase text-ink/80">{d.full}, {d.time}</p>
                        <p className="text-[14.5px] text-ink/80">{e.online ? e.place : `${e.place}, ${e.city}`}</p>
                      </div>
                      <div className="relative border-t-2 border-dashed border-brand-200">
                        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-white" /><span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white" />
                      </div>
                      <div className="flex items-center gap-4 p-5">
                        <span className="shrink-0 rounded-2xl bg-white p-2.5"><TicketCode code={code} /></span>
                        <span className="min-w-0"><span className="block text-[13px] text-muted">{places > 1 ? "Réservé par" : "Participant"}</span><span className="block truncate text-[16px] font-semibold">{me?.firstName} {me?.lastName}</span>{ticket.tierName && <><span className="mt-2 block text-[13px] text-muted">Billet</span><span className="block text-[15px] font-semibold">{ticket.tierName}</span></>}<span className="mt-2 block text-[13px] text-muted">Référence</span><span className="block font-display text-[18px] font-semibold tracking-wide text-brand-800">{code}</span></span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {places > 1 && (
              <div className="mt-3 flex justify-center gap-1.5">
                {Array.from({ length: places }, (_, k) => <button key={k} aria-label={`Afficher le billet ${k + 1}`} aria-current={k === seat} onClick={() => rail.current?.scrollTo({ left: k * rail.current.clientWidth, behavior: "smooth" })} className="grid h-6 w-6 place-items-center"><span className={cx("h-2 rounded-full transition-all", k === seat ? "w-5 bg-brand-500" : "w-2 bg-brand-200")} /></button>)}
              </div>
            )}
            <Btn full className="mt-4" disabled={sharing} onClick={shareTicket}><ShareFat size={20} />{places > 1 ? `Partager le billet ${Math.min(seat, places - 1) + 1}` : "Partager mon billet"}</Btn>
            <Btn full tone="soft" className="mt-2.5" onClick={toAgenda}><CalendarPlus size={20} />Ajouter à mon agenda</Btn>
            <button onClick={() => { setShowTicket(false); setCancel(true); }} className="mt-2 w-full py-2.5 text-center text-[14.5px] font-medium text-danger">Annuler ma participation</button>
          </>
        )}
      </Sheet>
      <Sheet open={cancel} onClose={() => setCancel(false)} title="Annuler votre participation ?">
        <p className="text-[15px] leading-relaxed text-muted">Votre place sera proposée à un autre membre.{paid && " Le remboursement du billet suit les conditions de l'organisateur ; les frais de service ne sont pas remboursés."}</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setCancel(false)}>Garder ma place</Btn><Btn tone="danger" className="flex-1" onClick={() => { cancelRsvp(e.id); setCancel(false); say("Participation annulée"); }}>Oui, annuler</Btn></div>
      </Sheet>
      <Sheet open={withdraw} onClose={() => setWithdraw(false)} title="Retirer votre proposition ?">
        <p className="text-[15px] leading-relaxed text-muted">L'événement ne sera pas publié et disparaîtra de vos événements.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setWithdraw(false)}>Garder</Btn><Btn tone="danger" className="flex-1" onClick={() => { withdrawEvent(e.id); say("Proposition retirée"); router.replace("/evenements?vue=miens"); }}>Retirer</Btn></div>
      </Sheet>
    </div>
  );
}
