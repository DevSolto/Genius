import { cookies } from "next/headers";
import { getApiBase, joinApi } from "@/lib/api";

type AnswerOption = { id: string; text: string; isCorrect?: boolean };
type Question = { id: string; text: string; options: AnswerOption[] };

async function fetchQuestionsWithGabarito(moduleId: string): Promise<Question[]> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return [];
  const url = new URL(joinApi(base, `/questions/module/${moduleId}/gabarito`));
  url.searchParams.set("page", "1");
  url.searchParams.set("limit", "100");
  try {
    const r = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) {
      // Se não autorizado ao gabarito (aluno), faz fallback para endpoint sem gabarito
      if (r.status === 401 || r.status === 403) {
        const plainUrl = new URL(joinApi(base, `/questions/module/${moduleId}`));
        plainUrl.searchParams.set("page", "1");
        plainUrl.searchParams.set("limit", "100");
        const pr = await fetch(plainUrl.toString(), {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!pr.ok) return [];
        const pdata = await pr.json();
        const parr: any[] = Array.isArray(pdata)
          ? pdata
          : Array.isArray((pdata as any)?.items)
          ? (pdata as any).items
          : Array.isArray((pdata as any)?.data)
          ? (pdata as any).data
          : [];
        return parr.map((q) => ({
          id: String(q.id),
          text: String(q.text ?? ""),
          options: Array.isArray(q.options)
            ? q.options.map((op: any) => ({ id: String(op.id), text: String(op.text ?? "") }))
            : [],
        }));
      }
      return [];
    }
    const data = await r.json();
    const arr: any[] = Array.isArray(data)
      ? data
      : Array.isArray((data as any)?.items)
        ? (data as any).items
        : Array.isArray((data as any)?.data)
          ? (data as any).data
          : [];
    return arr.map((q) => ({
      id: String(q.id),
      text: String(q.text ?? ""),
      options: Array.isArray(q.options)
        ? q.options.map((op: any) => ({ id: String(op.id), text: String(op.text ?? ""), isCorrect: Boolean(op.isCorrect) }))
        : [],
    }));
  } catch {
    return [];
  }
}

async function fetchMyAnswersMap(): Promise<Record<string, { optionId: string; isCorrect?: boolean }>> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return {};
  const url = joinApi(base, "/student-answers/me");
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });

    if (!r.ok) return {};
    const data = await r.json();
    const arr = Array.isArray(data)
      ? data
      : Array.isArray((data as any)?.items)
      ? (data as any).items
      : Array.isArray((data as any)?.data)
      ? (data as any).data
      : null;

    if (!Array.isArray(arr)) return {};

    const map: Record<string, { optionId: string; isCorrect?: boolean }> = {};
    for (const it of arr) {
      const qId = String(it?.question?.id ?? it?.questionId ?? "");
      const chosen = it?.chosenOption || it?.option || it?.answer?.option;
      const opt = it?.optionId || it?.selectedOptionId || it?.answer?.optionId || chosen?.id;
      const isCorrect = typeof it?.isCorrect === "boolean" ? it.isCorrect : chosen?.isCorrect;
      if (qId && typeof opt === "string") map[qId] = { optionId: opt, isCorrect };
    }
    return map;
  } catch {
    return {};
  }
}

export default async function Page({ params }: { params: { moduleId: string } }) {
  const [questions, answersMap] = await Promise.all([
    fetchQuestionsWithGabarito(params.moduleId),
    fetchMyAnswersMap(),
  ]);


  return (
    <div className="container py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Suas respostas</h1>
        <p className="text-muted-foreground">Módulo {params.moduleId}</p>
      </header>

      {questions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma pergunta encontrada para este módulo.</p>
      ) : (
        <ul className="space-y-6">
          {questions.map((q, idx) => (
            <li key={q.id} className="space-y-3">
              <div className="rounded-md border bg-card text-card-foreground px-4 py-3">
                <span className="font-medium mr-2">{idx + 1}.</span>
                <span>{q.text}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((op) => {
                  const isCorrect = Boolean(op.isCorrect);
                  const sel = answersMap[q.id];
                  const isSelected = sel?.optionId === op.id;
                  const selectedIsCorrect = Boolean(sel?.isCorrect);
                  const base = "rounded-md border px-4 py-3 text-sm";
                  const ok = "border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200"; // professor tone
                  const selectedOk = "border-emerald-700 bg-emerald-100 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-900/50 dark:text-emerald-100";
                  const selectedWrong = "border-rose-700 bg-rose-100 text-rose-900 dark:border-rose-500 dark:bg-rose-900/50 dark:text-rose-100";
                  const neutral = "bg-white text-card-foreground";
                  let cls = `${base} ${neutral}`;
                  if (isSelected && selectedIsCorrect) cls = `${base} ${selectedOk}`;
                  else if (isSelected && !selectedIsCorrect) cls = `${base} ${selectedWrong}`;
                  else if (!isSelected && isCorrect) cls = `${base} ${ok}`; // quando temos gabarito
                  return (
                    <div key={op.id} className={cls}>
                      {op.text}
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
