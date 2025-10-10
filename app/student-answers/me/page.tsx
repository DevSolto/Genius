import { cookies } from "next/headers";
import { getApiBase, joinApi } from "@/lib/api";

type AnswerOption = { id: string; text: string; isCorrect?: boolean };
type Question = { id: string; text: string; options: AnswerOption[] };
type StudentAnswerItem = {
  question: Question;
  optionId?: string;
  selectedOptionId?: string;
  answer?: { optionId?: string };
};

async function fetchMyAnswers(): Promise<StudentAnswerItem[]> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return [];
  const url = joinApi(base, "/student-answers/me");
  console.info("[StudentAnswers][Page] Buscando respostas do estudante.");
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return [];
    const data = await r.json();
    const arr: any[] = Array.isArray(data)
      ? data
      : Array.isArray((data as any)?.items)
        ? (data as any).items
        : Array.isArray((data as any)?.data)
          ? (data as any).data
          : [];
    console.info("[StudentAnswers][Page] Respostas carregadas.", {
      quantidadeRespostas: arr.length,
    });
    return arr
      .map((it: any) => {
        const question: Question | undefined = it?.question && Array.isArray(it.question?.options)
          ? {
              id: String(it.question.id),
              text: String(it.question.text ?? ""),
              options: it.question.options.map((op: any) => ({
                id: String(op.id),
                text: String(op.text ?? ""),
                isCorrect: Boolean(op.isCorrect),
              })),
            }
          : undefined;
        const selectedOptionId: string | undefined = it?.optionId || it?.selectedOptionId || it?.answer?.optionId;
        if (!question) return null;
        return { question, optionId: selectedOptionId } as StudentAnswerItem;
      })
      .filter(Boolean) as StudentAnswerItem[];
  } catch {
    console.error("[StudentAnswers][Page] Falha ao carregar respostas do estudante.");
    return [];
  }
}

export default async function Page() {
  console.info("[StudentAnswers][Page] Renderização iniciada.");
  const items = await fetchMyAnswers();

  console.info("[StudentAnswers][Page] Renderização com dados carregados.", {
    quantidadeRespostas: items.length,
  });


  return (
    <div className="container py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Minhas respostas</h1>
        <p className="text-muted-foreground">Perguntas respondidas por você</p>
      </header>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Você ainda não respondeu a nenhum módulo.</p>
      ) : (
        <ul className="space-y-6">
          {items.map((item, idx) => {
            const q = item.question;
            const selectedId = item.optionId;
            return (
              <li key={`${q.id}-${idx}`} className="space-y-3">
                <div className="rounded-md border bg-card text-card-foreground px-4 py-3">
                  <span className="font-medium mr-2">{idx + 1}.</span>
                  <span>{q.text}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((op) => {
                    const isCorrect = Boolean(op.isCorrect);
                    const isSelected = selectedId === op.id;
                    const base = "rounded-md border px-4 py-3 text-sm";
                    const ok = "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200"; // mesmo do professor
                    const selectedOk = "border-emerald-700 bg-emerald-100 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-900/50 dark:text-emerald-100"; // tom mais forte
                    const selectedWrong = "border-rose-700 bg-rose-100 text-rose-900 dark:border-rose-500 dark:bg-rose-900/50 dark:text-rose-100"; // tom mais forte
                    const neutral = "bg-card text-card-foreground";

                    let cls = `${base} ${neutral}`;
                    if (isSelected && isCorrect) cls = `${base} ${selectedOk}`;
                    else if (isSelected && !isCorrect) cls = `${base} ${selectedWrong}`;
                    else if (!isSelected && isCorrect) cls = `${base} ${ok}`;

                    return (
                      <div key={op.id} className={cls}>
                        {op.text}
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
