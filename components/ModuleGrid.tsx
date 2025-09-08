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
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-center justify-center">
      {modules.map((m, i) => (
        <Link key={m.id} href={`/modules/${m.id}`} className="group">
          <div className="hover:shadow-lg rounded-xl overflow-hidden border bg-card text-card-foreground shadow">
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
        </Link>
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
              <Input id="module-title" placeholder="Ex.: Simple Present" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)} variant="outline">Cancelar</Button>
              <Button type="button" onClick={createModule}>Criar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
