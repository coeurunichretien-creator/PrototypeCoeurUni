"use client";

import { CalendarHeart, HandsPraying, Lightning } from "@phosphor-icons/react";
import { useState } from "react";
import { PaySheet } from "@/components/shared";
import { Btn, Header, Portrait, Row } from "@/components/ui";
import { BOOSTS, PROMOTIONS } from "@/lib/data";
import { isBoosted, useStore } from "@/lib/store";
import { cx, fcfa, remaining } from "@/lib/utils";

export default function Boost() {
  const s = useStore();
  const boosted = isBoosted(s);
  const [days, setDays] = useState(3);
  const [pay, setPay] = useState(false);
  const chosen = BOOSTS.find((b) => b.days === days)!;
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Boost Match" flat />
      <div className="flex-1 px-5 pb-6">
        <div className="flex flex-col items-center pt-2 text-center">
          <span className="relative grid h-[132px] w-[132px] place-items-center">
            {boosted && <><span className="absolute inset-3 animate-pulse-ring rounded-full bg-brand-300" /><span className="absolute inset-3 animate-pulse-ring rounded-full bg-brand-300 [animation-delay:0.9s]" /></>}
            <span className="relative rounded-full ring-4 ring-brand-500 ring-offset-4"><Portrait who={s.me} size={96} /></span>
            <span className="absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-white ring-4 ring-white"><Lightning size={20} weight="fill" /></span>
          </span>
          <h1 className="mt-4 font-display text-[26px] font-semibold leading-tight">{boosted ? "Votre profil est mis en avant" : "Passez en tête des profils"}</h1>
          <p className="mt-2 max-w-[31ch] text-[15.5px] leading-relaxed text-muted">{boosted ? `Encore ${remaining(s.boostUntil)} de visibilité. Les likes arrivent plus vite pendant le Boost.` : "Pendant un Boost, votre profil est présenté en priorité aux membres qui correspondent à vos critères."}</p>
        </div>

        <h2 className="mt-7 font-display text-[18px] font-semibold">{boosted ? "Prolonger le Boost" : "Durée du Boost"}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup">
          {BOOSTS.map((b) => (
            <button key={b.days} role="radio" aria-checked={days === b.days} onClick={() => setDays(b.days)} className={cx("rounded-[20px] border-2 p-4 text-left transition active:scale-[0.97]", days === b.days ? "border-brand-500 bg-brand-50/70" : "border-line")}>
              <span className="block font-display text-[26px] font-semibold leading-none text-brand-800">{b.days}<span className="ml-1 text-[15px] font-medium text-muted">{b.days > 1 ? "jours" : "jour"}</span></span>
              <span className="mt-2 block text-[15px] font-semibold">{fcfa(b.price)}</span>
              <span className="block text-[12.5px] text-muted">{fcfa(Math.round(b.price / b.days))} par jour</span>
            </button>
          ))}
        </div>

        <h2 className="mt-8 font-display text-[18px] font-semibold">Mettre aussi en avant</h2>
        <div className="mt-2 divide-y divide-line/70 overflow-hidden rounded-[20px] border border-line">
          <Row href="/accueil?vue=prieres" icon={<HandsPraying size={20} />} title="Une intention de prière" sub={`Depuis votre intention, dès ${fcfa(PROMOTIONS.priere.plans[0].price)} la journée`} />
          <Row href="/evenements?vue=miens" icon={<CalendarHeart size={20} />} title="Un événement" sub={`Depuis la fiche de votre événement, dès ${fcfa(PROMOTIONS.evenement.plans[0].price)} la journée`} />
        </div>
      </div>
      <div className="sticky bottom-0 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b">
        <Btn full onClick={() => setPay(true)}><Lightning size={20} weight="fill" />{boosted ? "Prolonger de" : "Booster"} {days} {days > 1 ? "jours" : "jour"}, {fcfa(chosen.price)}</Btn>
      </div>
      <PaySheet open={pay} onClose={() => setPay(false)} label={`Boost Match ${days} ${days > 1 ? "jours" : "jour"}`} amount={chosen.price} onPaid={() => s.buyBoost(days)} />
    </div>
  );
}
