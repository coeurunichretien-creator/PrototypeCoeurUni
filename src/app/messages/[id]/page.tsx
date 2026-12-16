"use client";

import { ArrowLeft, Check, Checks, CircleDashed, Crown, DotsThreeVertical, Flag, HeartBreak, ImageSquare, Keyboard, Microphone, PaperPlaneRight, Pause, Play, Smiley, Trash, UserCircle, UserMinus, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MemberMenu } from "@/components/shared";
import { AudioPlayer, Btn, Certified, IconBtn, LinkTags, Portrait, Row, Sheet } from "@/components/ui";
import { VOICE_LIMITS, byId } from "@/lib/data";
import { canChat, isPremium, statusOf, useStore, type Message } from "@/lib/store";
import { clock, cx, emojiOnly, mmss } from "@/lib/utils";
import { AUDIO, loadImage, TEXT } from "@/lib/limits";

const WAVE = [0.35, 0.7, 0.5, 0.9, 0.4, 0.75, 0.55, 1, 0.45, 0.8, 0.6, 0.95, 0.4, 0.7, 0.5, 0.85, 0.35, 0.65, 0.9, 0.5, 0.75, 0.4, 0.6, 0.85];

/**
 * Enregistrement d'un message vocal dans la barre de saisie : le compteur tourne pendant qu'on parle,
 * on peut mettre en pause pour se réécouter, reprendre, supprimer ou envoyer.
 */
function VoiceBar({ max, onSend, onCancel, onError }: { max: number; onSend: (sec: number, audio: string) => void; onCancel: () => void; onError: (text: string) => void }) {
  const [state, setState] = useState<"asking" | "rec" | "paused">("asking");
  const [ms, setMs] = useState(0);
  const [preview, setPreview] = useState("");
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const acc = useRef(0);
  const since = useRef(0);
  const player = useRef<HTMLAudioElement | null>(null);
  const out = useRef({ onSend, onError, send: false });
  useEffect(() => { out.current.onSend = onSend; out.current.onError = onError; }, [onSend, onError]);
  const elapsed = () => acc.current + (rec.current?.state === "recording" ? Date.now() - since.current : 0);

  const stopPlayer = () => { player.current?.pause(); player.current = null; setPlaying(false); };
  const pause = () => {
    const r = rec.current;
    if (r?.state !== "recording") return;
    acc.current += Date.now() - since.current;
    r.pause();
    // Demande ce qui a été enregistré jusqu'ici, pour pouvoir le réécouter avant d'envoyer.
    r.requestData();
    setMs(acc.current);
    setState("paused");
  };
  const resume = () => {
    const r = rec.current;
    if (r?.state !== "paused" || acc.current >= max * 1000) return;
    stopPlayer();
    since.current = Date.now();
    r.resume();
    setState("rec");
  };

  useEffect(() => {
    let off = false;
    const fail = (t: string) => { if (!off) out.current.onError(t); };
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { fail("Ce navigateur ne permet pas d'enregistrer la voix."); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      if (off) return stream.getTracks().forEach((t) => t.stop());
      const r = new MediaRecorder(stream, { audioBitsPerSecond: AUDIO.bitsPerSecond });
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.current.push(e.data);
        if (r.state === "paused") setPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType || "audio/webm" })); });
      };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!out.current.send) return;
        const reader = new FileReader();
        reader.onload = () => out.current.onSend(Math.max(1, Math.round(acc.current / 1000)), String(reader.result));
        reader.readAsDataURL(new Blob(chunks.current, { type: r.mimeType || "audio/webm" }));
      };
      rec.current = r;
      since.current = Date.now();
      r.start();
      setState("rec");
    }).catch(() => fail("Le micro n'est pas accessible. Autorisez-le dans votre navigateur, puis réessayez."));
    return () => {
      off = true;
      player.current?.pause();
      const r = rec.current;
      if (r && r.state !== "inactive") r.stop();
    };
  }, []);

  // Le compteur avance pendant l'enregistrement ; à la durée maximale, l'enregistrement se met en pause.
  useEffect(() => {
    if (state !== "rec") return;
    const t = setInterval(() => {
      const now = elapsed();
      setMs(now);
      if (now >= max * 1000) pause();
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, max]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const listen = () => {
    if (playing) return stopPlayer();
    if (!preview) return;
    const a = new Audio(preview);
    player.current = a;
    a.onended = () => setPlaying(false);
    setHeard(0);
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  // Pendant la réécoute, le compteur repart de zéro et suit la lecture.
  useEffect(() => {
    if (!playing) return;
    const from = Date.now();
    const t = setInterval(() => { const a = player.current; setHeard(a && a.currentTime > 0 ? a.currentTime * 1000 : Date.now() - from); }, 100);
    return () => clearInterval(t);
  }, [playing]);
  const send = () => {
    const r = rec.current;
    if (!r || r.state === "inactive") return;
    if (r.state === "recording") acc.current += Date.now() - since.current;
    stopPlayer();
    out.current.send = true;
    r.stop();
  };
  const total = Math.min(max, Math.floor(ms / 1000));
  const sec = playing ? Math.min(total, Math.floor(heard / 1000)) : total;
  const done = playing ? Math.min(1, heard / Math.max(ms, 1)) : 0;
  const full = total >= max;
  const last = max - total <= 10;

  return (
    <div className="px-2 pb-3 pt-2.5 safe-b">
      <div className="flex h-[52px] items-center gap-1 rounded-full bg-mist pl-1 pr-1">
        <button aria-label="Supprimer l'enregistrement" onClick={onCancel} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-danger transition active:scale-90"><Trash size={22} /></button>
        {state === "paused"
          ? <button aria-label={playing ? "Arrêter l'écoute" : "Réécouter"} disabled={!preview} onClick={listen} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-brand-600 shadow-soft transition active:scale-90 disabled:opacity-50">{playing ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" />}</button>
          : <span className={cx("mx-2.5 h-3 w-3 shrink-0 rounded-full bg-danger", state === "rec" && "animate-pulse")} aria-hidden />}
        <span role="timer" aria-live="off" className={cx("w-[46px] shrink-0 text-center font-display text-[18px] font-semibold tabular-nums", last ? "text-danger" : "text-ink")}>{mmss(sec)}</span>
        <div className="flex h-7 min-w-0 flex-1 items-center gap-[3px] overflow-hidden" aria-hidden>
          {WAVE.map((b, i) => <span key={i} className={cx("w-[3px] shrink-0 origin-center rounded-full", state === "rec" || (playing && i / WAVE.length < done) ? "bg-brand-500" : "bg-brand-300")} style={{ height: `${b * 100}%`, animation: state === "rec" ? `wave ${0.5 + (i % 5) * 0.12}s ease-in-out ${i * 0.04}s infinite` : "none", transform: state === "rec" ? undefined : "scaleY(0.45)" }} />)}
        </div>
        {state === "rec"
          ? <button aria-label="Mettre en pause" onClick={pause} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-danger transition active:scale-90"><Pause size={24} weight="fill" /></button>
          : <button aria-label="Reprendre l'enregistrement" disabled={state === "asking" || full} onClick={resume} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-danger transition active:scale-90 disabled:opacity-35"><Microphone size={24} weight="fill" /></button>}
        <button aria-label="Envoyer le message vocal" disabled={state === "asking" || ms < 600} onClick={send} className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90 disabled:bg-brand-200"><PaperPlaneRight size={20} weight="fill" /></button>
      </div>
      <p aria-live="polite" className="mt-1.5 px-3 text-center text-[12.5px] text-muted">{state === "asking" ? "Autorisez le micro pour commencer." : full ? `Durée maximale atteinte (${mmss(max)}). Réécoutez, puis envoyez ou supprimez.` : state === "paused" ? "En pause. Réécoutez, reprenez, ou envoyez." : last ? `Encore ${max - total} s` : `${mmss(max)} maximum`}</p>
    </div>
  );
}

/** Coches d'accusé de lecture, à côté de l'heure de mes messages : une coche, deux coches, deux coches colorées. */
function Ticks({ msg, light }: { msg: Message; light?: boolean }) {
  if (msg.from !== "me") return null;
  const st = statusOf(msg);
  const Icon = st === "sent" ? Check : Checks;
  return <Icon size={15} weight="bold" role="img" aria-label={st === "read" ? "Lu" : st === "delivered" ? "Remis" : "Envoyé"} className={cx("ml-1 inline-block -translate-y-px align-middle", st === "read" ? (light ? "text-seen" : "text-brand-500") : "")} />;
}

const STARTERS = ["Quel verset t'accompagne en ce moment ?", "Comment as-tu rencontré la foi ?", "À quoi ressemble ton dimanche idéal ?"];

const EMOJIS = "😊 😄 😂 🥰 😍 😘 😇 🤗 😉 😅 🙂 🤔 😌 😢 😭 😮 🙏 🙌 👏 👍 🤝 💪 ✨ 🔥 🎉 🌹 💐 ☀️ 🌙 ⭐ ❤️ 💜 💛 🤍 💕 💖 ✝️ ⛪ 📖 🕊️ 🎶 🎁 ☕ 🍽️ ✈️ 🏠 📷 👋".split(" ");

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const m = byId(id);
  const messages = useStore((s) => s.chats[id]) ?? [];
  const typing = useStore((s) => !!s.typing[id]);
  const seeOnline = useStore((s) => s.privacy.showOnline);
  const matched = useStore((s) => s.matches.some((x) => x.memberId === id));
  const friend = useStore((s) => s.friends[id] === "friend");
  const allowed = useStore((s) => canChat(s, id));
  const premium = useStore(isPremium);
  const { sendMessage, openChat, unmatch, removeFriend, say, voiceLeft } = useStore.getState();
  const [voice, setVoice] = useState(false);
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<string | null>(null);
  const [emojis, setEmojis] = useState(false);
  const [view, setView] = useState<Message | null>(null);
  const [reading, setReading] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState(false);
  const [safety, setSafety] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [unfriend, setUnfriend] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { openChat(id); }, [id, messages.length, openChat]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length, typing, emojis, draft]);
  useEffect(() => { if (!allowed) router.replace("/messages"); }, [allowed, router]);
  if (!m || !allowed) return null;

  const send = (t = text) => {
    if (!t.trim() && !draft) return;
    sendMessage(id, t.trim(), draft ? { image: draft } : undefined);
    setText("");
    setDraft(null);
  };
  // Le quota est relu à chaque ouverture de la feuille : il dépend des messages vocaux déjà envoyés aujourd'hui.
  const quota = voiceLeft();
  const startVoice = () => {
    setEmojis(false);
    if (quota.left <= 0) return setVoice(true);
    setRecording(true);
  };
  const attach = async (file?: File) => {
    if (!file) return;
    setReading(true);
    const src = await loadImage(file, "message");
    if (src) setDraft(src);
    setReading(false);
  };
  const addEmoji = (e: string) => {
    const el = field.current;
    const at = el ? [el.selectionStart, el.selectionEnd] : [text.length, text.length];
    setText((text.slice(0, at[0]) + e + text.slice(at[1])).slice(0, TEXT.message));
    requestAnimationFrame(() => el?.setSelectionRange(at[0] + e.length, at[0] + e.length));
  };
  let lastDay = "";

  return (
    <div className="flex h-full flex-col bg-mist">
      <header className="flex h-[60px] shrink-0 items-center gap-1 border-b border-line/70 bg-white px-2">
        <IconBtn label="Retour" onClick={() => (window.history.length > 1 ? router.back() : router.replace("/messages"))}><ArrowLeft size={22} /></IconBtn>
        <Link href={`/membre/${id}`} className="flex min-w-0 flex-1 items-center gap-2.5">
          <Portrait who={m} size={40} />
          <span className="min-w-0">
            <span className="flex items-center gap-1 text-[16.5px] font-semibold"><span className="truncate">{m.firstName}</span>{m.certified && <Certified size={15} />}<LinkTags match={matched} friend={friend} className="ml-0.5" /></span>
            <span className={cx("block text-[12.5px]", typing ? "font-medium text-brand-600" : "text-muted")}>{typing ? "écrit…" : m.online && seeOnline ? "En ligne" : `${m.city}, ${m.country}`}</span>
          </span>
        </Link>
        <IconBtn label="Options de la conversation" onClick={() => setMenu(true)}><DotsThreeVertical size={22} weight="bold" /></IconBtn>
      </header>

      <div className="app-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="mx-auto mb-5 max-w-[280px] text-center">
          <div className="flex justify-center"><Portrait who={m} size={76} ring="story" /></div>
          <p className="mt-2.5 text-[14.5px] leading-snug text-muted">{matched ? "Vous avez matché avec " : "Vous êtes amis avec "}<span className="font-semibold text-ink">{m.firstName}</span>. Restez vous-même, et ne partagez jamais d'argent ni de coordonnées bancaires.</p>
        </div>
        {messages.filter((x) => x.text || x.image || x.audio).map((msg, i, messages) => {
          const day = new Date(msg.at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
          const showDay = day !== lastDay;
          lastDay = day;
          const mine = msg.from === "me";
          const tail = messages[i + 1]?.from !== msg.from;
          return (
            <div key={msg.id}>
              {showDay && <div className="my-3 text-center text-[12.5px] font-medium first-letter:uppercase text-faint">{day}</div>}
              {msg.story && <div className={cx("mt-2 mb-1 flex items-center gap-1 px-1.5 text-[12.5px] text-muted", mine ? "justify-end" : "justify-start")}><CircleDashed size={13} />{mine ? "Vous avez répondu à sa story" : "A répondu à votre story"}</div>}
              <div className={cx("flex", mine ? "justify-end" : "justify-start", tail ? "mb-2.5" : "mb-0.5")}>
                {msg.audio ? (
                  <div className={cx("w-[88%] max-w-[330px] rounded-[22px] p-1.5", mine ? "bg-brand-500" : "bg-white shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                    <AudioPlayer sec={msg.audioSec ?? 1} src={msg.audio} tone={mine ? "white" : "brand"} />
                    {tail && <span className={cx("block px-2 pb-0.5 pt-1 text-right text-[11px]", mine ? "text-white/70" : "text-faint")}>Message vocal, {clock(msg.at)}<Ticks msg={msg} light /></span>}
                  </div>
                ) : msg.image ? (
                  <div className={cx("max-w-[72%] overflow-hidden rounded-[22px]", mine ? "bg-brand-500 text-white" : "bg-white text-ink shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                    <button onClick={() => setView(msg)} aria-label="Agrandir la photo" className="relative block w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={msg.image} alt="" className="max-h-[300px] min-h-[120px] w-full min-w-[160px] object-cover" />
                      {!msg.text && tail && <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">{clock(msg.at)}<Ticks msg={msg} light /></span>}
                    </button>
                    {msg.text && <div className="px-4 py-2.5 text-[16px] leading-snug">{msg.text}{tail && <span className={cx("ml-2 inline-block translate-y-0.5 text-[11px]", mine ? "text-white/70" : "text-faint")}>{clock(msg.at)}<Ticks msg={msg} light /></span>}</div>}
                  </div>
                ) : emojiOnly(msg.text) ? (
                  <div className={cx("flex flex-col", mine ? "items-end" : "items-start")}>
                    <span className="text-[46px] leading-[1.15]">{msg.text}</span>
                    {tail && <span className="text-[11px] text-faint">{clock(msg.at)}<Ticks msg={msg} /></span>}
                  </div>
                ) : (
                  <div className={cx("max-w-[80%] whitespace-pre-wrap break-words px-4 py-2.5 text-[16px] leading-snug", mine ? "rounded-[22px] bg-brand-500 text-white" : "rounded-[22px] bg-white text-ink shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                    {msg.text}
                    {tail && <span className={cx("ml-2 inline-block translate-y-0.5 text-[11px]", mine ? "text-white/70" : "text-faint")}>{clock(msg.at)}<Ticks msg={msg} light /></span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="mb-2 flex"><div className="flex gap-1 rounded-[22px] rounded-bl-md bg-white px-4 py-3.5 shadow-soft" aria-label={`${m.firstName} écrit`}>{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-dots rounded-full bg-brand-400" style={{ animationDelay: `${d * 0.15}s` }} />)}</div></div>
        )}
        <div ref={end} />
      </div>

      {!messages.some((x) => x.from === "me") && (
        <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-3 pb-2">
          {STARTERS.map((q) => <button key={q} onClick={() => send(q)} className="h-10 shrink-0 rounded-full border border-brand-200 bg-white px-4 text-[14px] font-medium text-brand-700 transition active:scale-95">{q}</button>)}
        </div>
      )}
      <div className="shrink-0 border-t border-line/70 bg-white">
        {!recording && (draft || reading) && (
          <div className="flex items-center gap-3 px-3 pt-2.5">
            {draft ? (
              <span className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft} alt="" className="h-[72px] w-[72px] rounded-2xl object-cover" />
                <button aria-label="Retirer la photo" onClick={() => setDraft(null)} className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-ink text-white ring-2 ring-white"><X size={13} weight="bold" /></button>
              </span>
            ) : <span className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-mist"><span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-500" /></span>}
            <span className="text-[14px] text-muted">{reading ? "Préparation…" : "Photo prête. Ajoutez un message si vous voulez."}</span>
          </div>
        )}
        {recording && <VoiceBar max={quota.maxSec} onCancel={() => setRecording(false)} onError={(t) => { setRecording(false); say(t, "warn"); }} onSend={(sec, audio) => { setRecording(false); sendMessage(id, "", { audio, audioSec: sec }); }} />}
        <div className={cx("flex items-end gap-1.5 px-2 pt-2.5", emojis ? "pb-2" : "pb-3 safe-b", recording && "hidden")}>
          <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => { attach(e.target.files?.[0]); e.target.value = ""; }} />
          <button aria-label="Envoyer une photo" onClick={() => picker.current?.click()} className="grid h-[46px] w-10 shrink-0 place-items-center rounded-full text-brand-600 transition active:scale-90"><ImageSquare size={25} /></button>
          <div className="flex min-w-0 flex-1 items-end rounded-[23px] bg-mist focus-within:ring-2 focus-within:ring-brand-300">
            <textarea ref={field} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={`Écrire à ${m.firstName}`} aria-label={`Votre message à ${m.firstName}`} maxLength={TEXT.message} className="max-h-28 min-h-[46px] min-w-0 flex-1 resize-none bg-transparent py-[11px] pl-4 text-[16px] outline-none placeholder:text-faint" />
            <button aria-label={emojis ? "Fermer les emojis" : "Ajouter un emoji"} aria-expanded={emojis} onClick={() => setEmojis(!emojis)} className={cx("grid h-[46px] w-11 shrink-0 place-items-center rounded-full transition active:scale-90", emojis ? "text-brand-600" : "text-muted")}>{emojis ? <Keyboard size={23} /> : <Smiley size={24} />}</button>
          </div>
          {text.length >= TEXT.message * 0.9 && <span aria-live="polite" className="self-center text-[12px] tabular-nums text-muted">{TEXT.message - text.length}</span>}
          {/* Champ vide : le bouton d'envoi devient le micro, pour un message vocal. */}
          {!text.trim() && !draft
            ? <button aria-label="Enregistrer un message vocal" onClick={startVoice} className="ml-0.5 grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90"><Microphone size={22} weight="fill" /></button>
            : <button aria-label="Envoyer" onClick={() => send()} className="ml-0.5 grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90"><PaperPlaneRight size={21} weight="fill" /></button>}
        </div>
        {emojis && (
          <div role="group" aria-label="Emojis" className="app-scroll grid max-h-[212px] grid-cols-8 gap-0.5 overflow-y-auto border-t border-line/70 px-2 pb-3 pt-2 safe-b">
            {EMOJIS.map((e) => <button key={e} aria-label={`Emoji ${e}`} onClick={() => addEmoji(e)} className="grid h-11 place-items-center rounded-xl text-[26px] transition active:scale-90 active:bg-brand-50">{e}</button>)}
          </div>
        )}
      </div>

      {view && (
        <div role="dialog" aria-modal aria-label="Photo" className="fixed inset-0 z-50 flex animate-fade flex-col bg-black">
          <div className="flex h-14 shrink-0 items-center justify-between px-2 text-white">
            <button aria-label="Fermer" onClick={() => setView(null)} className="grid h-11 w-11 place-items-center rounded-full"><X size={24} /></button>
            <span className="pr-4 text-[14px] text-white/75">{view.from === "me" ? "Vous" : m.firstName}, {clock(view.at)}</span>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center" onClick={() => setView(null)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={view.image} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          </div>
          {view.text && <p className="shrink-0 px-5 pb-6 pt-3 text-center text-[15.5px] text-white">{view.text}</p>}
        </div>
      )}

      <Sheet open={voice} onClose={() => setVoice(false)} title="Message vocal">
        {voice ? (
          <>
            <p className="text-[15.5px] leading-relaxed text-muted">Vous avez envoyé vos {quota.perDay} messages vocaux du jour. Ils reviennent demain, et vous pouvez toujours écrire à {m.firstName}.</p>
            {!premium && <Btn href="/premium" full tone="gold" className="mt-5"><Crown size={20} weight="fill" />{VOICE_LIMITS.premium.perDay} messages vocaux par jour avec Premium</Btn>}
            <Btn full tone="ghost" className="mt-2" onClick={() => setVoice(false)}>Écrire un message</Btn>
          </>
        ) : null}
      </Sheet>

      <Sheet open={menu} onClose={() => setMenu(false)} title={m.firstName}>
        <div className="-mx-4 divide-y divide-line">
          <Row icon={<UserCircle size={20} />} title="Voir le profil" onClick={() => router.push(`/membre/${id}`)} />
          <Row icon={<Flag size={19} />} title="Signaler ou bloquer" sub="La conversation sera examinée par la modération" onClick={() => { setMenu(false); setSafety(true); }} />
          {matched && <Row danger icon={<HeartBreak size={20} />} title="Retirer ce Match" sub={friend ? "Vous restez amis et la conversation continue" : "La conversation sera fermée pour vous deux"} onClick={() => { setMenu(false); setConfirm(true); }} />}
          {friend && <Row danger icon={<UserMinus size={20} />} title="Retirer de mes amis" sub={matched ? "Votre Match et la conversation sont conservés" : "La conversation sera fermée pour vous deux"} onClick={() => { setMenu(false); setUnfriend(true); }} />}
        </div>
      </Sheet>
      <MemberMenu open={safety} onClose={() => setSafety(false)} memberId={id} onBlocked={() => router.replace("/messages")} />
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Retirer ce Match ?">
        <p className="text-[15px] leading-relaxed text-muted">{friend ? `${m.firstName} ne recevra aucune notification. Vous restez amis : la conversation est conservée et vous pouvez continuer à vous écrire.` : `${m.firstName} ne recevra aucune notification, mais vous ne pourrez plus vous écrire et la conversation sera effacée. Cette action est définitive.`}</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setConfirm(false)}>Annuler</Btn><Btn tone="danger" className="flex-1" onClick={() => { setConfirm(false); unmatch(id); say("Match retiré"); }}><HeartBreak size={18} />Retirer</Btn></div>
      </Sheet>
      <Sheet open={unfriend} onClose={() => setUnfriend(false)} title={`Retirer ${m.firstName} de vos amis ?`}>
        <p className="text-[15px] leading-relaxed text-muted">{matched ? `${m.firstName} ne recevra aucune notification. Votre Match reste actif et la conversation est conservée.` : `${m.firstName} ne recevra aucune notification, mais vous ne pourrez plus vous écrire et la conversation sera effacée.`}</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setUnfriend(false)}>Annuler</Btn><Btn tone="danger" className="flex-1" onClick={() => { setUnfriend(false); removeFriend(id); say("Ami retiré"); }}><UserMinus size={18} />Retirer</Btn></div>
      </Sheet>
    </div>
  );
}
