"use client";

import { ChatCircleDots, Check, Checks } from "@phosphor-icons/react";
import Link from "next/link";
import { Btn, Certified, Empty, Portrait } from "@/components/ui";
import { MEMBERS, byId } from "@/lib/data";
import { statusOf, useStore, wantsDating } from "@/lib/store";
import { chatDay, cx } from "@/lib/utils";

export default function Messages() {
  const matches = useStore((s) => s.matches);
  const chats = useStore((s) => s.chats);
  const seeOnline = useStore((s) => s.privacy.showOnline);
  const unread = useStore((s) => s.unread);
  const typing = useStore((s) => s.typing);
  const friends = useStore((s) => s.friends);
  const blocked = useStore((s) => s.blocked);
  const dating = useStore((s) => wantsDating(s.me));
  // On peut écrire à ses Matchs comme à ses amis : un membre qui est les deux n'apparaît qu'une fois.
  const matchIds = matches.map((m) => m.memberId).filter((id) => !blocked.includes(id));
  const friendIds = MEMBERS.filter((m) => friends[m.id] === "friend" && !blocked.includes(m.id) && !matchIds.includes(m.id)).map((m) => m.id);
  const all = [...matchIds, ...friendIds].map((memberId) => ({ memberId }));
  const fresh = matchIds.filter((id) => !(chats[id]?.length)).map((memberId) => ({ memberId }));
  const freshFriends = friendIds.filter((id) => !(chats[id]?.length)).map((memberId) => ({ memberId }));
  const convos = all.filter((m) => chats[m.memberId]?.length).sort((a, b) => chats[b.memberId].at(-1)!.at - chats[a.memberId].at(-1)!.at);
  const row = (title: string, list: { memberId: string }[], ring: boolean) => list.length > 0 && (
    <section className="pb-2">
      <h2 className="px-4 pt-1 text-[14px] font-semibold text-muted">{title}</h2>
      <div className="no-scrollbar mt-2.5 flex gap-3 overflow-x-auto px-4">
        {list.map(({ memberId }) => {
          const m = byId(memberId)!;
          return (
            <Link key={memberId} href={`/messages/${memberId}`} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5 transition active:scale-95">
              <Portrait who={m} size={62} ring={ring ? "story" : undefined} />
              <span className="w-full truncate text-center text-[13px] font-medium">{m.firstName}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="min-h-full bg-white">
      <header className="sticky top-0 z-20 flex h-14 items-center bg-white/92 px-4 backdrop-blur-md">
        <h1 className="font-display text-[24px] font-semibold">Messages</h1>
      </header>
      {all.length === 0 ? (
        <Empty icon={<ChatCircleDots size={30} weight="duotone" />} title="Pas encore de conversation" text={dating ? "Vous pouvez écrire à vos amis et à vos Matchs. Ajoutez des amis dans la communauté, ou likez des profils pour créer vos premiers Matchs." : "Vous pouvez écrire à vos amis. Ajoutez des membres de la communauté pour commencer à échanger."} action={<Btn href="/communaute" size="md">Trouver des amis</Btn>} />
      ) : (
        <>
          {row("Nouveaux Matchs", fresh, true)}
          {row("Écrire à un ami", freshFriends, false)}
          <ul className="pb-6 pt-1">
            {convos.map(({ memberId }) => {
              const m = byId(memberId)!;
              const last = chats[memberId].at(-1)!;
              const n = unread[memberId] ?? 0;
              return (
                <li key={memberId}>
                  <Link href={`/messages/${memberId}`} className="flex items-center gap-3.5 px-4 py-3 transition active:bg-brand-50">
                    <span className="relative"><Portrait who={m} size={56} />{m.online && seeOnline && <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-ok ring-2 ring-white" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1"><span className="truncate text-[16.5px] font-semibold">{m.firstName}</span>{m.certified && <Certified size={15} />}<span className={cx("ml-auto shrink-0 text-[12.5px]", n ? "font-semibold text-brand-600" : "text-faint")}>{chatDay(last.at)}</span></span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cx("min-w-0 flex-1 truncate text-[14.5px]", typing[memberId] ? "font-medium text-brand-600" : n ? "font-semibold text-ink" : "text-muted")}>{!typing[memberId] && last.from === "me" && (statusOf(last) === "sent" ? <Check size={15} weight="bold" aria-label="Envoyé" className="mr-1 inline-block -translate-y-px align-middle text-faint" /> : <Checks size={15} weight="bold" aria-label={statusOf(last) === "read" ? "Lu" : "Remis"} className={cx("mr-1 inline-block -translate-y-px align-middle", statusOf(last) === "read" ? "text-brand-500" : "text-faint")} />)}{typing[memberId] ? "écrit…" : `${last.from === "me" ? "Vous : " : ""}${last.text || (last.audio ? "Message vocal" : last.image ? "Photo" : "")}`}</span>
                        {n > 0 && <span className="grid h-[22px] min-w-[22px] shrink-0 place-items-center rounded-full bg-brand-500 px-1.5 text-[12px] font-bold text-white">{n}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {convos.length === 0 && <p className="px-8 pt-10 text-center text-[15px] leading-relaxed text-muted">Touchez un ami ou un Match pour lui écrire. Le premier message compte moins que le fait de l'envoyer.</p>}
        </>
      )}
    </div>
  );
}
