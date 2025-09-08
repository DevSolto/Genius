"use client";

import { useState } from "react";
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
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

export default function AddQuestionDialog({ moduleId }: { moduleId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const schema = z.object({
    title: z.string().min(1, { message: "Informe o título da pergunta" }),
    opt1: z.string().min(1, { message: "Preencha a alternativa 1" }),
    opt2: z.string().min(1, { message: "Preencha a alternativa 2" }),
    opt3: z.string().min(1, { message: "Preencha a alternativa 3" }),
    opt4: z.string().min(1, { message: "Preencha a alternativa 4" }),
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", opt1: "", opt2: "", opt3: "", opt4: "" },
  });

  async function createQuestion(values: z.infer<typeof schema>) {
    const all = [values.opt1, values.opt2, values.opt3, values.opt4].map((s) => s.trim());
    try {
      setLoading(true);
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map((s) => s.trim()).find((c) => c.startsWith("access_token="))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) throw new Error("Sem conexão com API ou não autenticado");
      const url = `${base.replace(/\/$/, "")}/questions`;
      const body = {
        text: values.title.trim(),
        moduleId: moduleId,
        options: all.map((text, idx) => ({ text, isCorrect: idx === 0 })),
      };
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(await r.text());
      toast.success("Pergunta criada");
      setOpen(false);
      form.reset();
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Erro ao criar pergunta");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Adicionar questão</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova questão</DialogTitle>
          <DialogDescription>
            Preencha o enunciado e as alternativas. A primeira alternativa será marcada como correta.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-3" onSubmit={form.handleSubmit(createQuestion)}>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título da pergunta</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex.: What is the correct form of..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
              <FormField
                control={form.control}
                name="opt1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alternativa 1 (correta)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="opt2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alternativa 2</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="opt3"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alternativa 3</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="opt4"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alternativa 4</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>Cancelar</Button>
              <Button type="submit" disabled={loading}>{loading ? "Criando..." : "Criar"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
