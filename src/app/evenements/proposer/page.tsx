"use client";

import { Briefcase, CalendarX, ImageSquare, Plus, Trash } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MultiChips } from "@/components/profile";
import { VideoThumb } from "@/components/shared";
import { Area, Btn, Field, Header, Pick, Toggle } from "@/components/ui";
import { COUNTRIES, EVENT_CATEGORIES, EventCategory, FREE_EVENTS_PER_MONTH, SERVICE_FEE } from "@/lib/data";
import { isPro, useStore } from "@/lib/store";
import { cx, youtubeId } from "@/lib/utils";
import { loadImage, TEXT } from "@/lib/limits";

type Tier = { name: string; presale: string; door: string; seats: string };

const DURATIONS = [["1", "1 heure"], ["2", "2 heures"], ["3", "3 heures"], ["4", "4 heures"], ["8", "Une journée"], ["48", "2 jours"], ["72", "3 jours"]] as const;
/** Trois façons de venir : sans rien faire, en s'inscrivant, ou avec un billet payant. */
const ACCESS = [
  { key: "libre", label: "Entrée libre", sub: "Sans inscription" },
  { key: "inscription", label: "Sur inscription", sub: "Gratuit, places limitées" },
  { key: "payant", label: "Payant", sub: "Billetterie" },
] as const;
type Access = (typeof ACCESS)[number]["key"];
const COVERS = ["/img/e/e9.jpg", "/img/e/e1.jpg", "/img/e/e4.jpg", "/img/e/e6.jpg", "/img/e/e20.jpg"];

export default function ProposerEvenement() {
  const router = useRouter();
  const me = useStore((s) => s.me)!;
  const pro = useStore(isPro);
  const left = useStore((s) => s.eventsLeft());
  const { proposeEvent, say } = useStore.getState();
  const [f, setF] = useState({ title: "", category: "" as EventCategory | "", date: "", time: "18:00", online: false, country: me.country, city: me.city, place: "", access: "inscription" as Access, seats: "100", duration: "3", description: "", image: COVERS[0], video: "" });
  const [custom, setCustom] = useState("");
  const coverFile = useRef<HTMLInputElement>(null);
  const free = f.access !== "payant";
  const vid = youtubeId(f.video);
  const [tiers, setTiers] = useState<Tier[]>([{ name: "Standard", presale: "", door: "", seats: "100" }]);
  const up = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const upTier = (i: number, p: Partial<Tier>) => setTiers((l) => l.map((t, j) => (j === i ? { ...t, ...p } : t)));
  const num = (v: string) => v.replace(/\D/g, "").slice(0, 7);
  const names = tiers.map((t) => t.name.trim().toLowerCase());
  const tiersOk = tiers.every((t, i) => t.name.trim().length >= 2 && names.indexOf(names[i]) === i && +t.presale > 0 && +t.seats > 0 && (!t.door || +t.door >= +t.presale));
  const nextName = ["Standard", "VIP", "Étudiant", "Couple"].find((n) => !tiers.some((t) => t.name.trim().toLowerCase() === n.toLowerCase())) ?? "";
  const at = f.date ? new Date(`${f.date}T${f.time || "18:00"}`).getTime() : 0;
  const missing = [
    f.title.trim().length < 5 && "un titre d'au moins 5 caractères",
    !f.category && "une catégorie",
    !(at > Date.now()) && "une date et une heure à venir",
    f.place.trim().length < 3 && (f.online ? "la plateforme de diffusion" : "le lieu"),
    !f.online && !f.city && "la ville",
    f.access === "inscription" && !(+f.seats > 0) && "le nombre de places",
    f.access === "payant" && !tiersOk && "des billets complets (nom unique, prix, places)",
    !!f.video.trim() && !vid && "un lien YouTube valide (ou laissez le champ vide)",
    f.description.trim().length < 20 && "une description d'au moins 20 caractères",
  ].filter(Boolean) as string[];
  const valid = missing.length === 0;
  const submit = () => {
    const midnight = new Date(at);
    midnight.setHours(0, 0, 0, 0);
    const list = free ? [] : tiers.map((t, i) => ({ id: `t${i}`, name: t.name.trim(), presale: +t.presale, door: +t.door || +t.presale, seats: +t.seats, taken: 0 }));
    const id = proposeEvent({ title: f.title.trim(), category: f.category as EventCategory, image: f.image, at, durationH: +f.duration, city: f.online ? "En ligne" : f.city, country: f.online ? "" : f.country, place: f.place.trim(), online: f.online, tiers: list, presaleEnd: midnight.getTime(), open: f.access === "libre" || undefined, video: vid ? `https://www.youtube.com/watch?v=${vid}` : undefined, seats: f.access === "libre" ? 0 : free ? +f.seats || 100 : list.reduce((n, t) => n + t.seats, 0), organizer: me.firstName, description: f.description.trim(), program: [] });
    if (!id) return say("Vous avez atteint la limite d'événements de ce mois", "warn");
    say("Événement envoyé pour validation");
    router.replace(`/evenements/${id}`);
  };
  if (left <= 0) {
    const next = new Date();
    next.setMonth(next.getMonth() + 1, 1);
    return (
      <div className="flex min-h-full flex-col bg-white">
        <Header title="Proposer un événement" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-600"><CalendarX size={30} weight="duotone" /></span>
          <h2 className="mt-4 font-display text-[21px] font-semibold">{FREE_EVENTS_PER_MONTH} événements proposés ce mois-ci</h2>
          <p className="mt-2 max-w-[32ch] text-[15px] leading-relaxed text-muted">L'offre gratuite permet {FREE_EVENTS_PER_MONTH} événements par mois. Vous pourrez en proposer de nouveau à partir du 1er {next.toLocaleDateString("fr-FR", { month: "long" })}, ou dès maintenant avec CoeurUni Pro.</p>
          <Btn className="mt-6" href="/pro"><Briefcase size={20} weight="fill" />Découvrir CoeurUni Pro</Btn>
          <Btn tone="ghost" className="mt-1" onClick={() => router.back()}>Retour</Btn>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Proposer un événement" />
      <div className="flex-1 space-y-4 px-4 pb-6 pt-2">
        <p className="rounded-2xl bg-brand-50 px-4 py-3 text-[14.5px] leading-relaxed text-brand-800">{pro ? "Organisateur Pro : votre événement est relu en priorité, en moins de 2 heures." : `Chaque événement est relu par l'équipe CoeurUni avant d'être publié, en général sous 24 heures. ${left === 1 ? "Il vous reste 1 événement" : `Il vous reste ${left} événements`} à proposer ce mois-ci.`}</p>
        <div><span className="mb-2 block text-[14px] font-medium">Catégorie</span><MultiChips options={[...EVENT_CATEGORIES]} value={f.category ? [f.category] : []} onChange={(v) => up({ category: (v[v.length - 1] ?? "") as EventCategory })} /><p className="mt-2 text-[13px] leading-snug text-muted">La catégorie sert à classer l'événement. Le titre et la description sont libres.</p></div>
        <Field label="Titre de l'événement" value={f.title} onChange={(e) => up({ title: e.target.value })} placeholder="Pèlerinage des jeunes à Popenguine" maxLength={TEXT.eventTitle} />
        <div className="grid grid-cols-[1.4fr_1fr] gap-3">
          <Field label="Date" type="date" min={new Date().toISOString().slice(0, 10)} value={f.date} onChange={(e) => up({ date: e.target.value })} />
          <Field label="Heure" type="time" value={f.time} onChange={(e) => up({ time: e.target.value })} />
        </div>
        <Pick label="Durée" value={DURATIONS.find((d) => d[0] === f.duration)![1]} onChange={(label) => up({ duration: DURATIONS.find((d) => d[1] === label)?.[0] ?? "3" })} options={DURATIONS.map((d) => d[1])} />
        <div className="flex items-center justify-between rounded-2xl border border-line px-4 py-3"><span className="text-[15.5px] font-medium">Événement en ligne</span><Toggle label="Événement en ligne" on={f.online} onChange={(online) => up({ online })} /></div>
        {!f.online && (
          <div className="grid grid-cols-2 gap-3">
            <Pick label="Pays" value={f.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} />
            <Pick label="Ville" value={f.city} onChange={(city) => up({ city })} options={COUNTRIES[f.country] ?? []} />
          </div>
        )}
        <Field label={f.online ? "Plateforme de diffusion" : "Lieu"} maxLength={TEXT.eventPlace} value={f.place} onChange={(e) => up({ place: e.target.value })} placeholder={f.online ? "YouTube, Zoom…" : "Paroisse, salle, adresse"} />
        <div>
          <span className="mb-2 block text-[14px] font-medium">Participation</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Participation">
            {ACCESS.map((a) => (
              <button key={a.key} type="button" role="radio" aria-checked={f.access === a.key} onClick={() => up({ access: a.key })} className={cx("rounded-2xl border-2 px-2 py-3 text-center transition active:scale-[0.97]", f.access === a.key ? "border-brand-500 bg-brand-50" : "border-line")}>
                <span className={cx("block text-[14.5px] font-semibold leading-tight", f.access === a.key && "text-brand-800")}>{a.label}</span>
                <span className="mt-1 block text-[12px] leading-tight text-muted">{a.sub}</span>
              </button>
            ))}
          </div>
        </div>
        {f.access === "libre" ? (
          <p className="rounded-2xl bg-mist px-4 py-3 text-[14px] leading-snug text-muted">Chacun vient librement, sans billet ni inscription. Les membres peuvent garder l'événement dans leur agenda.</p>
        ) : f.access === "inscription" ? (
          <Field label="Nombre de places" inputMode="numeric" value={f.seats} onChange={(e) => up({ seats: num(e.target.value) })} />
        ) : (
          <div>
            <span className="block text-[14px] font-medium">Types de billets</span>
            <p className="mt-0.5 text-[13.5px] leading-snug text-muted">Le prix prévente s'applique jusqu'à la veille. Laissez le prix jour J vide s'il est identique.</p>
            <div className="mt-2.5 space-y-3">
              {tiers.map((t, i) => (
                <div key={i} className="space-y-3 rounded-[20px] border border-line p-3.5">
                  <div className="flex items-end gap-2">
                    <Field label="Nom du billet" value={t.name} onChange={(e) => upTier(i, { name: e.target.value })} placeholder="Standard, VIP…" maxLength={TEXT.tierName} className="flex-1" error={names.indexOf(names[i]) !== i ? "Ce nom est déjà utilisé" : undefined} />
                    {tiers.length > 1 && <button aria-label={`Supprimer le billet ${t.name}`} onClick={() => setTiers((l) => l.filter((_, j) => j !== i))} className="mb-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-danger transition hover:bg-danger/10"><Trash size={19} /></button>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Prévente (FCFA)" inputMode="numeric" value={t.presale} onChange={(e) => upTier(i, { presale: num(e.target.value) })} placeholder="2000" />
                    <Field label="Jour J (FCFA)" inputMode="numeric" value={t.door} onChange={(e) => upTier(i, { door: num(e.target.value) })} placeholder={t.presale || "3000"} error={t.door && +t.door < +t.presale ? "Inférieur à la prévente" : undefined} />
                  </div>
                  <Field label="Places pour ce billet" inputMode="numeric" value={t.seats} onChange={(e) => upTier(i, { seats: num(e.target.value) })} />
                </div>
              ))}
            </div>
            {tiers.length < 4 && <button onClick={() => setTiers((l) => [...l, { name: nextName, presale: "", door: "", seats: "50" }])} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-300 py-3 text-[15px] font-semibold text-brand-600 transition active:scale-[0.99]"><Plus size={17} weight="bold" />Ajouter un type de billet</button>}
          </div>
        )}
        <Area grow label="Description" rows={4} maxLength={TEXT.eventAbout} value={f.description} onChange={(e) => up({ description: e.target.value })} placeholder="À qui s'adresse l'événement, ce qui s'y passera, ce qu'il faut apporter…" />
        <div>
          <span className="mb-2 block text-[14px] font-medium">Photo de couverture</span>
          <input ref={coverFile} type="file" accept="image/*" hidden onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const src = await loadImage(file, "cover");
            if (src) { setCustom(src); up({ image: src }); }
          }} />
          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => (custom && f.image !== custom ? up({ image: custom }) : coverFile.current?.click())} aria-label={custom ? "Utiliser ma photo de couverture" : "Importer ma photo de couverture"} aria-pressed={!!custom && f.image === custom} className={cx("relative aspect-[4/3] overflow-hidden rounded-2xl transition active:scale-95", custom ? f.image === custom && "ring-[3px] ring-brand-500 ring-offset-2" : "border-2 border-dashed border-brand-300 bg-brand-50")}>
              {custom
                // eslint-disable-next-line @next/next/no-img-element
                ? <><img src={custom} alt="" className="h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-[11.5px] font-medium text-white">{f.image === custom ? "Changer" : "Ma photo"}</span></>
                : <span className="flex h-full flex-col items-center justify-center gap-1 text-brand-600"><ImageSquare size={24} weight="duotone" /><span className="text-[12.5px] font-semibold leading-tight">Ma photo</span></span>}
            </button>
            {COVERS.map((c) => (
              // eslint-disable-next-line @next/next/no-img-element
              <button key={c} aria-label="Choisir cette image de couverture" aria-pressed={f.image === c} onClick={() => up({ image: c })} className={cx("aspect-[4/3] overflow-hidden rounded-2xl transition active:scale-95", f.image === c && "ring-[3px] ring-brand-500 ring-offset-2")}><img src={c} alt="" className="h-full w-full object-cover" /></button>
            ))}
          </div>
        </div>
        <div>
          <Field label="Lien YouTube (facultatif)" type="url" inputMode="url" value={f.video} onChange={(e) => up({ video: e.target.value })} placeholder="https://youtube.com/watch?v=…" hint="Une vidéo de présentation ou la diffusion en direct." error={f.video.trim() && !vid ? "Ce lien n'est pas un lien YouTube." : undefined} />
          {vid && <VideoThumb id={vid} className="mt-3 rounded-2xl" />}
        </div>
        <p className="rounded-2xl bg-mist p-3.5 text-[14px] leading-snug text-muted">La publication est gratuite. Sur les billets payants, l'acheteur règle des frais de service de {Math.round(SERVICE_FEE.rate * 100)} % en plus du prix que vous fixez. Une fois l'événement validé, vous pourrez le mettre à la une.</p>
      </div>
      <div className="sticky bottom-0 border-t border-line/70 bg-white px-4 pb-4 pt-3 safe-b">
        {!valid && <p className="mb-2 text-[13px] leading-snug text-muted">Il manque {missing[0]}{missing.length > 1 && ` et ${missing.length - 1} autre${missing.length > 2 ? "s" : ""} information${missing.length > 2 ? "s" : ""}`}.</p>}
        <Btn full disabled={!valid} onClick={submit}>Envoyer pour validation</Btn>
      </div>
    </div>
  );
}
