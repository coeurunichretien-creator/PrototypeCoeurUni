"use client";

import { HandsPraying, ShareFat } from "@phosphor-icons/react";
import { useState } from "react";
import { shareLink } from "@/components/shared";
import { Btn, Header } from "@/components/ui";
import { THOUGHTS, todayThought } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Pensee() {
  const say = useStore((s) => s.say);
  const t = todayThought();
  const [amen, setAmen] = useState(false);
  const others = THOUGHTS.filter((x) => x !== t).slice(0, 3);
  return (
    <div className="min-h-full bg-white">
      <div className="relative overflow-hidden bg-brand-600 pb-10 text-white">
        <span className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full border-[34px] border-white/[0.07]" aria-hidden />
        <span className="pointer-events-none absolute -right-2 -top-10 h-72 w-72 rounded-full border-[34px] border-white/[0.05]" aria-hidden />
        <div className="[&_header]:!border-0 [&_header]:!bg-transparent [&_header]:!backdrop-blur-none [&_button]:text-white [&_h1]:text-white"><Header title="Pensée du jour" /></div>
        <div className="relative px-6 pt-4">
          <p className="text-[14px] font-medium first-letter:uppercase text-white/75">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
          <p className="mt-4 font-verse text-[31px] italic leading-[1.18]">« {t.verse} »</p>
          <p className="mt-4 text-[15.5px] font-semibold">{t.ref}</p>
        </div>
      </div>
      <div className="-mt-5 rounded-t-[28px] bg-white px-6 pb-10 pt-7">
        <h2 className="font-display text-[20px] font-semibold">Méditation</h2>
        <p className="mt-2 text-[17px] leading-[1.6] text-ink">{t.text}</p>
        <div className="mt-6 flex gap-2.5">
          <Btn tone={amen ? "primary" : "soft"} className="flex-1" onClick={() => { setAmen(!amen); if (!amen) say("Amen 🙏"); }}><HandsPraying size={20} weight={amen ? "fill" : "regular"} />Amen</Btn>
          <Btn tone="soft" className="flex-1" onClick={() => shareLink(`« ${t.verse} » ${t.ref}`, say)}><ShareFat size={20} />Partager</Btn>
        </div>
        <h2 className="mt-9 font-display text-[18px] font-semibold">Les jours précédents</h2>
        <div className="mt-3 divide-y divide-line">
          {others.map((o) => (
            <div key={o.ref} className="py-4">
              <p className="font-verse text-[19px] italic leading-snug">« {o.verse} »</p>
              <p className="mt-1.5 text-[13.5px] font-medium text-brand-600">{o.ref}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
