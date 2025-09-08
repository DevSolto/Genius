import { cookies } from "next/headers";
import { joinApi, getApiBase } from "@/lib/api";
import AddQuestionDialog from "@/components/AddQuestionDialog";
import DeleteQuestionButton from "@/components/DeleteQuestionButton";
import UserMenu from "@/components/UserMenu";
import StudentQuizPlayer from "@/components/StudentQuizPlayer";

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

function getNameFromToken(token?: string): string | undefined {
  if (!token) return undefined;
  try {
    const [, payloadB64] = token.split(".");
    if (!payloadB64) return undefined;
    const json = Buffer.from(payloadB64.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    const p = JSON.parse(json) as any;
    return typeof p?.name === "string" ? p.name : typeof p?.email === "string" ? p.email : undefined;
  } catch {
    return undefined;
  }
}

async function fetchModule(id: string): Promise<Module | null> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return null;
  const url = joinApi(base, `/modules/${id}`);
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data) return null;
    return { id: Number(data.id ?? id), title: String(data.title ?? "Módulo") };
  } catch {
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
    return arr.map((q) => ({
      id: String(q.id),
      text: String(q.text ?? ""),
      options: Array.isArray(q.options)
        ? q.options.map((op: any) => ({
          id: String(op.id),
          text: String(op.text ?? ""),
          isCorrect: Boolean(op.isCorrect),
        }))
        : [],
    }));
  } catch {
    return [];
  }
}

export default async function ModulePage({ params }: { params: { id: string } }) {
  const token = cookies().get("access_token")?.value;
  const isProfessor = getIsProfessorFromToken(token);
  const name = getNameFromToken(token);

  const [moduleData, questions] = await Promise.all([
    fetchModule(params.id),
    fetchQuestions(params.id, isProfessor),
  ]);

  return (
    <div className="container py-10">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold tracking-tight text-primary">genius</h1>
          <UserMenu name={name} />
        </div>
        <p className="text-muted-foreground">Lista de perguntas</p>
      </header>

      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">{moduleData?.title ?? `Módulo ${params.id}`}</h2>
          {isProfessor && (
            <AddQuestionDialog moduleId={Number(moduleData?.id ?? params.id)} />
          )}
        </div>

        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma pergunta cadastrada para este módulo.</p>
        ) : isProfessor ? (
          <ul className="space-y-5">
            {questions.map((q, idx) => (
              <li key={q.id} className="space-y-3">
                <div className="rounded-md border bg-card text-card-foreground px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium mr-2">{idx + 1}.</span>
                    <span>{q.text}</span>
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
        ) : (
          <StudentQuizPlayer questions={questions} moduleId={moduleData?.id ?? params.id} />
        )}
      </section>
    </div>
  );
}
