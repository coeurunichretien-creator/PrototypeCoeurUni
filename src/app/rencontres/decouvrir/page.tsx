"use client";

import { Crown, Heart, Lock, MagnifyingGlass, SquaresFour } from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AvatarArt, Btn, Certified, Chip, Empty, Header } from "@/components/ui";
import { Member, confessionOf } from "@/lib/data";
import { applyFilters, commonPoints } from "@/lib/match";
import { isPremium, pool, useStore, wantsDating } from "@/lib/store";
import { cx } from "@/lib/utils";

/** Profils montrés en clair à un membre sans Premium, pour donner un aperçu de la page. */
const PREVIEW = 2;

const SORTS = [
  { key: "proches", label: "Près de moi" },
  { key: "affinites", label: "Affinités" },
  { key: "enligne", label: "En ligne" },
  { key: "certifies", label: "Certifiés" },
] as const;
type Sort = (typeof SORTS)[number]["key"];

function Tile({ m, locked, liked }: { m: Member; locked: boolean; liked: boolean }) {
  const seeOnline = useStore((s) => s.privacy.showOnline);
  const inner = (
    <>
      <div className={cx("h-full w-full", locked && "scale-125 blur-[18px]")}>
        {m.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.photo} alt="" className="h-full w-full object-cover" />
        ) : <AvatarArt n={m.avatar ?? 1} className="h-full w-full" />}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-transparent to-transparent" />
      {locked ? (
        <div className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-gold-700"><Lock size={22} weight="fill" /></span></div>
      ) : (
        <>
          {m.online && seeOnline && <span className="absolute left-2.5 top-2.5 h-3 w-3 rounded-full bg-ok ring-2 ring-white" aria-label="En ligne" />}
          {liked && <span className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white" aria-label="Déjà liké"><Heart size={16} weight="fill" /></span>}
          <div className="absolute inset-x-3 bottom-3 text-white">
            <div className="flex items-center gap-1 font-display text-[18px] font-semibold leading-tight"><span className="truncate">{m.firstName}, {m.age}</span>{m.certified && <Certified size={16} className="shrink-0 !text-white" />}</div>
            <div className="truncate text-[13px] text-white/80">{m.city}, {confessionOf(m).toLowerCase()}</div>
          </div>
        </>
      )}
    </>
  );
  const box = "relative block aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-200 shadow-soft";
  return locked
    ? <Link href="/premium" aria-label="Profil masqué, réservé à Premium" className={box}>{inner}</Link>
    : <Link href={`/membre/${m.id}`} aria-label={`Voir le profil de ${m.firstName}`} className={cx(box, "transition active:scale-95")}>{inner}</Link>;
}

/** Découverte : parcourir plusieurs profils d'un coup et ouvrir ceux qui intéressent. Complète la pile de Rencontres, sans la remplacer. */
export default function Decouvrir() {
  const s = useStore();
  const me = s.me!;
  const premium = isPremium(s);
  const [sort, setSort] = useState<Sort>("proches");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const out = new Set([...s.blocked, ...s.unmatched, ...s.matches.map((m) => m.memberId)]);
    const base = applyFilters(pool(me.gender).filter((m) => !out.has(m.id)), s.filters, premium);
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
  }, [s.blocked, s.unmatched, s.matches, s.filters, s.privacy.showOnline, me, premium, sort, q]);

  if (!wantsDating(me)) {
    return (
      <div className="min-h-full">
        <Header title="Découverte" />
        <Empty icon={<SquaresFour size={30} weight="duotone" />} title="Réservé aux rencontres" text="La découverte des profils fait partie de l'espace Rencontres. Vous pouvez l'activer depuis votre profil." action={<Btn href="/moi/modifier" size="md">Modifier mon profil</Btn>} />
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header title="Découverte" sub={premium ? `${list.length} profil${list.length > 1 ? "s" : ""}` : undefined} />
      <div className="px-3 pb-8 pt-3">
        {!premium && (
          <div className="mb-3 rounded-[22px] bg-gold-50 p-4 ring-1 ring-gold-100">
            <div className="flex items-center gap-2 text-gold-700"><Crown size={22} weight="fill" /><h2 className="font-display text-[18px] font-semibold">Parcourez tous les profils</h2></div>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/80">Avec Premium, voyez plusieurs membres d'un seul regard, triez-les et ouvrez les profils qui vous parlent. La pile de Rencontres reste gratuite.</p>
            <Btn href="/premium" full tone="gold" size="md" className="mt-3">Débloquer la découverte</Btn>
          </div>
        )}
        {premium && (
          <>
            <label className="flex h-12 items-center gap-2.5 rounded-full bg-white px-4 shadow-soft focus-within:ring-2 focus-within:ring-brand-300">
              <MagnifyingGlass size={19} className="shrink-0 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={40} placeholder="Prénom, ville ou métier" aria-label="Chercher un profil" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
            </label>
            <div className="no-scrollbar -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-3">
              {SORTS.map((x) => <Chip key={x.key} active={sort === x.key} onClick={() => setSort(x.key)}>{x.label}</Chip>)}
            </div>
          </>
        )}
        {list.length === 0 ? (
          <Empty icon={<SquaresFour size={30} weight="duotone" />} title="Aucun profil à afficher" text={q ? "Aucun membre ne correspond à cette recherche." : "Aucun membre ne correspond à vos filtres pour le moment."} action={<Btn href="/rencontres" size="md" tone="soft">Revoir mes filtres</Btn>} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {list.map((m, i) => <Tile key={m.id} m={m} locked={!premium && i >= PREVIEW} liked={s.liked.includes(m.id)} />)}
          </div>
        )}
        {premium && list.length > 0 && <p className="px-6 pt-5 text-center text-[13px] leading-relaxed text-muted">Les filtres de Rencontres s'appliquent aussi ici. Ouvrez un profil pour le liker ou le passer.</p>}
      </div>
    </div>
  );
}
