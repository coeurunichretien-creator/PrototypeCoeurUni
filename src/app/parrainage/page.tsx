"use client";

import { ChatText, Copy, EnvelopeSimple, Lightning, WhatsappLogo } from "@phosphor-icons/react";
import { Btn, Header } from "@/components/ui";
import { REFERRAL_BOOST_DAYS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ago, cx } from "@/lib/utils";

export default function Parrainage() {
  const { code, filleuls } = useStore((s) => s.referral);
  const { say } = useStore.getState();
  const link = `https://coeuruni.app/i/${code}`;
  const text = `Je suis sur CoeurUni, l'app chrétienne de rencontres sérieuses et de communauté. Rejoins-moi avec mon code ${code} : ${link}`;
  const n = filleuls.length;
  const copy = async (v: string, label: string) => { try { await navigator.clipboard.writeText(v); say(`${label} copié`); } catch { say("La copie n'a pas abouti, sélectionnez le texte à la main", "warn"); } };
  const share = [
    { label: "WhatsApp", Icon: WhatsappLogo, href: `https://wa.me/?text=${encodeURIComponent(text)}`, color: "bg-[#25d366] text-white" },
    { label: "SMS", Icon: ChatText, href: `sms:?&body=${encodeURIComponent(text)}`, color: "bg-brand-500 text-white" },
    { label: "E-mail", Icon: EnvelopeSimple, href: `mailto:?subject=${encodeURIComponent("Rejoins-moi sur CoeurUni")}&body=${encodeURIComponent(text)}`, color: "bg-brand-900 text-white" },
  ];
  return (
    <div className="min-h-full bg-white">
      <Header title="Parrainage" flat />
      <div className="px-5 pb-10">
        <h1 className="font-display text-[27px] font-semibold leading-[1.12] text-brand-900">Invitez vos proches, offrez-leur {REFERRAL_BOOST_DAYS} jours de Boost</h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-muted">Votre proche crée son compte avec votre code. Dès que son profil est complété, son Boost démarre : il est mis en avant dans les rencontres. Parrainer ne vous coûte rien.</p>

        <div className="mt-5 rounded-[24px] bg-brand-50 p-5">
          <p className="text-[13.5px] font-medium text-brand-700">Votre code</p>
          <div className="mt-1 flex items-center gap-3">
            <span className="flex-1 font-display text-[30px] font-bold tracking-wide text-brand-800">{code}</span>
            <Btn size="sm" tone="white" onClick={() => copy(code, "Code")}><Copy size={16} />Copier</Btn>
          </div>
          <button onClick={() => copy(link, "Lien")} className="mt-3 flex w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 text-left text-[14px] text-muted"><span className="min-w-0 flex-1 truncate">{link}</span><Copy size={16} className="shrink-0 text-brand-600" /></button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {share.map(({ label, Icon, href, color }) => (
            <a key={label} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="flex flex-col items-center gap-2 rounded-[20px] border border-line py-3.5 transition active:scale-95">
              <span className={cx("grid h-11 w-11 place-items-center rounded-full", color)}><Icon size={22} weight="fill" /></span>
              <span className="text-[13.5px] font-semibold">{label}</span>
            </a>
          ))}
        </div>

        <h2 className="mt-8 font-display text-[19px] font-semibold">Vos filleuls</h2>
        <p className="mt-1.5 text-[14.5px] leading-normal text-muted">{n === 0 ? "Personne n'a encore rejoint CoeurUni avec votre code." : `${n} proche${n > 1 ? "s ont" : " a"} rejoint CoeurUni grâce à vous.`}</p>
        <ul className="mt-1.5 divide-y divide-line/70">
          {filleuls.map((f, i) => (
            <li key={i} className="flex items-center gap-3 py-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 font-display text-[16px] font-semibold text-brand-700">{f.name[0]}</span><span className="flex-1"><span className="block text-[15.5px] font-medium">{f.name}</span><span className="block text-[13px] text-muted">Inscription {ago(f.at)}</span></span><span className="flex items-center gap-1 text-[13.5px] font-semibold text-ok"><Lightning size={17} weight="fill" />Boost offert</span></li>
          ))}
        </ul>

        <p className="mt-5 rounded-2xl bg-mist px-4 py-3 text-[13.5px] leading-relaxed text-muted">Prototype : utilisez « Valider un filleul » dans les outils de démonstration, ou le bouton ci-dessous, pour simuler une inscription.</p>
        <Btn full tone="soft" size="md" className="mt-3" onClick={() => { useStore.getState().addReferral(); say("Un filleul a rejoint CoeurUni"); }}>Simuler l'inscription d'un filleul</Btn>
      </div>
    </div>
  );
}
