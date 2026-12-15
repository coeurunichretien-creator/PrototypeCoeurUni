"use client";

import { ArrowCounterClockwise, Crown, Heart, HeartStraight, Info, Lightning, Lock, MapPin, SlidersHorizontal, Sparkle, SquaresFour, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { MultiChips } from "@/components/profile";
import { AvatarArt, Btn, Certified, Empty, IconBtn, Pick, Sheet, Toggle } from "@/components/ui";
import { CONFESSIONS, COUNTRIES, FREE_LIKES_PER_DAY, INTENTS, Member, PRACTICES, confessionOf } from "@/lib/data";
import { DEFAULT_FILTERS, Filters, Me, isBoosted, isPremium, likesLeft, pool, useStore, wantsDating } from "@/lib/store";
import { applyFilters, commonPoints } from "@/lib/match";
import { cx } from "@/lib/utils";

function ProfileCard({ m, me, style, onInfo, stamp }: { m: Member; me: Me; style?: React.CSSProperties; onInfo?: () => void; stamp?: number }) {
  const common = commonPoints(me, m);
  const seeOnline = useStore((s) => s.privacy.showOnline);
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[30px] bg-brand-900 shadow-float" style={style}>
      {m.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.photo} alt={`Photo de ${m.firstName}`} draggable={false} className="h-full w-full object-cover" />
      ) : (
        <AvatarArt n={m.avatar ?? 1} className="h-full w-full" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/25 to-transparent" />
      {m.online && seeOnline && <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[12.5px] font-semibold text-ink"><span className="h-2 w-2 rounded-full bg-ok" />En ligne</span>}
      {!!stamp && Math.abs(stamp) > 0.15 && (
        <span className={cx("absolute top-8 rounded-2xl border-4 px-4 py-1.5 font-display text-[26px] font-bold", stamp > 0 ? "left-6 -rotate-12 border-white bg-brand-500 text-white" : "right-6 rotate-12 border-white text-white")} style={{ opacity: Math.min(1, Math.abs(stamp) * 1.6) }}>{stamp > 0 ? "J'aime" : "Passer"}</span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <div className="flex items-end gap-2">
          <h2 className="min-w-0 flex-1 font-display text-[30px] font-semibold leading-none">
            <span className="align-middle">{m.firstName}, {m.age}</span>{m.certified && <Certified size={24} className="ml-1.5 align-middle !text-white" />}
          </h2>
          {onInfo && <button aria-label={`Voir le profil de ${m.firstName}`} onClick={onInfo} onPointerDown={(e) => e.stopPropagation()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur transition active:scale-90"><Info size={22} weight="bold" /></button>}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[15px] text-white/85"><MapPin size={16} weight="fill" />{m.city}, {m.country}<span className="mx-1 h-1 w-1 rounded-full bg-white/50" />{m.job}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-medium backdrop-blur">{confessionOf(m)}</span>
          <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-medium backdrop-blur">{m.intent}</span>
        </div>
        {common.length > 0 && <p className="mt-3 flex items-center gap-1.5 text-[13.5px] text-white/90"><Sparkle size={15} weight="fill" className="shrink-0 text-brand-200" /><span className="truncate">{common.join(", ")}</span></p>}
      </div>
    </div>
  );
}

function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const saved = useStore((s) => s.filters);
  const premium = useStore(isPremium);
  const setFilters = useStore((s) => s.setFilters);
  const router = useRouter();
  const [f, setF] = useState<Filters>(saved);
  const [was, setWas] = useState(open);
  if (open !== was) { setWas(open); if (open) setF(saved); }
  const up = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));
  const lock = (run: () => void) => (premium ? run() : (onClose(), router.push("/premium")));
  return (
    <Sheet open={open} onClose={onClose} title="Filtres" tall>
      <div className="space-y-5 pb-24">
        <div className="grid grid-cols-2 gap-3">
          <Pick label="Pays" value={f.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} placeholder="Tous les pays" />
          <Pick label="Ville" value={f.city} onChange={(city) => up({ city })} options={COUNTRIES[f.country] ?? []} placeholder="Toutes" />
        </div>
        <div>
          <div className="flex items-baseline justify-between"><span className="text-[14px] font-medium">Âge</span><span className="font-display text-[17px] font-semibold text-brand-700">{f.ageMin} à {f.ageMax} ans</span></div>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <label className="text-[13px] text-muted">Minimum<input type="range" min={18} max={60} value={f.ageMin} onChange={(e) => up({ ageMin: Math.min(+e.target.value, f.ageMax - 1) })} className="mt-1 block w-full accent-brand-500" /></label>
            <label className="text-[13px] text-muted">Maximum<input type="range" min={19} max={70} value={f.ageMax} onChange={(e) => up({ ageMax: Math.max(+e.target.value, f.ageMin + 1) })} className="mt-1 block w-full accent-brand-500" /></label>
          </div>
        </div>
        <div><span className="mb-2 block text-[14px] font-medium">Confession</span><MultiChips options={CONFESSIONS.slice(0, 6)} value={f.confession ? [f.confession] : []} onChange={(v) => up({ confession: v[v.length - 1] ?? "" })} /></div>
        <div><span className="mb-2 block text-[14px] font-medium">Projet de mariage</span><MultiChips options={INTENTS} value={f.intent ? [f.intent] : []} onChange={(v) => up({ intent: v[v.length - 1] ?? "" })} /></div>

        <div className="rounded-[22px] bg-gold-50 p-4 ring-1 ring-gold-100">
          <div className="flex items-center gap-2 text-gold-700"><Crown size={20} weight="fill" /><span className="text-[15px] font-semibold">Filtres avancés Premium</span>{!premium && <Lock size={15} className="ml-auto" />}</div>
          <div className="mt-3 space-y-3.5">
            <div className="flex items-center justify-between gap-3"><span className="text-[15px]">Comptes certifiés uniquement</span><Toggle label="Comptes certifiés uniquement" on={premium && f.certifiedOnly} onChange={(v) => lock(() => up({ certifiedOnly: v }))} /></div>
            <div className="flex items-center justify-between gap-3"><span className="text-[15px]">En ligne en ce moment</span><Toggle label="En ligne en ce moment" on={premium && f.onlineOnly} onChange={(v) => lock(() => (useStore.getState().privacy.showOnline ? up({ onlineOnly: v }) : useStore.getState().say("Ce filtre demande d'afficher votre propre statut en ligne (Paramètres, Confidentialité).", "info")))} /></div>
            <div className="flex items-center justify-between gap-3"><span className="text-[15px]">Pratique chaque semaine</span><Toggle label="Pratique chaque semaine" on={premium && !!f.practice} onChange={(v) => lock(() => up({ practice: v ? PRACTICES[0] : "" }))} /></div>
          </div>
          {!premium && <p className="mt-3 text-[13px] text-gold-700">Touchez un filtre pour découvrir Premium.</p>}
        </div>
      </div>
      <div className="sticky bottom-0 -mx-5 flex gap-2.5 border-t border-line bg-white px-5 pb-1 pt-3">
        <Btn tone="line" className="flex-1" onClick={() => setF(DEFAULT_FILTERS)}>Réinitialiser</Btn>
        <Btn className="flex-[1.4]" onClick={() => { setFilters(f); onClose(); }}>Appliquer</Btn>
      </div>
    </Sheet>
  );
}

/** Venu pour la communauté, la prière ou la foi : l'espace Rencontres reste fermé tant que le membre ne l'active pas. */
function DatingOff() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center px-4"><h1 className="font-display text-[24px] font-semibold">Rencontres</h1></header>
      <div className="mx-3 mb-3 grid flex-1 place-items-center rounded-[30px] bg-white shadow-soft">
        <Empty icon={<HeartStraight size={30} weight="duotone" />} title="Les rencontres sont désactivées" text="Vous avez rejoint CoeurUni pour la communauté, la prière ou la foi : votre profil n'est pas proposé en rencontre et personne ne peut vous liker. Si un jour vous souhaitez rencontrer quelqu'un en vue du mariage, activez cet espace depuis votre profil."
          action={<div className="flex flex-col gap-2"><Btn href="/moi/modifier" size="md">Activer les rencontres</Btn><Btn href="/communaute" size="md" tone="soft">Aller à la communauté</Btn></div>} />
      </div>
    </div>
  );
}

export default function Rencontres() {
  const dating = useStore((s) => wantsDating(s.me));
  return dating ? <Deck /> : <DatingOff />;
}

function Deck() {
  const router = useRouter();
  const s = useStore();
  const me = s.me!;
  const premium = isPremium(s);
  const boosted = isBoosted(s);
  const left = likesLeft(s);
  const [filters, setFilters] = useState(false);
  const [quota, setQuota] = useState(false);
  const [dx, setDx] = useState(0);
  const [exit, setExit] = useState<0 | 1 | -1>(0);
  const start = useRef<number | null>(null);
  const [lastPassed, setLastPassed] = useState("");

  const deck = useMemo(() => {
    const seen = new Set([...s.liked, ...s.passed, ...s.blocked, ...s.unmatched, ...s.matches.map((m) => m.memberId)]);
    return applyFilters(pool(me.gender).filter((m) => !seen.has(m.id)), s.filters, premium);
  }, [s.liked, s.passed, s.blocked, s.unmatched, s.matches, s.filters, me.gender, premium]);
  const top = deck[0];
  const active = Object.entries(s.filters).filter(([k, v]) => v !== DEFAULT_FILTERS[k as keyof Filters] && (premium || !["certifiedOnly", "onlineOnly", "practice"].includes(k))).length;

  const decide = (dir: 1 | -1) => {
    if (!top || exit) return;
    if (dir === 1 && left <= 0) { setDx(0); return setQuota(true); }
    setExit(dir);
    setTimeout(() => {
      if (dir === 1) { s.like(top.id); setLastPassed(""); } else { s.pass(top.id); setLastPassed(top.id); }
      setExit(0);
      setDx(0);
    }, 260);
  };
  const x = exit ? exit * 520 : dx;

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center px-4">
        <h1 className="flex-1 font-display text-[24px] font-semibold">Rencontres</h1>
        <Link href="/rencontres/likes" className="relative mr-1 flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] font-semibold text-brand-700 shadow-soft transition active:scale-95">
          <Heart size={18} weight="fill" className="text-brand-500" />{s.likedMe.length} {s.likedMe.length > 1 ? "likes" : "like"}
        </Link>
        <IconBtn href="/rencontres/decouvrir" label="Découvrir plusieurs profils" className="mr-1 bg-white shadow-soft"><SquaresFour size={20} />{!premium && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-gold-400 text-brand-900"><Crown size={11} weight="fill" /></span>}</IconBtn>
        <IconBtn label="Filtres" onClick={() => setFilters(true)} className="bg-white shadow-soft"><SlidersHorizontal size={20} />{active > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-brand-500 text-[11px] font-bold text-white">{active}</span>}</IconBtn>
      </header>

      <div className="relative mx-3 min-h-0 flex-1">
        {!top ? (
          <div className="grid h-full place-items-center rounded-[30px] bg-white shadow-soft">
            <Empty icon={<Heart size={30} weight="duotone" />} title="Vous avez vu tous les profils" text={active ? "Aucun autre membre ne correspond à vos filtres pour le moment." : "De nouveaux membres rejoignent CoeurUni chaque jour."}
              action={<div className="flex flex-col gap-2">{active > 0 && <Btn size="md" onClick={() => s.setFilters(DEFAULT_FILTERS)}>Élargir mes filtres</Btn>}{s.passed.length > 0 && <Btn size="md" tone="soft" onClick={() => useStore.setState({ passed: [] })}>Revoir les profils passés</Btn>}</div>} />
          </div>
        ) : (
          <>
            {deck[1] && <ProfileCard key={deck[1].id} m={deck[1]} me={me} style={{ transform: `scale(${0.94 + Math.min(1, Math.abs(x) / 300) * 0.06})`, transition: "transform 0.25s" }} />}
            <div
              key={top.id}
              className="absolute inset-0 touch-none"
              style={{ transform: `translateX(${x}px) rotate(${x / 22}deg)`, transition: start.current !== null && !exit ? "none" : "transform 0.28s cubic-bezier(0.2,0.8,0.3,1)", cursor: "grab" }}
              onPointerDown={(e) => { start.current = e.clientX; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
              onPointerMove={(e) => { if (start.current !== null) setDx(e.clientX - start.current); }}
              onPointerUp={() => { if (start.current === null) return; start.current = null; if (dx > 100) decide(1); else if (dx < -100) decide(-1); else setDx(0); }}
              onPointerCancel={() => { start.current = null; setDx(0); }}
            >
              <ProfileCard m={top} me={me} stamp={x / 140} onInfo={() => router.push(`/membre/${top.id}`)} />
            </div>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-center gap-4 px-4 pb-3 pt-3.5">
        <button aria-label="Revoir le dernier profil passé" disabled={!lastPassed || !s.passed.includes(lastPassed)} onClick={() => { s.rewind(lastPassed); setLastPassed(""); }} className="grid h-12 w-12 place-items-center rounded-full bg-white text-muted shadow-soft transition active:scale-90 disabled:opacity-40"><ArrowCounterClockwise size={21} weight="bold" /></button>
        <button aria-label="Passer" disabled={!top} onClick={() => decide(-1)} className="grid h-[66px] w-[66px] place-items-center rounded-full bg-white text-ink shadow-float transition active:scale-90 disabled:opacity-40"><X size={30} weight="bold" /></button>
        <button aria-label="J'aime" disabled={!top} onClick={() => decide(1)} className="grid h-[66px] w-[66px] place-items-center rounded-full bg-brand-500 text-white shadow-[0_14px_28px_-10px_rgb(128_85_199/0.9)] transition active:scale-90 disabled:opacity-40"><Heart size={31} weight="fill" /></button>
        <Link href="/boost" aria-label="Boost Match" className={cx("grid h-12 w-12 place-items-center rounded-full shadow-soft transition active:scale-90", boosted ? "bg-brand-500 text-white" : "bg-white text-brand-600")}><Lightning size={22} weight="fill" /></Link>
      </div>
      <p className="shrink-0 pb-2.5 text-center text-[13px] text-muted">
        {premium ? "Likes illimités avec Premium" : `${Math.max(0, left as number)} ${left === 1 ? "like restant" : "likes restants"} aujourd'hui sur ${FREE_LIKES_PER_DAY}`}{boosted && ", Boost actif"}
      </p>

      <FilterSheet open={filters} onClose={() => setFilters(false)} />
      <Sheet open={quota} onClose={() => setQuota(false)} title="Vos likes du jour sont utilisés">
        <p className="text-[15.5px] leading-relaxed text-muted">L'offre gratuite comprend {FREE_LIKES_PER_DAY} likes par jour. Ils reviennent demain matin, et vos Matchs et conversations restent ouverts.</p>
        <Btn href="/premium" full tone="gold" className="mt-5"><Crown size={20} weight="fill" />Likes illimités avec Premium</Btn>
        <Btn full tone="ghost" className="mt-2" onClick={() => setQuota(false)}>Revenir demain</Btn>
      </Sheet>
    </div>
  );
}
