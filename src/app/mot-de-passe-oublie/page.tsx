"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Btn, Field, Header } from "@/components/ui";
import { useStore } from "@/lib/store";
import { TEXT } from "@/lib/limits";

export default function MotDePasseOublie() {
  const router = useRouter();
  const { resetPassword, say } = useStore.getState();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"ask" | "sent" | "new">("ask");
  const [error, setError] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [tried, setTried] = useState(false);
  const pwdErr = pwd.trim().length < 8 ? "8 caractères minimum." : "";
  const pwd2Err = pwd2 !== pwd ? "Les deux mots de passe ne sont pas identiques." : "";
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (pwdErr || pwd2Err) return;
    if (!resetPassword(email, pwd)) return setError("Aucun compte créé par e-mail ne correspond à cette adresse sur cet appareil.");
    say("Mot de passe modifié. Connectez-vous avec le nouveau.");
    router.replace("/connexion");
  };
  return (
    <div className="min-h-full bg-white">
      <Header flat />
      <div className="px-6 pb-8">
        {step === "sent" && (
          <>
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-500"><PaperPlaneTilt size={30} weight="duotone" /></span>
            <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight text-brand-900">E-mail envoyé</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">Si un compte existe pour <span className="font-medium text-ink">{email}</span>, vous y trouverez un lien pour choisir un nouveau mot de passe. Il reste valable 30 minutes.</p>
            <Btn full className="mt-8" onClick={() => setStep("new")}>Ouvrir le lien reçu</Btn>
            <p className="mt-3 text-center text-[13.5px] leading-snug text-muted">Dans ce prototype, aucun e-mail ne part vraiment : ce bouton remplace le lien.</p>
            <Btn href="/connexion" full tone="soft" className="mt-4">Retour à la connexion</Btn>
          </>
        )}
        {step === "new" && (
          <form noValidate onSubmit={save}>
            <h1 className="font-display text-[30px] font-semibold leading-tight text-brand-900">Nouveau mot de passe</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">Choisissez le mot de passe du compte <span className="font-medium text-ink">{email}</span>.</p>
            <div className="mt-7 space-y-4">
              <Field label="Nouveau mot de passe" type="password" maxLength={TEXT.password} autoComplete="new-password" placeholder="8 caractères minimum" value={pwd} onChange={(e) => { setPwd(e.target.value); setError(""); }} error={tried ? pwdErr : ""} />
              <Field label="Confirmer le mot de passe" type="password" maxLength={TEXT.password} autoComplete="new-password" placeholder="Saisissez-le une seconde fois" value={pwd2} onChange={(e) => { setPwd2(e.target.value); setError(""); }} error={tried ? pwd2Err : ""} />
            </div>
            {error && <p role="alert" className="mt-4 rounded-2xl bg-danger-50 px-4 py-3 text-[14.5px] leading-snug text-danger">{error}</p>}
            <Btn full className="mt-6" type="submit">Enregistrer le mot de passe</Btn>
          </form>
        )}
        {step === "ask" && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Saisissez une adresse e-mail valide."); setError(""); setStep("sent"); }}>
            <h1 className="font-display text-[30px] font-semibold leading-tight text-brand-900">Mot de passe oublié</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">Indiquez l'adresse de votre compte. Nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
            <Field className="mt-7" label="Adresse e-mail" type="email" maxLength={TEXT.email} placeholder="prenom@exemple.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
            <Btn full className="mt-6" type="submit">Envoyer le lien</Btn>
          </form>
        )}
      </div>
    </div>
  );
}
