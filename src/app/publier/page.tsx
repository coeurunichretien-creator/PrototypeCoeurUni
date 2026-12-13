"use client";

import { ImageSquare, Microphone, Quotes, TextAa, X, YoutubeLogo } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { VideoThumb } from "@/components/shared";
import { Area, Btn, Field, Header, Portrait, Recorder } from "@/components/ui";
import { PostKind, SAMPLE_PHOTOS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx, youtubeId } from "@/lib/utils";
import { loadImage, TEXT, AUDIO } from "@/lib/limits";

const KINDS: { key: PostKind; label: string; Icon: typeof TextAa }[] = [
  { key: "texte", label: "Texte", Icon: TextAa },
  { key: "photo", label: "Photo", Icon: ImageSquare },
  { key: "temoignage", label: "Témoignage", Icon: Quotes },
  { key: "audio", label: "Audio", Icon: Microphone },
  { key: "video", label: "Vidéo", Icon: YoutubeLogo },
];

export default function Publier() {
  const router = useRouter();
  const me = useStore((s) => s.me);
  const { addPost, say } = useStore.getState();
  const [kind, setKind] = useState<PostKind>("texte");
  const [text, setText] = useState("");
  const [image, setImage] = useState<string>();
  const [sec, setSec] = useState(0);
  const [clip, setClip] = useState<string>();
  const [url, setUrl] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type") as PostKind | null;
    if (t && KINDS.some((k) => k.key === t)) setKind(t);
  }, []);
  const vid = youtubeId(url);
  const valid = kind === "photo" ? !!image : kind === "audio" ? sec > 0 : kind === "video" ? !!vid : text.trim().length > 0;
  const publish = () => {
    addPost({ kind, text: text.trim(), image: kind === "photo" || kind === "temoignage" ? image : undefined, audioSec: kind === "audio" ? sec : undefined, audio: kind === "audio" ? clip : undefined, videoId: kind === "video" ? vid! : undefined });
    say("Publié sur le fil");
    router.replace("/accueil");
  };
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Nouvelle publication" right={<Btn size="sm" disabled={!valid} onClick={publish} className="mr-2">Publier</Btn>} />
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {KINDS.map(({ key, label, Icon }) => (
          <button key={key} onClick={() => { setKind(key); setSec(0); }} aria-pressed={kind === key} className={cx("flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14.5px] font-semibold transition active:scale-95", kind === key ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-700")}>
            <Icon size={18} />{label}
          </button>
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-4 px-4 pb-8">
        {/* En mode texte, la zone de saisie prend toute la hauteur libre de l'écran. */}
        <div className={cx("flex gap-3", kind === "texte" && "flex-1")}>
          <Portrait who={me} size={42} />
          <Area grow rows={kind === "temoignage" ? 7 : 4} value={text} onChange={(e) => setText(e.target.value)} autoFocus maxLength={kind === "temoignage" ? TEXT.temoignage : TEXT.post} aria-label="Texte de la publication"
            placeholder={kind === "temoignage" ? "Racontez ce que Dieu a fait. Votre histoire peut relever quelqu'un." : kind === "audio" ? "Un mot pour présenter votre audio (facultatif)" : kind === "video" ? "Pourquoi partagez-vous cette vidéo ? (facultatif)" : "Qu'avez-vous sur le cœur ?"}
            wrap={cx("min-w-0 flex-1 pt-2", kind === "texte" && "flex flex-col")} className={cx("border-0 !p-0 !ring-0", kind === "texte" && "flex-1", kind === "temoignage" && "font-verse text-[20px]")} />
        </div>

        {(kind === "photo" || kind === "temoignage") && (
          image ? (
            <div className="relative overflow-hidden rounded-[22px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="max-h-[320px] w-full object-cover" />
              <button onClick={() => setImage(undefined)} aria-label="Retirer la photo" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-brand-900/70 text-white"><X size={18} /></button>
            </div>
          ) : (
            <div>
              <button onClick={() => file.current?.click()} className="flex h-28 w-full flex-col items-center justify-center gap-1.5 rounded-[22px] border-2 border-dashed border-brand-300 bg-brand-50 text-brand-600 transition active:scale-[0.99]">
                <ImageSquare size={28} weight="duotone" /><span className="text-[14.5px] font-semibold">{kind === "photo" ? "Choisir une photo" : "Ajouter une photo (facultatif)"}</span>
              </button>
              <p className="mb-2 mt-4 text-[13.5px] font-medium text-muted">Ou une image de la galerie de démonstration</p>
              <div className="grid grid-cols-4 gap-2">
                {SAMPLE_PHOTOS.map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <button key={p} aria-label="Choisir cette image" onClick={() => setImage(p)} className="aspect-square overflow-hidden rounded-2xl transition active:scale-90"><img src={p} alt="" className="h-full w-full object-cover" /></button>
                ))}
              </div>
              <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const d = await loadImage(f, "post"); if (d) setImage(d); }} />
            </div>
          )
        )}
        {kind === "audio" && <Recorder onDone={(n, a) => { setSec(n); setClip(a); }} max={AUDIO.post} />}
        {kind === "video" && (
          <div>
            <Field label="Lien YouTube" inputMode="url" placeholder="https://youtu.be/…" value={url} onChange={(e) => setUrl(e.target.value)} error={url && !vid ? "Ce lien n'est pas reconnu. Collez l'adresse d'une vidéo YouTube." : ""} hint="Les vidéos ne sont pas hébergées dans l'app : seul le lien est partagé." />
            {!url && <button onClick={() => setUrl("https://youtu.be/MVV2sawUZXQ")} className="mt-2 text-[14px] font-medium text-brand-600">Utiliser un lien d'exemple</button>}
            {vid && <VideoThumb id={vid} className="mt-3 rounded-2xl" />}
          </div>
        )}
      </div>
    </div>
  );
}
