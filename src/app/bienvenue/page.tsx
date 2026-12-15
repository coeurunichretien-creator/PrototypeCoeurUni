"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Btn, Sheet, Wordmark } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ageFrom, cx } from "@/lib/utils";

// Images et ordre des écrans repris de la maquette FlutterFlow du client : rencontre, communauté, foi.
const SLIDES = [
  { img: "/img/intro/rencontre.jpg", pos: "object-[50%_30%]", title: "Rencontrer des chrétiens qui partagent votre foi", text: "Des membres sérieux, de toutes confessions chrétiennes, en Afrique et dans la diaspora. Pour se faire des amis, prier ensemble et, si vous le souhaitez, rencontrer l'âme sœur." },
  { img: "/img/intro/communaute.jpg", pos: "object-center", title: "Bien plus qu'une app, une famille", text: "Témoignages, intentions de prière, amitiés : on avance ensemble, que l'on soit célibataire ou marié." },
  { img: "/img/intro/foi.jpg", pos: "object-[58%_50%]", title: "Nourrir sa foi chaque jour", text: "Pensée du jour, quiz bibliques, enseignements et événements chrétiens près de chez vous." },
];
const SEEN = "coeuruni-presentation-vue";

export default function Bienvenue() {
  const hasAccount = useStore((s) => !!s.account);
  const startDemo = useStore((s) => s.startDemo);
  // La présentation ne s'affiche qu'à la première visite ; ensuite on arrive directement sur le choix du compte.
  const [intro, setIntro] = useState(() => !hasAccount && typeof window !== "undefined" && !window.localStorage.getItem(SEEN));
  const [i, setI] = useState(0);
  const [demo, setDemo] = useState(false);
  const [replace, setReplace] = useState<"homme" | "femme" | null>(null);
  const touch = useRef(0);
  const finish = () => { try { window.localStorage.setItem(SEEN, "1"); } catch {} setIntro(false); };
  const go = (k: number) => (k >= SLIDES.length ? finish() : setI(Math.max(0, k)));
  const last = i === SLIDES.length - 1;

  return (
    <div className="relative flex h-full flex-col bg-brand-900">
      {intro ? (
        <div className="relative flex min-h-0 flex-1 flex-col" onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1)); }}>
          {SLIDES.map((s, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s.img} src={s.img} alt="" className={cx("absolute inset-0 h-full w-full object-cover transition-opacity duration-500", s.pos, k === i ? "opacity-100" : "opacity-0")} />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-brand-900/60 via-brand-900/5 via-45% to-brand-900/95" />
          <div className="relative flex items-center justify-between px-5 pt-5">
            <Wordmark tone="white" />
            <button onClick={finish} className="-mr-2 px-3 py-2.5 text-[15px] font-medium text-white/90">Passer</button>
          </div>
          <div className="relative mt-auto px-6 pb-6 safe-b">
            <h1 key={i} className="animate-rise font-display text-[30px] font-semibold leading-[1.08] text-white">{SLIDES[i].title}</h1>
            <p key={`t${i}`} className="mt-3 min-h-[78px] animate-rise text-[16.5px] leading-relaxed text-white/85">{SLIDES[i].text}</p>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex gap-1.5" role="tablist" aria-label="Présentation">
                {SLIDES.map((_, k) => (
                  <button key={k} role="tab" aria-selected={k === i} aria-label={`Écran ${k + 1} sur ${SLIDES.length}`} onClick={() => setI(k)} className="-my-3 py-3"><span className={cx("block h-1.5 rounded-full transition-all", k === i ? "w-8 bg-white" : "w-1.5 bg-white/45")} /></button>
                ))}
              </div>
              <button onClick={() => go(i + 1)} className="flex h-[54px] items-center gap-2 rounded-full bg-white pl-6 pr-5 text-[16px] font-semibold text-brand-700 shadow-float transition active:scale-95">{last ? "Commencer" : "Suivant"}<ArrowRight size={19} weight="bold" /></button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-white">
          <div className="relative min-h-0 flex-1 overflow-hidden bg-brand-50">
            <div className="absolute left-5 top-5 z-10"><Wordmark /></div>
            <button onClick={() => { setI(0); setIntro(true); }} className="absolute right-2 top-4 z-10 px-3 py-2.5 text-[15px] font-medium text-brand-700">Présentation</button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/intro/rencontre.jpg" alt="" className="absolute bottom-[-6%] left-[8%] h-[74%] w-[52%] -rotate-[5deg] rounded-[26px] object-cover object-[50%_28%] shadow-float ring-4 ring-white" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/intro/communaute.jpg" alt="" className="absolute right-[5%] top-[23%] h-[34%] w-[40%] rotate-[6deg] rounded-[22px] object-cover shadow-float ring-4 ring-white" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/intro/foi.jpg" alt="" className="absolute bottom-[4%] right-[9%] h-[36%] w-[34%] rotate-[3deg] rounded-[22px] object-cover object-[58%_40%] shadow-float ring-4 ring-white" />
          </div>
          <div className="shrink-0 px-6 pb-6 pt-6 safe-b">
            <h1 className="font-display text-[28px] font-semibold leading-[1.1] text-brand-900">Bienvenue sur CoeurUni</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">La communauté chrétienne pour prier, se faire des amis et, si vous le souhaitez, rencontrer l&apos;âme sœur.</p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Btn href="/inscription" full>Créer mon compte</Btn>
              <Btn href="/connexion" full tone="soft">J'ai déjà un compte</Btn>
            </div>
            <div className="mt-1 flex justify-center text-[14.5px] font-medium text-brand-600">
              <button onClick={() => setDemo(true)} className="px-3 py-2.5 underline decoration-brand-200 underline-offset-4">Compte de démonstration</button>
            </div>
          </div>
        </div>
      )}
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
