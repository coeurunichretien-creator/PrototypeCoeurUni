"use client";

import { ArrowLeft, BookOpenText, ChatCircleDots, Check, Church, Clock, Cross, DotsThree, Heart, HeartStraight, MapPin, Suitcase, UserMinus, UserPlus, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { MemberMenu } from "@/components/shared";
import { AvatarArt, Btn, Certified, Empty, Missing, Portrait, Sheet } from "@/components/ui";
import { COMMUNITY_ONLY, FREE_LIKES_PER_DAY, byId, confessionOf, fem } from "@/lib/data";
import { likesLeft, useStore } from "@/lib/store";
import { commonPoints } from "@/lib/match";
import { cx } from "@/lib/utils";

export default function Membre() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const s = useStore();
  const m = byId(id);
  const [menu, setMenu] = useState(false);
  const [quota, setQuota] = useState(false);
  const [unfriend, setUnfriend] = useState(false);
  if (!s.me) return null;
  if (!m) return <Missing title="Profil introuvable" text="Ce membre n'existe pas ou a supprimé son compte." />;
  if (s.blocked.includes(m.id)) {
    return <div className="grid min-h-full place-items-center bg-white"><Empty icon={<X size={28} />} title="Membre bloqué" text="Vous avez bloqué ce membre. Vous pouvez le débloquer depuis Paramètres." action={<Btn size="md" onClick={() => router.back()}>Retour</Btn>} /></div>;
  }
  const dating = m.gender !== s.me.gender && !COMMUNITY_ONLY.includes(m.id);
  const matched = s.matches.some((x) => x.memberId === m.id);
  const liked = s.liked.includes(m.id);
  const unmatched = s.unmatched.includes(m.id);
  const friend = s.friends[m.id];
  const common = commonPoints(s.me, m);
  const like = () => {
    if (likesLeft(s) <= 0) return setQuota(true);
    if (s.like(m.id) === "ok") s.say(`Like envoyé à ${m.firstName}`);
  };
  const facts = [
    [Cross, confessionOf(m)], [Church, [m.church, m.network].filter(Boolean).join(", ")], [Clock, m.practice], [BookOpenText, `Verset préféré : ${m.verse}`],
  ] as const;

  return (
    <div className="min-h-full bg-white">
      <div className={cx("relative bg-brand-900", m.cover ? "h-[340px]" : "h-[460px]")}>
        {m.cover ? (
          // Avec une photo de couverture, elle occupe la bannière et le visage passe en médaillon.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.cover} alt="" className="h-full w-full object-cover" />
        ) : m.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.photo} alt={`Photo de ${m.firstName}`} className="h-full w-full object-cover" />
        ) : <AvatarArt n={m.avatar ?? 1} className="h-full w-full" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900/90 via-transparent to-brand-900/35" />
        <div className="absolute inset-x-3 top-3 flex justify-between">
          <button aria-label="Retour" onClick={() => router.back()} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><ArrowLeft size={21} /></button>
          <button aria-label="Signaler ou bloquer" onClick={() => setMenu(true)} className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur"><DotsThree size={24} weight="bold" /></button>
        </div>
        <div className="absolute inset-x-5 bottom-9 text-white">
          {m.cover && <Portrait who={m} size={92} className="mb-3 ring-[3px] ring-white" />}
          <h1 className="font-display text-[32px] font-semibold leading-none"><span className="align-middle">{m.firstName}, {m.age}</span>{m.certified && <Certified size={25} className="ml-1.5 align-middle !text-white" />}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-[15px] text-white/85"><MapPin size={16} weight="fill" />{m.city}, {m.country}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[15px] text-white/85"><Suitcase size={16} weight="fill" />{m.job}</p>
        </div>
      </div>

      <div className="relative -mt-5 space-y-7 rounded-t-[28px] bg-white px-5 pb-36 pt-6">
        {m.certified && <div className="flex items-center gap-2.5 rounded-2xl bg-brand-50 px-4 py-3 text-[14.5px] text-brand-800"><Certified size={20} />Compte certifié : identité vérifiée par CoeurUni{!m.photo && ", avatar conservé par choix"}.</div>}
        <section>
          <h2 className="font-display text-[18px] font-semibold">À propos</h2>
          <p className="mt-2 text-[16.5px] leading-[1.6]">{m.bio}</p>
        </section>
        {dating && common.length > 0 && (
          <section>
            <h2 className="font-display text-[18px] font-semibold">Ce qui vous rapproche</h2>
            <div className="mt-3 flex flex-wrap gap-2">{common.map((c) => <span key={c} className="flex items-center gap-1.5 rounded-full bg-brand-500 px-3.5 py-2 text-[14px] font-medium text-white"><Check size={15} weight="bold" />{c}</span>)}</div>
          </section>
        )}
        <section>
          <h2 className="font-display text-[18px] font-semibold">Vie de foi</h2>
          <ul className="mt-3 space-y-3">
            {facts.map(([Icon, text]) => <li key={text} className="flex items-center gap-3 text-[15.5px]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon size={18} /></span>{text}</li>)}
          </ul>
        </section>
        {m.intent && (
          <section>
            <h2 className="font-display text-[18px] font-semibold">Projet</h2>
            <div className="mt-3 rounded-[20px] bg-mist p-4">
              <p className="flex items-center gap-2 text-[16px] font-semibold"><HeartStraight size={19} weight="fill" className="text-brand-500" />{m.intent}</p>
              <p className="mt-1 text-[14.5px] text-muted">Échéance souhaitée : {m.timeline.charAt(0).toLowerCase() + m.timeline.slice(1)}</p>
            </div>
          </section>
        )}
        <section>
          <h2 className="font-display text-[18px] font-semibold">Centres d'intérêt</h2>
          <div className="mt-3 flex flex-wrap gap-2">{m.interests.map((i) => <span key={i} className={`rounded-full px-3.5 py-2 text-[14px] font-medium ${s.me!.interests.includes(i) ? "bg-brand-100 text-brand-800" : "bg-mist text-ink"}`}>{i}</span>)}</div>
        </section>
        <section className="rounded-[22px] border border-line p-4">
          <h2 className="text-[16px] font-semibold">Amitié</h2>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">Ajouter {m.firstName} à vos amis ne crée ni like ni Match : l'amitié et les rencontres sont séparées.</p>
          {friend === "friend" ? (
            <>
              <div className="mt-3 flex items-center gap-2"><span className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ok-50 text-[15px] font-semibold text-ok"><Check size={18} weight="bold" />Vous êtes amis</span><Btn tone="line" size="md" aria-label={`Retirer ${m.firstName} de mes amis`} onClick={() => setUnfriend(true)}><UserMinus size={18} /></Btn></div>
              {!(dating && matched) && <Btn full size="md" className="mt-2" href={`/messages/${m.id}`}><ChatCircleDots size={19} weight="fill" />Écrire à {m.firstName}</Btn>}
            </>
          ) : friend === "sent" ? (
            <Btn full tone="soft" size="md" className="mt-3" onClick={() => { s.removeFriend(m.id); s.say("Demande annulée"); }}>Annuler la demande</Btn>
          ) : friend === "received" ? (
            <div className="mt-3 flex gap-2"><Btn size="md" className="flex-1" onClick={() => { s.answerFriend(m.id, true); s.say(`${m.firstName} fait partie de vos amis`); }}>Accepter</Btn><Btn size="md" tone="line" className="flex-1" onClick={() => { s.answerFriend(m.id, false); s.say("Demande refusée"); }}>Refuser</Btn></div>
          ) : (
            <Btn full tone="soft" size="md" className="mt-3" onClick={() => { s.sendFriend(m.id); s.say("Demande d'ami envoyée"); }}><UserPlus size={19} />Ajouter en ami</Btn>
          )}
        </section>
      </div>

      {dating && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-white/95 px-5 pb-4 pt-3 backdrop-blur safe-b">
          {matched ? (
            <Btn href={`/messages/${m.id}`} full><ChatCircleDots size={21} weight="fill" />Écrire à {m.firstName}</Btn>
          ) : unmatched ? (
            <div className="flex h-[52px] items-center justify-center rounded-full bg-mist text-[15px] font-medium text-muted">Vous avez retiré ce Match</div>
          ) : liked ? (
            <div className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-brand-50 text-[15.5px] font-semibold text-brand-700"><Heart size={20} weight="fill" />Like envoyé, en attente de réciprocité</div>
          ) : (
            <div className="flex gap-3">
              <Btn tone="line" className="flex-1 shadow-soft" onClick={() => { s.pass(m.id); router.back(); }}><X size={20} weight="bold" />Passer</Btn>
              <Btn className="flex-[1.5]" onClick={like}><Heart size={21} weight="fill" />J'aime</Btn>
            </div>
          )}
        </div>
      )}
      <MemberMenu open={menu} onClose={() => setMenu(false)} memberId={m.id} onBlocked={() => router.back()} />
      <Sheet open={unfriend} onClose={() => setUnfriend(false)} title={`Retirer ${m.firstName} de vos amis ?`}>
        <p className="text-[15px] leading-relaxed text-muted">{matched ? `${m.firstName} ne recevra aucune notification. Votre Match reste actif et la conversation est conservée.` : `${m.firstName} ne recevra aucune notification, mais vous ne pourrez plus vous écrire et la conversation sera effacée.`}</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setUnfriend(false)}>Annuler</Btn><Btn tone="danger" className="flex-1" onClick={() => { setUnfriend(false); s.removeFriend(m.id); s.say(`${m.firstName} retiré${fem(m)} de vos amis`); }}><UserMinus size={18} />Retirer</Btn></div>
      </Sheet>
      <Sheet open={quota} onClose={() => setQuota(false)} title="Vos likes du jour sont utilisés">
        <p className="text-[15.5px] leading-relaxed text-muted">L'offre gratuite comprend {FREE_LIKES_PER_DAY} likes par jour. Ils reviennent demain matin.</p>
        <Btn href="/premium" full tone="gold" className="mt-5">Likes illimités avec Premium</Btn>
      </Sheet>
    </div>
  );
}
