"use client";

import { useState } from "react";
import { VideoThumb } from "@/components/shared";
import { Chip, Header } from "@/components/ui";
import { VIDEOS, VIDEO_CATEGORIES } from "@/lib/data";

export default function Videos() {
  const [cat, setCat] = useState<string>("Toutes");
  const list = VIDEOS.filter((v) => cat === "Toutes" || v.category === cat);
  return (
    <div className="min-h-full">
      <Header title="Vidéos" sub={
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pb-3">
          {["Toutes", ...VIDEO_CATEGORIES].map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
        </div>
      } />
      <div className="space-y-3 px-3 pb-8 pt-3">
        {list.map((v) => (
          <article key={v.id} className="overflow-hidden rounded-[22px] bg-white shadow-soft">
            <div className="relative">
              <VideoThumb id={v.id} />
              {v.sponsored && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[12.5px] font-semibold text-brand-800 shadow-soft">Sponsorisé</span>}
            </div>
            <div className="p-4">
              <h2 className="text-[16.5px] font-semibold leading-snug">{v.title}</h2>
              <p className="mt-1 text-[14px] text-muted">{v.channel}, {v.minutes} min</p>
              <span className="mt-2.5 inline-block rounded-full bg-brand-50 px-3 py-1 text-[13px] font-medium text-brand-700">{v.category}</span>
            </div>
          </article>
        ))}
        <p className="px-4 pt-2 text-center text-[13px] leading-relaxed text-faint">Les vidéos s'ouvrent sur YouTube. Les contenus sponsorisés sont toujours signalés.</p>
      </div>
    </div>
  );
}
