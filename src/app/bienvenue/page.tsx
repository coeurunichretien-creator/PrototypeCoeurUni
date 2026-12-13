"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Btn, Sheet, Wordmark } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ageFrom, cx } from "@/lib/utils";

const SLIDES = [
  { img: "/img/e/e13.jpg", title: "Rencontrer quelqu'un qui partage votre foi", text: "Des membres sérieux, de toutes confessions chrétiennes, en Afrique et dans la diaspora. Ici, on vient pour se marier." },
  { img: "/img/e/e6.jpg", title: "Une communauté qui prie avec vous", text: "Témoignages, intentions de prière, amitiés : on avance ensemble, que l'on soit célibataire ou marié." },
  { img: "/img/e/e9.jpg", title: "Nourrir sa foi chaque jour", text: "Pensée du jour, quiz bibliques, enseignements et événements chrétiens près de chez vous." },
];

export default function Bienvenue() {
  const [i, setI] = useState(0);
  const [demo, setDemo] = useState(false);
  const [replace, setReplace] = useState<"homme" | "femme" | null>(null);
  const hasAccount = useStore((s) => !!s.account);
  const startDemo = useStore((s) => s.startDemo);
  useEffect(() => {
    const t = setTimeout(() => setI((x) => (x + 1) % SLIDES.length), 5200);
    return () => clearTimeout(t);
  }, [i]);
  return (
    <div className="relative flex h-full flex-col bg-brand-900">
      <div className="relative min-h-0 flex-1">
        {SLIDES.map((s, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s.img} src={s.img} alt="" className={cx("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", k === i ? "opacity-100" : "opacity-0")} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/55 via-transparent to-brand-900/30" />
        <div className="absolute left-5 top-6"><Wordmark tone="white" /></div>
      </div>
      <div className="relative -mt-8 rounded-t-[32px] bg-white px-6 pb-6 pt-5 safe-b">
        <div className="flex gap-1.5" role="tablist" aria-label="Présentation">
          {SLIDES.map((_, k) => (
            <button key={k} role="tab" aria-selected={k === i} aria-label={`Écran ${k + 1}`} onClick={() => setI(k)} className="-my-3 py-3"><span className={cx("block h-1.5 rounded-full transition-all", k === i ? "w-8 bg-brand-500" : "w-1.5 bg-brand-200")} /></button>
          ))}
        </div>
        <div className="mt-4 min-h-[142px]">
          <h1 className="font-display text-[28px] font-semibold leading-[1.1] text-brand-900">{SLIDES[i].title}</h1>
          <p className="mt-2.5 text-[16px] leading-relaxed text-muted">{SLIDES[i].text}</p>
        </div>
        <div className="mt-3 flex flex-col gap-2.5">
          <Btn href="/inscription" full>Créer mon compte</Btn>
          <Btn href="/connexion" full tone="soft">J'ai déjà un compte</Btn>
        </div>
        <button onClick={() => setDemo(true)} className="mt-3 w-full py-1.5 text-center text-[14.5px] font-medium text-brand-600 underline decoration-brand-200 underline-offset-4">Explorer avec un compte de démonstration</button>
      </div>
      <Sheet open={demo} onClose={() => setDemo(false)} title="Compte de démonstration">
        <p className="text-[15px] leading-relaxed text-muted">Entrez directement dans l'app avec un profil déjà rempli, des likes reçus et un premier Match. Choisissez le point de vue à présenter.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {([["homme", `David, ${ageFrom("1994-03-18")} ans`, "/img/p/m5.jpg"], ["femme", `Marie, ${ageFrom("1996-07-02")} ans`, "/img/p/f6.jpg"]] as const).map(([g, name, img]) => (
            <button key={g} onClick={() => (hasAccount ? (setDemo(false), setReplace(g)) : startDemo(g))} className="overflow-hidden rounded-[20px] border border-line text-left transition active:scale-95">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="aspect-[4/5] w-full object-cover" />
              <span className="block px-3 py-2.5"><span className="block text-[15.5px] font-semibold">{name}</span><span className="block text-[13.5px] text-muted">Dakar, Sénégal</span></span>
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={!!replace} onClose={() => setReplace(null)} title="Remplacer votre compte ?">
        <p className="text-[15px] leading-relaxed text-muted">Un compte existe déjà sur cet appareil. Le compte de démonstration le remplace : son profil, ses Matchs et ses conversations seront effacés.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setReplace(null)}>Garder mon compte</Btn><Btn tone="danger" className="flex-1" onClick={() => startDemo(replace!)}>Remplacer</Btn></div>
      </Sheet>
    </div>
  );
}
