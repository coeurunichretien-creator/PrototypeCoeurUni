"use client";

import { BellSimple, CalendarHeart, ChatCircleDots, ChatText, Checks, Gear, Gift, HandsPraying, Heart, SealCheck, UserPlus } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Empty, Header, IconBtn, Portrait, UnionMark } from "@/components/ui";
import { byId } from "@/lib/data";
import { Notif, NotifType, useStore } from "@/lib/store";
import { ago, cx } from "@/lib/utils";

const ICONS: Record<NotifType, typeof Heart> = { like: Heart, match: Heart, message: ChatCircleDots, comment: ChatText, ami: UserPlus, recompense: Gift, priere: HandsPraying, evenement: CalendarHeart, compte: SealCheck };

function Item({ n }: { n: Notif }) {
  const router = useRouter();
  const read = useStore((s) => s.readNotif);
  const actor = n.actorId ? byId(n.actorId) : null;
  const Icon = ICONS[n.type];
  return (
    <button onClick={() => { read(n.id); router.push(n.href); }} className={cx("flex w-full items-start gap-3.5 px-4 py-3.5 text-left transition active:bg-brand-100", !n.read && "bg-brand-50/70")}>
      <span className="relative shrink-0">
        {actor ? <Portrait who={actor} size={48} /> : <span className={cx("grid h-12 w-12 place-items-center rounded-full", n.type === "match" ? "bg-brand-500" : "bg-brand-100 text-brand-600")}>{n.type === "match" ? <UnionMark size={16} tone="white" /> : <Icon size={22} weight="fill" />}</span>}
        {actor && <span className="absolute -bottom-0.5 -right-0.5 grid h-[22px] w-[22px] place-items-center rounded-full bg-brand-500 text-white ring-2 ring-white"><Icon size={12} weight="fill" /></span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold">{n.title}</span>
        <span className="block text-[14.5px] leading-snug text-muted">{n.text}</span>
        <span className="mt-1 block text-[12.5px] text-faint">{ago(n.at)}</span>
      </span>
      {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" aria-label="Non lue" />}
    </button>
  );
}

export default function Notifications() {
  const notifs = useStore((s) => s.notifs);
  const readAll = useStore((s) => s.readAllNotifs);
  const unread = notifs.some((n) => !n.read);
  const today = notifs.filter((n) => Date.now() - n.at < 864e5);
  const older = notifs.filter((n) => Date.now() - n.at >= 864e5);
  return (
    <div className="min-h-full bg-white">
      <Header title="Notifications" right={<>
        {unread && <IconBtn label="Tout marquer comme lu" onClick={readAll}><Checks size={22} /></IconBtn>}
        <Link href="/parametres?section=notifications"><IconBtn label="Régler mes notifications"><Gear size={22} /></IconBtn></Link>
      </>} />
      {notifs.length === 0 ? (
        <Empty icon={<BellSimple size={30} weight="duotone" />} title="Rien de nouveau" text="Likes, Matchs, messages et demandes d'ami apparaîtront ici." />
      ) : (
        <div className="pb-8">
          {today.length > 0 && <h2 className="px-4 pb-1 pt-4 text-[14px] font-semibold text-muted">Aujourd'hui</h2>}
          {today.map((n) => <Item key={n.id} n={n} />)}
          {older.length > 0 && <h2 className="px-4 pb-1 pt-5 text-[14px] font-semibold text-muted">Plus tôt</h2>}
          {older.map((n) => <Item key={n.id} n={n} />)}
        </div>
      )}
    </div>
  );
}
