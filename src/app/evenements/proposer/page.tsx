"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MultiChips } from "@/components/profile";
import { Area, Btn, Field, Header, Pick, Toggle } from "@/components/ui";
import { COUNTRIES, EVENT_CATEGORIES, EventCategory } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

const COVERS = ["/img/e/e9.jpg", "/img/e/e1.jpg", "/img/e/e4.jpg", "/img/e/e6.jpg", "/img/e/e18.jpg", "/img/e/e20.jpg"];

export default function ProposerEvenement() {
  const router = useRouter();
  const me = useStore((s) => s.me)!;
  const { proposeEvent, say } = useStore.getState();
  const [f, setF] = useState({ title: "", category: "" as EventCategory | "", date: "", time: "18:00", online: false, country: me.country, city: me.city, place: "", free: true, price: "", seats: "100", description: "", image: COVERS[0] });
  const up = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const at = f.date ? new Date(`${f.date}T${f.time || "18:00"}`).getTime() : 0;
  const valid = f.title.trim().length >= 5 && !!f.category && at > Date.now() && f.place.trim().length >= 3 && (f.online || !!f.city) && f.description.trim().length >= 20 && (f.free || +f.price > 0);
  const submit = () => {
    proposeEvent({ title: f.title.trim(), category: f.category as EventCategory, image: f.image, at, durationH: 3, city: f.online ? "En ligne" : f.city, country: f.online ? "" : f.country, place: f.place.trim(), online: f.online, price: f.free ? 0 : +f.price, seats: +f.seats || 100, organizer: `${me.firstName} ${me.lastName}`.trim(), description: f.description.trim(), program: [] });
    say("Événement envoyé pour validation");
    router.replace("/evenements");
  };
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Proposer un événement" />
      <div className="flex-1 space-y-4 px-4 pb-6 pt-2">
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-[14.5px] leading-relaxed text-brand-800">Chaque événement est relu par l'équipe CoeurUni avant d'être publié, en général sous 24 heures.</p>
        <Field label="Nom de l'événement" value={f.title} onChange={(e) => up({ title: e.target.value })} placeholder="Veillée de louange des jeunes" maxLength={70} />
        <div><span className="mb-2 block text-[14px] font-medium">Catégorie</span><MultiChips options={EVENT_CATEGORIES} value={f.category ? [f.category] : []} onChange={(v) => up({ category: (v[v.length - 1] ?? "") as EventCategory })} /></div>
        <div className="grid grid-cols-[1.4fr_1fr] gap-3">
          <Field label="Date" type="date" min={new Date().toISOString().slice(0, 10)} value={f.date} onChange={(e) => up({ date: e.target.value })} />
          <Field label="Heure" type="time" value={f.time} onChange={(e) => up({ time: e.target.value })} />
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-line px-4 py-3"><span className="text-[15.5px] font-medium">Événement en ligne</span><Toggle label="Événement en ligne" on={f.online} onChange={(online) => up({ online })} /></div>
        {!f.online && (
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Pays" value={f.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} />
            <Pick label="Ville" value={f.city} onChange={(city) => up({ city })} options={COUNTRIES[f.country] ?? []} />
          </div>
        )}
        <Field label={f.online ? "Plateforme de diffusion" : "Lieu"} value={f.place} onChange={(e) => up({ place: e.target.value })} placeholder={f.online ? "YouTube, Zoom…" : "Paroisse, salle, adresse"} />
        <div className="flex items-center justify-between rounded-2xl border border-line px-4 py-3"><span className="text-[15.5px] font-medium">Entrée gratuite</span><Toggle label="Entrée gratuite" on={f.free} onChange={(free) => up({ free })} /></div>
        <div className="grid grid-cols-2 gap-3">
          {!f.free && <Field label="Prix (FCFA)" inputMode="numeric" value={f.price} onChange={(e) => up({ price: e.target.value.replace(/\D/g, "") })} placeholder="2000" />}
          <Field label="Nombre de places" inputMode="numeric" value={f.seats} onChange={(e) => up({ seats: e.target.value.replace(/\D/g, "") })} className={f.free ? "col-span-2" : ""} />
        </div>
        <Area label="Description" rows={4} maxLength={600} value={f.description} onChange={(e) => up({ description: e.target.value })} placeholder="À qui s'adresse l'événement, ce qui s'y passera, ce qu'il faut apporter…" />
        <div>
          <span className="mb-2 block text-[14px] font-medium">Image de couverture</span>
          <div className="grid grid-cols-3 gap-2">
            {COVERS.map((c) => (
              // eslint-disable-next-line @next/next/no-img-element
              <button key={c} aria-pressed={f.image === c} onClick={() => up({ image: c })} className={cx("aspect-[4/3] overflow-hidden rounded-2xl transition active:scale-95", f.image === c && "ring-[3px] ring-brand-500 ring-offset-2")}><img src={c} alt="" className="h-full w-full object-cover" /></button>
            ))}
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 border-t border-line/70 bg-white px-4 pb-4 pt-3 safe-b"><Btn full disabled={!valid} onClick={submit}>Envoyer pour validation</Btn></div>
    </div>
  );
}
