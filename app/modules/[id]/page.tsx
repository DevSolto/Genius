import { cookies } from "next/headers";
import { joinApi, getApiBase } from "@/lib/api";
import AddQuestionDialog from "@/components/AddQuestionDialog";
import DeleteQuestionButton from "@/components/DeleteQuestionButton";
import DeleteModuleButton from "@/components/DeleteModuleButton";
import UserMenu from "@/components/UserMenu";
import StudentQuizPlayer from "@/components/StudentQuizPlayer";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Module = {
  id: number;
  title: string;
};

type AnswerOption = { id: string; text: string; isCorrect: boolean };
type Question = {
  id: string;
  text: string;
  options: AnswerOption[];
};

type QuestionStatsMap = Record<string, { correct: number; incorrect: number }>;

function getIsProfessorFromToken(token?: string): boolean {
  if (!token) return false;
  try {
    const [, payloadB64] = token.split(".");

    if (!payloadB64) return false;
    const json = Buffer.from(payloadB64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    const p = JSON.parse(json) as any;
    return Boolean(p?.isTeacher);
  } catch {
    return false;
  }
}

// Removida lógica de nome; apenas avatar/menubar será exibido

async function fetchModule(id: string): Promise<Module | null> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return null;
  const url = joinApi(base, `/modules/${id}`);
  console.info("[Modules][Page] Buscando dados do módulo.", { moduleId: id });
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data) return null;
    console.info("[Modules][Page] Dados do módulo recuperados.", { moduleId: id });
    return { id: Number(data.id ?? id), title: String(data.title ?? "Módulo") };
  } catch {
    console.error("[Modules][Page] Falha ao buscar módulo.", { moduleId: id });
    return null;
  }
}

async function fetchQuestions(moduleId: string, includeGabarito: boolean): Promise<Question[]> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return [];
  const path = includeGabarito
    ? `/questions/module/${moduleId}/gabarito`
    : `/questions/module/${moduleId}`;
  const url = new URL(joinApi(base, path));
  url.searchParams.set("page", "1");
  url.searchParams.set("limit", "100");
  console.info("[Modules][Page] Buscando perguntas do módulo.", {
    moduleId,
    includeGabarito,
  });
  try {
    const r = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return [];
    const data = await r.json();
    // Aceita array direto, objeto com items, ou objeto com data
    const arr: any[] = Array.isArray(data)
      ? data
      : Array.isArray((data as any)?.items)
        ? (data as any).items
        : Array.isArray((data as any)?.data)
          ? (data as any).data
          : [];
    console.info("[Modules][Page] Perguntas carregadas.", {
      moduleId,
      includeGabarito,
      quantidadePerguntas: arr.length,
    });
    return arr.map((q) => ({
      id: String(q.id),
      text: String(q.text ?? ""),
      options: Array.isArray(q.options)
        ? q.options.map((op: any) => ({
          id: String(op.id),
          text: String(op.text ?? ""),
          // aceita várias possíveis chaves para o gabarito vindas da API
          isCorrect: Boolean(op.isCorrect ?? op.correct ?? op.isRight ?? op.right ?? op.answerIsCorrect),
        }))
        : [],
    }));
  } catch {
    console.error("[Modules][Page] Falha ao buscar perguntas.", {
      moduleId,
      includeGabarito,
    });
    return [];
  }
}

async function fetchMyAnswers(): Promise<any[]> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return [];
  const url = joinApi(base, "/student-answers/me");
  console.info("[Modules][Page] Buscando respostas do estudante atual.");
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return [];
    const data = await r.json();
    console.info("[Modules][Page] Respostas do estudante recuperadas.");
    if (Array.isArray(data)) return data;
    if (Array.isArray((data as any)?.items)) return (data as any).items;
    if (Array.isArray((data as any)?.data)) return (data as any).data;
    return [];
  } catch {
    console.error("[Modules][Page] Falha ao buscar respostas do estudante.");
    return [];
  }
}

async function fetchQuestionStats(moduleId: string): Promise<QuestionStatsMap> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return {};

  const candidates = [
    `/student-answers/admin/module/${moduleId}/stats`,
    `/student-answers/module/${moduleId}/stats`,
    `/questions/module/${moduleId}/stats`,
  ];

  console.info("[Modules][Page] Buscando estatísticas das perguntas.", { moduleId });
  for (const path of candidates) {
    try {
      const url = joinApi(base, path);
      const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!r.ok) continue;
      const data: any = await r.json();

      console.info("[Modules][Page] Estatísticas recuperadas de endpoint.", {
        moduleId,
        path,
      });

      if (Array.isArray(data)) {
        const map: QuestionStatsMap = {};
        for (const it of data) {
          const qid = String(it?.questionId ?? it?.question?.id ?? "");
          if (!qid) continue;
          const correct = Number(it?.correct ?? it?.correctCount ?? it?.right ?? it?.true ?? 0) || 0;
          const incorrect = Number(it?.incorrect ?? it?.incorrectCount ?? it?.wrong ?? it?.false ?? 0) || 0;
          map[qid] = { correct, incorrect };
        }
        return map;
      }

      if (data && typeof data === "object") {
        const map: QuestionStatsMap = {};
        for (const [k, v] of Object.entries<any>(data)) {
          const correct = Number(v?.correct ?? v?.correctCount ?? v?.right ?? 0) || 0;
          const incorrect = Number(v?.incorrect ?? v?.incorrectCount ?? v?.wrong ?? 0) || 0;
          map[String(k)] = { correct, incorrect };
        }
        return map;
      }
    } catch {}
  }

  console.warn("[Modules][Page] Não foi possível obter estatísticas do módulo.", { moduleId });
  return {};
}

export default async function ModulePage({ params }: { params: { id: string } }) {
  const token = cookies().get("access_token")?.value;
  const isProfessor = getIsProfessorFromToken(token);

  console.info("[Modules][Page] Renderização iniciada.", {
    moduleId: params.id,
    isProfessor,
  });

  const [moduleData, questions, myAnswers, questionStats] = await Promise.all([
    fetchModule(params.id),
    fetchQuestions(params.id, isProfessor),
    fetchMyAnswers(),
    isProfessor ? fetchQuestionStats(params.id) : Promise.resolve({} as QuestionStatsMap),
  ]);

  console.info("[Modules][Page] Dados carregados.", {
    moduleId: params.id,
    quantidadePerguntas: questions.length,
    quantidadeRespostas: myAnswers.length,
    temEstatisticas: Object.keys(questionStats).length > 0,
  });

  const questionIds = new Set<string>(questions.map((q) => q.id));
  const hasAnswered = myAnswers.some((it: any) => {
    const qId = String(it?.question?.id ?? it?.questionId ?? "");
    return qId && questionIds.has(qId);
  });

  console.info("[Modules][Page] Avaliação de status do estudante concluída.", {
    moduleId: params.id,
    hasAnswered,
  });

  return (
    <div className="container py-10 h-full">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold tracking-tight text-primary">genius</h1>
          <UserMenu />
        </div>
        <p className="text-muted-foreground">Lista de perguntas</p>
      </header>

      <section className="space-y-6 h-full">
        <div className="flex items-center justify-center gap-4">
          <h2 className="text-3xl font-bold text-primary">{moduleData?.title ?? `Módulo ${params.id}`}</h2>
          {isProfessor && (
            <div className="flex items-center gap-2">
              <AddQuestionDialog moduleId={Number(moduleData?.id ?? params.id)} />
              <DeleteModuleButton id={Number(moduleData?.id ?? params.id)} />
            </div>
          )}
        </div>

        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma pergunta cadastrada para este módulo.</p>
        ) : isProfessor ? (
          <ul className="space-y-5">
            {questions.map((q, idx) => (
              <li key={q.id} className="space-y-3">
                <div className="rounded-md border bg-card text-card-foreground px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-medium mr-2">{idx + 1}.</span>
                    <span>{q.text}</span>
                    {questionStats[q.id] && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded px-2 py-0.5 border border-emerald-600 text-emerald-700 dark:border-emerald-500 dark:text-emerald-300">
                          ✓ {questionStats[q.id].correct}
                        </span>
                        <span className="rounded px-2 py-0.5 border border-rose-600 text-rose-700 dark:border-rose-500 dark:text-rose-300">
                          ✗ {questionStats[q.id].incorrect}
                        </span>
                      </div>
                    )}
                  </div>
                  <DeleteQuestionButton id={q.id} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((op) => {
                    const isCorrect = op.isCorrect;
                    const base = "rounded-md border px-4 py-3 text-sm ";
                    const ok = "border-emerald-100 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200";
                    const neutral = "bg-white text-card-foreground";
                    const cls = isCorrect ? `${base} ${ok}` : `${base} ${neutral}`;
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
        ) : hasAnswered ? (
          <div className="space-y-6 max-w-lg mx-auto text-center">
            <div className="rounded-md border bg-card text-card-foreground px-4 py-6">
              <h3 className="text-lg font-semibold">Você já respondeu este módulo.</h3>
              <p className="text-sm text-muted-foreground">Você pode revisar suas respostas abaixo.</p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Link href={`/student-answers/module/${moduleData?.id ?? params.id}`}>
                <Button variant="outline">Ver minhas respostas</Button>
              </Link>
            </div>
          </div>
        ) : (
          <StudentQuizPlayer questions={questions} moduleId={moduleData?.id ?? params.id} />
        )}
      </section>
    </div>
  );
}
