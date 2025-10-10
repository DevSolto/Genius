"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Module = { id: number; title: string; questions?: unknown[]; questionCount?: number };

export default function ModuleGrid({ modules, isProfessor }: { modules: Module[]; isProfessor: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [navigatingId, setNavigatingId] = useState<number | null>(null);
  const colors = [
    "from-emerald-500 to-emerald-600",
    "from-sky-500 to-sky-600",
    "from-indigo-500 to-indigo-600",
    "from-rose-500 to-rose-600",
    "from-amber-500 to-amber-600",
    "from-violet-500 to-violet-600",
    "from-teal-500 to-teal-600",
  ];

  async function createModule() {
    if (!title.trim()) {
      toast.error("Informe um título");
      return;
    }
    try {
      setCreating(true);
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map(s => s.trim()).find(c => c.startsWith("access_token="))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) throw new Error("Sem conexão com API ou não autenticado");
      const url = `${base.replace(/\/$/, "")}/modules`;
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title }),
      });
      if (!r.ok) throw new Error(await r.text());
      toast.success("Módulo criado");
      setOpen(false);
      setTitle("");
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Erro ao criar módulo");
    } finally {
      setCreating(false);
    }
  }

  async function goToModule(id: number) {
    setNavigatingId(id);
    if (isProfessor) {
      try {
        router.push(`/modules/${id}`);
      } finally {
        setNavigatingId(null);
      }
      return;
    }
    try {
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map(s => s.trim()).find(c => c.startsWith("access_token"))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) {
        router.push(`/modules/${id}`);
        return;
      }
      const apiBase = base.replace(/\/$/, "");
      const qUrl = new URL(`${apiBase}/questions/module/${id}`);
      qUrl.searchParams.set("page", "1");
      qUrl.searchParams.set("limit", "100");
      const [qRes, aRes] = await Promise.all([
        fetch(qUrl.toString(), { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${apiBase}/student-answers/me`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!qRes.ok || !aRes.ok) {
        router.push(`/modules/${id}`);
        return;
      }
      const qData = await qRes.json();
      const questions: any[] = Array.isArray(qData)
        ? qData
        : Array.isArray(qData?.items)
          ? qData.items
          : Array.isArray(qData?.data)
            ? qData.data
            : [];
      const questionIds = new Set<string>(questions.map((q: any) => String(q.id)));
      const aData = await aRes.json();
      const answers: any[] = Array.isArray(aData)
        ? aData
        : Array.isArray(aData?.items)
          ? aData.items
          : Array.isArray(aData?.data)
            ? aData.data
            : [];
      const hasAny = answers.some((it: any) => {
        const qId = String(it?.question?.id ?? it?.questionId ?? "");
        return qId && questionIds.has(qId);
      });
      router.push(hasAny ? `/student-answers/module/${id}` : `/modules/${id}`);
    } catch {
      router.push(`/modules/${id}`);
    } finally {
      setNavigatingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-center justify-center">
      {modules.map((m, i) => (
        <button
          key={m.id}
          onClick={() => goToModule(m.id)}
          className="group text-left p-0 disabled:opacity-60"
          disabled={navigatingId === m.id}
          aria-busy={navigatingId === m.id}
        >
          <div className="w-full hover:shadow-lg rounded-xl overflow-hidden border bg-card text-card-foreground shadow">
            <div className={`h-20 bg-gradient-to-br ${colors[i % colors.length]}`} />
            <div className="p-4">
              <h3 className="text-lg font-semibold group-hover:underline underline-offset-4">{m.title}</h3>
              <p className="text-xs text-muted-foreground">
                {(() => {
                  const count = typeof m.questionCount === "number"
                    ? m.questionCount
                    : Array.isArray(m.questions)
                      ? m.questions.length
                      : 0;
                  return `${count} ${count === 1 ? "pergunta" : "perguntas"}`;
                })()}
              </p>
            </div>
          </div>
        </button>
      ))}

      {isProfessor && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild className="hover:shadow-lg">
            <button
              aria-label="Adicionar módulo"
              title="Adicionar módulo"
              className="rounded-xl border bg-card text-card-foreground shadow hover:opacity-90 transition flex items-center justify-center h-[148px]"
            >
              <span className="text-4xl leading-none text-primary">+</span>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo módulo</DialogTitle>
              <DialogDescription>Defina um título para o módulo.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="module-title">Título</label>
              <Input id="module-title" placeholder="Ex.: Simple Present" value={title} onChange={e => setTitle(e.target.value)} disabled={creating} />
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)} variant="outline" disabled={creating}>Cancelar</Button>
              <Button type="button" onClick={createModule} disabled={creating}>{creating ? "Criando..." : "Criar"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
