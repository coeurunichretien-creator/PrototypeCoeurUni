"use client";

import { Crown, Heart, Lock } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect } from "react";
import { AvatarArt, Btn, Certified, Empty, Header } from "@/components/ui";
import { byId } from "@/lib/data";
import { isPremium, useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function LikesRecus() {
  const likedMe = useStore((s) => s.likedMe);
  const premium = useStore(isPremium);
  const seeLikes = useStore((s) => s.seeLikes);
  useEffect(() => { seeLikes(); }, [likedMe.length, seeLikes]);
  const members = likedMe.map((id) => byId(id)!).filter(Boolean);
  return (
    <div className="min-h-full">
      <Header title="Likes reçus" />
      {members.length === 0 ? (
        <Empty icon={<Heart size={30} weight="duotone" />} title="Pas encore de like" text="Complétez votre profil et continuez à découvrir des membres : les likes arrivent vite." action={<Btn href="/rencontres" size="md">Découvrir des profils</Btn>} />
      ) : (
        <div className="px-3 pb-8 pt-3">
          {!premium && (
            <div className="mb-3 rounded-[22px] bg-gold-50 p-4 ring-1 ring-gold-100">
              <div className="flex items-center gap-2 text-gold-700"><Crown size={22} weight="fill" /><h2 className="font-display text-[18px] font-semibold">{members.length} {members.length > 1 ? "membres s'intéressent" : "membre s'intéresse"} à vous</h2></div>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/80">Avec Premium, découvrez qui vous a liké et matchez tout de suite. Sans Premium, vous croiserez ces profils au fil de la découverte.</p>
              <Btn href="/premium" full tone="gold" size="md" className="mt-3">Voir qui m'a liké</Btn>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {members.map((m) => {
              const inner = (
                <>
                  <div className={cx("h-full w-full", !premium && "scale-125 blur-[18px]")}>
                    {m.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.photo} alt="" className="h-full w-full object-cover" />
                    ) : <AvatarArt n={m.avatar ?? 1} className="h-full w-full" />}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-transparent to-transparent" />
                  {premium ? (
                    <div className="absolute inset-x-3 bottom-3 text-white">
                      <div className="flex items-center gap-1 font-display text-[18px] font-semibold">{m.firstName}, {m.age}{m.certified && <Certified size={16} className="!text-white" />}</div>
                      <div className="text-[13px] text-white/80">{m.city}</div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-gold-700"><Lock size={22} weight="fill" /></span></div>
                  )}
                </>
              );
              return premium
                ? <Link key={m.id} href={`/membre/${m.id}`} className="relative block aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-200 shadow-soft transition active:scale-95">{inner}</Link>
                : <Link key={m.id} href="/premium" aria-label="Profil masqué, réservé à Premium" className="relative block aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-200 shadow-soft">{inner}</Link>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
