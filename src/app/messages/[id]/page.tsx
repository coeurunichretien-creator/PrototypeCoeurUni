"use client";

import { ArrowLeft, DotsThreeVertical, Flag, HeartBreak, Keyboard, PaperPlaneRight, Paperclip, Play, Smiley, UserCircle, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MemberMenu } from "@/components/shared";
import { Btn, Certified, IconBtn, Portrait, Row, Sheet } from "@/components/ui";
import { byId } from "@/lib/data";
import { useStore, type Message } from "@/lib/store";
import { clock, cx, emojiOnly, mmss, readImage, readVideo } from "@/lib/utils";

const STARTERS = ["Quel verset t'accompagne en ce moment ?", "Comment as-tu rencontré la foi ?", "À quoi ressemble ton dimanche idéal ?"];

const EMOJIS = "😊 😄 😂 🥰 😍 😘 😇 🤗 😉 😅 🙂 🤔 😌 😢 😭 😮 🙏 🙌 👏 👍 🤝 💪 ✨ 🔥 🎉 🌹 💐 ☀️ 🌙 ⭐ ❤️ 💜 💛 🤍 💕 💖 ✝️ ⛪ 📖 🕊️ 🎶 🎁 ☕ 🍽️ ✈️ 🏠 📷 👋".split(" ");

/** Les vidéos envoyées ne sont pas stockées dans le navigateur : elles restent lisibles le temps de la session. */
const clips = new Map<string, string>();

type Draft = { kind: "image"; src: string } | { kind: "video"; poster: string; sec: number; url: string };

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const m = byId(id);
  const messages = useStore((s) => s.chats[id]) ?? [];
  const typing = useStore((s) => !!s.typing[id]);
  const matched = useStore((s) => s.matches.some((x) => x.memberId === id));
  const { sendMessage, openChat, unmatch, say } = useStore.getState();
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [emojis, setEmojis] = useState(false);
  const [view, setView] = useState<Message | null>(null);
  const [reading, setReading] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState(false);
  const [safety, setSafety] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { openChat(id); }, [id, messages.length, openChat]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length, typing, emojis, draft]);
  useEffect(() => { if (!matched) router.replace("/messages"); }, [matched, router]);
  if (!m || !matched) return null;

  const send = (t = text) => {
    if (!t.trim() && !draft) return;
    const mid = sendMessage(id, t.trim(), draft ? (draft.kind === "image" ? { image: draft.src } : { video: { poster: draft.poster, sec: draft.sec } }) : undefined);
    if (draft?.kind === "video") clips.set(mid, draft.url);
    setText("");
    setDraft(null);
  };
  const attach = async (file?: File) => {
    if (!file) return;
    setReading(true);
    if (file.type.startsWith("video/")) {
      const v = await readVideo(file);
      if (!v) say("Cette vidéo n'a pas pu être lue. Essayez un fichier MP4.", "warn");
      else if (v.sec > 60) { URL.revokeObjectURL(v.url); say("La vidéo dépasse 60 secondes. Choisissez-en une plus courte.", "warn"); }
      else setDraft({ kind: "video", ...v });
    } else {
      const src = await readImage(file, 720);
      if (src) setDraft({ kind: "image", src });
      else say("Ce fichier n'est pas une image lisible.", "warn");
    }
    setReading(false);
  };
  const addEmoji = (e: string) => {
    const el = field.current;
    const at = el ? [el.selectionStart, el.selectionEnd] : [text.length, text.length];
    setText((text.slice(0, at[0]) + e + text.slice(at[1])).slice(0, 1000));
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
            <span className="flex items-center gap-1 text-[16.5px] font-semibold"><span className="truncate">{m.firstName}</span>{m.certified && <Certified size={15} />}</span>
            <span className={cx("block text-[12.5px]", typing ? "font-medium text-brand-600" : "text-muted")}>{typing ? "écrit…" : m.online ? "En ligne" : `${m.city}, ${m.country}`}</span>
          </span>
        </Link>
        <IconBtn label="Options de la conversation" onClick={() => setMenu(true)}><DotsThreeVertical size={22} weight="bold" /></IconBtn>
      </header>

      <div className="app-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="mx-auto mb-5 max-w-[280px] text-center">
          <div className="flex justify-center"><Portrait who={m} size={76} ring="story" /></div>
          <p className="mt-2.5 text-[14.5px] leading-snug text-muted">Vous avez matché avec <span className="font-semibold text-ink">{m.firstName}</span>. Restez vous-même, et ne partagez jamais d'argent ni de coordonnées bancaires.</p>
        </div>
        {messages.map((msg, i) => {
          const day = new Date(msg.at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
          const showDay = day !== lastDay;
          lastDay = day;
          const mine = msg.from === "me";
          const tail = messages[i + 1]?.from !== msg.from;
          return (
            <div key={msg.id}>
              {showDay && <div className="my-3 text-center text-[12.5px] font-medium first-letter:uppercase text-faint">{day}</div>}
              <div className={cx("flex", mine ? "justify-end" : "justify-start", tail ? "mb-2.5" : "mb-0.5")}>
                {msg.image || msg.video ? (
                  <div className={cx("max-w-[72%] overflow-hidden rounded-[22px]", mine ? "bg-brand-500 text-white" : "bg-white text-ink shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                    <button onClick={() => setView(msg)} aria-label={msg.image ? "Agrandir la photo" : `Lire la vidéo, ${mmss(msg.video!.sec)}`} className="relative block w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={msg.image ?? msg.video!.poster} alt="" className="max-h-[300px] min-h-[120px] w-full min-w-[160px] object-cover" />
                      {msg.video && <span className="absolute inset-0 grid place-items-center bg-black/15"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-brand-600"><Play size={22} weight="fill" /></span></span>}
                      {msg.video && <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[12px] font-medium tabular-nums text-white">{mmss(msg.video.sec)}</span>}
                      {!msg.text && tail && <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">{clock(msg.at)}</span>}
                    </button>
                    {msg.text && <div className="px-4 py-2.5 text-[16px] leading-snug">{msg.text}{tail && <span className={cx("ml-2 inline-block translate-y-0.5 text-[11px]", mine ? "text-white/70" : "text-faint")}>{clock(msg.at)}</span>}</div>}
                  </div>
                ) : emojiOnly(msg.text) ? (
                  <div className={cx("flex flex-col", mine ? "items-end" : "items-start")}>
                    <span className="text-[46px] leading-[1.15]">{msg.text}</span>
                    {tail && <span className="text-[11px] text-faint">{clock(msg.at)}</span>}
                  </div>
                ) : (
                  <div className={cx("max-w-[80%] whitespace-pre-wrap break-words px-4 py-2.5 text-[16px] leading-snug", mine ? "rounded-[22px] bg-brand-500 text-white" : "rounded-[22px] bg-white text-ink shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                    {msg.text}
                    {tail && <span className={cx("ml-2 inline-block translate-y-0.5 text-[11px]", mine ? "text-white/70" : "text-faint")}>{clock(msg.at)}</span>}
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
        {(draft || reading) && (
          <div className="flex items-center gap-3 px-3 pt-2.5">
            {draft ? (
              <span className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.kind === "image" ? draft.src : draft.poster} alt="" className="h-[72px] w-[72px] rounded-2xl object-cover" />
                {draft.kind === "video" && <span className="absolute inset-0 grid place-items-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/95 text-brand-600"><Play size={13} weight="fill" /></span></span>}
                <button aria-label="Retirer la pièce jointe" onClick={() => { if (draft.kind === "video") URL.revokeObjectURL(draft.url); setDraft(null); }} className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-ink text-white ring-2 ring-white"><X size={13} weight="bold" /></button>
              </span>
            ) : <span className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-mist"><span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-500" /></span>}
            <span className="text-[14px] text-muted">{reading ? "Préparation…" : draft?.kind === "video" ? `Vidéo, ${mmss(draft.sec)}. Ajoutez un message si vous voulez.` : "Photo prête. Ajoutez un message si vous voulez."}</span>
          </div>
        )}
        <div className={cx("flex items-end gap-1.5 px-2 pt-2.5", emojis ? "pb-2" : "pb-3 safe-b")}>
          <input ref={picker} type="file" accept="image/*,video/*" hidden onChange={(e) => { attach(e.target.files?.[0]); e.target.value = ""; }} />
          <button aria-label="Joindre une photo ou une vidéo" onClick={() => picker.current?.click()} className="grid h-[46px] w-10 shrink-0 place-items-center rounded-full text-brand-600 transition active:scale-90"><Paperclip size={24} /></button>
          <div className="flex min-w-0 flex-1 items-end rounded-[23px] bg-mist focus-within:ring-2 focus-within:ring-brand-300">
            <textarea ref={field} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={`Écrire à ${m.firstName}`} aria-label={`Votre message à ${m.firstName}`} maxLength={1000} className="max-h-28 min-h-[46px] min-w-0 flex-1 resize-none bg-transparent py-[11px] pl-4 text-[16px] outline-none placeholder:text-faint" />
            <button aria-label={emojis ? "Fermer les emojis" : "Ajouter un emoji"} aria-expanded={emojis} onClick={() => setEmojis(!emojis)} className={cx("grid h-[46px] w-11 shrink-0 place-items-center rounded-full transition active:scale-90", emojis ? "text-brand-600" : "text-muted")}>{emojis ? <Keyboard size={23} /> : <Smiley size={24} />}</button>
          </div>
          <button aria-label="Envoyer" disabled={!text.trim() && !draft} onClick={() => send()} className="ml-0.5 grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90 disabled:bg-brand-200"><PaperPlaneRight size={21} weight="fill" /></button>
        </div>
        {emojis && (
          <div role="group" aria-label="Emojis" className="app-scroll grid max-h-[212px] grid-cols-8 gap-0.5 overflow-y-auto border-t border-line/70 px-2 pb-3 pt-2 safe-b">
            {EMOJIS.map((e) => <button key={e} aria-label={`Emoji ${e}`} onClick={() => addEmoji(e)} className="grid h-11 place-items-center rounded-xl text-[26px] transition active:scale-90 active:bg-brand-50">{e}</button>)}
          </div>
        )}
      </div>

      {view && (
        <div role="dialog" aria-modal aria-label={view.image ? "Photo" : "Vidéo"} className="fixed inset-0 z-50 flex animate-fade flex-col bg-black">
          <div className="flex h-14 shrink-0 items-center justify-between px-2 text-white">
            <button aria-label="Fermer" onClick={() => setView(null)} className="grid h-11 w-11 place-items-center rounded-full"><X size={24} /></button>
            <span className="pr-4 text-[14px] text-white/75">{view.from === "me" ? "Vous" : m.firstName}, {clock(view.at)}</span>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center" onClick={() => setView(null)}>
            {view.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={view.image} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            ) : clips.has(view.id) ? (
              <video src={clips.get(view.id)} poster={view.video!.poster} controls autoPlay playsInline className="max-h-full max-w-full" onClick={(e) => e.stopPropagation()} />
            ) : (
              <div className="px-8 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={view.video!.poster} alt="" className="mx-auto max-h-[46vh] rounded-2xl object-contain opacity-80" />
                <p className="mt-5 text-[15px] leading-relaxed text-white/80">Dans ce prototype, une vidéo reste lisible tant que la page n'a pas été rechargée. Dans l'application, elle sera conservée dans la conversation.</p>
              </div>
            )}
          </div>
          {view.text && <p className="shrink-0 px-5 pb-6 pt-3 text-center text-[15.5px] text-white">{view.text}</p>}
        </div>
      )}

      <Sheet open={menu} onClose={() => setMenu(false)} title={m.firstName}>
        <div className="-mx-4 divide-y divide-line">
          <Row icon={<UserCircle size={20} />} title="Voir le profil" onClick={() => router.push(`/membre/${id}`)} />
          <Row icon={<Flag size={19} />} title="Signaler ou bloquer" sub="La conversation sera examinée par la modération" onClick={() => { setMenu(false); setSafety(true); }} />
          <Row danger icon={<HeartBreak size={20} />} title="Retirer ce Match" sub="La conversation sera fermée pour vous deux" onClick={() => { setMenu(false); setConfirm(true); }} />
        </div>
      </Sheet>
      <MemberMenu open={safety} onClose={() => setSafety(false)} memberId={id} onBlocked={() => router.replace("/messages")} />
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Retirer ce Match ?">
        <p className="text-[15px] leading-relaxed text-muted">{m.firstName} ne recevra aucune notification, mais vous ne pourrez plus vous écrire et la conversation sera effacée. Cette action est définitive.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setConfirm(false)}>Annuler</Btn><Btn tone="danger" className="flex-1" onClick={() => { unmatch(id); say("Match retiré"); }}><HeartBreak size={18} />Retirer</Btn></div>
      </Sheet>
    </div>
  );
}
