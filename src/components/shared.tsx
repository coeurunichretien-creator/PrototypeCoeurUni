"use client";
/* eslint-disable @next/next/no-img-element */

import { ArrowBendUpLeft, ChatCircle, CheckCircle, Crown, DotsThree, Flag, HandHeart, HandsPraying, Lock, MegaphoneSimple, PaperPlaneRight, Play, Prohibit, ShareFat, Smiley, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Comment, PRAYER_QUOTA_PREMIUM, PROMOTIONS, Post, Prayer, REACTIONS, SEED_AUDIO } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ago, cx, fcfa } from "@/lib/utils";
import { Area, AudioPlayer, Btn, Certified, Field, IconBtn, Portrait, Row, Sheet, useWho } from "./ui";
import { TEXT } from "@/lib/limits";

/* ---------- Paiement simulé (Mobile Money et carte) ---------- */

const METHODS = [
  { id: "om", name: "Orange Money", kind: "mobile", logos: ["/img/pay/orange-money.svg"], fill: false },
  { id: "wave", name: "Wave", kind: "mobile", logos: ["/img/pay/wave.png"], fill: true },
  { id: "mtn", name: "MTN MoMo", kind: "mobile", logos: ["/img/pay/mtn-momo.png"], fill: true },
  { id: "card", name: "Carte bancaire", kind: "card", logos: ["/img/pay/visa.svg", "/img/pay/mastercard.svg"], fill: false },
] as const;

function PayLogo({ m, size = 44 }: { m: (typeof METHODS)[number]; size?: number }) {
  return (
    <span className={cx("flex shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl bg-white", !m.fill && "border border-line p-1.5")} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {m.logos.map((src) => <img key={src} src={src} alt="" className={m.fill ? "h-full w-full object-cover" : m.logos.length > 1 ? "max-h-[13px] w-full object-contain" : "h-full w-full object-contain"} />)}
    </span>
  );
}

export function PaySheet({ open, onClose, label, amount, onPaid }: { open: boolean; onClose: () => void; label: string; amount: number; onPaid: () => void }) {
  const [step, setStep] = useState<"method" | "details" | "wait" | "done">("method");
  const [method, setMethod] = useState<(typeof METHODS)[number]>(METHODS[0]);
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  // Montant et libellé figés au moment du paiement : ils ne changent plus si les données bougent ensuite.
  const [paid, setPaid] = useState({ label, amount });
  const pay = useRef(onPaid);
  pay.current = onPaid;
  useEffect(() => { if (open) { setStep("method"); setPhone(""); setCard(""); setExp(""); setCvc(""); } }, [open]);
  useEffect(() => {
    if (step !== "wait") return;
    const t = setTimeout(() => { pay.current(); setStep("done"); }, 2400);
    return () => clearTimeout(t);
  }, [step]);
  const digits = (v: string) => v.replace(/\D/g, "");
  const valid = method.kind === "mobile"
    ? digits(phone).length >= 8 && digits(phone).length <= 13
    : digits(card).length >= 13 && digits(card).length <= 19 && /^(0[1-9]|1[0-2])\/\d{2}$/.test(exp) && digits(cvc).length === 3;
  const shown = step === "method" || step === "details" ? { label, amount } : paid;

  return (
    <Sheet open={open} onClose={step === "wait" ? () => {} : onClose} title={step === "done" ? "Paiement confirmé" : "Paiement"}>
      {step !== "done" && (
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3.5">
          <span className="text-[15px] text-brand-800">{shown.label}</span>
          <span className="font-display text-[19px] font-semibold text-brand-800">{fcfa(shown.amount)}</span>
        </div>
      )}
      {step === "method" && (
        <>
          <p className="mb-2 text-[14px] font-medium text-muted">Moyen de paiement</p>
          <div className="space-y-2">
            {METHODS.map((m) => (
              <button key={m.id} onClick={() => setMethod(m)} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition", method.id === m.id ? "border-brand-500 bg-brand-50/60" : "border-line")}>
                <PayLogo m={m} />
                <span className="flex-1"><span className="block text-[16px] font-medium">{m.name}</span>{m.kind === "card" && <span className="block text-[13px] text-muted">Visa, Mastercard</span>}</span>
                <span className={cx("grid h-5 w-5 place-items-center rounded-full border-2", method.id === m.id ? "border-brand-500" : "border-line")}>{method.id === m.id && <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />}</span>
              </button>
            ))}
          </div>
          <Btn full className="mt-5" onClick={() => setStep("details")}>Continuer avec {method.name}</Btn>
        </>
      )}
      {step === "details" && (
        <>
          <div className="mb-4 flex items-center gap-3"><PayLogo m={method} size={40} /><span className="text-[16px] font-semibold">{method.name}</span></div>
          {method.kind === "mobile" ? (
            <Field label={`Numéro ${method.name}`} inputMode="tel" autoComplete="tel" maxLength={18} placeholder="77 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d +]/g, ""))} hint="Vous recevrez une demande de validation sur ce téléphone." autoFocus />
          ) : (
            <div className="space-y-3">
              <Field label="Numéro de carte" inputMode="numeric" autoComplete="cc-number" maxLength={23} placeholder="4242 4242 4242 4242" value={card} onChange={(e) => setCard(digits(e.target.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "))} autoFocus />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Expiration" placeholder="MM/AA" inputMode="numeric" autoComplete="cc-exp" maxLength={5} value={exp} onChange={(e) => { const d = digits(e.target.value).slice(0, 4); setExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d); }} />
                <Field label="Cryptogramme" placeholder="123" inputMode="numeric" autoComplete="cc-csc" maxLength={3} value={cvc} onChange={(e) => setCvc(digits(e.target.value))} />
              </div>
            </div>
          )}
          <Btn full className="mt-5" disabled={!valid} onClick={() => { setPaid({ label, amount }); setStep("wait"); }}>Payer {fcfa(amount)}</Btn>
          <button onClick={() => setStep("method")} className="mt-3 w-full text-center text-[14.5px] font-medium text-brand-600">Changer de moyen de paiement</button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] text-muted"><Lock size={13} /> Paiement simulé : aucun débit réel dans ce prototype.</p>
        </>
      )}
      {step === "wait" && (
        <div className="flex flex-col items-center py-8 text-center">
          <span className="relative grid h-[76px] w-[76px] place-items-center">
            <span className="absolute inset-0 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
            <PayLogo m={method} size={38} />
          </span>
          <p className="mt-5 font-display text-[19px] font-semibold">{method.kind === "mobile" ? "Validez sur votre téléphone" : "Vérification en cours"}</p>
          <p className="mt-1.5 max-w-[30ch] text-[15px] text-muted">{method.kind === "mobile" ? `Saisissez votre code secret ${method.name} pour confirmer.` : "Nous confirmons le paiement auprès de votre banque."}</p>
        </div>
      )}
      {step === "done" && (
        <div className="flex flex-col items-center py-6 text-center">
          <CheckCircle size={68} weight="fill" className="animate-pop text-ok" />
          <p className="mt-3 font-display text-[21px] font-semibold">{fcfa(shown.amount)} payés</p>
          <p className="mt-1 text-[15px] text-muted">{shown.label}. Un reçu vous a été envoyé par e-mail.</p>
          <Btn full className="mt-6" onClick={onClose}>Terminer</Btn>
        </div>
      )}
    </Sheet>
  );
}

/* ---------- Signalement et blocage ---------- */

const REASONS = ["Faux profil ou usurpation d'identité", "Contenu inapproprié ou offensant", "Harcèlement ou propos déplacés", "Arnaque ou demande d'argent", "Autre raison"];

export function ReportSheet({ open, onClose, kind, targetId, onReported }: { open: boolean; onClose: () => void; kind: string; targetId: string; onReported?: () => void }) {
  const report = useStore((s) => s.report);
  const say = useStore((s) => s.say);
  return (
    <Sheet open={open} onClose={onClose} title="Signaler">
      <p className="mb-2 text-[15px] leading-relaxed text-muted">Dites-nous ce qui ne va pas. L'équipe de modération examine chaque signalement, et la personne concernée n'est pas informée de votre identité.</p>
      <div className="-mx-4 divide-y divide-line">
        {REASONS.map((r) => (
          <Row key={r} title={r} onClick={() => { report(kind, targetId, r); onClose(); say("Signalement envoyé à la modération"); onReported?.(); }} />
        ))}
      </div>
    </Sheet>
  );
}

export function MemberMenu({ open, onClose, memberId, onBlocked }: { open: boolean; onClose: () => void; memberId: string; onBlocked?: () => void }) {
  const who = useWho(memberId);
  const block = useStore((s) => s.block);
  const say = useStore((s) => s.say);
  const [report, setReport] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!who) return null;
  return (
    <>
      <Sheet open={open && !report && !confirm} onClose={onClose} title={who.firstName}>
        <div className="-mx-4 divide-y divide-line">
          <Row icon={<Flag size={19} />} title="Signaler ce profil" sub="Faux profil, propos déplacés, arnaque" onClick={() => setReport(true)} />
          <Row danger icon={<Prohibit size={19} />} title={`Bloquer ${who.firstName}`} sub="Vous ne vous verrez plus et ne pourrez plus vous écrire" onClick={() => setConfirm(true)} />
        </div>
      </Sheet>
      <ReportSheet open={report} onClose={() => { setReport(false); onClose(); }} kind="membre" targetId={memberId} />
      <Sheet open={confirm} onClose={() => setConfirm(false)} title={`Bloquer ${who.firstName} ?`}>
        <p className="text-[15px] leading-relaxed text-muted">{who.firstName} ne pourra plus voir votre profil ni vous écrire, et disparaîtra de vos Matchs et de vos amis. Vous pourrez annuler depuis Paramètres, Membres bloqués.</p>
        <div className="mt-5 flex gap-2.5">
          <Btn tone="line" className="flex-1" onClick={() => setConfirm(false)}>Annuler</Btn>
          <Btn tone="danger" className="flex-1" onClick={() => { block(memberId); setConfirm(false); onClose(); say(`Vous avez bloqué ${who.firstName}`); onBlocked?.(); }}>Bloquer</Btn>
        </div>
      </Sheet>
    </>
  );
}

/* ---------- Commentaires (publications et intentions de prière) ---------- */

function CommentItem({ c, onReply, nested }: { c: Comment; onReply?: () => void; nested?: boolean }) {
  const who = useWho(c.authorId);
  const hidden = useStore((s) => s.hidden.includes(c.id) || s.blocked.includes(c.authorId));
  const [report, setReport] = useState(false);
  if (!who || hidden) return null;
  return (
    <div className={cx("flex gap-2.5", nested && "ml-11 mt-3")}>
      <Portrait who={who} size={nested ? 30 : 36} />
      <div className="min-w-0 flex-1">
        <div className="rounded-[18px] rounded-tl-md bg-mist px-3.5 py-2.5">
          <div className="flex items-center gap-1 text-[14px] font-semibold">{c.authorId === "me" ? "Vous" : who.firstName}{who.certified && <Certified size={14} />}</div>
          <p className="text-[15px] leading-snug">{c.text}</p>
        </div>
        <div className="mt-1 flex gap-4 pl-2 text-[12.5px] font-medium text-muted">
          <span>{ago(c.at)}</span>
          {onReply && <button onClick={onReply} className="-my-2 py-2 text-brand-600">Répondre</button>}
          {c.authorId !== "me" && <button onClick={() => setReport(true)} className="-my-2 py-2">Signaler</button>}
        </div>
        {c.replies?.map((r) => <CommentItem key={r.id} c={r} nested />)}
      </div>
      <ReportSheet open={report} onClose={() => setReport(false)} kind="commentaire" targetId={c.id} />
    </div>
  );
}

export function Comments({ scope, targetId, comments }: { scope: "post" | "prayer"; targetId: string; comments: Comment[] }) {
  const add = useStore((s) => s.comment);
  const me = useStore((s) => s.me);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const replyWho = useWho(replyTo?.authorId ?? "me");
  const send = () => {
    if (!text.trim()) return;
    add(scope, targetId, text.trim(), replyTo?.id);
    setText("");
    setReplyTo(null);
  };
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 pb-4">
        {comments.length === 0 && <p className="py-8 text-center text-[15px] text-muted">{scope === "post" ? "Aucun commentaire pour l'instant. Ouvrez la discussion." : "Laissez un mot d'encouragement."}</p>}
        {comments.map((c) => <CommentItem key={c.id} c={c} onReply={() => setReplyTo(c)} />)}
      </div>
      <div className="sticky bottom-0 -mx-5 border-t border-line bg-white px-4 pb-1 pt-3">
        {replyTo && (
          <div className="mb-2 flex items-center gap-2 text-[13.5px] text-muted">
            <ArrowBendUpLeft size={15} /> Réponse à {replyTo.authorId === "me" ? "vous-même" : replyWho?.firstName}
            <button onClick={() => setReplyTo(null)} className="ml-auto font-medium text-brand-600">Annuler</button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Portrait who={me} size={36} />
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={scope === "post" ? "Écrire un commentaire" : "Écrire un encouragement"} aria-label={scope === "post" ? "Votre commentaire" : "Votre encouragement"} maxLength={TEXT.comment} className="h-11 min-w-0 flex-1 rounded-full bg-mist px-4 text-[15.5px] outline-none placeholder:text-faint focus:ring-2 focus:ring-brand-300" />
          <IconBtn label="Envoyer" onClick={send} disabled={!text.trim()} className="bg-brand-500 text-white hover:bg-brand-600 disabled:bg-brand-200"><PaperPlaneRight size={18} weight="fill" /></IconBtn>
        </div>
      </div>
    </div>
  );
}

/* ---------- Publication ---------- */

/** Partage la page courante (ou `path`) ; renvoie vrai si le partage ou la copie a abouti. */
export async function shareLink(title: string, say: (t: string, tone?: "ok" | "info" | "warn") => void, path?: string): Promise<boolean> {
  const url = path ? window.location.origin + path : window.location.href;
  try {
    if (navigator.share) { await navigator.share({ title: "CoeurUni", text: title, url }); return true; }
    await navigator.clipboard.writeText(`${title} ${url}`);
    say("Lien copié");
    return true;
  } catch (e) {
    if ((e as Error)?.name !== "AbortError") say("Le partage n'a pas abouti", "warn");
    return false;
  }
}

export function VideoThumb({ id, className, title }: { id: string; className?: string; title?: string }) {
  return (
    <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer" aria-label={`Regarder ${title ?? "la vidéo"} sur YouTube`} className={cx("group relative block aspect-video overflow-hidden bg-brand-900", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-90" />
      <span className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-white/95 text-brand-600 shadow-float transition group-active:scale-90"><Play size={24} weight="fill" /></span></span>
      <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white">YouTube</span>
    </a>
  );
}

/**
 * Petit bouton d'amitié à côté d'un membre qu'on ne connaît pas encore : ajouter, annuler sa demande, ou accepter la sienne.
 * Rien ne s'affiche pour soi-même ni pour un ami.
 */
export function FriendChip({ memberId, className }: { memberId: string; className?: string }) {
  const state = useStore((s) => s.friends[memberId]);
  const who = useWho(memberId);
  const { sendFriend, answerFriend, removeFriend, say } = useStore.getState();
  if (memberId === "me" || !who || state === "friend") return null;
  // Un simple mot, sans fond ni icône : la zone cliquable reste assez grande pour le doigt.
  const base = cx("-my-1 shrink-0 px-2 py-2 text-[14px] font-semibold transition active:opacity-60", className);
  if (state === "sent") return <button onClick={() => { removeFriend(memberId); say("Demande annulée"); }} aria-label={`Annuler la demande d'ami envoyée à ${who.firstName}`} className={cx(base, "text-faint")}>Demande envoyée</button>;
  if (state === "received") return <button onClick={() => { answerFriend(memberId, true); say(`${who.firstName} fait partie de vos amis`); }} aria-label={`Accepter la demande d'ami de ${who.firstName}`} className={cx(base, "text-brand-600")}>Accepter</button>;
  return <button onClick={() => { sendFriend(memberId); say("Demande d'ami envoyée"); }} aria-label={`Ajouter ${who.firstName} en ami`} className={cx(base, "text-brand-600")}>Ajouter</button>;
}

export function PostCard({ post, full }: { post: Post; full?: boolean }) {
  const who = useWho(post.authorId);
  const { react, sharePost, deletePost, say } = useStore.getState();
  const blocked = useStore((s) => s.blocked.includes(post.authorId) || s.hidden.includes(post.id));
  const hiddenIds = useStore((s) => s.hidden);
  const blockedIds = useStore((s) => s.blocked);
  const gone = [...hiddenIds, ...blockedIds];
  const [picker, setPicker] = useState(false);
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
  const [comments, setComments] = useState(false);
  if (!who || blocked) return null;
  const total = Object.values(post.reactions).reduce((a, b) => a + b, 0);
  const top = Object.entries(post.reactions).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => REACTIONS.find((r) => r.key === k)!.emoji);
  const mine = REACTIONS.find((r) => r.key === post.myReaction);
  const seen = (c: Comment) => !gone.includes(c.id) && !gone.includes(c.authorId);
  const count = post.comments.filter(seen).reduce((a, c) => a + 1 + (c.replies?.filter(seen).length ?? 0), 0);
  const profileHref = post.authorId === "me" ? "/moi" : `/membre/${post.authorId}`;

  return (
    <article className={cx("bg-white", !full && "rounded-[22px] shadow-soft")}>
      <div className="flex items-center gap-3 px-4 pt-4">
        <Link href={profileHref}><Portrait who={who} size={44} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={profileHref} className="flex items-center gap-1 text-[15.5px] font-semibold"><span className="truncate">{post.authorId === "me" ? `${who.firstName} (vous)` : who.name}</span>{who.certified && <Certified />}</Link>
          <div className="text-[13px] text-muted">{ago(post.at)}{post.kind === "temoignage" && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700">Témoignage</span>}</div>
        </div>
        <FriendChip memberId={post.authorId} />
        <IconBtn label="Plus d'actions" onClick={() => setMenu(true)} className="-mr-2 text-muted"><DotsThree size={24} weight="bold" /></IconBtn>
      </div>
      {post.text && <p className={cx("whitespace-pre-line px-4 pt-3 leading-relaxed", post.kind === "temoignage" ? "font-verse text-[19px] leading-snug" : "text-[16px]")}>{post.text}</p>}
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        full ? <img src={post.image} alt="" className="mt-3 w-full bg-mist object-contain" />
          // Dans le fil, toucher la photo ouvre la publication entière, avec ses commentaires.
          : <Link href={`/publication/${post.id}`} aria-label="Ouvrir la publication et ses commentaires" className="mt-3 block"><img src={post.image} alt="" className="max-h-[420px] w-full object-cover" /></Link>
      )}
      {post.kind === "audio" && post.audioSec && <div className="px-4 pt-3"><AudioPlayer sec={post.audioSec} src={post.audio ?? SEED_AUDIO[post.id]} /></div>}
      {post.videoId && <div className="px-4 pt-3"><VideoThumb id={post.videoId} className="rounded-2xl" /></div>}

      <div className="flex items-center gap-2 px-4 pt-3 text-[13.5px] text-muted">
        {total > 0 && <span className="flex items-center gap-1.5"><span className="tracking-[-0.15em]">{top.join("")}</span><span className="ml-1">{total}</span></span>}
        <span className="ml-auto">{count > 0 && `${count} commentaire${count > 1 ? "s" : ""}`}{count > 0 && post.shares > 0 && ", "}{post.shares > 0 && `${post.shares} partage${post.shares > 1 ? "s" : ""}`}</span>
      </div>

      <div className="relative mt-2 flex border-t border-line/70 px-1 py-1">
        {picker && (
          <div className="absolute bottom-full left-3 z-10 mb-1 flex animate-pop gap-1 rounded-full bg-white p-1.5 shadow-float ring-1 ring-line">
            {REACTIONS.map((r) => (
              <button key={r.key} onClick={() => { react(post.id, r.key); setPicker(false); }} aria-label={r.label} className={cx("grid h-11 w-11 place-items-center rounded-full text-[24px] transition hover:scale-125 active:scale-90", post.myReaction === r.key && "bg-brand-100")}>{r.emoji}</button>
            ))}
          </div>
        )}
        <button onClick={() => setPicker((p) => !p)} className={cx("flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold transition active:bg-brand-50", mine ? "text-brand-600" : "text-muted")}>
          {mine ? <span className="text-[18px]">{mine.emoji}</span> : <Smiley size={20} />}{mine ? mine.label : "Réagir"}
        </button>
        <button onClick={() => setComments(true)} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold text-muted transition active:bg-brand-50"><ChatCircle size={20} />Commenter</button>
        <button onClick={async () => { if (await shareLink(post.text.slice(0, 80) || "Une publication sur CoeurUni", say, `/publication/${post.id}`)) sharePost(post.id); }} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[14.5px] font-semibold text-muted transition active:bg-brand-50"><ShareFat size={20} />Partager</button>
      </div>

      <Sheet open={comments} onClose={() => setComments(false)} title="Commentaires" tall><Comments scope="post" targetId={post.id} comments={post.comments} /></Sheet>
      <Sheet open={menu} onClose={() => setMenu(false)} title="Publication">
        <div className="-mx-4 divide-y divide-line">
          {post.authorId === "me"
            ? <Row danger icon={<Trash size={19} />} title="Supprimer la publication" onClick={() => { deletePost(post.id); setMenu(false); say("Publication supprimée"); }} />
            : <Row icon={<Flag size={19} />} title="Signaler la publication" sub="Elle sera masquée pour vous et examinée par la modération" onClick={() => { setMenu(false); setReport(true); }} />}
        </div>
      </Sheet>
      <ReportSheet open={report} onClose={() => setReport(false)} kind="publication" targetId={post.id} />
    </article>
  );
}

/* ---------- Intention de prière ---------- */

export function PrayerCard({ prayer }: { prayer: Prayer }) {
  const who = useWho(prayer.authorId);
  const { support, thankPrayer, featurePrayer, say } = useStore.getState();
  const blocked = useStore((s) => s.blocked.includes(prayer.authorId) || s.hidden.includes(prayer.id));
  const [comments, setComments] = useState(false);
  const [report, setReport] = useState(false);
  const [thank, setThank] = useState(false);
  const [note, setNote] = useState("");
  const [promote, setPromote] = useState(false);
  const [days, setDays] = useState<number>(PROMOTIONS.priere.plans[1].days);
  const [pay, setPay] = useState(false);
  if (!who || blocked) return null;
  const mine = prayer.authorId === "me";
  const featured = isPrayerFeatured(prayer);
  const plan = PROMOTIONS.priere.plans.find((p) => p.days === days) ?? PROMOTIONS.priere.plans[0];
  const until = featured ? new Date(prayer.featuredUntil!).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "";
  return (
    <article className={cx("rounded-[22px] bg-white p-4 shadow-soft", featured && "ring-2 ring-brand-200")}>
      {featured && <div className="mb-3 flex"><span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[12px] font-semibold text-white"><MegaphoneSimple size={13} weight="fill" />Mise en avant{mine && `, jusqu'au ${until}`}</span></div>}
      <div className="flex items-center gap-3">
        <Portrait who={who} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[15px] font-semibold">{mine ? "Votre intention" : who.name}{who.certified && <Certified size={15} />}</div>
          <div className="text-[13px] text-muted">{ago(prayer.at)}</div>
        </div>
        {!mine && <IconBtn label="Signaler" onClick={() => setReport(true)} className="-mr-2 text-faint"><Flag size={18} /></IconBtn>}
      </div>
      <p className="mt-3 font-verse text-[19px] leading-snug text-ink">{prayer.text}</p>
      {prayer.kind === "audio" && prayer.audioSec && <div className="mt-3"><AudioPlayer sec={prayer.audioSec} src={prayer.audio ?? SEED_AUDIO[prayer.id]} /></div>}
      {prayer.thanks && (
        <div className="mt-3 rounded-2xl bg-ok-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ok"><HandHeart size={16} weight="fill" />{mine ? "Votre remerciement" : `${who.firstName} vous remercie`}<span className="ml-auto font-normal text-ink/60">{ago(prayer.thanks.at)}</span></p>
          <p className="mt-1 text-[15px] leading-snug text-ink">{prayer.thanks.text}</p>
        </div>
      )}
      <div className="mt-4 flex items-center gap-2">
        {!mine && <button onClick={() => support(prayer.id)} aria-pressed={!!prayer.supported} className={cx("flex h-11 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold transition active:scale-95", prayer.supported ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-700")}>
          <HandsPraying size={19} weight={prayer.supported ? "fill" : "regular"} />{prayer.supported ? "Je prie avec vous" : "Je prie pour vous"}
        </button>}
        <button onClick={() => setComments(true)} aria-label={`Encouragements, ${prayer.comments.length}`} className="flex h-11 items-center gap-2 rounded-full px-3 text-[14.5px] font-semibold text-muted"><ChatCircle size={19} />{prayer.comments.length || (mine ? "Encouragements" : "")}</button>
        <span className="ml-auto text-[13.5px] text-muted">{prayer.supports} en prière</span>
      </div>
      {mine && (
        <div className="mt-3 flex gap-2 border-t border-line/70 pt-3">
          <button onClick={() => { setNote(prayer.thanks?.text ?? ""); setThank(true); }} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-ok-50 text-[14px] font-semibold text-ok transition active:scale-95"><HandHeart size={18} weight="fill" />{prayer.thanks ? "Modifier mon merci" : "Remercier"}</button>
          <button onClick={() => setPromote(true)} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-50 text-[14px] font-semibold text-brand-700 transition active:scale-95"><MegaphoneSimple size={18} weight="fill" />{featured ? "Prolonger" : "Mettre en avant"}</button>
        </div>
      )}
      <Sheet open={comments} onClose={() => setComments(false)} title="Encouragements" tall><Comments scope="prayer" targetId={prayer.id} comments={prayer.comments} /></Sheet>
      <ReportSheet open={report} onClose={() => setReport(false)} kind="priere" targetId={prayer.id} />
      <Sheet open={thank} onClose={() => setThank(false)} title="Remercier ceux qui ont prié">
        <p className="text-[14.5px] leading-snug text-muted">{prayer.supports > 0 ? `${prayer.supports} ${prayer.supports > 1 ? "membres ont prié" : "membre a prié"} pour vous. ` : ""}Votre mot s'affiche sous l'intention, et ceux qui ont prié en sont prévenus.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {THANKS.map((t) => <button key={t} type="button" onClick={() => setNote(t)} className="rounded-full border border-brand-200 bg-white px-3.5 py-2 text-left text-[13.5px] font-medium text-brand-700 transition active:scale-95">{t}</button>)}
        </div>
        <Area grow wrap="mt-3" rows={3} maxLength={TEXT.comment} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Merci à vous tous, voici des nouvelles…" aria-label="Votre mot de remerciement" />
        <Btn full className="mt-4" disabled={note.trim().length < 3} onClick={() => { thankPrayer(prayer.id, note.trim()); setThank(false); say("Votre remerciement est publié"); }}><HandHeart size={20} weight="fill" />Publier mon merci</Btn>
      </Sheet>
      <Sheet open={promote} onClose={() => setPromote(false)} title={featured ? "Prolonger la mise en avant" : "Mettre mon intention en avant"}>
        <p className="text-[14.5px] leading-snug text-muted">Votre intention passe en tête des intentions de prière, avec la mention « Mise en avant », pour que plus de membres la portent avec vous.</p>
        <div className="mt-4 space-y-2" role="radiogroup" aria-label="Durée de la mise en avant">
          {PROMOTIONS.priere.plans.map((p) => (
            <button key={p.days} role="radio" aria-checked={p.days === plan.days} onClick={() => setDays(p.days)} className={cx("flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition active:scale-[0.99]", p.days === plan.days ? "border-brand-500 bg-brand-50/70" : "border-line")}>
              <span className="flex-1 text-[15.5px] font-semibold">{p.days} {p.days > 1 ? "jours" : "jour"}</span>
              <span className="font-display text-[16.5px] font-semibold">{fcfa(p.price)}</span>
            </button>
          ))}
        </div>
        <Btn full className="mt-4" onClick={() => { setPromote(false); setPay(true); }}><MegaphoneSimple size={20} weight="fill" />{featured ? "Prolonger" : "Mettre en avant"}, {fcfa(plan.price)}</Btn>
      </Sheet>
      <PaySheet open={pay} onClose={() => setPay(false)} label={`${PROMOTIONS.priere.name} ${plan.days} ${plan.days > 1 ? "jours" : "jour"}`} amount={plan.price} onPaid={() => featurePrayer(prayer.id, plan.days)} />
    </article>
  );
}

/** Vrai tant que la mise en avant payée par l'auteur est en cours. */
export const isPrayerFeatured = (p: Prayer, now = Date.now()) => (p.featuredUntil ?? 0) > now;
/** Intentions mises en avant d'abord, puis les plus récentes. */
export const byFeaturedPrayer = (a: Prayer, b: Prayer) => Number(isPrayerFeatured(b)) - Number(isPrayerFeatured(a)) || b.at - a.at;
const THANKS = ["Merci à chacun de vous pour vos prières.", "Dieu a répondu, gloire à Lui !", "Vos prières me portent, continuez avec moi."];

/** Mention discrète de Premium, montrée seulement quand toutes les intentions du mois sont utilisées. */
export function PrayerPremiumHint({ className }: { className?: string }) {
  return (
    <Link href="/premium" className={cx("flex items-center gap-2 rounded-2xl px-1 py-1.5 text-[13.5px] leading-snug text-muted", className)}>
      <Crown size={16} weight="fill" className="shrink-0 text-gold-500" />
      <span>Besoin de plus ? Avec Premium, {PRAYER_QUOTA_PREMIUM.ecrit} intentions écrites et {PRAYER_QUOTA_PREMIUM.audio} audio par mois. <span className="font-medium text-brand-600">Découvrir</span></span>
    </Link>
  );
}
