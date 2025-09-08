import { cookies } from "next/headers";
import { joinApi, getApiBase } from "@/lib/api";

import ModuleGrid from "@/components/ModuleGrid";
import UserMenu from "@/components/UserMenu";

type Module = {
  id: number;
  title: string;
};
type ModuleWithCount = Module & { questionCount?: number };

async function fetchModules(): Promise<Module[]> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return [];
  const url = joinApi(base, "/modules");
  try {
    const r = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function fetchQuestionCount(moduleId: number): Promise<number> {
  const token = cookies().get("access_token")?.value;
  const base = getApiBase();
  if (!base || !token) return 0;
  const url = new URL(joinApi(base, `/questions/module/${moduleId}`));
  url.searchParams.set("page", "1");
  url.searchParams.set("limit", "1");
  try {
    const r = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return 0;
    const data = await r.json();
    if (data && typeof data.total === "number") return data.total;
    if (Array.isArray(data)) return data.length;
    if (data && Array.isArray(data.items)) return typeof data.total === "number" ? data.total : data.items.length;
    if (data && Array.isArray(data.data)) return typeof data.total === "number" ? data.total : data.data.length;
    return 0;
  } catch {
    return 0;
  }
}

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

export default async function Page() {
  const modules = await fetchModules();
  const token = cookies().get("access_token")?.value;
  const isProfessor = getIsProfessorFromToken(token);
  // Sem exibição de nome no header
  const modulesWithCount: ModuleWithCount[] = await Promise.all(
    modules.map(async (m) => ({
      ...m,
      questionCount: await fetchQuestionCount(m.id),
    }))
  );

  return (
    <div className="container py-10 h-screen">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold tracking-tight text-primary">genius</h1>
          <UserMenu />
        </div>
        <p className="text-muted-foreground">Seus módulos</p>
      </header>

      <section>
        {modules.length === 0 && !isProfessor ? (
          <div className="text-sm text-muted-foreground">Nenhum módulo disponível no momento.</div>
        ) : (
          <ModuleGrid modules={modulesWithCount} isProfessor={isProfessor} />
        )}
      </section>
    </div>
  );
}
