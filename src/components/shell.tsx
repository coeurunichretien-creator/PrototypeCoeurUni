"use client";

import { ArrowCounterClockwise, CalendarHeart, ChatCircleDots, CheckCircle, Crown, HandsPraying, Heart, HouseSimple, Info, UserCircle, UserPlus, Warning } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { byId } from "@/lib/data";
import { isPremium, useStore, wantsDating } from "@/lib/store";
import { cx } from "@/lib/utils";
import { Btn, Portrait, UnionMark, Wordmark } from "./ui";

const PUBLIC = ["/bienvenue", "/connexion", "/inscription", "/mot-de-passe-oublie"];
const TABS = [
  { href: "/accueil", label: "Accueil", Icon: HouseSimple },
  { href: "/rencontres", label: "Rencontres", Icon: Heart },
  { href: "/evenements", label: "Événements", Icon: CalendarHeart },
  { href: "/messages", label: "Messages", Icon: ChatCircleDots },
  { href: "/moi", label: "Moi", Icon: UserCircle },
];

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

function Splash() {
  return (
    <div className="grid h-full place-items-center bg-brand-500">
      <div className="flex flex-col items-center gap-4">
        <UnionMark size={92} tone="white" />
        <span className="font-display text-[30px] font-bold text-white">CoeurUni</span>
      </div>
    </div>
  );
}

function TabBar() {
  const path = usePathname();
  const me = useStore((s) => s.me);
  const unread = useStore((s) => Object.values(s.unread).reduce((a, b) => a + b, 0));
  const newLikes = useStore((s) => (wantsDating(s.me) ? s.likedMe.filter((id) => !s.seenLikes.includes(id)).length : 0));
  return (
    <nav className="shrink-0 border-t border-line bg-white safe-b" aria-label="Navigation principale">
      <ul className="flex px-1 pt-1.5">
        {TABS.map(({ href, label, Icon }) => {
          const active = path.startsWith(href);
          const badge = href === "/messages" ? unread : href === "/rencontres" ? newLikes : 0;
          return (
            <li key={href} className="flex-1">
              <Link href={href} aria-current={active ? "page" : undefined} className="flex flex-col items-center gap-0.5 py-1 transition active:scale-95">
                <span className={cx("relative grid h-8 w-14 place-items-center rounded-full transition-colors", active && !(href === "/moi" && me) && "bg-brand-100")}>
                  {href === "/moi" && me
                    ? <Portrait who={me} size={30} className={cx("transition-shadow", active && "ring-2 ring-brand-500")} />
                    : <Icon size={24} weight={active ? "fill" : "regular"} className={active ? "text-brand-600" : "text-muted"} />}
                  {badge > 0 && <span aria-label={href === "/messages" ? `${badge} messages non lus` : `${badge} nouveaux likes`} className="absolute right-1.5 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">{badge}</span>}
                </span>
                <span className={cx("text-[11.5px]", active ? "font-semibold text-brand-700" : "font-medium text-muted")}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Banner() {
  const banner = useStore((s) => s.banner);
  const clear = useStore((s) => s.clearBanner);
  const router = useRouter();
  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(clear, 4500);
    return () => clearTimeout(t);
  }, [banner, clear]);
  if (!banner) return null;
  const actor = banner.actorId ? byId(banner.actorId) : null;
  return (
    <button key={banner.id} onClick={() => { clear(); router.push(banner.href); }} className="fixed inset-x-3 top-3 z-[70] flex animate-drop items-center gap-3 rounded-[20px] bg-white p-3 text-left shadow-float ring-1 ring-line">
      {actor ? <Portrait who={actor} size={42} /> : <UnionMark size={42} />}
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold">{banner.title}</span>
        <span className="block truncate text-[14px] text-muted">{banner.text}</span>
      </span>
      <span className="text-[12px] text-faint">maintenant</span>
    </button>
  );
}

function Toast() {
  const toast = useStore((s) => s.toast);
  const clear = useStore((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 2600);
    return () => clearTimeout(t);
  }, [toast, clear]);
  if (!toast) return null;
  const Icon = toast.tone === "warn" ? Warning : toast.tone === "info" ? Info : CheckCircle;
  return (
    <div key={toast.id} role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex justify-center px-6">
      <div className="flex animate-pop items-center gap-2 rounded-full bg-brand-900 px-4 py-3 text-[14.5px] font-medium text-white shadow-float">
        <Icon size={18} weight="fill" className={toast.tone === "warn" ? "text-[#ffab9d]" : "text-brand-300"} />
        {toast.text}
      </div>
    </div>
  );
}

function MatchReveal() {
  const id = useStore((s) => s.matchReveal);
  const me = useStore((s) => s.me);
  const close = useStore((s) => s.closeMatchReveal);
  const router = useRouter();
  const m = id ? byId(id) : null;
  if (!m || !me) return null;
  return (
    <div className="fixed inset-0 z-[90] flex animate-fade flex-col items-center justify-center bg-brand-600 px-7 text-center text-white" role="dialog" aria-modal>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute left-1/2 top-[22%] h-[420px] w-[420px] -translate-x-1/2 rounded-full border-[44px] border-white/[0.06]" />
        <div className="absolute left-1/2 top-[30%] h-[620px] w-[620px] -translate-x-1/2 rounded-full border-[44px] border-white/[0.04]" />
      </div>
      <div className="relative flex items-center justify-center">
        <span className="union-left rounded-full ring-4 ring-white"><Portrait who={me} size={124} /></span>
        <span className="union-right rounded-full ring-4 ring-white"><Portrait who={m} size={124} /></span>
      </div>
      <h2 className="relative mt-9 animate-pop font-display text-[40px] font-bold leading-none [animation-delay:0.5s]">C'est un Match</h2>
      <p className="relative mt-3 max-w-[26ch] text-[17px] text-white/85">{m.firstName} et vous avez un intérêt réciproque. Faites le premier pas.</p>
      <p className="relative mt-7 font-verse text-[20px] italic leading-snug text-white/90">« Deux valent mieux qu'un. »</p>
      <p className="relative mt-1 text-[13px] text-white/60">Ecclésiaste 4, 9</p>
      <div className="relative mt-9 flex w-full flex-col gap-2.5">
        <Btn tone="white" full onClick={() => { close(); router.push(`/messages/${m.id}`); }}>Écrire à {m.firstName}</Btn>
        <button onClick={close} className="h-12 rounded-full text-[16px] font-semibold text-white/90 transition active:scale-95">Continuer à découvrir</button>
      </div>
    </div>
  );
}

function Ticker() {
  const path = usePathname();
  const tick = useStore((s) => s.tick);
  const ref = useRef<string | null>(null);
  ref.current = path.startsWith("/messages/") ? decodeURIComponent(path.split("/")[2]) : null;
  useEffect(() => {
    const t = setInterval(() => tick(ref.current), 1000);
    return () => clearInterval(t);
  }, [tick]);
  return null;
}

function DemoPanel() {
  const s = useStore();
  const router = useRouter();
  const hydrated = useHydrated();
  const ready = hydrated && s.loggedIn && !!s.me;
  const premium = hydrated && isPremium(s);
  const tools = [
    { Icon: Heart, label: "Recevoir un like", run: () => s.demoIncomingLike() },
    { Icon: UserPlus, label: "Valider un filleul", run: () => { s.addReferral(); s.say("Un filleul a rejoint CoeurUni avec votre code"); } },
    { Icon: Crown, label: premium ? "Repasser en gratuit" : "Activer Premium", run: () => { useStore.setState({ premiumUntil: premium ? 0 : Date.now() + 30 * 864e5, premiumPlan: premium ? "" : "m1", autoRenew: !premium }); s.say(premium ? "Compte repassé en offre gratuite" : "Premium activé pour la démo"); } },
    ...(premium ? [{ Icon: Crown, label: "Simuler l'échéance Premium", run: () => useStore.setState({ premiumUntil: Date.now() - 1000 }) }] : []),
    { Icon: HandsPraying, label: "Vider mes quotas de likes", run: () => { useStore.setState({ likeDay: new Date().toDateString(), likeCount: 10 }); s.say("Quota de likes du jour atteint", "info"); } },
  ];
  return (
    <aside className="hidden w-[300px] shrink-0 flex-col gap-4 self-center lg:flex">
      <div className="rounded-[24px] bg-white/70 p-5 ring-1 ring-brand-200/70">
        <h2 className="font-display text-[17px] font-semibold text-brand-900">Outils de démonstration</h2>
        <p className="mt-1 text-[14px] leading-relaxed text-muted">Déclenchez ce que ferait le serveur, pour montrer chaque parcours sans attendre.</p>
        <div className="mt-4 flex flex-col gap-2">
          {tools.map(({ Icon, label, run }) => (
            <button key={label} disabled={!ready} onClick={run} className="flex h-11 items-center gap-3 rounded-full bg-white px-4 text-left text-[14.5px] font-medium text-ink ring-1 ring-line transition hover:ring-brand-300 active:scale-[0.98] disabled:opacity-40">
              <Icon size={18} className="text-brand-500" /> {label}
            </button>
          ))}
        </div>
        {!ready && <p className="mt-3 text-[13px] text-muted">Disponibles une fois connecté.</p>}
      </div>
      <button onClick={() => { try { window.localStorage.removeItem("coeuruni-presentation-vue"); } catch {} s.resetAll(); router.push("/bienvenue"); }} className="flex h-11 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold text-brand-700 ring-1 ring-brand-300 transition hover:bg-white/60 active:scale-[0.98]">
        <ArrowCounterClockwise size={17} /> Réinitialiser le prototype
      </button>
    </aside>
  );
}

function Intro() {
  return (
    <aside className="hidden w-[300px] shrink-0 self-center xl:block">
      <Wordmark />
      <p className="mt-6 font-display text-[34px] font-semibold leading-[1.08] text-brand-900">Une même foi, une communauté, et pour certains un chemin vers le mariage.</p>
      <p className="mt-5 text-[15px] leading-relaxed text-muted">Prototype interactif de la version 1. Les membres, messages et paiements sont fictifs, et tout ce que vous faites est enregistré dans ce navigateur.</p>
      <ul className="mt-6 space-y-2.5 text-[14.5px] text-ink">
        {["Communauté : fil, stories, amis", "Prières : intentions, soutiens, remerciements", "Foi : pensée du jour, quiz, vidéos", "Événements chrétiens et billetterie", "Rencontres, Matchs, messages écrits et vocaux", "Premium, mises en avant, parrainage, certification"].map((t) => (
          <li key={t} className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" />{t}</li>
        ))}
      </ul>
    </aside>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const path = usePathname();
  const router = useRouter();
  const loggedIn = useStore((s) => s.loggedIn);
  const hasMe = useStore((s) => !!s.me);
  const verified = useStore((s) => !!s.account?.verified);
  const refreshTime = useStore((s) => s.refreshTime);
  const scroller = useRef<HTMLDivElement>(null);

  const isPublic = PUBLIC.includes(path);
  const target = !hydrated ? null
    : !loggedIn ? (isPublic ? null : "/bienvenue")
    : !verified ? (path === "/verification-email" ? null : "/verification-email")
    : !hasMe ? (path === "/creation-profil" ? null : "/creation-profil")
    : isPublic || path === "/" || path === "/verification-email" || path === "/creation-profil" ? "/accueil" : null;

  useEffect(() => { if (target && target !== path) router.replace(target); }, [target, path, router]);
  useEffect(() => { if (hydrated) refreshTime(); }, [hydrated, refreshTime]);
  // Un retour en arrière retrouve la position de lecture ; une nouvelle page s'ouvre en haut.
  const positions = useRef<Record<string, number>>({});
  const goingBack = useRef(false);
  useEffect(() => {
    const onPop = () => { goingBack.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const y = goingBack.current ? positions.current[path] ?? 0 : 0;
    goingBack.current = false;
    el.scrollTo(0, y);
    const raf = requestAnimationFrame(() => el.scrollTo(0, y));
    return () => cancelAnimationFrame(raf);
  }, [path]);

  const showTabs = TABS.some((t) => t.href === path);
  const ready = hydrated && !target;

  return (
    <div className="flex h-full items-stretch justify-center gap-10 sm:items-center sm:p-5 xl:gap-14">
      <Intro />
      <div className="relative h-full w-full overflow-hidden bg-white sm:h-[min(860px,calc(100dvh-40px))] sm:w-[400px] sm:shrink-0 sm:rounded-[46px] sm:shadow-[0_40px_80px_-30px_rgb(61_36_105/0.55)] sm:ring-[10px] sm:ring-brand-900" style={{ transform: "translateZ(0)" }}>
        {!ready ? <Splash /> : (
          <div className="flex h-full flex-col">
            <div ref={scroller} id="app-scroll" onScroll={(e) => { positions.current[path] = e.currentTarget.scrollTop; }} className="app-scroll relative min-h-0 flex-1 overflow-y-auto bg-mist">{children}</div>
            {showTabs && <TabBar />}
            <Banner />
            <Toast />
            <MatchReveal />
            <Ticker />
          </div>
        )}
      </div>
      <DemoPanel />
    </div>
  );
}
