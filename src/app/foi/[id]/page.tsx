"use client";

import { ArrowLeft, Lightbulb, ShareFat } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { shareLink } from "@/components/shared";
import { Missing } from "@/components/ui";
import { FICHES, FICHE_LABEL } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Fiche() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const say = useStore((s) => s.say);
  const f = FICHES.find((x) => x.id === id);
  if (!f) return <Missing title="Fiche introuvable" text="Ce contenu n'existe pas ou a été déplacé." />;
  const more = FICHES.filter((x) => x.type === f.type && x.id !== f.id);
  return (
    <div className="min-h-full bg-white">
      <div className="relative h-[300px] bg-brand-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={f.image} alt="" className="h-full w-full object-cover opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/20 to-brand-900/40" />
        <div className="absolute inset-x-3 top-3 flex justify-between">
          <button aria-label="Retour" onClick={() => (window.history.length > 1 ? router.back() : router.replace("/accueil?vue=foi"))} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ArrowLeft size={21} /></button>
          <button aria-label="Partager" onClick={() => shareLink(`${f.title}, ${f.ref}`, say)} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ShareFat size={20} /></button>
        </div>
        <div className="absolute inset-x-6 bottom-9 text-white">
          <span className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-medium backdrop-blur">{FICHE_LABEL[f.type].one}</span>
          <h1 className="mt-3 font-display text-[30px] font-semibold leading-[1.08]">{f.title}</h1>
          <p className="mt-1 text-[14.5px] text-white/80">{f.ref}</p>
        </div>
      </div>
      <div className="relative -mt-5 rounded-t-[28px] bg-white px-6 pb-10 pt-7">
        <p className="font-verse text-[22px] italic leading-snug text-brand-800">{f.summary}</p>
        <div className="mt-5 space-y-4 text-[17px] leading-[1.62]">{f.body.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
        <div className="mt-7 flex gap-3 rounded-[20px] bg-brand-50 p-4">
          <Lightbulb size={24} weight="duotone" className="mt-0.5 shrink-0 text-brand-600" />
          <div><h2 className="text-[15px] font-semibold text-brand-800">Pour aujourd'hui</h2><p className="mt-1 text-[15.5px] leading-relaxed text-brand-900">{f.lesson}</p></div>
        </div>
        <h2 className="mt-9 font-display text-[18px] font-semibold">À lire aussi</h2>
        <div className="mt-3 space-y-2.5">
          {more.map((m) => (
            <Link key={m.id} href={`/foi/${m.id}`} replace className="flex items-center gap-3 rounded-[18px] bg-mist p-2.5 transition active:scale-[0.99]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
              <span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-semibold">{m.title}</span><span className="block truncate text-[13.5px] text-muted">{m.summary}</span></span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
