"use client";

import { ArrowLeft, Check, Crown, Eye, HandsPraying, Heart, Microphone, SlidersHorizontal, SquaresFour } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PaySheet } from "@/components/shared";
import { Btn, Sheet } from "@/components/ui";
import { FREE_LIKES_PER_DAY, PRAYER_QUOTA, PRAYER_QUOTA_PREMIUM, PREMIUM_PLANS, VOICE_LIMITS } from "@/lib/data";
import { isPremium, useStore } from "@/lib/store";
import { cx, fcfa } from "@/lib/utils";

const PERKS = [
  { Icon: SquaresFour, title: "Découverte des profils", text: "La grille réservée aux abonnés : voyez plusieurs membres d'un seul regard, triez-les et ouvrez ceux qui vous parlent." },
  { Icon: Eye, title: "Voir qui vous a liké", text: "Découvrez les membres intéressés et matchez sans attendre." },
  { Icon: Heart, title: "Likes illimités", text: `Au lieu de ${FREE_LIKES_PER_DAY} par jour avec l'offre gratuite.` },
  { Icon: SlidersHorizontal, title: "Filtres avancés", text: "Paroisse, église ou diocèse, comptes certifiés, membres en ligne, pratique religieuse et centres d'intérêt." },
  { Icon: Microphone, title: "Messages vocaux plus longs", text: `Jusqu'à ${VOICE_LIMITS.premium.maxSec / 60} minutes par message et ${VOICE_LIMITS.premium.perDay} par jour, au lieu de ${VOICE_LIMITS.free.maxSec / 60} minute et ${VOICE_LIMITS.free.perDay} par jour.` },
  { Icon: HandsPraying, title: "Plus d'intentions de prière", text: `${PRAYER_QUOTA_PREMIUM.ecrit} écrites et ${PRAYER_QUOTA_PREMIUM.audio} audio par mois, au lieu de ${PRAYER_QUOTA.ecrit} et ${PRAYER_QUOTA.audio}. Soutenir et commenter restent gratuits pour tous.` },
];

export default function Premium() {
  const router = useRouter();
  const s = useStore();
  const premium = isPremium(s);
  const [plan, setPlan] = useState(() => (PREMIUM_PLANS.some((p) => p.id === s.premiumPlan) ? s.premiumPlan : "m3"));
  const [pay, setPay] = useState(false);
  const [cancel, setCancel] = useState(false);
  const chosen = PREMIUM_PLANS.find((p) => p.id === plan)!;
  const until = new Date(s.premiumUntil).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-full bg-white">
      <div className="relative overflow-hidden bg-brand-900 px-6 pb-12 pt-3 text-white">
        <span className="pointer-events-none absolute -right-24 -top-10 h-80 w-80 rounded-full border-[36px] border-gold-400/[0.14]" aria-hidden />
        <span className="pointer-events-none absolute -right-2 -top-28 h-80 w-80 rounded-full border-[36px] border-gold-400/[0.09]" aria-hidden />
        <button aria-label="Retour" onClick={() => (window.history.length > 1 ? router.back() : router.replace("/moi"))} className="relative -ml-2 grid h-10 w-10 place-items-center rounded-full text-white"><ArrowLeft size={22} /></button>
        <Crown size={44} weight="fill" className="relative mt-4 text-gold-400" />
        <h1 className="relative mt-3 font-display text-[32px] font-semibold leading-[1.08]">{premium ? "Vous êtes Premium" : "CoeurUni Premium"}</h1>
        <p className="relative mt-2 max-w-[30ch] text-[16px] leading-relaxed text-white/80">{premium ? `Vos avantages sont actifs jusqu'au ${until}.` : "Avancez plus vite vers la bonne rencontre. Matcher et discuter restent gratuits."}</p>
      </div>

      <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pb-8 pt-6">
        <ul className="space-y-4">
          {PERKS.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-700 ring-1 ring-gold-100"><Icon size={21} weight="fill" /></span>
              <span><span className="block text-[16px] font-semibold">{title}</span><span className="block text-[14.5px] leading-snug text-muted">{text}</span></span>
              {premium && <Check size={20} weight="bold" className="ml-auto mt-1 shrink-0 text-ok" />}
            </li>
          ))}
        </ul>

        {premium ? (
          <div className="mt-7 rounded-[22px] bg-gold-50 p-4 ring-1 ring-gold-100">
            <p className="text-[15px] font-semibold text-gold-700">{s.premiumPlan === "offert" ? "Mois offert par le parrainage" : `Abonnement ${PREMIUM_PLANS.find((p) => p.id === s.premiumPlan)?.label ?? ""}`}</p>
            <p className="mt-1 text-[14.5px] leading-relaxed text-ink/80">{s.autoRenew ? `Renouvellement automatique le ${until}.` : `Sans renouvellement : vos avantages s'arrêtent le ${until}.`}</p>
            {s.autoRenew ? <Btn full tone="line" size="md" className="mt-3" onClick={() => setCancel(true)}>Arrêter le renouvellement</Btn>
              : null}
          </div>
        ) : null}
        {(!premium || !s.autoRenew) && (
          <>
            <h2 className="mt-8 font-display text-[19px] font-semibold">{premium ? "Prolonger mon abonnement" : "Choisissez votre durée"}</h2>
            <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Durée de l'abonnement">
              {PREMIUM_PLANS.map((p) => (
                <button key={p.id} role="radio" aria-checked={plan === p.id} onClick={() => setPlan(p.id)} className={cx("relative flex w-full items-center gap-3 rounded-[20px] border-2 p-4 text-left transition active:scale-[0.99]", plan === p.id ? "border-gold-400 bg-gold-50" : "border-line")}>
                  <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", plan === p.id ? "border-gold-500" : "border-line")}>{plan === p.id && <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />}</span>
                  <span className="flex-1"><span className="block text-[16.5px] font-semibold">{p.label}</span>{p.note && <span className="block text-[13.5px] text-muted">{p.note}</span>}</span>
                  <span className="font-display text-[18px] font-semibold">{fcfa(p.price)}</span>
                  {p.id === "m3" && <span className="absolute -top-2.5 right-4 rounded-full bg-gold-400 px-2.5 py-0.5 text-[12px] font-bold text-brand-900">Le plus choisi</span>}
                </button>
              ))}
            </div>
            <Btn full tone="gold" className="mt-5" onClick={() => setPay(true)}><Crown size={20} weight="fill" />{premium ? "Prolonger" : "Passer Premium"}, {fcfa(chosen.price)}</Btn>
            <p className="mt-3 text-center text-[13px] leading-relaxed text-muted">Paiement par Mobile Money ou carte. Sans engagement, arrêt du renouvellement à tout moment.</p>
          </>
        )}
      </div>
      <PaySheet open={pay} onClose={() => setPay(false)} label={`Premium ${chosen.label}`} amount={chosen.price} onPaid={() => s.subscribe(plan)} />
      <Sheet open={cancel} onClose={() => setCancel(false)} title="Arrêter le renouvellement ?">
        <p className="text-[15px] leading-relaxed text-muted">Vous gardez vos avantages Premium jusqu'au {until}. Ensuite, votre compte repasse en offre gratuite, sans rien perdre de vos Matchs ni de vos conversations.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setCancel(false)}>Rester Premium</Btn><Btn tone="danger" className="flex-1" onClick={() => { s.cancelPremium(); setCancel(false); s.say("Renouvellement arrêté"); }}>Arrêter</Btn></div>
      </Sheet>
    </div>
  );
}
