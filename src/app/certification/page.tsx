"use client";

import { Camera, CheckCircle, IdentificationCard, Lock, SealCheck, UserFocus } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Choice } from "@/components/profile";
import { Btn, Header, Portrait } from "@/components/ui";
import { useStore } from "@/lib/store";
import { cx, readImage } from "@/lib/utils";

function Capture({ label, hint, Icon, value, onChange, demo, camera }: { label: string; hint: string; Icon: typeof Camera; value?: string; onChange: (v: string) => void; demo: string; camera: "user" | "environment" }) {
  const file = useRef<HTMLInputElement>(null);
  const say = useStore((s) => s.say);
  return (
    <div className={cx("rounded-[22px] border-2 p-4 transition", value ? "border-ok bg-ok-50/50" : "border-dashed border-brand-300 bg-brand-50/60")}>
      <div className="flex items-center gap-3.5">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-16 w-16 rounded-2xl object-cover" />
        ) : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-brand-500"><Icon size={30} weight="duotone" /></span>}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[16px] font-semibold">{label}{value && <CheckCircle size={18} weight="fill" className="text-ok" />}</div>
          <p className="text-[13.5px] leading-snug text-muted">{value ? "Image reçue. Vous pouvez la reprendre." : hint}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Btn size="sm" tone={value ? "line" : "primary"} className="flex-1" onClick={() => file.current?.click()}><Camera size={17} />{value ? "Reprendre" : "Photographier"}</Btn>
        {!value && <Btn size="sm" tone="soft" className="flex-1" onClick={() => onChange(demo)}>Image de démo</Btn>}
      </div>
      <input ref={file} type="file" accept="image/*" capture={camera} hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const d = await readImage(f, 500); if (d) onChange(d); else say("Cette image n'a pas pu être lue", "warn"); }} />
    </div>
  );
}

export default function Certification() {
  const router = useRouter();
  const status = useStore((s) => s.certification);
  const me = useStore((s) => s.me);
  const { submitCertification, say } = useStore.getState();
  const [selfie, setSelfie] = useState<string>();
  const [doc, setDoc] = useState<string>();
  const [type, setType] = useState("Carte nationale d'identité");

  if (status !== "none") {
    const ok = status === "certified";
    return (
      <div className="min-h-full bg-white">
        <Header title="Certification" flat />
        <div className="flex flex-col items-center px-7 pt-8 text-center">
          <span className="relative">
            <Portrait who={me} size={120} ring="story" />
            {ok ? <span className="absolute -bottom-1 -right-1 grid h-11 w-11 animate-pop place-items-center rounded-full bg-white"><SealCheck size={40} weight="fill" className="text-brand-500" /></span>
              : <span className="absolute -bottom-1 -right-1 grid h-10 w-10 place-items-center rounded-full bg-white"><span className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-500" /></span>}
          </span>
          <h1 className="mt-6 font-display text-[27px] font-semibold leading-tight">{ok ? "Compte certifié" : "Vérification en cours"}</h1>
          <p className="mt-2 max-w-[30ch] text-[16px] leading-relaxed text-muted">{ok ? "Le badge apparaît sur votre profil, vos publications et vos messages. Vous pouvez garder un avatar si vous le souhaitez." : "Nous comparons votre selfie à votre pièce d'identité. Cela prend en général quelques minutes, parfois jusqu'à 24 heures si un contrôle manuel est nécessaire."}</p>
          {!ok && <p className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-[14px] text-brand-800">Prototype : la réponse arrive dans quelques secondes.</p>}
          <Btn full className="mt-8" tone={ok ? "primary" : "soft"} onClick={() => router.push("/moi")}>Retour à mon profil</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Certifier mon compte" flat />
      <div className="flex-1 space-y-4 px-5 pb-6">
        <p className="text-[16px] leading-relaxed text-muted">Deux photos suffisent. Le badge <SealCheck size={17} weight="fill" className="inline text-brand-500" /> montre aux autres membres que vous êtes bien la personne que vous dites être.</p>
        <Capture label="Votre selfie" hint="Visage dégagé, bien éclairé, sans lunettes de soleil." Icon={UserFocus} value={selfie} onChange={setSelfie} demo={me?.photo ?? "/img/p/m1.jpg"} camera="user" />
        <div><span className="mb-2 block text-[14px] font-medium">Type de pièce</span><Choice options={["Carte nationale d'identité", "Passeport", "Permis de conduire"]} value={type} onChange={(t) => { setType(t); setDoc(undefined); }} /></div>
        <Capture label={type} hint="Photo nette, les quatre coins visibles, sans reflet." Icon={IdentificationCard} value={doc} onChange={setDoc} demo="/img/s/piece-demo.svg" camera="environment" />
        <div className="flex gap-3 rounded-[20px] bg-mist p-4"><Lock size={22} weight="duotone" className="mt-0.5 shrink-0 text-brand-600" /><p className="text-[14px] leading-relaxed text-ink/80">Votre pièce d'identité reste privée. Elle n'est jamais visible par les autres membres, seulement par les personnes autorisées à vérifier les comptes. Une fois votre compte certifié, vous pouvez toujours garder un avatar.</p></div>
      </div>
      <div className="sticky bottom-0 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b"><Btn full disabled={!selfie || !doc} onClick={() => { submitCertification(); say("Documents envoyés pour vérification"); }}>Envoyer pour vérification</Btn></div>
    </div>
  );
}
