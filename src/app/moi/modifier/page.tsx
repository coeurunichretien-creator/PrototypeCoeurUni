"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Choice, CommunityInputs, CoverPicker, MotivationPicker, MultiChips, PhotoPicker } from "@/components/profile";
import { Area, Btn, Field, Header, Pick } from "@/components/ui";
import { CONFESSIONS, COUNTRIES, EXPECTATIONS, INTENTS, INTERESTS, PRACTICES, TIMELINES } from "@/lib/data";
import { Me, useStore, wantsDating } from "@/lib/store";
import { TEXT } from "@/lib/limits";

const H = ({ children }: { children: string }) => <h2 className="pt-4 font-display text-[19px] font-semibold">{children}</h2>;
const L = ({ children }: { children: string }) => <span className="mb-2 block text-[14px] font-medium">{children}</span>;

export default function ModifierProfil() {
  const router = useRouter();
  const saved = useStore((s) => s.me)!;
  const { updateMe, say } = useStore.getState();
  const [me, setMe] = useState<Me>(saved);
  const up = (p: Partial<Me>) => setMe((m) => ({ ...m, ...p }));
  const dating = wantsDating(me);
  const motivations = me.motivations ?? [];
  const valid = me.firstName.trim().length >= 2 && !!me.city && me.bio.trim().length >= 30 && me.interests.length >= 2 && motivations.length >= 1 && (!dating || (!!me.intent && !!me.timeline && me.expectations.length >= 1));
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Modifier mon profil" />
      <div className="flex-1 space-y-4 px-5 pb-6 pt-3">
        <div><L>Photo de couverture</L><CoverPicker cover={me.cover} onChange={up} /></div>
        <PhotoPicker photo={me.photo} avatar={me.avatar} onChange={up} />
        <H>Identité</H>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom" maxLength={TEXT.name} value={me.firstName} onChange={(e) => up({ firstName: e.target.value })} />
          <Field label="Nom" maxLength={TEXT.name} value={me.lastName} onChange={(e) => up({ lastName: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Pick label="Pays" value={me.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} />
          <Pick label="Ville" value={me.city} onChange={(city) => up({ city })} options={COUNTRIES[me.country] ?? []} />
        </div>
        <Field label="Métier ou études" maxLength={TEXT.job} value={me.job} onChange={(e) => up({ job: e.target.value })} />
        <Area grow label="Présentation" rows={5} maxLength={TEXT.bio} value={me.bio} onChange={(e) => up({ bio: e.target.value })} />
        <H>Vie de foi</H>
        <div><L>Confession</L><MultiChips options={CONFESSIONS} value={[me.confession]} onChange={(v) => up({ confession: v[v.length - 1] ?? me.confession })} /></div>
        <div><L>Pratique</L><Choice options={PRACTICES} value={me.practice} onChange={(practice) => up({ practice })} /></div>
        <CommunityInputs optional confession={me.confession} church={me.church} network={me.network ?? ""} onChange={up} />
        <H>Ce qui m'amène sur CoeurUni</H>
        <MotivationPicker value={motivations} onChange={(motivations) => up({ motivations })} />
        {!dating && <p className="text-[13.5px] leading-snug text-muted">Sans le premier choix, votre profil n'apparaît pas dans les rencontres.</p>}
        {dating && <>
        <H>Projet de couple</H>
        <div><L>Ce que je recherche</L><Choice options={INTENTS} value={me.intent} onChange={(intent) => up({ intent })} /></div>
        <div><L>Échéance</L><MultiChips options={TIMELINES} value={me.timeline ? [me.timeline] : []} onChange={(v) => up({ timeline: v[v.length - 1] ?? me.timeline })} /></div>
        <div><L>Ce qui compte pour moi dans un couple</L><MultiChips options={EXPECTATIONS} value={me.expectations} onChange={(expectations) => up({ expectations })} max={4} /></div>
        </>}
        <H>Centres d'intérêt</H>
        <MultiChips options={INTERESTS} value={me.interests} onChange={(interests) => up({ interests })} max={5} />
      </div>
      <div className="sticky bottom-0 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b">
        <Btn full disabled={!valid} onClick={() => { updateMe({ ...me, firstName: me.firstName.trim(), bio: me.bio.trim(), church: me.church.trim(), network: me.network?.trim() }); say("Profil mis à jour"); if (window.history.length > 1) router.back(); else router.replace("/moi"); }}>Enregistrer les modifications</Btn>
      </div>
    </div>
  );
}
