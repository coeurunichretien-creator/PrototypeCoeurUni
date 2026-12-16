"use client";

import { Briefcase, CalendarHeart, Crown, Gear, Gift, ImageSquare, Lightning, PencilSimple, SealCheck, ShieldCheck, UsersThree } from "@phosphor-icons/react";
import Link from "next/link";
import { CompletionCard } from "@/components/completion";
import { Certified, IconBtn, Portrait, Row } from "@/components/ui";
import { REFERRAL_GOAL, confessionOf } from "@/lib/data";
import { isBoosted, isPremium, isPro, useStore } from "@/lib/store";
import { ageFrom, cx, remaining } from "@/lib/utils";

export default function Moi() {
  const s = useStore();
  const me = s.me!;
  const premium = isPremium(s);
  const boosted = isBoosted(s);
  const pro = isPro(s);
  const friends = Object.values(s.friends).filter((f) => f === "friend").length;
  const filleuls = Math.min(REFERRAL_GOAL, s.referral.filleuls.length);
  const stats = [[s.matches.length, "Matchs", "/messages"], [s.likedMe.length, "Likes reçus", "/rencontres/likes"], [friends, "Amis", "/communaute"]] as const;

  return (
    <div className="pb-8">
      <header className="flex h-14 items-center px-4">
        <h1 className="flex-1 font-display text-[24px] font-semibold">Mon profil</h1>
        <IconBtn href="/parametres" label="Paramètres" className="bg-white shadow-soft"><Gear size={21} /></IconBtn>
      </header>

      <section className="mx-3 overflow-hidden rounded-[26px] bg-white shadow-soft">
        <Link href="/moi/modifier" aria-label={me.cover ? "Changer ma photo de couverture" : "Ajouter une photo de couverture"} className="relative block h-[112px] bg-gradient-to-br from-brand-200 via-brand-100 to-brand-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {me.cover ? <img src={me.cover} alt="" className="h-full w-full object-cover" /> : <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[12.5px] font-semibold text-brand-700"><ImageSquare size={15} />Ajouter une couverture</span>}
        </Link>
        <div className="p-5 pt-0">
        <div className="-mt-7 flex items-end gap-4">
          <Portrait who={me} size={84} ring={premium ? "gold" : "story"} className="relative" />
          <div className="min-w-0 flex-1 pt-9">
            <h2 className="flex items-center gap-1.5 font-display text-[23px] font-semibold leading-tight"><span className="truncate">{me.firstName}, {ageFrom(me.birth)}</span>{s.certification === "certified" && <Certified size={21} />}</h2>
            <p className="text-[14.5px] text-muted">{s.privacy.showCity ? `${me.city}, ${me.country}` : `${me.country} (ville masquée)`}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {premium && <span className="flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 text-[12.5px] font-semibold text-gold-700 ring-1 ring-gold-100"><Crown size={13} weight="fill" />Premium</span>}
              {boosted && <span className="flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-[12.5px] font-semibold text-white"><Lightning size={13} weight="fill" />Boost actif</span>}
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[12.5px] font-medium text-brand-700">{confessionOf(me)}</span>
            </div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-2xl bg-mist py-3">
          {stats.map(([n, label, href]) => (
            <Link key={label} href={href} className="text-center transition active:scale-95"><span className="block font-display text-[22px] font-semibold text-brand-800">{n}</span><span className="block text-[12.5px] text-muted">{label}</span></Link>
          ))}
        </div>
        <Link href="/moi/modifier" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full bg-brand-50 text-[15px] font-semibold text-brand-700 transition active:scale-[0.98]"><PencilSimple size={18} />Modifier mon profil</Link>
        </div>
      </section>

      <CompletionCard />

      {s.certification !== "certified" && (
        <Link href="/certification" className="mx-3 mt-3 flex items-center gap-3.5 rounded-[22px] bg-brand-600 p-4 text-white shadow-soft transition active:scale-[0.99]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/15"><SealCheck size={26} weight="fill" /></span>
          <span className="flex-1"><span className="block font-display text-[17px] font-semibold">{s.certification === "pending" ? "Vérification en cours" : "Certifiez votre compte"}</span><span className="block text-[14px] leading-snug text-white/80">{s.certification === "pending" ? "Nous examinons vos documents et vous prévenons dès que c'est fait." : "Un selfie et une pièce d'identité. Les membres certifiés reçoivent plus de réponses."}</span></span>
        </Link>
      )}

      <div className="mx-3 mt-3 grid grid-cols-2 gap-3">
        <Link href="/premium" className={cx("rounded-[22px] p-4 shadow-soft transition active:scale-[0.98]", premium ? "bg-gold-50 ring-1 ring-gold-100" : "bg-white")}>
          <Crown size={26} weight="fill" className="text-gold-500" />
          <span className="mt-2 block font-display text-[17px] font-semibold">Premium</span>
          <span className="block text-[13.5px] leading-snug text-muted">{premium ? `Actif encore ${remaining(s.premiumUntil)}` : "Voir qui vous a liké, likes illimités"}</span>
        </Link>
        <Link href="/boost" className="rounded-[22px] bg-white p-4 shadow-soft transition active:scale-[0.98]">
          <Lightning size={26} weight="fill" className="text-brand-500" />
          <span className="mt-2 block font-display text-[17px] font-semibold">Boost Match</span>
          <span className="block text-[13.5px] leading-snug text-muted">{boosted ? `En avant encore ${remaining(s.boostUntil)}` : "Mettez votre profil en avant"}</span>
        </Link>
      </div>

      <Link href="/parrainage" className="mx-3 mt-3 block rounded-[22px] bg-white p-4 shadow-soft transition active:scale-[0.99]">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Gift size={22} weight="duotone" /></span>
          <span className="flex-1"><span className="block font-display text-[17px] font-semibold">Parrainage</span><span className="block text-[13.5px] text-muted">{filleuls >= REFERRAL_GOAL ? (s.referral.claimed ? "Récompense reçue, merci !" : "Récompense à choisir") : `${filleuls} filleul${filleuls > 1 ? "s" : ""} sur ${REFERRAL_GOAL} pour un mois Premium ou un Boost`}</span></span>
        </div>
        <div className="mt-3 flex gap-1.5">{Array.from({ length: REFERRAL_GOAL }).map((_, i) => <span key={i} className={cx("h-2 flex-1 rounded-full", i < filleuls ? "bg-brand-500" : "bg-brand-100")} />)}</div>
      </Link>

      <div className="mx-3 mt-3 divide-y divide-line/70 overflow-hidden rounded-[22px] bg-white shadow-soft">
        <Row href="/communaute" icon={<UsersThree size={20} />} title="Mes amis" sub={`${friends} ami${friends > 1 ? "s" : ""} dans la communauté`} />
        <Row href="/evenements?vue=miens" icon={<CalendarHeart size={20} />} title="Mes événements" sub={s.tickets.length ? `${s.tickets.length} billet${s.tickets.length > 1 ? "s" : ""}` : "Aucun billet pour l'instant"} />
        <Row href="/pro" icon={<Briefcase size={20} />} title="CoeurUni Pro" sub={pro ? `Organisateur Pro, actif encore ${remaining(s.proUntil)}` : "Pour les organisateurs : événements illimités, ventes et entrées"} right={pro ? <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-semibold text-brand-700">Actif</span> : undefined} />
        <Row href="/parametres" icon={<ShieldCheck size={20} />} title="Confidentialité et sécurité" sub="Visibilité, notifications, membres bloqués" />
      </div>
    </div>
  );
}
