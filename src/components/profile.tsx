"use client";

import { Camera, Check, ImageSquare, Trash } from "@phosphor-icons/react";
import { useRef } from "react";
import { MOTIVATIONS, MotivationId, communityFields } from "@/lib/data";
import { cx } from "@/lib/utils";
import { AVATAR_COUNT, AvatarArt, Chip, Field } from "./ui";
import { TEXT, loadImage } from "@/lib/limits";

/** Photo réelle ou avatar illustré : les deux sont acceptés, même pour un compte certifié. */
export function PhotoPicker({ photo, avatar, onChange }: { photo?: string; avatar?: number; onChange: (v: { photo?: string; avatar?: number }) => void }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div>
      <button type="button" onClick={() => file.current?.click()} className={cx("relative mx-auto block h-44 w-36 overflow-hidden rounded-[28px] border-2 transition active:scale-95", photo ? "border-brand-500" : "border-dashed border-brand-300 bg-brand-50")}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Votre photo" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-2 px-3 text-brand-600"><Camera size={30} weight="duotone" /><span className="text-[14px] font-semibold leading-tight">Ajouter une photo réelle</span></span>
        )}
        {photo && <span className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600 shadow-soft"><Camera size={18} /></span>}
      </button>
      <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const photo = await loadImage(f, "profile");
        if (photo) onChange({ photo, avatar: undefined });
        e.target.value = "";
      }} />
      <p className="mb-3 mt-6 text-[14px] font-medium text-ink">Ou choisir un avatar</p>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: AVATAR_COUNT }).map((_, i) => {
          const active = !photo && avatar === i + 1;
          return (
            <button key={i} type="button" aria-label={`Avatar ${i + 1}`} aria-pressed={active} onClick={() => onChange({ photo: undefined, avatar: i + 1 })} className={cx("relative aspect-square overflow-hidden rounded-full transition active:scale-90", active ? "ring-[3px] ring-brand-500 ring-offset-2" : "ring-1 ring-line")}>
              <AvatarArt n={i + 1} className="h-full w-full" />
              {active && <span className="absolute inset-0 grid place-items-center bg-brand-900/25"><Check size={22} weight="bold" className="text-white" /></span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MultiChips({ options, value, onChange, max }: { options: string[]; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return <Chip key={o} active={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : max && value.length >= max ? value : [...value, o])}>{o}</Chip>;
      })}
    </div>
  );
}

export function Choice({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2" role="radiogroup">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={cx("flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] font-medium transition active:scale-[0.99]", value === o ? "border-brand-500 bg-brand-50/70 text-brand-800" : "border-line bg-white")}>
          <span className="flex-1">{o}</span>
          <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", value === o ? "border-brand-500" : "border-line")}>{value === o && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}</span>
        </button>
      ))}
    </div>
  );
}

/** Photo de couverture, facultative : la bannière en haut du profil. */
export function CoverPicker({ cover, onChange }: { cover?: string; onChange: (v: { cover?: string }) => void }) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className="relative">
        <button type="button" onClick={() => file.current?.click()} aria-label={cover ? "Changer la photo de couverture" : "Ajouter une photo de couverture"} className={cx("relative block h-[124px] w-full overflow-hidden rounded-[22px] transition active:scale-[0.99]", !cover && "border-2 border-dashed border-brand-300 bg-brand-50")}>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="Votre photo de couverture" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full flex-col items-center justify-center gap-1.5 text-brand-600"><ImageSquare size={28} weight="duotone" /><span className="text-[14px] font-semibold">Ajouter une photo de couverture</span><span className="text-[12.5px] text-muted">Un paysage, votre église, un moment qui vous ressemble</span></span>
          )}
          {cover && <span className="absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600 shadow-soft"><Camera size={18} /></span>}
        </button>
        {cover && <button type="button" aria-label="Retirer la photo de couverture" onClick={() => onChange({ cover: undefined })} className="absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white"><Trash size={17} /></button>}
      </div>
      <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (!f) return;
        const src = await loadImage(f, "cover");
        if (src) onChange({ cover: src });
      }} />
    </div>
  );
}

/** Raisons de rejoindre CoeurUni : plusieurs choix possibles. */
export function MotivationPicker({ value, onChange }: { value: MotivationId[]; onChange: (v: MotivationId[]) => void }) {
  return (
    <div className="space-y-2.5">
      {MOTIVATIONS.map((m) => {
        const on = value.includes(m.id);
        return (
          <button key={m.id} type="button" role="checkbox" aria-checked={on} onClick={() => onChange(on ? value.filter((x) => x !== m.id) : [...value, m.id])} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition active:scale-[0.99]", on ? "border-brand-500 bg-brand-50" : "border-line")}>
            <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2", on ? "border-brand-500 bg-brand-500 text-white" : "border-line")}>{on && <Check size={15} weight="bold" />}</span>
            <span className={cx("text-[15.5px] font-medium leading-snug", on && "text-brand-800")}>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Communauté chrétienne : deux champs facultatifs dont le nom suit la confession (paroisse et diocèse, église et assemblée…). */
export function CommunityInputs({ confession, church, network, onChange, optional, examples = true }: { confession: string; church: string; network: string; onChange: (v: { church?: string; network?: string }) => void; optional?: boolean; examples?: boolean }) {
  const c = communityFields(confession);
  const tag = optional ? " (facultatif)" : "";
  return (
    <div className="grid gap-3">
      <Field label={c.church + tag} maxLength={TEXT.church} value={church} onChange={(e) => onChange({ church: e.target.value })} placeholder={examples ? c.churchHint : undefined} />
      <Field label={c.network + tag} maxLength={TEXT.church} value={network} onChange={(e) => onChange({ network: e.target.value })} placeholder={examples ? c.networkHint : undefined} />
    </div>
  );
}
