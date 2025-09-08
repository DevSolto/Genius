import { cookies } from "next/headers";
import { joinApi, getApiBase } from "@/lib/api";

import ModuleGrid from "@/components/ModuleGrid";

type Module = {
  id: number;
  title: string;
};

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

export default async function Page() {
  const modules = await fetchModules();
  const token = cookies().get("access_token")?.value;
  const isProfessor = getIsProfessorFromToken(token);

  return (
    <div className="container py-10">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary">genius</h1>
        <p className="text-muted-foreground">Seus módulos</p>
      </header>

      <section>
        {modules.length === 0 && !isProfessor ? (
          <div className="text-sm text-muted-foreground">Nenhum módulo disponível no momento.</div>
        ) : (
          <ModuleGrid modules={modules} isProfessor={isProfessor} />
        )}
      </section>
    </div>
  );
}
