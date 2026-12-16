"use client";

import { CaretRight, X } from "@phosphor-icons/react";
import Link from "next/link";
import { completion } from "@/lib/completion";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

/** Anneau de progression, avec le pourcentage au centre. */
function Ring({ percent, size = 56, onDark }: { percent: number; size?: number; onDark?: boolean }) {
  const r = (size - 7) / 2, c = 2 * Math.PI * r;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`Profil complété à ${percent} %`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={6} className={onDark ? "stroke-white/20" : "stroke-brand-100"} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={6} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} className={onDark ? "stroke-white" : "stroke-brand-500"} />
      </svg>
      <span className={cx("absolute font-display text-[14.5px] font-semibold tabular-nums", onDark ? "text-white" : "text-brand-800")}>{percent}&nbsp;%</span>
    </span>
  );
}

/** Où mène le rappel : compléter le profil tant qu'il manque quelque chose, puis demander le badge. */
const target = (percent: number) => (percent >= 100 ? { href: "/certification", cta: "Demander le badge" } : { href: "/moi/modifier", cta: "Compléter mon profil" });

/** Sur « Mon profil » : où en est le profil, et la prochaine information à ajouter. Disparaît une fois le compte certifié. */
export function CompletionCard() {
  const me = useStore((s) => s.me);
  const certification = useStore((s) => s.certification);
  if (!me || certification === "certified") return null;
  const c = completion(me);
  // Profil complet et vérification en cours : la carte de certification dit déjà tout.
  if (c.percent >= 100) return null;
  return (
    <Link href="/moi/modifier" className="mx-3 mt-3 flex items-center gap-3.5 rounded-[22px] bg-white p-4 shadow-soft transition active:scale-[0.99]">
      <Ring percent={c.percent} />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[17px] font-semibold">{c.title}</span>
        <span className="block text-[14px] leading-snug text-muted">{c.text}</span>
        <span className="mt-1.5 block truncate text-[13.5px] font-semibold text-brand-700">Prochaine étape : {c.missing[0].label.charAt(0).toLowerCase() + c.missing[0].label.slice(1)}</span>
      </span>
      <CaretRight size={18} className="shrink-0 text-faint" />
    </Link>
  );
}

/**
 * Rappel discret sur l'accueil : il revient au plus tous les quelques jours, se ferme d'un geste,
 * et ne s'affiche plus une fois le profil complet et la certification demandée.
 */
export function ProfileNudge() {
  const me = useStore((s) => s.me);
  const certification = useStore((s) => s.certification);
  const due = useStore((s) => s.profileNudgeAt <= Date.now());
  const snooze = useStore((s) => s.snoozeProfileNudge);
  if (!me || certification === "certified" || !due) return null;
  const c = completion(me);
  // Profil complet et vérification en cours : il n'y a plus rien à demander.
  if (c.percent >= 100 && certification === "pending") return null;
  const t = target(c.percent);
  return (
    <div className="flex items-center gap-3 rounded-[22px] bg-white p-3.5 shadow-soft">
      <Ring percent={c.percent} size={50} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-[16px] font-semibold leading-tight">{c.title}</p>
        <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{c.text}</p>
        <Link href={t.href} onClick={snooze} className="mt-1.5 inline-block text-[14px] font-semibold text-brand-700">{t.cta}</Link>
      </div>
      <button aria-label="Me le rappeler plus tard" onClick={snooze} className="grid h-9 w-9 shrink-0 place-items-center self-start rounded-full text-muted transition active:scale-90"><X size={18} /></button>
    </div>
  );
}
