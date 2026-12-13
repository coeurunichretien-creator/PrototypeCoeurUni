"use client";

import { Microphone, PencilSimpleLine } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Area, Btn, Header, Recorder } from "@/components/ui";
import { PrayerPremiumHint } from "@/components/shared";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";
import { AUDIO, TEXT } from "@/lib/limits";

export default function NouvellePriere() {
  const router = useRouter();
  const left = useStore((s) => s.prayerLeft)();
  const quota = useStore((s) => s.prayerQuota)();
  const premium = useStore((s) => s.premiumUntil > Date.now());
  const { addPrayer, say } = useStore.getState();
  const [kind, setKind] = useState<"ecrit" | "audio">(left.ecrit > 0 ? "ecrit" : "audio");
  const [text, setText] = useState("");
  const [sec, setSec] = useState(0);
  const [clip, setClip] = useState<string>();
  const none = left.ecrit <= 0 && left.audio <= 0;
  const valid = left[kind] > 0 && (kind === "ecrit" ? text.trim().length >= 10 : sec > 0);
  const submit = () => {
    if (!addPrayer(kind, text.trim() || "Intention confiée de vive voix", kind === "audio" ? sec : undefined, kind === "audio" ? clip : undefined)) return say("Quota du mois atteint", "warn");
    say("Intention confiée à la communauté");
    router.replace("/accueil?vue=prieres");
  };
  // Le quota repart le premier jour du mois suivant : « 1er janvier ».
  const next = `1er ${new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString("fr-FR", { month: "long" })}`;
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Intention de prière" />
      <div className="flex-1 px-4 pb-6 pt-2">
        <div className="grid grid-cols-2 gap-2.5">
          {([["ecrit", "Écrite", PencilSimpleLine], ["audio", "Audio", Microphone]] as const).map(([k, label, Icon]) => (
            <button key={k} disabled={left[k] <= 0} aria-pressed={kind === k} onClick={() => { setKind(k); setSec(0); }} className={cx("rounded-[20px] border-2 p-3.5 text-left transition active:scale-[0.98] disabled:opacity-45", kind === k ? "border-brand-500 bg-brand-50/70" : "border-line")}>
              <Icon size={22} className="text-brand-600" />
              <span className="mt-2 block text-[16px] font-semibold">{label}</span>
              <span className="block text-[13.5px] text-muted">{Math.max(0, left[k])} sur {quota[k]} ce mois-ci</span>
            </button>
          ))}
        </div>
        {none ? (
          <>
            <div className="mt-5 rounded-[20px] bg-brand-50 p-4 text-[15px] leading-relaxed text-brand-800">Vous avez déposé toutes vos intentions du mois. Vous pourrez en confier de nouvelles le {next}. D'ici là, vous pouvez soutenir celles des autres membres.</div>
            {!premium && <PrayerPremiumHint className="mt-3" />}
          </>
        ) : (
          <div className="mt-5 space-y-4">
            {kind === "audio" && <Recorder onDone={(n, a) => { setSec(n); setClip(a); }} max={AUDIO.prayer} />}
            <Area grow label={kind === "audio" ? "En une phrase, pour quoi priez-vous ? (facultatif)" : "Votre intention"} rows={kind === "audio" ? 2 : 6} maxLength={kind === "audio" ? TEXT.prayerNote : TEXT.prayer} value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === "audio" ? "Pour ma famille, pour un examen…" : "Seigneur, je te confie…"} className={kind === "ecrit" ? "font-verse text-[20px]" : ""} />
            <p className="text-[13.5px] leading-relaxed text-muted">Votre intention est visible par les membres de CoeurUni. Ils peuvent la soutenir et vous laisser un encouragement.</p>
          </div>
        )}
      </div>
      {!none && <div className="sticky bottom-0 border-t border-line/70 bg-white px-4 pb-4 pt-3 safe-b"><Btn full disabled={!valid} onClick={submit}>Confier mon intention</Btn></div>}
    </div>
  );
}
