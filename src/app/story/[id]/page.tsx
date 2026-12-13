"use client";

import { Flag, Trash, X } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReportSheet } from "@/components/shared";
import { Certified, Portrait, useWho } from "@/components/ui";
import { liveStories, useStore } from "@/lib/store";
import { ago } from "@/lib/utils";

const DURATION = 5000;

export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  // La clé remet le lecteur à zéro quand on passe à l'auteur suivant.
  return <StoryViewer key={id} id={id} />;
}

function StoryViewer({ id }: { id: string }) {
  const router = useRouter();
  const stories = useStore((s) => s.stories);
  const blocked = useStore((s) => s.blocked);
  const hidden = useStore((s) => s.hidden);
  const seeStory = useStore((s) => s.seeStory);
  const who = useWho(id);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [report, setReport] = useState(false);

  const live = useMemo(() => liveStories(stories).filter((s) => !blocked.includes(s.authorId) && !hidden.includes(s.id)), [stories, blocked, hidden]);
  const authors = useMemo(() => [...new Set(live.map((s) => s.authorId))], [live]);
  const mine = useMemo(() => live.filter((s) => s.authorId === id).sort((a, b) => a.at - b.at), [live, id]);
  const story = mine[i];

  const next = useCallback(() => {
    if (i < mine.length - 1) return setI(i + 1);
    const n = authors[authors.indexOf(id) + 1];
    if (n) router.replace(`/story/${n}`); else router.back();
  }, [i, mine.length, authors, id, router]);
  const prev = () => (i > 0 ? setI(i - 1) : router.back());

  useEffect(() => { if (story) seeStory(story.id); }, [story, seeStory]);
  // Le temps restant est conservé pendant une pause, comme la barre de progression.
  const left = useRef({ id: "", ms: DURATION });
  useEffect(() => {
    if (!story || paused || report) return;
    if (left.current.id !== story.id) left.current = { id: story.id, ms: DURATION };
    const started = Date.now();
    const t = setTimeout(next, left.current.ms);
    return () => { clearTimeout(t); left.current.ms = Math.max(300, left.current.ms - (Date.now() - started)); };
  }, [story, paused, report, next]);
  useEffect(() => { if (!story) router.replace("/accueil"); }, [story, router]);
  if (!story || !who) return <div className="h-full bg-brand-900" />;

  return (
    <div className="relative h-full select-none bg-brand-900">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={story.image} alt="" className="h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70" />
      <div className="absolute inset-x-3 top-3 flex gap-1">
        {mine.map((s, k) => (
          <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
            <span key={`${s.id}-${i}`} className="block h-full origin-left rounded-full bg-white" style={k < i ? {} : k === i ? { animation: `story-bar ${DURATION}ms linear both`, animationPlayState: paused || report ? "paused" : "running" } : { transform: "scaleX(0)" }} />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-3 top-7 flex items-center gap-2.5 text-white">
        <Portrait who={who} size={38} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[15px] font-semibold">{id === "me" ? "Votre story" : who.firstName}{who.certified && <Certified size={15} className="!text-white" />}</div>
          <div className="text-[12.5px] text-white/75">{ago(story.at)}, disparaît après 24 h</div>
        </div>
        {id === "me"
          ? <button aria-label="Supprimer la story" onClick={() => { useStore.setState((s) => ({ stories: s.stories.filter((x) => x.id !== story.id) })); useStore.getState().say("Story supprimée"); }} className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15"><Trash size={19} /></button>
          : <button aria-label="Signaler la story" onClick={() => setReport(true)} className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15"><Flag size={19} /></button>}
        <button aria-label="Fermer" onClick={() => router.back()} className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15"><X size={20} /></button>
      </div>
      <button aria-label="Story précédente" onClick={prev} className="absolute inset-y-0 left-0 w-1/3" />
      <button aria-label="Story suivante" onClick={next} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} className="absolute inset-y-0 right-0 w-2/3" />
      {story.caption && <p className="pointer-events-none absolute inset-x-5 bottom-10 text-center text-[19px] font-medium leading-snug text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">{story.caption}</p>}
      <ReportSheet open={report} onClose={() => setReport(false)} kind="story" targetId={story.id} />
    </div>
  );
}
