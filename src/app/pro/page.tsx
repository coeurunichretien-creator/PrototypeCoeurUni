"use client";

import { ArrowLeft, Briefcase, CalendarPlus, ChartBar, Check, Lightning, MegaphoneSimple, QrCode, SealCheck } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PaySheet } from "@/components/shared";
import { Btn, Sheet } from "@/components/ui";
import { FREE_EVENTS_PER_MONTH, PRO_FEATURE_DISCOUNT, PRO_PLANS } from "@/lib/data";
import { isPro, useStore } from "@/lib/store";
import { cx, fcfa } from "@/lib/utils";

const PERKS = [
  { Icon: CalendarPlus, title: "Événements illimités", text: `Au lieu de ${FREE_EVENTS_PER_MONTH} par mois avec l'offre gratuite.` },
  { Icon: Lightning, title: "Validation prioritaire", text: "Vos événements sont relus en moins de 2 heures, au lieu de 24 heures." },
  { Icon: ChartBar, title: "Tableau de bord des ventes", text: "Billets vendus par type, recettes et visites de votre page, en temps réel." },
  { Icon: QrCode, title: "Contrôle des entrées", text: "Validez les billets à l'entrée et suivez qui est déjà arrivé." },
  { Icon: MegaphoneSimple, title: `Mise à la une à -${Math.round(PRO_FEATURE_DISCOUNT * 100)} %`, text: "Mettez vos événements en avant pour moins cher." },
  { Icon: SealCheck, title: "Badge Organisateur Pro", text: "Affiché sur vos événements, il rassure les participants." },
];

export default function Pro() {
  const router = useRouter();
  const s = useStore();
  const pro = isPro(s);
  const [plan, setPlan] = useState(() => (PRO_PLANS.some((p) => p.id === s.proPlan) ? s.proPlan : "pro1"));
  const [pay, setPay] = useState(false);
  const [cancel, setCancel] = useState(false);
  const chosen = PRO_PLANS.find((p) => p.id === plan)!;
  const until = new Date(s.proUntil).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const mine = s.events.filter((e) => e.mine);

  return (
    <div className="min-h-full bg-white">
      <div className="relative overflow-hidden bg-brand-800 px-6 pb-12 pt-3 text-white">
        <span className="pointer-events-none absolute -right-20 -top-12 h-72 w-72 rounded-[64px] border-[30px] border-white/[0.07] rotate-12" aria-hidden />
        <button aria-label="Retour" onClick={() => (window.history.length > 1 ? router.back() : router.replace("/moi"))} className="relative -ml-2 grid h-10 w-10 place-items-center rounded-full text-white"><ArrowLeft size={22} /></button>
        <span className="relative mt-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-brand-700"><Briefcase size={30} weight="fill" /></span>
        <h1 className="relative mt-4 font-display text-[32px] font-semibold leading-[1.08]">{pro ? "Vous êtes organisateur Pro" : "CoeurUni Pro"}</h1>
        <p className="relative mt-2 max-w-[32ch] text-[16px] leading-relaxed text-white/80">{pro ? `Vos outils d'organisateur sont actifs jusqu'au ${until}.` : "Pour les églises, associations et collectifs qui organisent des événements sur CoeurUni."}</p>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pb-8 pt-6">
        <ul className="space-y-4">
          {PERKS.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon size={21} weight="fill" /></span>
              <span><span className="block text-[16px] font-semibold">{title}</span><span className="block text-[14.5px] leading-snug text-muted">{text}</span></span>
              {pro && <Check size={20} weight="bold" className="ml-auto mt-1 shrink-0 text-ok" />}
            </li>
          ))}
        </ul>

        <p className="mt-6 rounded-[20px] bg-mist p-4 text-[14.5px] leading-relaxed text-ink/80">Avec ou sans Pro, vous recevez 100 % du prix de vos billets : les frais de service sont payés par l'acheteur. Vos recettes sont versées sur votre compte Mobile Money après l'événement.</p>

        {pro && mine.length > 0 && (
          <Btn full tone="soft" className="mt-4" href={`/evenements/${mine[0].id}/gestion`}><ChartBar size={20} />Ouvrir mon tableau de bord</Btn>
        )}

        {pro && (
          <div className="mt-6 rounded-[22px] bg-brand-50 p-4">
            <p className="text-[15px] font-semibold text-brand-800">Abonnement Pro {PRO_PLANS.find((p) => p.id === s.proPlan)?.label ?? ""}</p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-ink/80">{s.proAutoRenew ? `Renouvellement automatique le ${until}.` : `Sans renouvellement : vos outils Pro s'arrêtent le ${until}.`}</p>
            {s.proAutoRenew && <Btn full tone="line" size="md" className="mt-3" onClick={() => setCancel(true)}>Arrêter le renouvellement</Btn>}
          </div>
        )}
        {(!pro || !s.proAutoRenew) && (
          <>
            <h2 className="mt-8 font-display text-[19px] font-semibold">{pro ? "Prolonger mon abonnement" : "Choisissez votre durée"}</h2>
            <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Durée de l'abonnement Pro">
              {PRO_PLANS.map((p) => (
                <button key={p.id} role="radio" aria-checked={plan === p.id} onClick={() => setPlan(p.id)} className={cx("relative flex w-full items-center gap-3 rounded-[20px] border-2 p-4 text-left transition active:scale-[0.99]", plan === p.id ? "border-brand-500 bg-brand-50/60" : "border-line")}>
                  <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", plan === p.id ? "border-brand-500" : "border-line")}>{plan === p.id && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}</span>
                  <span className="flex-1"><span className="block text-[16.5px] font-semibold">{p.label}</span>{p.note && <span className="block text-[13.5px] text-muted">{p.note}</span>}</span>
                  <span className="font-display text-[18px] font-semibold">{fcfa(p.price)}</span>
                </button>
              ))}
            </div>
            <Btn full className="mt-5" onClick={() => setPay(true)}><Briefcase size={20} weight="fill" />{pro ? "Prolonger" : "Passer Pro"}, {fcfa(chosen.price)}</Btn>
            <p className="mt-3 text-center text-[13px] leading-relaxed text-muted">Paiement par Mobile Money ou carte. Sans engagement, arrêt du renouvellement à tout moment.</p>
          </>
        )}
      </div>
      <PaySheet open={pay} onClose={() => setPay(false)} label={`CoeurUni Pro ${chosen.label}`} amount={chosen.price} onPaid={() => s.subscribePro(plan)} />
      <Sheet open={cancel} onClose={() => setCancel(false)} title="Arrêter le renouvellement ?">
        <p className="text-[15px] leading-relaxed text-muted">Vous gardez vos outils Pro jusqu'au {until}. Ensuite, vos événements restent publiés et vos ventes continuent, mais le tableau de bord détaillé et le contrôle des entrées ne sont plus disponibles.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setCancel(false)}>Rester Pro</Btn><Btn tone="danger" className="flex-1" onClick={() => { s.cancelPro(); setCancel(false); s.say("Renouvellement arrêté"); }}>Arrêter</Btn></div>
      </Sheet>
    </div>
  );
}
