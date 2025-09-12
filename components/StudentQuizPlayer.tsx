"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  // Sem tela de resultado/score; apenas envio e redirecionamento
  const [submitting, setSubmitting] = useState(false);
  const [choices, setChoices] = useState<Record<string, string>>({});

  const total = questions.length;
  const q = questions[idx];
  const answeredCount = Object.keys(choices).length;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  function handleSelect(optionId: string) {
    if (!q) return;
    setChoices((prev) => ({ ...prev, [q.id]: optionId }));
  }

  function goPrev() {
    setIdx((i) => Math.max(0, i - 1));
  }

  function goNext() {
    setIdx((i) => Math.min(total - 1, i + 1));
  }

  async function finishQuiz() {
    // Envia respostas e redireciona para a página do módulo
    await submitAnswers();
  }

  async function submitAnswers() {
    try {
      setSubmitting(true);
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map((s) => s.trim()).find((c) => c.startsWith("access_token="))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) return; // silencioso
      const url = `${base.replace(/\/$/, "")}/student-answers/module/${moduleId}`;
      // Monta respostas reais a partir das escolhas do aluno
      const payload: Array<{ questionId: string; optionId: string }> = Object.entries(choices).map(
        ([questionId, optionId]) => ({ questionId, optionId })
      );
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      toast.success("Respostas registradas");
      router.replace(`/student-answers/module/${moduleId}`);
    } catch (e: any) {
      // feedback não bloqueante
      toast.error(e?.message || "Falha ao registrar respostas (não bloqueia)");
    } finally {
      setSubmitting(false);
    }
  }

  if (total === 0) {
    return <p className="text-sm text-muted-foreground">Nenhuma pergunta disponível.</p>;
  }

  // Sem tela de resultado intermediária

  return (
    <div className="flex-1 flex flex-col justify-between gap-10">
      <div className="rounded-md border bg-card text-card-foreground px-4 text-center text-xl font-bold">
        {q.text}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((op) => {
          const base = "rounded-md border px-4 py-3 text-sm cursor-pointer select-none";
          const neutral = "bg-white text-card-foreground hover:bg-accent";
          const selectedCls = "ring-2 ring-primary bg-accent";
          const isSelected = choices[q.id] === op.id;
          const cls = base + " " + neutral + (isSelected ? ` ${selectedCls}` : "");
          return (
            <button
              key={op.id}
              className={cls}
              onClick={() => handleSelect(op.id)}
            >
              {op.text}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col items-center justify-center w-full gap-3">
        <div className="flex items-center justify-between w-full">
          <Button variant="outline" onClick={goPrev} disabled={idx === 0}>
            ← Anterior
          </Button>
          <div className="text-sm text-muted-foreground">
            Pergunta {idx + 1} de {total}
          </div>
          <Button variant="outline" onClick={goNext} disabled={idx === total - 1}>
            Próxima →
          </Button>
        </div>
        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="w-full flex items-center justify-end">
          <Button onClick={finishQuiz} disabled={answeredCount < total}>
            Finalizar
          </Button>
        </div>
      </div>
    </div>
  );
}
