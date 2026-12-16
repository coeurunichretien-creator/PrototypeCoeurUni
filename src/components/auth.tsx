"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Btn, Sheet } from "./ui";

/** Connexion Google / Apple simulée : une feuille imite le sélecteur de compte du téléphone. */
export function SocialButtons({ mode, referralCode }: { mode: "in" | "up"; referralCode?: string }) {
  const [provider, setProvider] = useState<"google" | "apple" | null>(null);
  const [busy, setBusy] = useState(false);
  const { signUp, signIn, say } = useStore.getState();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = () => {
    setBusy(true);
    timer.current = setTimeout(() => {
      const name = provider === "google" ? "Google" : "Apple";
      const email = provider === "google" ? "vous@gmail.com" : "vous@icloud.com";
      if (signIn(email) === "ok") return say(`Connexion avec ${name} réussie`);
      if (mode === "in") {
        setBusy(false);
        setProvider(null);
        return say(`Aucun compte ${name} sur cet appareil. Créez d'abord un compte.`, "warn");
      }
      signUp(email, provider!, undefined, referralCode);
      say(`Compte créé avec ${name}`);
    }, 900);
  };
  return (
    <>
      <div className="flex flex-col gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Btn full tone="line" onClick={() => setProvider("google")}><img src="/img/auth/google.svg" alt="" className="h-5 w-5" />Continuer avec Google</Btn>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Btn full tone="line" onClick={() => setProvider("apple")}><img src="/img/auth/apple.svg" alt="" className="h-[21px] w-auto -translate-y-px" />Continuer avec Apple</Btn>
      </div>
      <Sheet open={!!provider} onClose={() => !busy && setProvider(null)} title={provider === "google" ? "Continuer avec Google" : "Continuer avec Apple"}>
        <p className="text-[15px] leading-relaxed text-muted">CoeurUni recevra votre nom et votre adresse e-mail pour {mode === "up" ? "créer votre compte" : "vous connecter"}. Rien n'est publié sans votre accord.</p>
        <button onClick={go} disabled={busy} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line p-3.5 text-left transition active:bg-brand-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white"><img src={`/img/auth/${provider ?? "google"}.svg`} alt="" className="h-5 w-auto" /></span>
          <span className="flex-1"><span className="block text-[16px] font-medium">Votre compte</span><span className="block text-[14px] text-muted">{provider === "google" ? "vous@gmail.com" : "vous@icloud.com"}</span></span>
          {busy && <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-500" />}
        </button>
      </Sheet>
    </>
  );
}

export const Divider = ({ children }: { children: string }) => (
  <div className="my-5 flex items-center gap-3 text-[13.5px] text-muted"><span className="h-px flex-1 bg-line" />{children}<span className="h-px flex-1 bg-line" /></div>
);
