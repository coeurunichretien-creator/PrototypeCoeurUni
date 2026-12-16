"use client";

import { ArrowCounterClockwise, ArrowLeft, Cards, Check, Crown, Heart, HeartStraight, Info, Lightning, MagnifyingGlass, MapPin, SlidersHorizontal, Sparkle, SquaresFour, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { FilterSheet } from "@/components/dating-filters";
import { AvatarArt, Btn, Certified, Chip, Empty, IconBtn, Sheet } from "@/components/ui";
import { FREE_LIKES_PER_DAY, Member, confessionOf } from "@/lib/data";
import { DEFAULT_FILTERS, Me, isBoosted, isPremium, likesLeft, pool, useStore, wantsDating } from "@/lib/store";
import { activeFilters, applyFilters, commonPoints } from "@/lib/match";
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
  return <Suspense><Vues /></Suspense>;
}

/**
 * Abonnés : la grille Découverte d'abord, puis le Match View du profil choisi.
 * Offre gratuite : le Match View directement, sans la grille.
 * La vue vit dans l'adresse, pour que le retour arrière ramène à la grille.
 */
function Vues() {
  const dating = useStore((s) => wantsDating(s.me));
  const premium = useStore(isPremium);
  const q = useSearchParams();
  const first = q.get("profil") ?? "";
  if (!dating) return <DatingOff />;
  return premium && !first && q.get("vue") !== "match" ? <Grid /> : <Deck first={first} />;
}

function LikesLink() {
  const n = useStore((s) => s.likedMe.length);
  return (
    <Link href="/rencontres/likes" className="relative mr-1 flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] font-semibold text-brand-700 shadow-soft transition active:scale-95">
      <Heart size={18} weight="fill" className="text-brand-500" />{n} {n > 1 ? "likes" : "like"}
    </Link>
  );
}

function FilterBtn({ onClick }: { onClick: () => void }) {
  const active = useStore((s) => activeFilters(s.filters, isPremium(s)));
  return <IconBtn label="Filtres" onClick={onClick} className="bg-white shadow-soft"><SlidersHorizontal size={20} />{active > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-brand-500 text-[11px] font-bold text-white">{active}</span>}</IconBtn>;
}

/** Aperçu flouté de la grille : on devine des visages, sans montrer aucun profil. */
function GridTeaser() {
  return (
    <div aria-hidden className="relative h-[168px] overflow-hidden rounded-[22px] bg-brand-100">
      <div className="grid scale-110 grid-cols-4 gap-2 p-2 blur-[6px]">
        {[3, 8, 5, 11, 2, 9, 6, 1].map((n) => <AvatarArt key={n} n={n} className="aspect-[3/4] w-full rounded-[14px]" />)}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/55 via-brand-900/10 to-transparent" />
      <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-gold-500 shadow-float"><Crown size={26} weight="fill" /></span>
    </div>
  );
}

/** Invitation ouverte quand un membre de l'offre gratuite touche « Découverte ». */
function DiscoverInvite({ open, onClose }: { open: boolean; onClose: () => void }) {
  const perks = ["Tous les profils d'un seul regard", "Triez par proximité, affinités ou membres en ligne", "Ouvrez directement le profil qui vous parle"];
  return (
    <Sheet open={open} onClose={onClose} title="Choisissez qui vous découvrez">
      <GridTeaser />
      <p className="mt-4 text-[15.5px] leading-relaxed text-muted">Et si la bonne personne était déjà là, quelques profils plus loin ? Avec Premium, parcourez toute la communauté au lieu d'attendre le prochain profil.</p>
      <ul className="mt-3 space-y-2">
        {perks.map((t) => <li key={t} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink"><Check size={18} weight="bold" className="mt-0.5 shrink-0 text-brand-500" />{t}</li>)}
      </ul>
      <Btn href="/premium" full tone="gold" className="mt-5"><Crown size={20} weight="fill" />Débloquer la Découverte</Btn>
      <Btn full tone="ghost" className="mt-2" onClick={onClose}>Plus tard</Btn>
    </Sheet>
  );
}

/**
 * Les deux vues de Rencontres, toujours visibles. « Découverte » est réservée aux abonnés :
 * pour l'offre gratuite, elle reste affichée, grisée, et ouvre l'invitation à s'abonner.
 */
function ViewSwitch({ view }: { view: "match" | "grille" }) {
  const premium = useStore(isPremium);
  const [invite, setInvite] = useState(false);
  const base = "flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[14.5px] font-semibold transition active:scale-[0.98]";
  const on = "bg-brand-500 text-white shadow-[0_8px_18px_-8px_rgb(128_85_199/0.9)]";
  const off = "text-brand-800/70";
  return (
    <div className="mx-3 mb-2.5 flex shrink-0 gap-1 rounded-full border border-brand-100 bg-brand-50 p-1" role="tablist" aria-label="Vue des rencontres">
      <Link href="/rencontres?vue=match" replace role="tab" aria-selected={view === "match"} className={cx(base, view === "match" ? on : off)}><Cards size={18} weight={view === "match" ? "fill" : "regular"} />Match</Link>
      {premium ? (
        <Link href="/rencontres" replace role="tab" aria-selected={view === "grille"} className={cx(base, view === "grille" ? on : off)}><SquaresFour size={18} weight={view === "grille" ? "fill" : "regular"} />Découverte</Link>
      ) : (
        <button role="tab" aria-selected={false} aria-label="Découverte, réservée aux abonnés Premium" onClick={() => setInvite(true)} className={cx(base, "text-ink/40")}>
          <SquaresFour size={18} />Découverte<span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-gold-500 text-white"><Crown size={11} weight="fill" /></span>
        </button>
      )}
      <DiscoverInvite open={invite} onClose={() => setInvite(false)} />
    </div>
  );
}

const SORTS = [
  { key: "proches", label: "Près de moi" },
  { key: "affinites", label: "Affinités" },
  { key: "enligne", label: "En ligne" },
  { key: "certifies", label: "Certifiés" },
] as const;
type Sort = (typeof SORTS)[number]["key"];

function Tile({ m, liked }: { m: Member; liked: boolean }) {
  const seeOnline = useStore((s) => s.privacy.showOnline);
  // Un profil déjà liké n'est plus dans le Match View : on ouvre sa fiche.
  return (
    <Link href={liked ? `/membre/${m.id}` : `/rencontres?profil=${m.id}`} aria-label={`Voir le profil de ${m.firstName}`} className="relative block aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-200 shadow-soft transition active:scale-95">
      {m.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.photo} alt="" className="h-full w-full object-cover" />
      ) : <AvatarArt n={m.avatar ?? 1} className="h-full w-full" />}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-transparent to-transparent" />
      {m.online && seeOnline && <span className="absolute left-2.5 top-2.5 h-3 w-3 rounded-full bg-ok ring-2 ring-white" aria-label="En ligne" />}
      {liked && <span className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white" aria-label="Déjà liké"><Heart size={16} weight="fill" /></span>}
      <div className="absolute inset-x-3 bottom-3 text-white">
        <div className="flex items-center gap-1 font-display text-[18px] font-semibold leading-tight"><span className="truncate">{m.firstName}, {m.age}</span>{m.certified && <Certified size={16} className="shrink-0 !text-white" />}</div>
        <div className="truncate text-[13px] text-white/80">{m.city}, {confessionOf(m).toLowerCase()}</div>
      </div>
    </Link>
  );
}

/** Grille Découverte, réservée aux abonnés : plusieurs profils d'un regard, chacun ouvre le Match View. */
function Grid() {
  const s = useStore();
  const me = s.me!;
  const [sort, setSort] = useState<Sort>("proches");
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState(false);

  const list = useMemo(() => {
    const out = new Set([...s.blocked, ...s.unmatched, ...s.passed, ...s.matches.map((m) => m.memberId)]);
    const base = applyFilters(pool(me.gender, s.filters.gender).filter((m) => !out.has(m.id)), s.filters, true);
    const near = (m: Member) => (m.city === me.city ? 2 : m.country === me.country ? 1 : 0);
    const score: Record<Sort, (m: Member) => number> = {
      proches: near,
      affinites: (m) => commonPoints(me, m).length,
      enligne: (m) => Number(!!m.online),
      certifies: (m) => Number(m.certified),
    };
    const text = q.trim().toLowerCase();
    return base
      .filter((m) => !text || `${m.firstName} ${m.city} ${m.country} ${m.job}`.toLowerCase().includes(text))
      .filter((m) => (sort === "enligne" ? !!m.online && s.privacy.showOnline : sort === "certifies" ? m.certified : true))
      .sort((a, b) => score[sort](b) - score[sort](a) || near(b) - near(a));
  }, [s.blocked, s.unmatched, s.passed, s.matches, s.filters, s.privacy.showOnline, me, sort, q]);
  const active = activeFilters(s.filters, true);

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 bg-mist/95 backdrop-blur-md">
        <div className="flex h-14 items-center px-4">
          <h1 className="min-w-0 flex-1 truncate font-display text-[24px] font-semibold">Découverte</h1>
          <LikesLink />
          <FilterBtn onClick={() => setFilters(true)} />
        </div>
      </header>
      <div className="pt-1"><ViewSwitch view="grille" /></div>
      <div className="px-3 pb-8 pt-1">
        <label className="flex h-12 items-center gap-2.5 rounded-full bg-white px-4 shadow-soft focus-within:ring-2 focus-within:ring-brand-300">
          <MagnifyingGlass size={19} className="shrink-0 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={40} placeholder="Prénom, ville ou métier" aria-label="Chercher un profil" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
        </label>
        <div className="no-scrollbar -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-3">
          {SORTS.map((x) => <Chip key={x.key} active={sort === x.key} onClick={() => setSort(x.key)}>{x.label}</Chip>)}
        </div>
        {list.length === 0 ? (
          <Empty icon={<SquaresFour size={30} weight="duotone" />} title="Aucun profil à afficher" text={q ? "Aucun membre ne correspond à cette recherche." : active ? "Aucun membre ne correspond à vos filtres pour le moment." : "De nouveaux membres rejoignent CoeurUni chaque jour."}
            action={<div className="flex flex-col gap-2">{active > 0 && <Btn size="md" onClick={() => s.setFilters(DEFAULT_FILTERS)}>Élargir mes filtres</Btn>}{s.passed.length > 0 && <Btn size="md" tone="soft" onClick={() => useStore.setState({ passed: [] })}>Revoir les profils passés</Btn>}</div>} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {list.map((m) => <Tile key={m.id} m={m} liked={s.liked.includes(m.id)} />)}
            </div>
            <p className="px-6 pt-5 text-center text-[13px] leading-relaxed text-muted">{list.length} profil{list.length > 1 ? "s" : ""}. Touchez un profil pour l'ouvrir, le liker ou le passer.</p>
          </>
        )}
      </div>
      <FilterSheet open={filters} onClose={() => setFilters(false)} />
    </div>
  );
}

/** Match View : un profil à la fois. `first` est le profil choisi dans la grille, montré en premier. */
function Deck({ first }: { first: string }) {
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
    const list = applyFilters(pool(me.gender, s.filters.gender).filter((m) => !seen.has(m.id)), s.filters, premium);
    return [...list.filter((m) => m.id === first), ...list.filter((m) => m.id !== first)];
  }, [s.liked, s.passed, s.blocked, s.unmatched, s.matches, s.filters, me.gender, premium, first]);
  const top = deck[0];
  const active = activeFilters(s.filters, premium);
  // Abonné : retour à la grille. Offre gratuite : retour à l'écran d'où l'on vient.
  const back = () => (premium ? router.replace("/rencontres") : window.history.length > 1 ? router.back() : router.push("/accueil"));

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
      <header className="flex h-14 shrink-0 items-center pl-2 pr-4">
        <IconBtn label={premium ? "Retour à la grille Découverte" : "Retour"} onClick={back}><ArrowLeft size={22} /></IconBtn>
        <h1 className="min-w-0 flex-1 truncate pl-1 font-display text-[22px] font-semibold">Rencontres</h1>
        <LikesLink />
        <FilterBtn onClick={() => setFilters(true)} />
      </header>
      <ViewSwitch view="match" />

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
