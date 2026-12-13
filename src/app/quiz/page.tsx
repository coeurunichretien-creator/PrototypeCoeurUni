"use client";

import { CaretRight, CheckCircle, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { Header } from "@/components/ui";
import { QUIZZES } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function QuizList() {
  const quiz = useStore((s) => s.quiz);
  const points = Object.values(quiz).reduce((a, q) => a + q.best, 0);
  const max = QUIZZES.reduce((a, q) => a + q.questions.length, 0);
  return (
    <div className="min-h-full">
      <Header title="Quiz bibliques" />
      <div className="px-3 pb-8 pt-3">
        <div className="rounded-[24px] bg-brand-600 p-5 text-white">
          <div className="flex items-end justify-between">
            <div><p className="text-[14px] text-white/75">Votre progression</p><p className="mt-1 font-display text-[34px] font-semibold leading-none">{points}<span className="text-[19px] text-white/60"> / {max} points</span></p></div>
            <Star size={40} weight="fill" className="text-white/25" />
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${(points / max) * 100}%` }} /></div>
          <p className="mt-3 text-[14px] text-white/80">{points === 0 ? "Commencez par le niveau débutant, chaque réponse est expliquée." : points === max ? "Sans faute sur tous les niveaux. Bravo !" : "Rejouez un quiz pour améliorer votre meilleur score."}</p>
        </div>
        <div className="mt-4 space-y-3">
          {QUIZZES.map((q) => {
            const r = quiz[q.id];
            return (
              <Link key={q.id} href={`/quiz/${q.id}`} className="flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-soft transition active:scale-[0.99]">
                <span className={cx("grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-[20px] font-semibold", r ? "bg-ok-50 text-ok" : "bg-brand-50 text-brand-600")}>{r ? <CheckCircle size={28} weight="fill" /> : q.questions.length}</span>
                <span className="min-w-0 flex-1">
                  <span className="text-[13px] font-medium text-brand-600">{q.level}, {q.theme.charAt(0).toLowerCase() + q.theme.slice(1)}</span>
                  <span className="block font-display text-[17px] font-semibold leading-tight">{q.title}</span>
                  <span className="mt-0.5 block text-[13.5px] text-muted">{r ? `Meilleur score ${r.best}/${r.total}, joué ${r.plays} fois` : `${q.questions.length} questions à choix multiples`}</span>
                </span>
                <CaretRight size={20} className="text-faint" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
