"use client";

import { Briefcase, Camera, Check, CheckCircle, Lock, QrCode, WarningCircle } from "@phosphor-icons/react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Btn, Header, Missing, Portrait, Sheet } from "@/components/ui";
import { byId } from "@/lib/data";
import { hasEnded } from "@/lib/events";
import { seatCode } from "@/lib/ticket";
import { Sale, isPro, useStore } from "@/lib/store";
import { ago, cx, eventDate, fcfa } from "@/lib/utils";

const NONE: Sale[] = [];
type Result = { tone: "ok" | "warn" | "danger"; text: string } | null;

/** Lecture du QR code par l'appareil photo, là où le navigateur sait le faire (Chrome sur Android). */
type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
const scanSupported = () => typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;

function Scanner({ open, onClose, onCode }: { open: boolean; onClose: () => void; onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const found = useRef(onCode);
  found.current = onCode;
  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let timer = 0;
    let stop = false;
    setError("");
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stop || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const Ctor = (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        const detector = new Ctor({ formats: ["qr_code"] });
        const loop = async () => {
          if (stop || !video.current) return;
          const codes = await detector.detect(video.current).catch(() => []);
          if (codes[0]?.rawValue) return found.current(codes[0].rawValue);
          timer = window.setTimeout(loop, 250);
        };
        loop();
      } catch {
        setError("L'appareil photo n'est pas accessible. Autorisez-le dans le navigateur, ou saisissez la référence du billet.");
      }
    })();
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="Scanner un billet">
      {error ? <p className="text-[15px] leading-relaxed text-muted">{error}</p> : (
        <div className="relative overflow-hidden rounded-[22px] bg-brand-900">
          <video ref={video} muted playsInline className="aspect-square w-full object-cover" />
          <span className="pointer-events-none absolute inset-[18%] rounded-[24px] border-[3px] border-white/90" aria-hidden />
        </div>
      )}
      <p className="mt-3 text-center text-[14px] text-muted">Placez le QR code du billet dans le cadre.</p>
    </Sheet>
  );
}

export default function Gestion() {
  const { id } = useParams<{ id: string }>();
  const e = useStore((s) => s.events.find((x) => x.id === id && x.mine));
  const sales = useStore((s) => s.sales[id] ?? NONE);
  const pro = useStore(isPro);
  const { checkIn } = useStore.getState();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [scan, setScan] = useState(false);
  const [canScan, setCanScan] = useState(false);
  useEffect(() => setCanScan(scanSupported()), []);
  if (!e) return <Missing title="Tableau de bord introuvable" text="Seul l'organisateur d'un événement peut voir ses ventes." />;

  const paid = e.tiers.length > 0;
  const sold = e.taken;
  const revenue = sales.reduce((n, x) => n + x.price * x.qty, 0);
  const entered = sales.reduce((n, x) => n + x.entered.length, 0);
  const soldInSales = sales.reduce((n, x) => n + x.qty, 0);
  const d = eventDate(e.at);
  const verify = (raw: string) => {
    const ref = raw.trim().toUpperCase();
    if (!ref) return;
    const sale = sales.find((x) => Array.from({ length: x.qty }, (_, i) => seatCode(x.code, i, x.qty)).includes(ref));
    const name = sale ? `${byId(sale.memberId)?.firstName ?? "Participant"}${sale.tierName ? `, ${sale.tierName}` : ""}` : "";
    const r = checkIn(e.id, ref);
    setResult(r === "ok" ? { tone: "ok", text: `Entrée validée : ${name}` } : r === "deja" ? { tone: "warn", text: `Billet déjà utilisé : ${name}` } : { tone: "danger", text: `Aucun billet ${ref} pour cet événement` });
    setCode("");
  };

  return (
    <div className="min-h-full bg-mist pb-10">
      <Header title="Tableau de bord" />
      <div className="space-y-3 px-3 pt-3">
        <div className="flex items-center gap-3 rounded-[22px] bg-white p-3 shadow-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.image} alt="" className="h-14 w-14 rounded-2xl object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[16.5px] font-semibold">{e.title}</span>
            <span className="block text-[13.5px] text-muted first-letter:uppercase">{d.weekday} {d.day} {d.month}, {d.time}{hasEnded(e) && ", terminé"}</span>
          </span>
          {pro && <span className="flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-semibold text-brand-700"><Briefcase size={13} weight="fill" />Pro</span>}
        </div>

        {e.pending ? (
          <p className="rounded-[22px] bg-white p-5 text-[15px] leading-relaxed text-muted shadow-soft">Votre événement est en cours de relecture. Les ventes apparaîtront ici dès qu'il sera publié.</p>
        ) : (
          <>
            <section className="rounded-[22px] bg-white p-4 shadow-soft">
              <div className="flex items-baseline justify-between">
                <span className="text-[14.5px] text-muted">{paid ? "Billets vendus" : "Inscriptions"}</span>
                <span className="text-[14px] text-muted">{e.seats - sold} places restantes</span>
              </div>
              <p className="mt-1 font-display text-[30px] font-semibold leading-none text-brand-800" aria-live="polite">{sold}<span className="text-[17px] font-medium text-muted"> / {e.seats}</span></p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-brand-500 transition-all duration-700" style={{ width: `${Math.min(100, (sold / e.seats) * 100)}%` }} /></div>
            </section>

            {pro ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {[[paid ? revenue.toLocaleString("fr-FR").replace(/\u202f| /g, " ") : "Gratuit", paid ? "Recettes, FCFA" : "Recettes"], [String(e.views ?? 0), "Visites"], [`${entered} / ${soldInSales}`, "Entrées"]].map(([n, label]) => (
                    <div key={label} className="rounded-[20px] bg-white px-3 py-3.5 shadow-soft">
                      <span className="block truncate font-display text-[17px] font-semibold text-ink">{n}</span>
                      <span className="block text-[13px] text-muted">{label}</span>
                    </div>
                  ))}
                </div>
                {paid && <p className="px-1 text-[13px] leading-snug text-muted">Recettes reversées sur votre Mobile Money après l'événement. Les frais de service sont payés par les acheteurs, en plus du prix du billet.</p>}

                {paid && (
                  <section className="rounded-[22px] bg-white p-4 shadow-soft">
                    <h2 className="font-display text-[17px] font-semibold">Par type de billet</h2>
                    <ul className="mt-3 space-y-3.5">
                      {e.tiers.map((t) => {
                        const rev = sales.filter((x) => x.tierId === t.id).reduce((n, x) => n + x.price * x.qty, 0);
                        return (
                          <li key={t.id}>
                            <div className="flex items-baseline justify-between text-[15px]"><span className="font-semibold">{t.name}</span><span className="text-muted">{t.taken} / {t.seats}, {fcfa(rev)}</span></div>
                            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-brand-500 transition-all duration-700" style={{ width: `${Math.min(100, (t.taken / t.seats) * 100)}%` }} /></div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                <section className="rounded-[22px] bg-white p-4 shadow-soft">
                  <h2 className="font-display text-[17px] font-semibold">Contrôle des entrées</h2>
                  <p className="mt-1 text-[14px] leading-snug text-muted">{canScan ? "Scannez le QR code du billet, ou saisissez la référence imprimée dessous." : "Saisissez la référence imprimée sous le QR code du billet."}</p>
                  {canScan && <Btn full className="mt-3" onClick={() => setScan(true)}><Camera size={20} weight="fill" />Scanner un billet</Btn>}
                  <form className="mt-3 flex gap-2" onSubmit={(ev) => { ev.preventDefault(); verify(code); }}>
                    <input value={code} onChange={(ev) => setCode(ev.target.value.toUpperCase().slice(0, 14))} placeholder="CU-XXXXXX" aria-label="Référence du billet" autoCapitalize="characters" className="h-12 min-w-0 flex-1 rounded-2xl border border-line px-4 font-display text-[16px] tracking-wide outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
                    <Btn size="md" tone={canScan ? "soft" : "primary"} className="h-12" disabled={code.trim().length < 4}><QrCode size={18} />Valider</Btn>
                  </form>
                  {result && (
                    <p role="status" className={cx("mt-3 flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-[14.5px] font-medium", result.tone === "ok" && "bg-ok-50 text-ok", result.tone === "warn" && "bg-gold-50 text-gold-700", result.tone === "danger" && "bg-danger-50 text-danger")}>
                      {result.tone === "ok" ? <CheckCircle size={20} weight="fill" /> : <WarningCircle size={20} weight="fill" />}{result.text}
                    </p>
                  )}
                </section>

                <section className="rounded-[22px] bg-white p-4 shadow-soft">
                  <h2 className="font-display text-[17px] font-semibold">Participants <span className="text-muted">({soldInSales})</span></h2>
                  {sales.length === 0 ? <p className="mt-2 text-[14.5px] text-muted">Pas encore de {paid ? "billet vendu" : "participant"}. Partagez votre événement pour lancer les ventes.</p> : (
                    <ul className="mt-2 divide-y divide-line/70">
                      {sales.map((x) => {
                        const m = byId(x.memberId);
                        const codes = Array.from({ length: x.qty }, (_, i) => seatCode(x.code, i, x.qty));
                        const next = codes.find((c) => !x.entered.includes(c));
                        return (
                          <li key={x.id} className="flex items-center gap-3 py-3">
                            <Portrait who={m} size={40} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[15px] font-semibold">{m ? `${m.firstName} ${m.lastName}` : "Participant"}</span>
                              <span className="block truncate text-[13px] text-muted">{x.qty > 1 ? `${x.qty} places` : "1 place"}{x.tierName && ` ${x.tierName}`}, {ago(x.at)}</span>
                            </span>
                            {next ? (
                              <button onClick={() => verify(next)} aria-label={`Valider l'entrée de ${m?.firstName ?? "ce participant"}`} className="h-9 shrink-0 rounded-full bg-brand-50 px-3.5 text-[13.5px] font-semibold text-brand-700 transition active:scale-95">{x.qty > 1 && x.entered.length > 0 ? `${x.entered.length}/${x.qty}, valider` : "Valider"}</button>
                            ) : (
                              <span className="flex shrink-0 items-center gap-1 text-[13.5px] font-semibold text-ok"><Check size={16} weight="bold" />{x.qty > 1 ? "Tous entrés" : "Entré"}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </>
            ) : (
              <section className="relative overflow-hidden rounded-[22px] bg-white p-4 shadow-soft">
                <div className="pointer-events-none select-none blur-[5px]" aria-hidden>
                  <div className="grid grid-cols-3 gap-2">{["148 500 FCFA", "412", "0 / 18"].map((n) => <div key={n} className="rounded-2xl bg-mist px-3 py-3"><span className="block font-display text-[16px] font-semibold">{n}</span><span className="block text-[12.5px] text-muted">Détail</span></div>)}</div>
                  <div className="mt-3 space-y-2">{[0, 1, 2].map((k) => <div key={k} className="flex items-center gap-3"><span className="h-9 w-9 rounded-full bg-brand-100" /><span className="h-3 flex-1 rounded-full bg-mist" /></div>)}</div>
                </div>
                <div className="absolute inset-0 grid place-items-center bg-white/55 p-5 text-center">
                  <div>
                    <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600"><Lock size={21} weight="fill" /></span>
                    <p className="mt-2 font-display text-[17px] font-semibold">Recettes, visites et participants</p>
                    <p className="mx-auto mt-1 max-w-[30ch] text-[14px] leading-snug text-muted">Suivez vos ventes en détail et validez les billets à l'entrée avec CoeurUni Pro.</p>
                    <Btn size="md" className="mt-3" href="/pro"><Briefcase size={18} weight="fill" />Découvrir Pro</Btn>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </div>
      <Scanner open={scan} onClose={() => setScan(false)} onCode={(c) => { setScan(false); verify(c); }} />
    </div>
  );
}
