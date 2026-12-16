"use client";

import { Bell, BookOpenText, CaretRight, Cross, HandsPraying, Newspaper, ImageSquare, Microphone, Plus, Trophy, UsersThree, YoutubeLogo } from "@phosphor-icons/react";
import { ProfileNudge } from "@/components/completion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FriendChip, PostCard, PrayerCard, PrayerPremiumHint, VideoThumb, byFeaturedPrayer } from "@/components/shared";
import { Btn, IconBtn, Portrait, Segmented, Wordmark, useWho } from "@/components/ui";
import { FICHES, FICHE_LABEL, FicheType, MEMBERS, QUIZZES, VIDEOS, confessionOf, todayThought } from "@/lib/data";
import { isFeatured, priceLabel } from "@/lib/events";
import { liveStories, useStore } from "@/lib/store";
import { cx, eventDate } from "@/lib/utils";

type Vue = "fil" | "foi" | "prieres";

function StoryBubble({ authorId, seen }: { authorId: string; seen: boolean }) {
  const who = useWho(authorId);
  if (!who) return null;
  return (
    <Link href={`/story/${authorId}`} className="flex w-[70px] shrink-0 flex-col items-center gap-1.5 transition active:scale-95">
      <Portrait who={who} size={58} ring={seen ? "seen" : "story"} />
      <span className="w-full truncate text-center text-[12.5px] font-medium">{authorId === "me" ? "Votre story" : who.firstName}</span>
    </Link>
  );
}

function Stories() {
  const stories = useStore((s) => s.stories);
  const blocked = useStore((s) => s.blocked);
  const hidden = useStore((s) => s.hidden);
  const me = useStore((s) => s.me);
  const live = liveStories(stories).filter((s) => !blocked.includes(s.authorId) && !hidden.includes(s.id));
  const authors = [...new Set(live.map((s) => s.authorId))].sort((a, b) => (a === "me" ? -1 : b === "me" ? 1 : 0));
  const mine = authors.includes("me");
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1 pt-4">
      {(
        <Link href="/story/nouvelle" aria-label="Ajouter une story" className="flex w-[70px] shrink-0 flex-col items-center gap-1.5 transition active:scale-95">
          <span className="relative p-[4.5px]">
            <Portrait who={me} size={58} />
            <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white ring-[3px] ring-mist"><Plus size={13} weight="bold" /></span>
          </span>
          <span className="text-[12.5px] font-medium">{mine ? "Ajouter" : "Ma story"}</span>
        </Link>
      )}
      {authors.map((a) => <StoryBubble key={a} authorId={a} seen={live.filter((s) => s.authorId === a).every((s) => s.seen)} />)}
    </div>
  );
}

/** Membres que l'on ne compte pas encore parmi ses amis, proposés au milieu du fil. */
function Discover() {
  const friends = useStore((s) => s.friends);
  const blocked = useStore((s) => s.blocked);
  const people = MEMBERS.filter((m) => friends[m.id] !== "friend" && !blocked.includes(m.id)).slice(0, 8);
  if (people.length === 0) return null;
  return (
    <section aria-label="Membres à découvrir" className="rounded-[22px] bg-white py-4 shadow-soft">
      <div className="flex items-center justify-between px-4">
        <h2 className="font-display text-[17px] font-semibold">Membres à découvrir</h2>
        <Link href="/communaute" className="text-[14px] font-semibold text-brand-600">Voir tout</Link>
      </div>
      <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-4">
        {people.map((m) => (
          <div key={m.id} className="flex w-[142px] shrink-0 flex-col items-center rounded-[18px] border border-line px-2.5 pb-3 pt-3.5 text-center">
            <Link href={`/membre/${m.id}`} className="flex w-full flex-col items-center">
              <Portrait who={m} size={64} />
              <span className="mt-2 w-full truncate text-[14.5px] font-semibold">{m.firstName} {m.lastName}</span>
              <span className="w-full truncate text-[12.5px] text-muted">{m.city}, {confessionOf(m).toLowerCase()}</span>
            </Link>
            <FriendChip memberId={m.id} className="mt-1" />
          </div>
        ))}
      </div>
    </section>
  );
}

function Fil() {
  const posts = useStore((s) => s.posts);
  const me = useStore((s) => s.me);
  // Un événement mis à la une par son organisateur passe avant le prochain par date.
  const event = useStore((s) => s.events.find((e) => isFeatured(e)) ?? s.events.filter((e) => !e.pending && e.at > Date.now()).sort((a, b) => a.at - b.at)[0]);
  return (
    <>
      <Stories />
      <div className="space-y-3 px-3 pb-6 pt-3">
        <ProfileNudge />
        <div className="rounded-[22px] bg-white p-3 shadow-soft">
          <Link href="/publier" className="flex items-center gap-3">
            <Portrait who={me} size={42} />
            <span className="flex h-11 flex-1 items-center rounded-full bg-mist px-4 text-[15.5px] text-muted">Partagez un témoignage…</span>
          </Link>
          <div className="mt-2.5 flex border-t border-line/70 pt-2">
            {[["photo", "Photo", ImageSquare], ["audio", "Audio", Microphone], ["video", "Vidéo", YoutubeLogo]].map(([k, label, Icon]) => {
              const I = Icon as typeof ImageSquare;
              return <Link key={k as string} href={`/publier?type=${k}`} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-semibold text-brand-700 active:bg-brand-50"><I size={18} />{label as string}</Link>;
            })}
          </div>
        </div>
        {posts.map((p, i) => (
          <div key={p.id} className="space-y-3">
            <PostCard post={p} />
            {i === Math.min(3, posts.length - 1) && <Discover />}
            {i === 1 && event && (
              <Link href={`/evenements/${event.id}`} className="flex items-center gap-3 rounded-[22px] bg-brand-600 p-3 text-white shadow-soft transition active:scale-[0.99]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={event.image} alt="" className="h-[72px] w-[72px] rounded-2xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-medium text-white/75">{isFeatured(event) ? "À la une" : "Prochain événement"}, {eventDate(event.at).full}</span>
                  <span className="mt-0.5 line-clamp-2 block font-display text-[16.5px] font-semibold leading-tight">{event.title}</span>
                  <span className="mt-0.5 block text-[13px] text-white/75">{event.city}, {priceLabel(event).toLowerCase()}</span>
                </span>
                <CaretRight size={20} className="shrink-0 text-white/70" />
              </Link>
            )}
          </div>
        ))}
        <p className="py-4 text-center text-[13.5px] text-faint">Vous êtes à jour. Revenez plus tard pour d'autres nouvelles.</p>
      </div>
    </>
  );
}

function Foi() {
  const quiz = useStore((s) => s.quiz);
  const t = todayThought();
  const done = QUIZZES.filter((q) => quiz[q.id]).length;
  return (
    <div className="space-y-7 pb-8 pt-4">
      <Link href="/foi/pensee" className="relative mx-3 block overflow-hidden rounded-[26px] bg-brand-600 p-6 text-white shadow-soft transition active:scale-[0.99]">
        <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border-[26px] border-white/[0.07]" aria-hidden />
        <span className="pointer-events-none absolute -right-2 -top-24 h-52 w-52 rounded-full border-[26px] border-white/[0.05]" aria-hidden />
        <span className="relative text-[13.5px] font-medium text-white/75">Pensée du jour, {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
        <p className="relative mt-3 font-verse text-[25px] italic leading-[1.22]">« {t.verse} »</p>
        <span className="relative mt-4 flex items-center justify-between text-[14.5px]"><span className="font-semibold">{t.ref}</span><span className="flex items-center gap-1 font-medium text-white/85">Lire la méditation <CaretRight size={15} /></span></span>
      </Link>

      <Link href="/quiz" className="mx-3 flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-soft transition active:scale-[0.99]">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Trophy size={28} weight="duotone" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17.5px] font-semibold">Quiz bibliques</span>
          <span className="block text-[14px] text-muted">{done === 0 ? "3 niveaux, corrections expliquées" : `${done} quiz sur ${QUIZZES.length} terminés`}</span>
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-brand-100"><span className="block h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(done / QUIZZES.length) * 100}%` }} /></span>
        </span>
        <CaretRight size={20} className="text-faint" />
      </Link>

      {(Object.keys(FICHE_LABEL) as FicheType[]).map((type) => (
        <section key={type}>
          <h2 className="px-4 font-display text-[19px] font-semibold">{FICHE_LABEL[type].title}</h2>
          <div className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-3 pb-1">
            {FICHES.filter((f) => f.type === type).map((f) => (
              <Link key={f.id} href={`/foi/${f.id}`} className="relative h-[210px] w-[158px] shrink-0 snap-start overflow-hidden rounded-[22px] bg-brand-900 shadow-soft transition active:scale-95">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image} alt="" className="h-full w-full object-cover opacity-80" />
                <span className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/30 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 text-white">
                  <span className="block font-display text-[16.5px] font-semibold leading-tight">{f.title}</span>
                  <span className="mt-1 block text-[12.5px] text-white/75">{f.ref}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="px-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-[19px] font-semibold">Vidéos</h2>
          <Link href="/videos" className="-my-2 py-2 text-[14.5px] font-semibold text-brand-600">Tout voir</Link>
        </div>
        <div className="mt-3 space-y-3">
          {VIDEOS.filter((v) => !v.sponsored).slice(0, 2).map((v) => (
            <div key={v.id} className="overflow-hidden rounded-[22px] bg-white shadow-soft">
              <VideoThumb id={v.id} />
              <div className="p-3.5"><div className="text-[15.5px] font-semibold leading-snug">{v.title}</div><div className="mt-0.5 text-[13.5px] text-muted">{v.channel}, {v.category.toLowerCase()}, {v.minutes} min</div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Prieres() {
  const prayers = useStore((s) => s.prayers);
  const left = useStore((s) => s.prayerLeft)();
  const quota = useStore((s) => s.prayerQuota)();
  const premium = useStore((s) => s.premiumUntil > Date.now());
  const none = left.ecrit <= 0 && left.audio <= 0;
  return (
    <div className="space-y-3 px-3 pb-8 pt-4">
      <div className="rounded-[22px] bg-white p-4 shadow-soft">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><HandsPraying size={22} weight="duotone" /></span>
          <div className="flex-1">
            <h2 className="font-display text-[17.5px] font-semibold">Confiez une intention</h2>
            <p className="mt-0.5 text-[14px] leading-snug text-muted">La communauté la porte avec vous. Il vous reste ce mois-ci :</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {([["ecrit", "écrites", BookOpenText], ["audio", "audio", Microphone]] as const).map(([k, label, Icon]) => (
            <div key={k} className="flex items-center gap-2.5 rounded-2xl bg-mist px-3 py-2.5">
              <Icon size={18} className="text-brand-500" />
              <span className="text-[14px]"><span className={cx("font-display text-[17px] font-semibold", left[k] === 0 && "text-faint")}>{Math.max(0, left[k])}</span><span className="text-muted">/{quota[k]} {label}</span></span>
            </div>
          ))}
        </div>
        <Btn href="/prieres/nouvelle" full size="md" className="mt-3">Déposer une intention</Btn>
        {none && !premium && <PrayerPremiumHint className="mt-2.5" />}
      </div>
      {[...prayers].sort(byFeaturedPrayer).map((p) => <PrayerCard key={p.id} prayer={p} />)}
    </div>
  );
}

export default function Accueil() {
  return <Suspense><AccueilVues /></Suspense>;
}

function AccueilVues() {
  // L'onglet vit dans l'adresse : il survit au retour arrière et aux liens des notifications.
  const router = useRouter();
  const v = useSearchParams().get("vue");
  const vue: Vue = v === "foi" || v === "prieres" ? v : "fil";
  const setVue = (x: Vue) => router.replace(x === "fil" ? "/accueil" : `/accueil?vue=${x}`, { scroll: false });
  const unread = useStore((s) => s.notifs.filter((n) => !n.read).length);
  const requests = useStore((s) => Object.values(s.friends).filter((f) => f === "received").length);
  return (
    <div>
      <header className="sticky top-0 z-20 bg-white/92 backdrop-blur-md">
        <div className="flex h-14 items-center px-4">
          <Wordmark className="flex-1" />
          <IconBtn href="/communaute" label="Communauté et amis"><UsersThree size={24} />{requests > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-brand-500 ring-2 ring-white" />}</IconBtn>
          <IconBtn href="/notifications" label={`Notifications, ${unread} non lues`}><Bell size={24} />{unread > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white ring-2 ring-white">{unread}</span>}</IconBtn>
        </div>
        <div className="px-3 pb-2.5">
          <Segmented value={vue} onChange={setVue} items={[{ key: "fil", label: "Fil", Icon: Newspaper }, { key: "foi", label: "Foi", Icon: Cross }, { key: "prieres", label: "Prières", Icon: HandsPraying }]} />
        </div>
      </header>
      {vue === "fil" && <Fil />}
      {vue === "foi" && <Foi />}
      {vue === "prieres" && <Prieres />}
    </div>
  );
}
