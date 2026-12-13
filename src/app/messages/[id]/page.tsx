"use client";

import { ArrowLeft, DotsThreeVertical, Flag, HeartBreak, PaperPlaneRight, UserCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MemberMenu } from "@/components/shared";
import { Btn, Certified, IconBtn, Portrait, Row, Sheet } from "@/components/ui";
import { byId } from "@/lib/data";
import { useStore } from "@/lib/store";
import { clock, cx } from "@/lib/utils";

const STARTERS = ["Quel verset t'accompagne en ce moment ?", "Comment as-tu rencontré la foi ?", "À quoi ressemble ton dimanche idéal ?"];

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const m = byId(id);
  const messages = useStore((s) => s.chats[id]) ?? [];
  const typing = useStore((s) => !!s.typing[id]);
  const matched = useStore((s) => s.matches.some((x) => x.memberId === id));
  const { sendMessage, openChat, unmatch, say } = useStore.getState();
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [safety, setSafety] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { openChat(id); }, [id, messages.length, openChat]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length, typing]);
  useEffect(() => { if (!matched) router.replace("/messages"); }, [matched, router]);
  if (!m || !matched) return null;

  const send = (t = text) => {
    if (!t.trim()) return;
    sendMessage(id, t.trim());
    setText("");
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
                <div className={cx("max-w-[80%] px-4 py-2.5 text-[16px] leading-snug", mine ? "rounded-[22px] bg-brand-500 text-white" : "rounded-[22px] bg-white text-ink shadow-soft", tail && (mine ? "rounded-br-md" : "rounded-bl-md"))}>
                  {msg.text}
                  {tail && <span className={cx("ml-2 inline-block translate-y-0.5 text-[11px]", mine ? "text-white/70" : "text-faint")}>{clock(msg.at)}</span>}
                </div>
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
      <div className="flex shrink-0 items-end gap-2 border-t border-line/70 bg-white px-3 pb-3 pt-2.5 safe-b">
        <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder={`Écrire à ${m.firstName}`} aria-label={`Votre message à ${m.firstName}`} maxLength={1000} className="max-h-28 min-h-[46px] flex-1 resize-none rounded-[23px] bg-mist px-4 py-[11px] text-[16px] outline-none placeholder:text-faint focus:ring-2 focus:ring-brand-300" />
        <button aria-label="Envoyer" disabled={!text.trim()} onClick={() => send()} className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-brand-500 text-white transition active:scale-90 disabled:bg-brand-200"><PaperPlaneRight size={21} weight="fill" /></button>
      </div>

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
