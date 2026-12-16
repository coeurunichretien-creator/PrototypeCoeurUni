"use client";

import { ArrowLeft } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Choice, CommunityInputs, CoverPicker, MotivationPicker, MultiChips, PhotoPicker } from "@/components/profile";
import { Area, Btn, Field, IconBtn, Pick, Sheet } from "@/components/ui";
import { CONFESSIONS, COUNTRIES, EXPECTATIONS, INTENTS, INTERESTS, PRACTICES, TIMELINES } from "@/lib/data";
import { Me, useStore, wantsDating } from "@/lib/store";
import { ageFrom, cx } from "@/lib/utils";
import { TEXT } from "@/lib/limits";

const DRAFT = "coeuruni-brouillon-profil";

const ALL_STEPS = [
  { key: "identite", title: "Faisons connaissance", text: "Votre prénom et votre âge apparaissent sur votre profil. Votre nom reste discret." },
  { key: "lieu", title: "Où vivez-vous ?", text: "Pour vous présenter des membres et des événements proches de vous, ou dans le pays de votre choix." },
  { key: "photo", title: "Votre visage, ou un avatar", text: "Une photo réelle inspire confiance. Vous pouvez aussi commencer avec un avatar et changer plus tard." },
  { key: "foi", title: "Votre vie de foi", text: "Ces informations aident à trouver des membres qui vivent leur foi comme vous." },
  { key: "motivations", title: "Qu'est-ce qui vous amène ?", text: "CoeurUni est une communauté chrétienne : on y prie, on y partage, on s'y fait des amis, et certains y rencontrent leur conjoint. Choisissez tout ce qui vous correspond." },
  { key: "projet", title: "Votre projet de couple", text: "Les rencontres de CoeurUni s'adressent à celles et ceux qui cherchent un engagement. Dites ce que vous espérez." },
  { key: "bio", title: "Quelques mots sur vous", text: "Écrivez comme vous parleriez à quelqu'un que vous venez de rencontrer à la sortie de l'église." },
] as const;
type StepKey = (typeof ALL_STEPS)[number]["key"];

export default function CreationProfil() {
  const { completeProfile, deleteAccount, say } = useStore.getState();
  // Le brouillon est gardé le temps de la session : un rechargement ne fait pas tout recommencer.
  const draft = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? "null") as { step: number; me: Me } | null; } catch { return null; } };
  const [step, setStep] = useState(() => draft()?.step ?? 0);
  const [me, setMe] = useState<Me>(() => draft()?.me ?? { firstName: "", lastName: "", gender: "" as Me["gender"], birth: "", country: "", city: "", job: "", bio: "", confession: "", practice: "", church: "", intent: "", timeline: "", expectations: [], interests: [], motivations: [] });
  const [quit, setQuit] = useState(false);
  useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ step, me })); } catch { /* photo trop lourde : brouillon ignoré */ } }, [step, me]);
  const up = (p: Partial<Me>) => setMe((m) => ({ ...m, ...p }));
  const age = me.birth ? ageFrom(me.birth) : 0;
  // L'étape « projet de couple » n'est posée qu'à ceux qui viennent aussi pour rencontrer quelqu'un.
  const dating = wantsDating(me);
  const STEPS = ALL_STEPS.filter((s) => s.key !== "projet" || dating);
  const at: StepKey = STEPS[Math.min(step, STEPS.length - 1)].key;
  const valid = {
    identite: me.firstName.trim().length >= 2 && !!me.gender && age >= 18 && age < 100,
    lieu: !!me.country && !!me.city,
    photo: !!me.photo || !!me.avatar,
    foi: !!me.confession && !!me.practice,
    motivations: (me.motivations ?? []).length > 0,
    projet: !!me.intent && !!me.timeline && me.expectations.length > 0,
    bio: me.bio.trim().length >= 30 && me.interests.length >= 2,
  }[at];
  const next = () => {
    if (step < STEPS.length - 1) return setStep(step + 1);
    sessionStorage.removeItem(DRAFT);
    completeProfile({ ...me, firstName: me.firstName.trim(), bio: me.bio.trim(), ...(dating ? {} : { intent: "", timeline: "", expectations: [] }) });
    say(`Bienvenue ${me.firstName.trim()}, votre profil est en ligne`);
  };

  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="sticky top-0 z-10 bg-white px-2 pt-2">
        <div className="flex h-12 items-center gap-2">
          <IconBtn label={step === 0 ? "Abandonner l'inscription" : "Étape précédente"} onClick={() => (step === 0 ? setQuit(true) : setStep(step - 1))}><ArrowLeft size={22} /></IconBtn>
          <div className="flex flex-1 gap-1.5 pr-3" aria-label={`Étape ${step + 1} sur ${STEPS.length}`}>
            {STEPS.map((_, i) => <span key={i} className={cx("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-brand-500" : "bg-brand-100")} />)}
          </div>
          <span className="pr-3 text-[13.5px] font-medium tabular-nums text-muted">{step + 1}/{STEPS.length}</span>
        </div>
      </div>

      <div className="flex-1 px-6 pb-6 pt-4">
        <h1 className="font-display text-[28px] font-semibold leading-[1.12] text-brand-900">{STEPS.find((s) => s.key === at)!.title}</h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{STEPS.find((s) => s.key === at)!.text}</p>

        <div className="mt-6 space-y-4">
          {at === "identite" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Prénom" maxLength={TEXT.name} autoComplete="given-name" value={me.firstName} onChange={(e) => up({ firstName: e.target.value })} placeholder="Marie" />
                <Field label="Nom" maxLength={TEXT.name} autoComplete="family-name" value={me.lastName} onChange={(e) => up({ lastName: e.target.value })} placeholder="Gomis" />
              </div>
              <div>
                <span className="mb-1.5 block text-[14px] font-medium">Je suis</span>
                <div className="grid grid-cols-2 gap-3">
                  {(["femme", "homme"] as const).map((g) => (
                    <button key={g} type="button" aria-pressed={me.gender === g} onClick={() => up({ gender: g })} className={cx("h-[52px] rounded-2xl border-2 text-[16px] font-semibold transition active:scale-95", me.gender === g ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line")}>{g === "femme" ? "Une femme" : "Un homme"}</button>
                  ))}
                </div>
              </div>
              <Field label="Date de naissance" type="date" max={new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)} value={me.birth} onChange={(e) => up({ birth: e.target.value })} error={!me.birth ? "" : age < 18 ? "CoeurUni est réservé aux personnes majeures." : age >= 100 ? "Vérifiez l'année de naissance." : ""} hint={age >= 18 && age < 100 ? `Vous avez ${age} ans. Seul votre âge est affiché.` : "Seul votre âge sera affiché."} />
            </>
          )}
          {at === "lieu" && (
            <>
              <Pick label="Pays" value={me.country} onChange={(country) => up({ country, city: "" })} options={Object.keys(COUNTRIES)} placeholder="Choisir un pays" />
              <Pick label="Ville" value={me.city} onChange={(city) => up({ city })} options={COUNTRIES[me.country] ?? []} placeholder={me.country ? "Choisir une ville" : "Choisissez d'abord un pays"} />
              <Field label="Métier ou études (facultatif)" maxLength={TEXT.job} value={me.job} onChange={(e) => up({ job: e.target.value })} placeholder="Infirmière, étudiant en droit…" />
            </>
          )}
          {at === "photo" && (
            <>
              <PhotoPicker photo={me.photo} avatar={me.avatar} onChange={up} />
              <div className="pt-3"><span className="mb-2 block text-[14px] font-medium">Photo de couverture (facultatif)</span><CoverPicker cover={me.cover} onChange={up} /></div>
            </>
          )}
          {at === "foi" && (
            <>
              <div><span className="mb-2 block text-[14px] font-medium">Confession</span><MultiChips options={CONFESSIONS} value={me.confession ? [me.confession] : []} onChange={(v) => up({ confession: v[v.length - 1] ?? "" })} /></div>
              <div><span className="mb-2 mt-2 block text-[14px] font-medium">Votre pratique</span><Choice options={PRACTICES} value={me.practice} onChange={(practice) => up({ practice })} /></div>
              {/* Les deux champs suivent la confession choisie : paroisse et diocèse, église et assemblée… */}
              {!!me.confession && <CommunityInputs optional confession={me.confession} church={me.church} network={me.network ?? ""} onChange={up} />}
            </>
          )}
          {at === "motivations" && (
            <>
              <MotivationPicker value={me.motivations ?? []} onChange={(motivations) => up({ motivations })} />
              <p className="text-[13.5px] leading-snug text-muted">{dating ? "Votre profil sera proposé dans les rencontres." : "Sans le premier choix, votre profil n'apparaît pas dans les rencontres. Vous pourrez changer d'avis à tout moment."}</p>
            </>
          )}
          {at === "projet" && (
            <>
              <div><span className="mb-2 block text-[14px] font-medium">Ce que je recherche</span><Choice options={INTENTS} value={me.intent} onChange={(intent) => up({ intent })} /></div>
              <div><span className="mb-2 mt-2 block text-[14px] font-medium">À quelle échéance ?</span><MultiChips options={TIMELINES} value={me.timeline ? [me.timeline] : []} onChange={(v) => up({ timeline: v[v.length - 1] ?? "" })} /></div>
              <div><span className="mb-2 mt-2 block text-[14px] font-medium">Ce qui compte pour moi dans un couple</span><MultiChips options={EXPECTATIONS} value={me.expectations} onChange={(expectations) => up({ expectations })} max={4} /><p className="mt-2 text-[13px] text-muted">Jusqu'à 4 choix.</p></div>
            </>
          )}
          {at === "bio" && (
            <>
              <div>
                <Area grow label="Présentation" rows={5} maxLength={TEXT.bio} value={me.bio} onChange={(e) => up({ bio: e.target.value })} placeholder="Ce qui me fait rire, ce que je fais le dimanche, ce que j'espère construire…" />
                <p className={cx("mt-1.5 text-right text-[13px] tabular-nums", me.bio.trim().length < 30 ? "text-muted" : "text-ok")}>{me.bio.trim().length < 30 ? `Encore ${30 - me.bio.trim().length} caractères` : `${me.bio.length}/400`}</p>
              </div>
              <div><span className="mb-2 block text-[14px] font-medium">Centres d'intérêt</span><MultiChips options={INTERESTS} value={me.interests} onChange={(interests) => up({ interests })} max={5} /><p className="mt-2 text-[13px] text-muted">De 2 à 5 choix.</p></div>
            </>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-line/70 bg-white/95 px-6 pb-4 pt-3 backdrop-blur safe-b">
        <Btn full disabled={!valid} onClick={next}>{step === STEPS.length - 1 ? "Publier mon profil" : "Continuer"}</Btn>
      </div>
      <Sheet open={quit} onClose={() => setQuit(false)} title="Abandonner l'inscription ?">
        <p className="text-[15px] leading-relaxed text-muted">Votre compte ne sera pas créé et il faudra recommencer avec votre adresse e-mail.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setQuit(false)}>Continuer</Btn><Btn tone="danger" className="flex-1" onClick={() => { sessionStorage.removeItem(DRAFT); deleteAccount(); }}>Abandonner</Btn></div>
      </Sheet>
    </div>
  );
}
