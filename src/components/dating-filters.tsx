"use client";

import { Church, Crown, HandsPraying, SealCheck } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { CommunityInputs, MultiChips } from "@/components/profile";
import { Btn, Pick, Sheet, Toggle } from "@/components/ui";
import { CONFESSIONS, COUNTRIES, INTENTS, INTERESTS, PRACTICES, TIMELINES } from "@/lib/data";
import { DEFAULT_FILTERS, Filters, isPremium, otherGender, useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

const L = ({ children }: { children: string }) => <span className="mb-2 block text-[14px] font-medium">{children}</span>;

/** Filtres de recherche des rencontres, communs à la grille Découverte et au Match View. */
export function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const saved = useStore((s) => s.filters);
  const mine = useStore((s) => s.me!.gender);
  const premium = useStore(isPremium);
  const setFilters = useStore((s) => s.setFilters);
  const router = useRouter();
  const [f, setF] = useState<Filters>(saved);
  const [was, setWas] = useState(open);
  if (open !== was) { setWas(open); if (open) setF(saved); }
  const up = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }));
  const [invite, setInvite] = useState(false);
  const wanted = f.gender || otherGender(mine);
  return (
    <Sheet open={open} onClose={onClose} title="Filtres" tall>
      <div className="space-y-5 pb-24">
        <div>
          <L>Genre recherché</L>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Genre recherché">
            {(["femme", "homme"] as const).map((g) => (
              <button key={g} type="button" role="radio" aria-checked={wanted === g} onClick={() => up({ gender: g === otherGender(mine) ? "" : g })} className={cx("h-12 rounded-2xl border-2 text-[15.5px] font-semibold transition active:scale-95", wanted === g ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line bg-white")}>{g === "femme" ? "Femme" : "Homme"}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Pick label="Pays" value={f.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} placeholder="Tous les pays" />
          <Pick label="Ville" value={f.city} onChange={(city) => up({ city })} options={COUNTRIES[f.country] ?? []} placeholder="Toutes" />
        </div>
        <div>
          <div className="flex items-baseline justify-between"><span className="text-[14px] font-medium">Âge</span><span className="font-display text-[17px] font-semibold text-brand-700">{f.ageMin} à {f.ageMax} ans</span></div>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <label className="text-[13px] text-muted">Minimum<input type="range" min={18} max={60} value={f.ageMin} onChange={(e) => up({ ageMin: Math.min(+e.target.value, f.ageMax - 1) })} className="mt-1 block w-full accent-brand-500" /></label>
            <label className="text-[13px] text-muted">Maximum<input type="range" min={19} max={70} value={f.ageMax} onChange={(e) => up({ ageMax: Math.max(+e.target.value, f.ageMin + 1) })} className="mt-1 block w-full accent-brand-500" /></label>
          </div>
        </div>
        <div>
          <L>Communauté chrétienne</L>
          {/* Changer de confession vide les deux précisions : une paroisse n'a pas de sens pour une autre confession. */}
          <MultiChips options={CONFESSIONS.slice(0, 6)} value={f.confession ? [f.confession] : []} onChange={(v) => up({ confession: v[v.length - 1] ?? "", church: "", network: "" })} />
          {f.confession
            ? <div className="mt-3"><Gate locked={!premium} label="Précisions de la communauté" onLocked={() => setInvite(true)}><CommunityInputs optional examples={false} confession={f.confession} church={premium ? f.church : ""} network={premium ? f.network : ""} onChange={up} /></Gate></div>
            : <p className="mt-2 text-[13px] leading-snug text-muted">Choisissez une confession pour préciser, si vous le souhaitez, la paroisse ou l'église.</p>}
        </div>
        <div><L>Projet de mariage</L><MultiChips options={INTENTS} value={f.intent ? [f.intent] : []} onChange={(v) => up({ intent: v[v.length - 1] ?? "" })} /></div>

        {/* Filtres avancés : affichés comme les autres. Sans Premium ils sont grisés, et en toucher un présente l'abonnement. */}
        <Gate locked={!premium} label="Comptes certifiés uniquement" onLocked={() => setInvite(true)}>
          <div className="flex items-center justify-between gap-3"><span className="text-[15px]">Comptes certifiés uniquement</span><Toggle label="Comptes certifiés uniquement" on={premium && f.certifiedOnly} onChange={(v) => up({ certifiedOnly: v })} /></div>
        </Gate>
        <Gate locked={!premium} label="En ligne en ce moment" onLocked={() => setInvite(true)}>
          <div className="flex items-center justify-between gap-3"><span className="text-[15px]">En ligne en ce moment</span><Toggle label="En ligne en ce moment" on={premium && f.onlineOnly} onChange={(v) => (useStore.getState().privacy.showOnline ? up({ onlineOnly: v }) : useStore.getState().say("Ce filtre demande d'afficher votre propre statut en ligne (Paramètres, Confidentialité).", "info"))} /></div>
        </Gate>
        <Gate locked={!premium} label="Pratique religieuse" onLocked={() => setInvite(true)}>
          <L>Pratique religieuse</L><MultiChips options={PRACTICES} value={premium && f.practice ? [f.practice] : []} onChange={(v) => up({ practice: v[v.length - 1] ?? "" })} />
        </Gate>
        <Gate locked={!premium} label="Échéance du projet" onLocked={() => setInvite(true)}>
          <L>Échéance du projet</L><MultiChips options={TIMELINES} value={premium && f.timeline ? [f.timeline] : []} onChange={(v) => up({ timeline: v[v.length - 1] ?? "" })} />
        </Gate>
        <Gate locked={!premium} label="Centres d'intérêt en commun" onLocked={() => setInvite(true)}>
          <L>{"Centres d'intérêt en commun"}</L><MultiChips options={INTERESTS} value={premium ? f.interests ?? [] : []} onChange={(v) => up({ interests: v })} />
        </Gate>
      </div>
      <div className="sticky bottom-0 -mx-5 flex gap-2.5 border-t border-line bg-white px-5 pb-1 pt-3">
        <Btn tone="line" className="flex-1" onClick={() => setF(DEFAULT_FILTERS)}>Réinitialiser</Btn>
        <Btn className="flex-[1.4]" onClick={() => { setFilters({ ...f, church: f.church.trim(), network: f.network.trim() }); onClose(); }}>Appliquer</Btn>
      </div>
      <FiltersInvite open={invite} onClose={() => setInvite(false)} onUnlock={() => { setInvite(false); onClose(); router.push("/premium"); }} />
    </Sheet>
  );
}

/** Un filtre avancé. Verrouillé, il est grisé et tout toucher présente l'abonnement. */
function Gate({ locked, label, onLocked, children }: { locked: boolean; label: string; onLocked: () => void; children: ReactNode }) {
  if (!locked) return <div>{children}</div>;
  return (
    <button type="button" aria-label={`${label}, réservé aux abonnés Premium`} onClick={onLocked} className="block w-full text-left transition active:scale-[0.99]">
      <div aria-hidden inert className="pointer-events-none opacity-40">{children}</div>
    </button>
  );
}

const PERKS = [
  { Icon: Church, title: "Votre communauté, précisément", text: "Paroisse, église, diocèse ou fédération : cherchez au plus près de votre confession." },
  { Icon: SealCheck, title: "Comptes certifiés et membres en ligne", text: "Échangez en confiance, avec quelqu'un qui peut vous répondre tout de suite." },
  { Icon: HandsPraying, title: "Pratique religieuse et échéance du projet", text: "Rencontrez quelqu'un qui vit sa foi et avance au même rythme que vous." },
];

/** Invitation ouverte quand un membre de l'offre gratuite touche un filtre avancé. « Plus tard » ramène aux filtres. */
function FiltersInvite({ open, onClose, onUnlock }: { open: boolean; onClose: () => void; onUnlock: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Allez droit à l'essentiel">
      <p className="text-[15.5px] leading-relaxed text-muted">Votre temps est précieux. Avec Premium, ne voyez que les profils qui correspondent vraiment à ce que vous cherchez.</p>
      <ul className="mt-4 space-y-3.5">
        {PERKS.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-700"><Icon size={20} weight="fill" /></span>
            <span><span className="block text-[15px] font-semibold">{title}</span><span className="block text-[14px] leading-snug text-muted">{text}</span></span>
          </li>
        ))}
      </ul>
      <Btn full tone="gold" className="mt-6" onClick={onUnlock}><Crown size={20} weight="fill" />Débloquer les filtres avancés</Btn>
      <Btn full tone="ghost" className="mt-2" onClick={onClose}>Plus tard</Btn>
    </Sheet>
  );
}
