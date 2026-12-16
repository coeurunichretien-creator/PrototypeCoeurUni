"use client";

import { Check } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Divider, SocialButtons } from "@/components/auth";
import { Btn, Field, Header } from "@/components/ui";
import { REFERRAL_BOOST_DAYS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";
import { TEXT } from "@/lib/limits";

export default function Inscription() {
  const signUp = useStore((s) => s.signUp);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [code, setCode] = useState("");
  const [ok, setOk] = useState(false);
  const [tried, setTried] = useState(false);
  const [taken, setTaken] = useState(false);
  const emailErr = taken ? "Un compte existe déjà avec cette adresse. Connectez-vous." : !/^\S+@\S+\.\S+$/.test(email.trim()) ? "Saisissez une adresse e-mail valide." : "";
  const pwdErr = pwd.trim().length < 8 ? "8 caractères minimum." : "";
  const pwd2Err = !pwd2 ? "Saisissez à nouveau votre mot de passe." : pwd2 !== pwd ? "Les deux mots de passe ne sont pas identiques." : "";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (emailErr || pwdErr || pwd2Err || !ok) return;
    if (!signUp(email.trim(), "email", pwd, code)) setTaken(true);
  };
  return (
    <div className="min-h-full bg-white">
      <Header flat />
      <form onSubmit={submit} noValidate className="px-6 pb-8">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-brand-900">Créer mon compte</h1>
        <p className="mt-2 text-[16px] text-muted">L'inscription est gratuite, et l'offre gratuite permet vraiment de matcher et de discuter.</p>
        <div className="mt-7 space-y-4">
          <Field label="Adresse e-mail" type="email" maxLength={TEXT.email} autoComplete="email" placeholder="prenom@exemple.com" value={email} onChange={(e) => { setEmail(e.target.value); setTaken(false); }} error={tried ? emailErr : ""} />
          <Field label="Mot de passe" type="password" maxLength={TEXT.password} autoComplete="new-password" placeholder="8 caractères minimum" value={pwd} onChange={(e) => setPwd(e.target.value)} error={tried ? pwdErr : ""} />
          <Field label="Confirmer le mot de passe" type="password" maxLength={TEXT.password} autoComplete="new-password" placeholder="Saisissez-le une seconde fois" value={pwd2} onChange={(e) => setPwd2(e.target.value)} error={tried || (pwd2.length >= pwd.length && pwd2 !== pwd) ? pwd2Err : ""} />
          <Field label="Code de parrainage (facultatif)" maxLength={12} autoComplete="off" autoCapitalize="characters" placeholder="Exemple : AWA-1234" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} hint={`Un proche vous a invité ? Avec son code, vous recevez ${REFERRAL_BOOST_DAYS} jours de Boost dès que votre profil est créé.`} />
        </div>
        <button type="button" role="checkbox" aria-checked={ok} onClick={() => setOk(!ok)} className="mt-5 flex items-start gap-3 text-left">
          <span className={cx("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition", ok ? "border-brand-500 bg-brand-500 text-white" : tried ? "border-danger" : "border-line")}>{ok && <Check size={15} weight="bold" />}</span>
          <span className="text-[14.5px] leading-snug text-muted">J'ai plus de 18 ans et j'accepte les conditions d'utilisation et la charte de la communauté CoeurUni.</span>
        </button>
        {tried && !ok && <p role="alert" className="mt-2 pl-9 text-[13px] text-danger">Cochez cette case pour créer votre compte.</p>}
        <Btn full className="mt-6" type="submit">Créer mon compte</Btn>
        <Divider>ou</Divider>
        <SocialButtons mode="up" referralCode={code} />
        <p className="mt-7 text-center text-[15px] text-muted">Déjà membre ? <Link href="/connexion" className="inline-block py-2 font-semibold text-brand-600">Se connecter</Link></p>
      </form>
    </div>
  );
}
