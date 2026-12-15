"use client";

import { CalendarBlank, MapPin, Plus, Ticket, VideoCamera } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { EventCard } from "@/components/events";
import { Btn, Chip, Empty, IconBtn, Segmented } from "@/components/ui";
import { CATEGORY_SHORT, EVENT_CATEGORIES } from "@/lib/data";
import { byFeaturedThenDate, hasEnded } from "@/lib/events";
import { useStore } from "@/lib/store";

export default function Evenements() {
  const events = useStore((s) => s.events);
  const tickets = useStore((s) => s.tickets);
  const interested = useStore((s) => s.interested);
  const me = useStore((s) => s.me)!;
  const [tab, setTab] = useState<"tous" | "miens">(() => (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("vue") === "miens" ? "miens" : "tous"));
  const [cat, setCat] = useState("");
  const [near, setNear] = useState(false);
  const [online, setOnline] = useState(false);

  const upcoming = events.filter((e) => !e.pending && !hasEnded(e)).sort(byFeaturedThenDate);
  const list = upcoming.filter((e) => (!cat || e.category === cat) && (!near || e.online || e.country === me.country) && (!online || e.online));
  const mine = events.filter((e) => tickets.some((t) => t.eventId === e.id) || interested.includes(e.id) || e.mine).sort((a, b) => a.at - b.at);
  const filtered = !!cat || near || online;

  return (
    <div>
      <header className="sticky top-0 z-20 bg-white/92 backdrop-blur-md">
        <div className="flex h-14 items-center px-4">
          <h1 className="flex-1 font-display text-[24px] font-semibold">Événements</h1>
          <IconBtn href="/evenements/proposer" label="Proposer un événement" className="bg-brand-500 text-white hover:bg-brand-600"><Plus size={20} weight="bold" /></IconBtn>
        </div>
        <div className="px-3 pb-2.5"><Segmented value={tab} onChange={setTab} items={[{ key: "tous", label: "À venir", Icon: CalendarBlank }, { key: "miens", label: "Mes événements", Icon: Ticket, badge: mine.length }]} /></div>
        {tab === "tous" && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pb-3">
            <Chip active={near} onClick={() => setNear(!near)}><MapPin size={16} weight={near ? "fill" : "regular"} />{me.country}</Chip>
            <Chip active={online} onClick={() => setOnline(!online)}><VideoCamera size={16} weight={online ? "fill" : "regular"} />En ligne</Chip>
            <span className="my-2 w-px shrink-0 bg-line" />
            {EVENT_CATEGORIES.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? "" : c)}>{CATEGORY_SHORT[c]}</Chip>)}
          </div>
        )}
      </header>

      {tab === "tous" ? (
        <div className="space-y-3 px-3 pb-8 pt-3">
          {list.length === 0 ? (
            <Empty icon={<CalendarBlank size={30} weight="duotone" />} title="Aucun événement trouvé" text="Essayez une autre catégorie, ou élargissez à tous les pays." action={<Btn size="md" onClick={() => { setCat(""); setNear(false); setOnline(false); }}>Voir tous les événements</Btn>} />
          ) : (
            <>
              {!filtered && <EventCard e={list[0]} big />}
              {!filtered && <h2 className="px-1 pt-3 font-display text-[19px] font-semibold">Dans les prochaines semaines</h2>}
              {list.slice(filtered ? 0 : 1).map((e) => <EventCard key={e.id} e={e} />)}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3 px-3 pb-8 pt-3">
          {mine.length === 0 ? (
            <Empty icon={<Ticket size={30} weight="duotone" />} title="Aucun événement pour l'instant" text="Vos billets, les événements qui vous intéressent et ceux que vous proposez apparaîtront ici." action={<Btn size="md" onClick={() => setTab("tous")}>Parcourir les événements</Btn>} />
          ) : mine.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
