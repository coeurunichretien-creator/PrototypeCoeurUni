"use client";

import { Crown, EnvelopeSimple, Globe, Lifebuoy, Prohibit, Scroll, SignOut, Trash, UserCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Btn, Field, Header, Portrait, Row, Sheet, Toggle } from "@/components/ui";
import { byId } from "@/lib/data";
import { NOTIF_LABELS, NotifType, isPremium, useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

const Section = ({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) => (
  <section id={id} className="scroll-mt-16">
    <h2 className="px-5 pb-2 pt-6 text-[14px] font-semibold text-muted">{title}</h2>
    <div className="mx-3 divide-y divide-line/70 overflow-hidden rounded-[22px] bg-white shadow-soft">{children}</div>
  </section>
);

const PRIVACY = [
  ["discoverable", "Apparaître dans les rencontres", "Désactivez pour faire une pause sans supprimer votre compte"],
  ["showOnline", "Afficher quand je suis en ligne", "Si vous le masquez, vous ne voyez plus non plus qui est en ligne"],
  ["showCity", "Afficher ma ville", "Sinon, seul votre pays est visible"],
  ["friendRequests", "Recevoir des demandes d'ami", ""],
] as const;

export default function Parametres() {
  const router = useRouter();
  const s = useStore();
  const premium = isPremium(s);
  const [sheet, setSheet] = useState<"" | "lang" | "blocked" | "delete" | "logout" | "help" | "charte">("");
  const [confirm, setConfirm] = useState("");
  const notif = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("section") === "notifications") notif.current?.scrollIntoView();
  }, []);

  return (
    <div className="pb-10">
      <Header title="Paramètres" />
      <Section title="Compte">
        <Row icon={<EnvelopeSimple size={20} />} title={s.account?.email} sub={s.account?.provider === "email" ? "Adresse vérifiée" : `Compte ${s.account?.provider === "google" ? "Google" : "Apple"}`} />
        <Row icon={<UserCircle size={20} />} title="Modifier mon profil" onClick={() => router.push("/moi/modifier")} />
        <Row icon={<Crown size={20} />} title="Abonnement" sub={premium ? "Premium actif" : "Offre gratuite"} onClick={() => router.push("/premium")} />
        <Row icon={<Globe size={20} />} title="Langue" sub="Français" onClick={() => setSheet("lang")} />
      </Section>

      <Section title="Confidentialité">
        {PRIVACY.map(([k, title, sub]) => (
          <Row key={k} title={title} sub={sub} right={<Toggle label={title} on={s.privacy[k]} onChange={(v) => { s.setPrivacy(k, v); if (k === "discoverable") s.say(v ? "Votre profil est de nouveau visible" : "Votre profil est en pause", "info"); }} />} />
        ))}
        <Row icon={<Prohibit size={20} />} title="Membres bloqués" sub={s.blocked.length ? `${s.blocked.length} membre${s.blocked.length > 1 ? "s" : ""}` : "Aucun"} onClick={() => setSheet("blocked")} />
      </Section>

      <div ref={notif} />
      <Section title="Notifications">
        {(Object.keys(NOTIF_LABELS) as NotifType[]).map((t) => <Row key={t} title={NOTIF_LABELS[t]} right={<Toggle label={NOTIF_LABELS[t]} on={s.notifPrefs[t]} onChange={(v) => s.setNotifPref(t, v)} />} />)}
      </Section>

      <Section title="Aide">
        <Row icon={<Lifebuoy size={20} />} title="Centre d'aide et sécurité" onClick={() => setSheet("help")} />
        <Row icon={<Scroll size={20} />} title="Charte de la communauté" onClick={() => setSheet("charte")} />
      </Section>

      <Section title="Session">
        <Row icon={<SignOut size={20} />} title="Se déconnecter" onClick={() => setSheet("logout")} />
        <Row danger icon={<Trash size={20} />} title="Supprimer mon compte" sub="Profil, Matchs, messages et publications" onClick={() => { setConfirm(""); setSheet("delete"); }} />
      </Section>
      <p className="pt-6 text-center text-[12.5px] text-faint">CoeurUni, prototype de la version 1</p>

      <Sheet open={sheet === "lang"} onClose={() => setSheet("")} title="Langue">
        <div className="space-y-2">
          {([["fr", "Français"], ["en", "English"]] as const).map(([k, label]) => (
            <button key={k} disabled={k !== "fr"} onClick={() => { s.setLang("fr"); setSheet(""); }} className={cx("flex h-[52px] w-full items-center justify-between rounded-2xl border-2 px-4 text-[16px] font-medium", k === "fr" ? "border-brand-500 bg-brand-50" : "border-line text-faint")}>{label}{k === "fr" ? <span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> : <span className="rounded-full bg-mist px-2.5 py-1 text-[12.5px] font-medium text-muted">Bientôt disponible</span>}</button>
          ))}
        </div>
        <p className="mt-3 text-[13.5px] leading-relaxed text-muted">L'anglais arrivera avec l'application. Le prototype est présenté en français.</p>
      </Sheet>

      <Sheet open={sheet === "blocked"} onClose={() => setSheet("")} title="Membres bloqués">
        {s.blocked.length === 0 ? <p className="py-6 text-center text-[15px] text-muted">Vous n'avez bloqué personne.</p> : (
          <ul className="divide-y divide-line/70">
            {s.blocked.map((id) => {
              const m = byId(id)!;
              return <li key={id} className="flex items-center gap-3 py-3"><Portrait who={m} size={44} /><span className="flex-1 text-[16px] font-medium">{m.firstName} {m.lastName}</span><Btn size="sm" tone="line" onClick={() => { s.unblock(id); s.say(`Vous avez débloqué ${m.firstName}`); }}>Débloquer</Btn></li>;
            })}
          </ul>
        )}
      </Sheet>

      <Sheet open={sheet === "help"} onClose={() => setSheet("")} title="Aide et sécurité">
        <div className="space-y-4 text-[15px] leading-relaxed text-ink/85">
          <p><span className="font-semibold text-ink">Ne partagez jamais d'argent.</span> Aucun membre sérieux ne vous demandera un transfert, un code Mobile Money ou vos coordonnées bancaires.</p>
          <p><span className="font-semibold text-ink">Premier rendez-vous.</span> Choisissez un lieu public, prévenez un proche, et pourquoi pas un événement CoeurUni.</p>
          <p><span className="font-semibold text-ink">Signalez sans hésiter.</span> Profil, message, publication, story, commentaire : chaque contenu peut être signalé, et chaque sanction automatique peut être réexaminée par une personne.</p>
          <p>Une question ? Écrivez à aide@coeuruni.app.</p>
        </div>
      </Sheet>
      <Sheet open={sheet === "charte"} onClose={() => setSheet("")} title="Charte de la communauté">
        <ol className="list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-ink/85">
          <li>Je suis ici avec une intention sincère : l'amitié fraternelle ou le mariage.</li>
          <li>Je respecte toutes les confessions chrétiennes et les convictions de chacun.</li>
          <li>Je me présente tel que je suis : photos, âge et situation réels.</li>
          <li>Je ne sollicite ni argent, ni contenus intimes.</li>
          <li>Je signale ce qui blesse ou met en danger un membre.</li>
        </ol>
      </Sheet>

      <Sheet open={sheet === "logout"} onClose={() => setSheet("")} title="Se déconnecter ?">
        <p className="text-[15px] leading-relaxed text-muted">Vos Matchs et vos conversations vous attendront à votre retour.</p>
        <div className="mt-5 flex gap-2.5"><Btn tone="line" className="flex-1" onClick={() => setSheet("")}>Annuler</Btn><Btn className="flex-1" onClick={() => s.signOut()}>Se déconnecter</Btn></div>
      </Sheet>
      <Sheet open={sheet === "delete"} onClose={() => setSheet("")} title="Supprimer mon compte">
        <p className="text-[15px] leading-relaxed text-muted">Votre profil, vos Matchs, vos messages, vos publications et votre abonnement seront supprimés définitivement. Cette action ne peut pas être annulée.</p>
        <Field className="mt-4" label="Pour confirmer, écrivez SUPPRIMER" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="SUPPRIMER" autoCapitalize="characters" />
        <Btn full tone="danger" className="mt-4" disabled={confirm.trim().toUpperCase() !== "SUPPRIMER"} onClick={() => { s.deleteAccount(); s.say("Votre compte a été supprimé", "info"); }}>Supprimer définitivement</Btn>
      </Sheet>
    </div>
  );
}
