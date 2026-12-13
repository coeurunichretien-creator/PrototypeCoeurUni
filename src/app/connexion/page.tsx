"use client";

import Link from "next/link";
import { useState } from "react";
import { Divider, SocialButtons } from "@/components/auth";
import { Btn, Field, Header } from "@/components/ui";
import { useStore } from "@/lib/store";
import { TEXT } from "@/lib/limits";

export default function Connexion() {
  const signIn = useStore((s) => s.signIn);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Saisissez une adresse e-mail valide.");
    if (pwd.length < 8) return setError("Le mot de passe contient au moins 8 caractères.");
    const r = signIn(email, pwd);
    if (r === "wrong") setError("Le mot de passe est incorrect. Réessayez, ou choisissez-en un nouveau avec « Mot de passe oublié ».");
    if (r === "social") setError("Ce compte a été créé avec Google ou Apple. Utilisez le bouton correspondant ci-dessous.");
    if (r === "none") setError("Aucun compte ne correspond à cet e-mail sur cet appareil. Créez un compte, ou utilisez le compte de démonstration depuis l'écran d'accueil.");
  };
  return (
    <div className="min-h-full bg-white">
      <Header flat />
      <form onSubmit={submit} noValidate className="px-6 pb-8">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-brand-900">Bon retour parmi nous</h1>
        <p className="mt-2 text-[16px] text-muted">Connectez-vous pour retrouver vos Matchs et vos conversations.</p>
        <div className="mt-7 space-y-4">
          <Field label="Adresse e-mail" type="email" maxLength={TEXT.email} autoComplete="email" placeholder="prenom@exemple.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />
          <Field label="Mot de passe" type="password" maxLength={TEXT.password} autoComplete="current-password" placeholder="Votre mot de passe" value={pwd} onChange={(e) => { setPwd(e.target.value); setError(""); }} />
        </div>
        <div className="mt-1 text-right"><Link href="/mot-de-passe-oublie" className="inline-block py-2 text-[14.5px] font-medium text-brand-600">Mot de passe oublié ?</Link></div>
        {error && <p role="alert" className="mt-4 rounded-2xl bg-danger-50 px-4 py-3 text-[14.5px] leading-snug text-danger">{error}</p>}
        <Btn full className="mt-5" type="submit">Se connecter</Btn>
        <Divider>ou</Divider>
        <SocialButtons mode="in" />
        <p className="mt-7 text-center text-[15px] text-muted">Pas encore membre ? <Link href="/inscription" className="inline-block py-2 font-semibold text-brand-600">Créer mon compte</Link></p>
      </form>
    </div>
  );
}
