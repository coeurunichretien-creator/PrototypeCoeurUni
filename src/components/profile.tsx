"use client";

import { Camera, Check } from "@phosphor-icons/react";
import { useRef } from "react";
import { useStore } from "@/lib/store";
import { cx, fileToDataUrl } from "@/lib/utils";
import { AVATAR_COUNT, AvatarArt, Chip } from "./ui";

/** Photo réelle ou avatar illustré : les deux sont acceptés, même pour un compte certifié. */
export function PhotoPicker({ photo, avatar, onChange }: { photo?: string; avatar?: number; onChange: (v: { photo?: string; avatar?: number }) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const say = useStore((s) => s.say);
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
        try { onChange({ photo: await fileToDataUrl(f, 800), avatar: undefined }); } catch { say("Cette image n'a pas pu être lue", "warn"); }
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
