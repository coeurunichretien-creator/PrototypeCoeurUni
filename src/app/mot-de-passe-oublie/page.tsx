"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Btn, Field, Header } from "@/components/ui";

export default function MotDePasseOublie() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="min-h-full bg-white">
      <Header flat />
      <div className="px-6 pb-8">
        {sent ? (
          <>
            <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-500"><PaperPlaneTilt size={30} weight="duotone" /></span>
            <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight text-brand-900">E-mail envoyé</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">Si un compte existe pour <span className="font-medium text-ink">{email}</span>, vous y trouverez un lien pour choisir un nouveau mot de passe. Il reste valable 30 minutes.</p>
            <Btn href="/connexion" full className="mt-8">Retour à la connexion</Btn>
          </>
        ) : (
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Saisissez une adresse e-mail valide."); setSent(true); }}>
            <h1 className="font-display text-[30px] font-semibold leading-tight text-brand-900">Mot de passe oublié</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">Indiquez l'adresse de votre compte. Nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
            <Field className="mt-7" label="Adresse e-mail" type="email" placeholder="prenom@exemple.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
            <Btn full className="mt-6" type="submit">Envoyer le lien</Btn>
          </form>
        )}
      </div>
    </div>
  );
}
