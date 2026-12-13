"use client";

import { EnvelopeSimpleOpen } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Btn } from "@/components/ui";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function VerificationEmail() {
  const email = useStore((s) => s.account?.email);
  const { verifyEmail, deleteAccount, say } = useStore.getState();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [wait, setWait] = useState(30);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  useEffect(() => {
    if (code.length !== 6) return;
    if (code === "123456") { verifyEmail(); say("Adresse e-mail vérifiée"); return; }
    setError(true);
    const t = setTimeout(() => { setCode(""); setError(false); }, 900);
    return () => clearTimeout(t);
  }, [code, verifyEmail, say]);
  return (
    <div className="flex min-h-full flex-col bg-white px-6 pb-8 pt-14">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-500"><EnvelopeSimpleOpen size={30} weight="duotone" /></span>
      <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight text-brand-900">Vérifiez votre e-mail</h1>
      <p className="mt-2 text-[16px] leading-relaxed text-muted">Saisissez le code à 6 chiffres envoyé à <span className="font-medium text-ink">{email}</span>.</p>
      <div onClick={() => input.current?.focus()} className="mt-7 flex justify-between gap-2" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={cx("grid h-14 flex-1 place-items-center rounded-2xl border-2 font-display text-[24px] font-semibold transition", error ? "border-danger bg-danger-50 text-danger" : i === code.length ? "border-brand-500 ring-4 ring-brand-100" : code[i] ? "border-brand-300 text-brand-800" : "border-line")}>{code[i] ?? ""}</span>
        ))}
      </div>
      <input ref={input} autoFocus inputMode="numeric" autoComplete="one-time-code" aria-label="Code de vérification à 6 chiffres" value={code} onChange={(e) => { setError(false); setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); }} className="absolute h-px w-px opacity-0" />
      {error && <p role="alert" className="mt-3 text-[14.5px] text-danger">Ce code n'est pas le bon. Réessayez.</p>}
      <p className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-[14.5px] text-brand-800">Prototype : aucun e-mail n'est réellement envoyé. Utilisez le code <span className="font-semibold">123456</span>.</p>
      <div className="mt-auto pt-8">
        <Btn full tone="soft" disabled={wait > 0} onClick={() => { setWait(30); say("Nouveau code envoyé"); }}>{wait > 0 ? `Renvoyer le code dans ${wait} s` : "Renvoyer le code"}</Btn>
        <button onClick={deleteAccount} className="mt-3 w-full py-2 text-center text-[14.5px] font-medium text-muted">Utiliser une autre adresse</button>
      </div>
    </div>
  );
}
