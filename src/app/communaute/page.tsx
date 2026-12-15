"use client";

import { ChatCircleDots, MagnifyingGlass, UserPlus, UsersThree } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Btn, Certified, Empty, Header, Portrait, Segmented } from "@/components/ui";
import { MEMBERS, Member, confessionOf } from "@/lib/data";
import { useStore } from "@/lib/store";

function Line({ m, children }: { m: Member; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Link href={`/membre/${m.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Portrait who={m} size={52} />
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[16px] font-semibold"><span className="truncate">{m.firstName} {m.lastName}</span>{m.certified && <Certified size={15} />}</span>
          <span className="block truncate text-[13.5px] text-muted">{m.city}, {confessionOf(m).toLowerCase()}</span>
        </span>
      </Link>
      {children}
    </div>
  );
}

export default function Communaute() {
  const friends = useStore((s) => s.friends);
  const blocked = useStore((s) => s.blocked);
  const { sendFriend, answerFriend, removeFriend, say } = useStore.getState();
  const received = MEMBERS.filter((m) => friends[m.id] === "received" && !blocked.includes(m.id));
  const [tab, setTab] = useState<"amis" | "demandes" | "suggestions">(received.length ? "demandes" : "amis");
  const [q, setQ] = useState("");
  const match = (m: Member) => !blocked.includes(m.id) && `${m.firstName} ${m.lastName} ${m.city}`.toLowerCase().includes(q.trim().toLowerCase());
  const mine = MEMBERS.filter((m) => friends[m.id] === "friend" && match(m));
  const sent = MEMBERS.filter((m) => friends[m.id] === "sent" && match(m));
  const receivedShown = received.filter(match);
  const suggestions = MEMBERS.filter((m) => (!friends[m.id] || friends[m.id] === "sent") && match(m));

  return (
    <div className="min-h-full bg-white">
      <Header title="Communauté" sub={
        <div className="space-y-2.5 px-3 pb-3">
          <label className="flex h-11 items-center gap-2.5 rounded-full bg-mist px-4"><MagnifyingGlass size={18} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un membre, une ville" aria-label="Rechercher un membre ou une ville" className="min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-faint" /></label>
          <Segmented value={tab} onChange={setTab} items={[{ key: "amis", label: "Amis" }, { key: "demandes", label: "Demandes", badge: received.length }, { key: "suggestions", label: "Suggestions" }]} />
        </div>
      } />
      <p className="px-4 pt-3 text-[13.5px] leading-relaxed text-muted">L'amitié est indépendante des rencontres : ajouter un ami ne crée jamais de like ni de Match.</p>

      {tab === "amis" && (mine.length === 0
        ? <Empty icon={<UsersThree size={30} weight="duotone" />} title={q ? "Aucun ami trouvé" : "Pas encore d'amis"} text="Retrouvez des membres de votre église ou de votre ville dans les suggestions." action={<Btn size="md" onClick={() => setTab("suggestions")}>Voir les suggestions</Btn>} />
        : <div className="divide-y divide-line/70 pt-1">{mine.map((m) => <Line key={m.id} m={m}><Btn size="sm" tone="soft" href={`/messages/${m.id}`} aria-label={`Écrire à ${m.firstName}`}><ChatCircleDots size={17} weight="fill" />Écrire</Btn></Line>)}</div>)}

      {tab === "demandes" && (
        <div className="pt-1">
          {receivedShown.length === 0 && sent.length === 0 && <Empty icon={<UserPlus size={30} weight="duotone" />} title={q ? "Aucune demande trouvée" : "Aucune demande en attente"} text="Les demandes d'ami que vous recevez ou envoyez apparaissent ici." />}
          {receivedShown.length > 0 && <h2 className="px-4 pt-3 text-[14px] font-semibold text-muted">Reçues</h2>}
          {receivedShown.map((m) => (
            <div key={m.id}>
              <Line m={m}>{null}</Line>
              <div className="-mt-1 flex gap-2 pb-3 pl-[76px] pr-4">
                <Btn size="sm" className="flex-1" onClick={() => { answerFriend(m.id, true); say(`${m.firstName} fait partie de vos amis`); }}>Accepter</Btn>
                <Btn size="sm" tone="line" className="flex-1" onClick={() => { answerFriend(m.id, false); say("Demande refusée"); }}>Refuser</Btn>
              </div>
            </div>
          ))}
          {sent.length > 0 && <h2 className="px-4 pt-4 text-[14px] font-semibold text-muted">Envoyées</h2>}
          {sent.map((m) => <Line key={m.id} m={m}><Btn size="sm" tone="line" onClick={() => { removeFriend(m.id); say("Demande annulée"); }}>Annuler</Btn></Line>)}
        </div>
      )}

      {tab === "suggestions" && (
        <div className="divide-y divide-line/70 pt-1">
          {suggestions.map((m) => (
            <Line key={m.id} m={m}>
              {friends[m.id] === "sent"
                ? <Btn size="sm" tone="soft" onClick={() => { removeFriend(m.id); say("Demande annulée"); }}>Annuler la demande</Btn>
                : <Btn size="sm" onClick={() => { sendFriend(m.id); say("Demande d'ami envoyée"); }}><UserPlus size={16} weight="bold" />Ajouter</Btn>}
            </Line>
          ))}
          {suggestions.length === 0 && <p className="px-8 py-12 text-center text-[15px] text-muted">Aucun membre ne correspond à votre recherche.</p>}
        </div>
      )}
    </div>
  );
}
