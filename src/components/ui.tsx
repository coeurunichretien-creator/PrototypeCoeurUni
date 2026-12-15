"use client";

import { ArrowLeft, CaretRight, Heart, Pause, Play, SealCheck, UsersThree, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Member, byId } from "@/lib/data";
import { Me, useStore } from "@/lib/store";
import { cx, mmss } from "@/lib/utils";
import { AUDIO, duration } from "@/lib/limits";

/* ---------- Marque : l'emblème (cœur et croix) et le logo complet ---------- */

/** Emblème seul. "brand" : disque violet ; "white" et "gold" : cœur et croix seuls, pour un fond coloré. */
export function UnionMark({ size = 28, tone = "brand" }: { size?: number; tone?: "brand" | "white" | "gold" }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (tone === "brand") return <img src="/brand/mark.webp" alt="" width={size} height={size} className="shrink-0" />;
  // eslint-disable-next-line @next/next/no-img-element
  if (tone === "white") return <img src="/brand/glyph-white.webp" alt="" width={size} height={size} className="shrink-0" />;
  const mask = "url(/brand/glyph-white.webp) center / contain no-repeat";
  return <span aria-hidden className="inline-block shrink-0" style={{ width: size, height: size, background: "#bd9138", mask, WebkitMask: mask }} />;
}

/** Logo complet. tone="white" sur fond sombre (« Cœur » en blanc), sinon « Cœur » en encre. */
export function Wordmark({ tone = "brand", className, height = 34 }: { tone?: "brand" | "white"; className?: string; height?: number }) {
  return (
    <span className={cx("inline-flex items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/brand/logo-${tone === "white" ? "dark" : "light"}.webp`} alt="CoeurUni" height={height} width={Math.round(height * 4.5)} className="block w-auto shrink-0" style={{ height }} />
    </span>
  );
}

/* ---------- Avatars illustrés (alternative à la photo réelle) ---------- */

const AV = [
  { bg: "#ddcef4", skin: "#8d5524", cloth: "#6a40b0", hair: "afro" },
  { bg: "#f4e6c0", skin: "#6b3f1d", cloth: "#8055c7", hair: "tresses" },
  { bg: "#cfe3f5", skin: "#7a4a25", cloth: "#3d2469", hair: "court" },
  { bg: "#e6dcf7", skin: "#5a3418", cloth: "#2f6f62", hair: "barbe" },
  { bg: "#f6d9dc", skin: "#a66a3c", cloth: "#54318f", hair: "foulard" },
  { bg: "#dfe8dc", skin: "#6b3f1d", cloth: "#4a4458", hair: "ancien" },
  { bg: "#fbe9c9", skin: "#8d5524", cloth: "#a17dd9", hair: "coupe" },
  { bg: "#d6ecea", skin: "#5a3418", cloth: "#6a40b0", hair: "locks" },
];
export const AVATAR_COUNT = AV.length;

export function AvatarArt({ n, className }: { n: number; className?: string }) {
  const a = AV[(n - 1 + AV.length) % AV.length];
  const hair = "#1c120d";
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Avatar illustré">
      <rect width="100" height="100" fill={a.bg} />
      {a.hair === "afro" && <circle cx="50" cy="36" r="27" fill={hair} />}
      {a.hair === "tresses" && <path d="M27 40c0-16 10-25 23-25s23 9 23 25v40h-9V44H36v36h-9z" fill={hair} />}
      {a.hair === "locks" && <path d="M28 38c0-14 10-23 22-23s22 9 22 23v26h-6V46h-3v20h-5V46H42v20h-5V46h-3v18h-6z" fill={hair} />}
      <path d="M14 100c2-20 16-27 36-27s34 7 36 27z" fill={a.cloth} />
      <rect x="43" y="60" width="14" height="16" rx="6" fill={a.skin} />
      <ellipse cx="50" cy="45" rx="17" ry="20" fill={a.skin} />
      {a.hair === "court" && <path d="M33 42c0-12 8-19 17-19s17 7 17 19c-4-7-9-9-17-9s-13 2-17 9z" fill={hair} />}
      {a.hair === "coupe" && <path d="M32 46c-1-15 7-24 18-24s19 9 18 24c-5-9-10-13-18-13s-13 4-18 13z" fill={hair} />}
      {a.hair === "barbe" && (
        <>
          <path d="M33 42c0-12 8-19 17-19s17 7 17 19c-4-7-9-9-17-9s-13 2-17 9z" fill={hair} />
          <path d="M35 50c2 12 8 16 15 16s13-4 15-16c-3 5-8 7-15 7s-12-2-15-7z" fill={hair} />
        </>
      )}
      {a.hair === "ancien" && <path d="M35 51c2 12 8 16 15 16s13-4 15-16c-3 5-8 7-15 7s-12-2-15-7z" fill="#d9d5de" />}
      {a.hair === "foulard" && (
        <>
          <path d="M31 40c0-15 9-24 19-24s19 9 19 24c-6-6-12-8-19-8s-13 2-19 8z" fill="#8055c7" />
          <circle cx="66" cy="22" r="8" fill="#6a40b0" />
        </>
      )}
      {a.hair === "afro" && <path d="M33 40c2-9 9-13 17-13s15 4 17 13c-5-4-10-6-17-6s-12 2-17 6z" fill={hair} />}
      {a.hair === "tresses" && <path d="M33 42c1-10 8-15 17-15s16 5 17 15c-5-5-10-7-17-7s-12 2-17 7z" fill={hair} />}
      {a.hair === "locks" && <path d="M33 42c1-10 8-15 17-15s16 5 17 15c-5-5-10-7-17-7s-12 2-17 7z" fill={hair} />}
    </svg>
  );
}

type Face = Pick<Member, "photo" | "avatar" | "firstName"> | Pick<Me, "photo" | "avatar" | "firstName">;

export function Portrait({ who, size = 44, className, ring }: { who: Face | null | undefined; size?: number; className?: string; ring?: "story" | "seen" | "gold" | false }) {
  const inner = !who ? (
    <div className="h-full w-full bg-brand-100" />
  ) : who.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={who.photo} alt={who.firstName} className="h-full w-full object-cover" draggable={false} />
  ) : (
    <AvatarArt n={who.avatar ?? 1} className="h-full w-full" />
  );
  const core = <span className="block overflow-hidden rounded-full bg-brand-100" style={{ width: size, height: size }}>{inner}</span>;
  if (!ring) return <span className={cx("inline-block shrink-0 rounded-full", className)}>{core}</span>;
  return (
    <span className={cx("inline-block shrink-0 rounded-full p-[2.5px]", ring === "story" && "bg-brand-500", ring === "seen" && "bg-line", ring === "gold" && "bg-gold-400", className)}>
      <span className="block rounded-full bg-white p-[2px]">{core}</span>
    </span>
  );
}

export function useWho(id: string): (Face & { name: string; certified: boolean; id: string }) | null {
  const me = useStore((s) => s.me);
  const cert = useStore((s) => s.certification);
  if (id === "me") return me ? { ...me, id: "me", name: "Vous", certified: cert === "certified" } : null;
  const m = byId(id);
  return m ? { ...m, name: `${m.firstName} ${m.lastName}`, certified: m.certified } : null;
}

export const Certified = ({ size = 16, className }: { size?: number; className?: string }) => (
  <SealCheck size={size} weight="fill" className={cx("inline-block shrink-0 text-brand-500", className)} aria-label="Compte certifié" />
);

/* ---------- Boutons, champs ---------- */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { /** Avec href, le bouton est un lien de navigation. */ href?: string; tone?: "primary" | "soft" | "ghost" | "gold" | "danger" | "white" | "line"; size?: "lg" | "md" | "sm"; full?: boolean };

export function Btn({ tone = "primary", size = "lg", full, className, children, href, ...rest }: BtnProps) {
  const cls = cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100",
        size === "lg" && "h-[52px] px-6 text-[16px]",
        size === "md" && "h-11 px-5 text-[15px]",
        size === "sm" && "h-9 px-4 text-[14px]",
        full && "w-full",
        tone === "primary" && "bg-brand-500 text-white shadow-[0_8px_20px_-8px_rgb(128_85_199/0.7)] hover:bg-brand-600",
        tone === "soft" && "bg-brand-50 text-brand-700 hover:bg-brand-100",
        tone === "ghost" && "text-brand-700 hover:bg-brand-50",
        tone === "line" && "border border-line bg-white text-ink hover:bg-mist",
        tone === "white" && "bg-white text-brand-700",
        tone === "gold" && "bg-gold-400 text-brand-900 hover:bg-gold-500",
        tone === "danger" && "bg-danger-50 text-danger hover:bg-danger/15",
        className,
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button {...rest} className={cls}>{children}</button>;
}

export function IconBtn({ label, className, children, href, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; href?: string }) {
  const cls = cx("relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink transition active:scale-90 hover:bg-brand-50", className);
  if (href) return <Link href={href} aria-label={label} className={cls}>{children}</Link>;
  return <button {...rest} aria-label={label} className={cls}>{children}</button>;
}

export function Field({ label, hint, error, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[14px] font-medium text-ink">{label}</span>
      <input
        {...rest}
        className={cx("h-[52px] w-full rounded-2xl border bg-white px-4 text-[16px] text-ink outline-none transition placeholder:text-faint focus:border-brand-500 focus:ring-4 focus:ring-brand-100", error ? "border-danger" : "border-line")}
      />
      {error ? <span className="mt-1.5 block text-[13px] text-danger">{error}</span> : hint ? <span className="mt-1.5 block text-[13px] text-muted">{hint}</span> : null}
    </label>
  );
}

/** `grow` : la zone s'agrandit avec le texte au lieu de le cacher derrière une barre de défilement. */
export function Area({ label, className, wrap, grow, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; wrap?: string; grow?: boolean }) {
  const used = typeof rest.value === "string" ? rest.value.length : 0;
  const limit = rest.maxLength;
  const box = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const t = box.current;
    if (!grow || !t) return;
    t.style.minHeight = "0px";
    t.style.minHeight = `${t.scrollHeight}px`;
  }, [grow, rest.value, className]);
  return (
    <label className={cx("block", wrap)}>
      {label && <span className="mb-1.5 block text-[14px] font-medium text-ink">{label}</span>}
      <textarea ref={box} {...rest} className={cx("w-full resize-none rounded-2xl border border-line bg-white p-4 text-[16px] leading-relaxed text-ink outline-none transition placeholder:text-faint focus:border-brand-500 focus:ring-4 focus:ring-brand-100", className)} />
      {/* Le compteur n'apparaît qu'à l'approche de la limite. */}
      {!!limit && used >= limit * 0.8 && <span aria-live="polite" className={cx("mt-1 block text-right text-[12.5px] tabular-nums", used >= limit ? "font-semibold text-danger" : "text-muted")}>{used} / {limit}</span>}
    </label>
  );
}

export function Pick({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[14px] font-medium text-ink">{label}</span>
      <span className="relative block">
        <select value={value} onChange={(e) => onChange(e.target.value)} className={cx("h-[52px] w-full appearance-none rounded-2xl border border-line bg-white px-4 pr-10 text-[16px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100", value ? "text-ink" : "text-faint")}>
          <option value="">{placeholder ?? "Choisir"}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <CaretRight size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-muted" />
      </span>
    </label>
  );
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cx("inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[14.5px] font-medium transition active:scale-95", active ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-ink hover:border-brand-300", className)}>
      {children}
    </button>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx("relative h-[30px] w-[52px] shrink-0 rounded-full transition-colors", on ? "bg-brand-500" : "bg-line")}>
      <span className={cx("absolute top-[3px] h-6 w-6 rounded-full bg-white shadow transition-all", on ? "left-[25px]" : "left-[3px]")} />
    </button>
  );
}

type SegIcon = (p: { size?: number; weight?: "regular" | "fill" }) => ReactNode;

export function Segmented<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: string; badge?: number; Icon?: SegIcon }[] }) {
  const at = Math.max(0, items.findIndex((it) => it.key === value));
  return (
    <div role="tablist" className="relative flex rounded-full bg-brand-50 p-1 ring-1 ring-inset ring-brand-100">
      {/* La pastille glisse sous l'onglet choisi. */}
      <span aria-hidden className="pointer-events-none absolute inset-y-1 left-1 rounded-full bg-brand-500 shadow-[0_6px_14px_-6px_rgba(128,85,199,0.9)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none" style={{ width: `calc((100% - 8px) / ${items.length})`, transform: `translateX(${at * 100}%)` }} />
      {items.map((it) => {
        const on = value === it.key;
        return (
          <button key={it.key} role="tab" aria-selected={on} onClick={() => onChange(it.key)} className={cx("relative flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full text-[14.5px] font-semibold transition-colors duration-200 active:scale-[0.97]", on ? "text-white" : "text-brand-800/65")}>
            {it.Icon && <it.Icon size={18} weight={on ? "fill" : "regular"} />}
            <span className="truncate">{it.label}</span>
            {!!it.badge && <span className={cx("inline-grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1 text-[11px] font-bold transition-colors", on ? "bg-white text-brand-700" : "bg-brand-500 text-white")}>{it.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Structure d'écran ---------- */

export function Header({ title, back = true, right, sub, onBack, flat }: { title?: ReactNode; back?: boolean; right?: ReactNode; sub?: ReactNode; onBack?: () => void; flat?: boolean }) {
  const router = useRouter();
  return (
    <header className={cx("sticky top-0 z-20 bg-white/92 backdrop-blur-md", !flat && "border-b border-line/70")}>
      <div className="flex h-14 items-center gap-1 px-2">
        {back && (
          <IconBtn label="Retour" onClick={() => (onBack ? onBack() : window.history.length > 1 ? router.back() : router.push("/accueil"))}>
            <ArrowLeft size={22} />
          </IconBtn>
        )}
        <h1 className={cx("min-w-0 flex-1 truncate font-display text-[19px] font-semibold", !back && "pl-3")}>{title}</h1>
        {right}
      </div>
      {sub}
    </header>
  );
}

export function Sheet({ open, onClose, title, children, tall }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; tall?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const panel = useRef<HTMLDivElement>(null);
  // À l'ouverture, le focus entre dans la feuille ; à la fermeture, il revient d'où il venait.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus();
    return () => before?.focus?.();
  }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal aria-label={typeof title === "string" ? title : undefined}>
      <button aria-label="Fermer" onClick={onClose} className="absolute inset-0 animate-fade bg-brand-900/45" />
      <div ref={panel} tabIndex={-1} className={cx("relative flex animate-rise flex-col rounded-t-[28px] bg-white shadow-float outline-none", tall ? "h-[88%]" : "max-h-[88%]")}>
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line" />
        <div className="flex shrink-0 items-center gap-2 px-5 pb-2 pt-3">
          <h2 className="flex-1 font-display text-[20px] font-semibold">{title}</h2>
          <IconBtn label="Fermer" onClick={onClose} className="-mr-2 bg-mist"><X size={18} /></IconBtn>
        </div>
        <div className="app-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-6 safe-b">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-500">{icon}</div>
      <h3 className="font-display text-[19px] font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-[30ch] text-[15px] leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Row({ icon, title, sub, right, onClick, href, danger }: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode; onClick?: () => void; href?: string; danger?: boolean }) {
  const tap = !!onClick || !!href;
  const cls = cx("flex w-full items-center gap-3.5 px-4 py-3.5 text-left", tap && "transition active:bg-brand-50");
  const body = (
    <>
      {icon && <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full", danger ? "bg-danger-50 text-danger" : "bg-brand-50 text-brand-600")}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cx("block text-[16px] font-medium", danger && "text-danger")}>{title}</span>
        {sub && <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{sub}</span>}
      </span>
      {right ?? (tap && <CaretRight size={18} className="shrink-0 text-faint" />)}
    </>
  );
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  return onClick ? <button onClick={onClick} className={cls}>{body}</button> : <div className={cls}>{body}</div>;
}

/** Écran affiché quand un lien pointe vers un contenu qui n'existe pas ou plus. */
export function Missing({ title, text }: { title: string; text: string }) {
  const router = useRouter();
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header />
      <div className="grid flex-1 place-items-center">
        <Empty icon={<X size={28} />} title={title} text={text} action={<Btn size="md" onClick={() => (window.history.length > 1 ? router.back() : router.push("/accueil"))}>Retour</Btn>} />
      </div>
    </div>
  );
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx("overflow-hidden rounded-[22px] bg-white shadow-soft", className)}>{children}</div>
);

/* ---------- Audio (enregistrement au micro et lecture) ---------- */

const BARS = [0.5, 0.9, 0.6, 1, 0.4, 0.8, 0.55, 0.95, 0.7, 0.45, 0.85, 0.6, 1, 0.5, 0.75, 0.9, 0.4, 0.65, 0.95, 0.55, 0.8, 0.45, 0.7, 0.9, 0.5, 0.6, 0.85, 0.4];

/** Un seul audio joue à la fois : en lancer un met l'autre en pause. */
let current: HTMLAudioElement | null = null;

/** Sans `src` (audio publié avant l'enregistrement réel), la lecture est seulement figurée. */
export function AudioPlayer({ sec, src, tone = "brand" }: { sec: number; src?: string; tone?: "brand" | "white" }) {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [length, setLength] = useState(sec);
  const el = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!src) return;
    const a = new Audio();
    a.preload = "metadata";
    a.src = src;
    el.current = a;
    // Un enregistrement fait dans le navigateur n'annonce pas toujours sa durée : celle mesurée à l'enregistrement fait foi.
    const meta = () => { if (!(sec > 0) && Number.isFinite(a.duration) && a.duration > 0) setLength(a.duration); };
    const time = () => { if (a.currentTime > 0) setPos(a.currentTime); };
    const stop = () => setPlaying(false);
    const end = () => { setPlaying(false); setPos(0); a.currentTime = 0; };
    a.addEventListener("loadedmetadata", meta);
    a.addEventListener("timeupdate", time);
    a.addEventListener("pause", stop);
    a.addEventListener("ended", end);
    return () => { a.pause(); if (current === a) current = null; a.removeEventListener("loadedmetadata", meta); a.removeEventListener("timeupdate", time); a.removeEventListener("pause", stop); a.removeEventListener("ended", end); el.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);
  // Pendant l'écoute, le compteur avance tous les dixièmes de seconde, même si le lecteur tarde à donner sa position.
  useEffect(() => {
    if (!playing) return;
    const a = el.current;
    const from = Date.now() - pos * 1000;
    const t = setInterval(() => setPos(a && a.currentTime > 0 ? a.currentTime : Math.min(length, (Date.now() - from) / 1000)), a ? 100 : 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, src, length]);
  useEffect(() => {
    if (!src && pos >= length) { setPlaying(false); setPos(0); }
  }, [pos, length, src]);
  const toggle = () => {
    const a = el.current;
    if (!a) return setPlaying(!playing);
    if (playing) return a.pause();
    if (current && current !== a) current.pause();
    current = a;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = el.current;
    if (!a) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * length;
    setPos(a.currentTime);
  };
  const done = Math.min(1, pos / Math.max(length, 0.1));
  return (
    <div className={cx("flex items-center gap-3 rounded-2xl p-3", tone === "brand" ? "bg-brand-50" : "bg-white/15")}>
      <button onClick={toggle} aria-label={playing ? "Mettre en pause" : "Écouter"} className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-full transition active:scale-90", tone === "brand" ? "bg-brand-500 text-white" : "bg-white text-brand-600")}>
        {playing ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
      </button>
      <div className={cx("flex h-8 flex-1 items-center gap-[3px]", src && "cursor-pointer")} aria-hidden onClick={seek}>
        {BARS.map((b, i) => (
          <span key={i} className={cx("w-[3px] flex-1 rounded-full transition-colors", i / BARS.length < done ? (tone === "brand" ? "bg-brand-500" : "bg-white") : tone === "brand" ? "bg-brand-200" : "bg-white/40")} style={{ height: `${b * 100}%` }} />
        ))}
      </div>
      <span className={cx("w-9 shrink-0 text-right text-[13px] font-medium tabular-nums", tone === "brand" ? "text-brand-700" : "text-white")}>{mmss(playing || pos ? pos : length)}</span>
    </div>
  );
}

/** Enregistre la voix avec le micro de l'appareil. `onDone(0)` signale que l'enregistrement a été retiré. */
export function Recorder({ onDone, max = 120 }: { onDone: (sec: number, audio?: string) => void; max?: number }) {
  const [state, setState] = useState<"idle" | "asking" | "rec" | "done">("idle");
  const [sec, setSec] = useState(0);
  const [clip, setClip] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const started = useRef(0);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const stop = () => { if (rec.current?.state === "recording") rec.current.stop(); };
  useEffect(() => {
    if (state !== "rec") return;
    const t = setInterval(() => {
      const n = Math.floor((Date.now() - started.current) / 1000);
      setSec(n);
      if (n >= max) stop();
    }, 250);
    return () => clearInterval(t);
  }, [state, max]);
  useEffect(() => () => { const r = rec.current; if (r) { r.onstop = null; if (r.state === "recording") r.stop(); r.stream.getTracks().forEach((t) => t.stop()); } }, []);
  const start = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setError("Ce navigateur ne permet pas d'enregistrer la voix.");
    setState("asking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream, { audioBitsPerSecond: AUDIO.bitsPerSecond });
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const length = Math.max(1, Math.round((Date.now() - started.current) / 1000));
        const reader = new FileReader();
        reader.onload = () => { const url = String(reader.result); setSec(length); setClip(url); setState("done"); done.current(length, url); };
        reader.readAsDataURL(new Blob(chunks, { type: r.mimeType || "audio/webm" }));
      };
      rec.current = r;
      started.current = Date.now();
      setSec(0);
      r.start();
      setState("rec");
    } catch {
      setState("idle");
      setError("Le micro n'est pas accessible. Autorisez-le dans votre navigateur, puis réessayez.");
    }
  };
  if (state === "done") {
    return (
      <div>
        <AudioPlayer sec={Math.max(sec, 1)} src={clip} />
        <button onClick={() => { setSec(0); setClip(""); setState("idle"); onDone(0); }} className="mt-2 text-[14px] font-medium text-brand-600">Recommencer l'enregistrement</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center rounded-2xl bg-brand-50 px-4 py-6">
      <div className="flex h-10 items-center gap-[3px]" aria-hidden>
        {BARS.slice(0, 22).map((b, i) => (
          <span key={i} className="w-[3px] origin-center rounded-full bg-brand-400" style={{ height: `${b * 100}%`, animation: state === "rec" ? `wave ${0.5 + (i % 5) * 0.12}s ease-in-out ${i * 0.04}s infinite` : "none", transform: state === "rec" ? undefined : "scaleY(0.25)" }} />
        ))}
      </div>
      <div className="mt-2 font-display text-[26px] font-semibold tabular-nums text-brand-800">{mmss(sec)}</div>
      <button
        onClick={() => (state === "rec" ? stop() : state === "idle" && start())}
        disabled={state === "asking"}
        className="relative mt-3 grid h-16 w-16 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90 disabled:opacity-60"
        aria-label={state === "rec" ? "Arrêter l'enregistrement" : "Commencer l'enregistrement"}
      >
        {state === "rec" && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand-400" />}
        <span className={cx("relative bg-white transition-all", state === "rec" ? "h-5 w-5 rounded-[5px]" : "h-6 w-6 rounded-full")} />
      </button>
      {error ? <p role="alert" className="mt-3 text-center text-[13.5px] leading-snug text-danger">{error}</p>
        : <p className="mt-3 text-[13.5px] text-muted">{state === "rec" ? "Enregistrement en cours. Touchez pour arrêter." : state === "asking" ? "Autorisez le micro pour commencer." : `Touchez pour enregistrer, ${duration(max)} maximum`}</p>}
    </div>
  );
}

/** Ce qui me relie à un membre dans la messagerie : un Match, une amitié, ou les deux. */
export type ChatLink = { match: boolean; friend: boolean };

/** Étiquettes « Match » et « Ami » d'une conversation. Le violet est réservé au Match, le gris à l'amitié. */
export function LinkTags({ match, friend, className }: ChatLink & { className?: string }) {
  if (!match && !friend) return null;
  return (
    <span className={cx("flex shrink-0 items-center gap-1", className)}>
      {match && <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-1.5 py-px text-[11.5px] font-semibold leading-[1.45] text-brand-700"><Heart size={11} weight="fill" aria-hidden />Match</span>}
      {friend && <span className="inline-flex items-center gap-1 rounded-full bg-mist px-1.5 py-px text-[11.5px] font-semibold leading-[1.45] text-muted ring-1 ring-inset ring-line"><UsersThree size={12} weight="fill" aria-hidden />Ami</span>}
    </span>
  );
}

/** Pastille posée sur la photo : un cœur violet pour un Match, des personnes grises pour un ami. Le Match l'emporte. */
export function LinkBadge({ match, friend, size = 20 }: ChatLink & { size?: number }) {
  if (!match && !friend) return null;
  return (
    <span aria-hidden style={{ width: size, height: size }} className={cx("absolute -left-0.5 -top-0.5 grid place-items-center rounded-full ring-2 ring-white", match ? "bg-brand-500 text-white" : "bg-muted text-white")}>
      {match ? <Heart size={size * 0.56} weight="fill" /> : <UsersThree size={size * 0.62} weight="fill" />}
    </span>
  );
}
