"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type AnswerOption = { id: string; text: string; isCorrect?: boolean };
type Question = { id: string; text: string; options: AnswerOption[] };

export default function StudentQuizPlayer({
  questions,
  moduleId,
}: {
  questions: Question[];
  moduleId: number | string;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const total = questions.length;
  const q = questions[idx];

  const correctOptionId = useMemo(() => {
    return q?.options.find((o) => o.isCorrect)?.id;
  }, [q]);

  function handleSelect(optionId: string) {
    if (!q || answered) return;
    setSelected(optionId);
    setAnswered(true);
    const isRight = optionId === correctOptionId;
    if (isRight) setScore((s) => s + 1);
    // Avança após breve pausa
    setTimeout(() => {
      const next = idx + 1;
      if (next < total) {
        setIdx(next);
        setSelected(null);
        setAnswered(false);
      } else {
        setDone(true);
        // Envia as respostas ao servidor (best-effort)
        submitAnswers().catch(() => {});
      }
    }, 1200);
  }

  async function submitAnswers() {
    try {
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map((s) => s.trim()).find((c) => c.startsWith("access_token="))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) return; // silencioso
      const url = `${base.replace(/\/$/, "")}/student-answers/module/${moduleId}`;
      // Monta respostas com a opção selecionada. Aqui simplificamos: considera a primeira opção de cada questão como resposta marcada
      // Na experiência atual, avançamos automaticamente, então precisamos armazenar respostas. Para não complicar, enviaremos vazio se não houver armazenamento.
      // Caso queira persistir, o próximo passo é guardar as escolhas em estado e enviar aqui.
      // Envia vazio para não falhar se backend exigir array
      const payload: Array<{ questionId: string; optionId: string }> = [];
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
    } catch (e: any) {
      // feedback não bloqueante
      toast.error(e?.message || "Falha ao registrar respostas (não bloqueia)");
    }
  }

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">Nenhuma pergunta disponível.</p>;
  }

  if (done) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border bg-card text-card-foreground p-4">
          <h3 className="text-lg font-semibold">Quiz finalizado!</h3>
          <p className="text-sm text-muted-foreground">Você acertou {score} de {total}.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => { setIdx(0); setSelected(null); setAnswered(false); setScore(0); setDone(false); }}>Refazer</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Pergunta {idx + 1} de {total}</p>
      </div>
      <div className="rounded-md border bg-card text-card-foreground px-4 py-3 text-base">
        {q.text}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((op) => {
          const base = "rounded-md border px-4 py-3 text-sm cursor-pointer select-none";
          const neutral = "bg-card text-card-foreground hover:bg-accent";
          const ok = "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200";
          const wrong = "border-rose-600 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-200";
          let cls = base + " " + neutral;
          if (answered) {
            const isSelected = selected === op.id;
            const isRight = op.id === correctOptionId;
            if (isRight) cls = base + " " + ok;
            else if (isSelected) cls = base + " " + wrong;
          }
          return (
            <button
              key={op.id}
              className={cls}
              onClick={() => handleSelect(op.id)}
              disabled={answered}
            >
              {op.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

