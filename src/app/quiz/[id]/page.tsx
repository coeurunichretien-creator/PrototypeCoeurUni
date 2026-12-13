"use client";

import { CheckCircle, X, XCircle } from "@phosphor-icons/react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Btn, IconBtn, Missing } from "@/components/ui";
import { QUIZZES } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function QuizPlay() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const saveQuiz = useStore((s) => s.saveQuiz);
  const quiz = QUIZZES.find((q) => q.id === id);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  // Les réponses sont mélangées à chaque partie : la bonne n'est pas toujours à la même place.
  const [order] = useState(() => (quiz?.questions ?? []).map((x) => x.options.map((_, k) => k).sort(() => Math.random() - 0.5)));
  if (!quiz) return <Missing title="Quiz introuvable" text="Ce quiz n'existe pas ou a été retiré." />;
  const q = quiz.questions[i];
  const total = quiz.questions.length;

  if (done) {
    const msg = score === total ? "Sans faute. Vous connaissez vos Écritures." : score >= total * 0.6 ? "Beau parcours. Encore un effort pour le sans-faute." : "Chaque erreur est une occasion de rouvrir sa Bible.";
    return (
      <div className="flex min-h-full flex-col items-center justify-center bg-white px-7 text-center">
        <div className="relative grid h-40 w-40 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90"><circle cx="50" cy="50" r="44" fill="none" stroke="#eee6fa" strokeWidth="9" />{score > 0 && <circle cx="50" cy="50" r="44" fill="none" stroke="#8055c7" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(score / total) * 276.5} 276.5`} />}</svg>
          <span className="font-display text-[44px] font-semibold text-brand-800">{score}<span className="text-[22px] text-faint">/{total}</span></span>
        </div>
        <h1 className="mt-6 font-display text-[26px] font-semibold">{quiz.title}</h1>
        <p className="mt-2 max-w-[28ch] text-[16px] leading-relaxed text-muted">{msg}</p>
        <div className="mt-8 flex w-full flex-col gap-2.5">
          <Btn full onClick={() => { setI(0); setPicked(null); setScore(0); setDone(false); }}>Rejouer</Btn>
          <Btn full tone="soft" onClick={() => router.replace("/quiz")}>Voir les autres quiz</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="sticky top-0 z-10 flex h-14 items-center gap-3 bg-white px-2">
        <IconBtn label="Quitter le quiz" onClick={() => (window.history.length > 1 ? router.back() : router.replace("/quiz"))}><X size={22} /></IconBtn>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-brand-500 transition-all duration-300" style={{ width: `${((i + (picked !== null ? 1 : 0)) / total) * 100}%` }} /></div>
        <span className="pr-3 text-[14px] font-semibold tabular-nums text-muted">{i + 1}/{total}</span>
      </div>
      <div className="flex-1 px-5 pb-6 pt-4">
        <p className="text-[14px] font-medium text-brand-600">{quiz.level}</p>
        <h1 className="mt-2 font-display text-[24px] font-semibold leading-[1.2]">{q.q}</h1>
        <div className="mt-6 space-y-2.5">
          {order[i].map((k, pos) => {
            const o = q.options[k];
            const right = picked !== null && k === q.answer;
            const wrong = picked === k && k !== q.answer;
            return (
              <button key={o} disabled={picked !== null} onClick={() => { setPicked(k); if (k === q.answer) setScore(score + 1); }}
                className={cx("flex min-h-[56px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16.5px] font-medium transition active:scale-[0.99]", right ? "border-ok bg-ok-50 text-ok" : wrong ? "border-danger bg-danger-50 text-danger" : picked !== null ? "border-line text-faint" : "border-line hover:border-brand-300")}>
                <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold", right || wrong ? "bg-transparent" : "bg-brand-50 text-brand-700")}>{right ? <CheckCircle size={26} weight="fill" /> : wrong ? <XCircle size={26} weight="fill" /> : "ABCD"[pos]}</span>
                <span className="flex-1">{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className="mt-5 animate-fade rounded-[20px] bg-brand-50 p-4">
            <p className="text-[14.5px] font-semibold text-brand-800">{picked === q.answer ? "Bonne réponse" : `La bonne réponse : ${q.options[q.answer]}`}</p>
            <p className="mt-1 text-[15.5px] leading-relaxed text-brand-900">{q.why}</p>
          </div>
        )}
      </div>
      {picked !== null && (
        <div className="sticky bottom-0 border-t border-line/70 bg-white px-5 pb-4 pt-3 safe-b">
          <Btn full onClick={() => { if (i < total - 1) { setI(i + 1); setPicked(null); } else { saveQuiz(quiz.id, score, total); setDone(true); } }}>{i < total - 1 ? "Question suivante" : "Voir mon score"}</Btn>
        </div>
      )}
    </div>
  );
}
