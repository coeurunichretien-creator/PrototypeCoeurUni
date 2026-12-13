"use client";

import { Camera, X } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Btn, Header } from "@/components/ui";
import { SAMPLE_PHOTOS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { readImage } from "@/lib/utils";

export default function NouvelleStory() {
  const router = useRouter();
  const { addStory, say } = useStore.getState();
  const [image, setImage] = useState<string>();
  const [caption, setCaption] = useState("");
  const file = useRef<HTMLInputElement>(null);
  if (image) {
    return (
      <div className="relative h-full bg-brand-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/75" />
        <button aria-label="Changer d'image" onClick={() => setImage(undefined)} className="absolute left-3 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white"><X size={20} /></button>
        <div className="absolute inset-x-4 bottom-5 space-y-3">
          <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={90} placeholder="Ajouter une légende" aria-label="Légende de la story" autoFocus className="h-12 w-full rounded-full bg-white/20 px-5 text-center text-[16.5px] font-medium text-white outline-none backdrop-blur placeholder:text-white/70 focus:bg-white/30" />
          <Btn full tone="white" onClick={() => { addStory(image, caption.trim()); say("Story publiée pour 24 h"); router.replace("/accueil"); }}>Publier ma story</Btn>
          <p className="text-center text-[13px] text-white/75">Visible 24 heures, puis elle disparaît automatiquement.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-full bg-white">
      <Header title="Nouvelle story" />
      <div className="px-4 pb-8 pt-2">
        <button onClick={() => file.current?.click()} className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-brand-300 bg-brand-50 text-brand-600 transition active:scale-[0.99]">
          <Camera size={34} weight="duotone" /><span className="text-[15.5px] font-semibold">Prendre ou choisir une photo</span><span className="text-[13px] text-muted">Image uniquement dans cette version</span>
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const d = await readImage(f, 1000); if (d) setImage(d); else say("Cette image n'a pas pu être lue", "warn"); }} />
        <p className="mb-2 mt-6 text-[14px] font-medium text-muted">Galerie de démonstration</p>
        <div className="grid grid-cols-3 gap-2">
          {SAMPLE_PHOTOS.slice(0, 6).map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <button key={p} aria-label="Choisir cette image" onClick={() => setImage(p)} className="aspect-[3/4] overflow-hidden rounded-2xl transition active:scale-95"><img src={p} alt="" className="h-full w-full object-cover" /></button>
          ))}
        </div>
      </div>
    </div>
  );
}
