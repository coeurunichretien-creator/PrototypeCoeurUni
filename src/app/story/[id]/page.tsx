"use client";

import { Flag, PaperPlaneRight, Trash, X } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReportSheet } from "@/components/shared";
import { Btn, Certified, Portrait, useWho } from "@/components/ui";
import { canChat, liveStories, useStore } from "@/lib/store";
import { TEXT } from "@/lib/limits";
import { ago } from "@/lib/utils";

const DURATION = 5000;
const EMOJIS = ["❤️", "🙏", "😂", "😮", "👏", "🔥"];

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
  // Réponse en cours de saisie : la story attend.
  const [reply, setReply] = useState("");
  const [typing, setTyping] = useState(false);
  const linked = useStore((s) => canChat(s, id));
  const friend = useStore((s) => s.friends[id]);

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
    if (!story || paused || report || typing) return;
    if (left.current.id !== story.id) left.current = { id: story.id, ms: DURATION };
    const started = Date.now();
    const t = setTimeout(next, left.current.ms);
    return () => { clearTimeout(t); left.current.ms = Math.max(300, left.current.ms - (Date.now() - started)); };
  }, [story, paused, report, typing, next]);
  useEffect(() => { if (!story) router.replace("/accueil"); }, [story, router]);
  if (!story || !who) return <div className="h-full bg-brand-900" />;
  const own = id === "me";
  /** Envoie la réponse (texte ou émoji) dans la conversation avec l'auteur de la story. */
  const send = (text: string) => {
    const t = text.trim();
    const { sendMessage, say } = useStore.getState();
    if (!t || !sendMessage(id, t, { story: true })) return;
    setReply("");
    (document.activeElement as HTMLElement | null)?.blur();
    say(`Réponse envoyée à ${who.firstName}`);
  };

  return (
    <div className="relative h-full select-none bg-brand-900">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={story.image} alt="" className="h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70" />
      <div className="absolute inset-x-3 top-3 flex gap-1">
        {mine.map((s, k) => (
          <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
            <span key={`${s.id}-${i}`} className="block h-full origin-left rounded-full bg-white" style={k < i ? {} : k === i ? { animation: `story-bar ${DURATION}ms linear both`, animationPlayState: paused || report || typing ? "paused" : "running" } : { transform: "scaleX(0)" }} />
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
      {story.caption && <p style={{ bottom: own ? 40 : 150 }} className="pointer-events-none absolute inset-x-5 text-center text-[19px] font-medium leading-snug text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.5)]">{story.caption}</p>}
      {!own && (linked ? (
        <div className="absolute inset-x-3 bottom-3 z-10">
          <div className="mb-2.5 flex justify-evenly">
            {EMOJIS.map((e) => <button key={e} type="button" aria-label={`Réagir avec ${e}`} onClick={() => send(e)} className="grid h-11 w-11 place-items-center text-[28px] transition active:scale-85">{e}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(reply); }} className="flex items-center gap-2 rounded-full bg-white/20 py-1 pr-1 pl-5 backdrop-blur-md">
            <input aria-label={`Répondre à ${who.firstName}`} value={reply} maxLength={TEXT.message} onChange={(e) => setReply(e.target.value)} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} placeholder={`Répondre à ${who.firstName}…`} className="h-[42px] min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/75" />
            {reply.trim() && <button type="submit" aria-label="Envoyer la réponse" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-brand-600"><PaperPlaneRight size={18} weight="fill" /></button>}
          </form>
        </div>
      ) : (
        <div className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2.5 rounded-[24px] bg-white/20 py-2.5 pr-2.5 pl-[18px] text-white backdrop-blur-md">
          <p className="flex-1 text-[14px] leading-snug">{friend === "sent" ? `Demande d'ami envoyée. Vous pourrez répondre à ${who.firstName} dès qu'elle sera acceptée.` : friend === "received" ? `${who.firstName} vous a demandé en ami. Acceptez pour répondre à sa story.` : `Devenez amis pour répondre à la story de ${who.firstName}.`}</p>
          {friend !== "sent" && <Btn size="sm" tone="white" onClick={() => { const s = useStore.getState(); if (friend === "received") s.answerFriend(id, true); else { s.sendFriend(id); s.say(`Demande d'ami envoyée à ${who.firstName}`); } }}>{friend === "received" ? "Accepter" : "Ajouter"}</Btn>}
        </div>
      ))}
      <ReportSheet open={report} onClose={() => setReport(false)} kind="story" targetId={story.id} />
    </div>
  );
}
