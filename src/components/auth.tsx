"use client";

import { AppleLogo, GoogleLogo } from "@phosphor-icons/react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Btn, Sheet } from "./ui";

/** Connexion Google / Apple simulée : une feuille imite le sélecteur de compte du téléphone. */
export function SocialButtons({ mode }: { mode: "in" | "up" }) {
  const [provider, setProvider] = useState<"google" | "apple" | null>(null);
  const [busy, setBusy] = useState(false);
  const { signUp, signIn, say } = useStore.getState();
  const go = () => {
    setBusy(true);
    setTimeout(() => {
      const email = provider === "google" ? "vous@gmail.com" : "vous@icloud.com";
      if (!signIn(email)) signUp(email, provider!);
      say(`Connecté avec ${provider === "google" ? "Google" : "Apple"}`);
    }, 900);
  };
  return (
    <>
      <div className="flex gap-2.5">
        <Btn tone="line" className="flex-1" onClick={() => setProvider("google")}><GoogleLogo size={20} weight="bold" /> Google</Btn>
        <Btn tone="line" className="flex-1" onClick={() => setProvider("apple")}><AppleLogo size={20} weight="fill" /> Apple</Btn>
      </div>
      <Sheet open={!!provider} onClose={() => !busy && setProvider(null)} title={provider === "google" ? "Continuer avec Google" : "Continuer avec Apple"}>
        <p className="text-[15px] leading-relaxed text-muted">CoeurUni recevra votre nom et votre adresse e-mail pour {mode === "up" ? "créer votre compte" : "vous connecter"}. Rien n'est publié sans votre accord.</p>
        <button onClick={go} disabled={busy} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line p-3.5 text-left transition active:bg-brand-50">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 font-display text-[18px] font-semibold text-brand-700">V</span>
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
