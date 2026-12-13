"use client";

import { ArrowClockwise } from "@phosphor-icons/react";
import { useEffect } from "react";
import { Btn, Empty } from "@/components/ui";

export default function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="grid min-h-full place-items-center bg-white">
      <Empty icon={<ArrowClockwise size={28} />} title="Cet écran n'a pas pu s'afficher" text="Réessayez. Si le problème continue, revenez à l'accueil." action={<div className="flex flex-col gap-2.5"><Btn size="md" onClick={() => retry()}>Réessayer</Btn><Btn size="md" tone="soft" href="/accueil">Revenir à l'accueil</Btn></div>} />
    </div>
  );
}
