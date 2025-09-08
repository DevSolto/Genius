"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function DeleteQuestionButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    if (loading) return;
    try {
      setLoading(true);
      const token = typeof document !== "undefined"
        ? document.cookie.split(";").map((s) => s.trim()).find((c) => c.startsWith("access_token="))?.split("=")[1]
        : undefined;
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
      if (!base || !token) throw new Error("Sem conexão com API ou não autenticado");
      const url = `${base.replace(/\/$/, "")}/questions/${id}`;
      const r = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error(await r.text());
      toast.success("Pergunta removida");
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Erro ao remover pergunta");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Excluir questão"
          title="Excluir questão"
          disabled={loading}
          className="text-muted-foreground hover:text-destructive h-10 w-10"
        >
          <Trash2 className="h-8 w-8" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir questão?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação não pode ser desfeita. Isso removerá permanentemente a questão.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete} disabled={loading}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
