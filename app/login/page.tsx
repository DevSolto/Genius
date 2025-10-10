"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiBase, joinApi } from "@/lib/api";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email({ message: "Informe um e-mail válido" }),
  password: z.string().min(1, { message: "Informe sua senha" }),
});

function LoginFormInner({ next }: { next: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    // Se já estiver logado (tem cookie), evita exibir a página e envia para o destino
    // O middleware já cobre isso, mas este check melhora UX em navegação cliente
    if (typeof document !== "undefined") {
      const hasToken = document.cookie
        .split(";")
        .map((s) => s.trim())
        .some((c) => c.startsWith("access_token="));
      if (hasToken) router.replace(next);
    }
  }, [router, next]);

  async function onSubmit(values: z.infer<typeof schema>) {
    console.info("[Auth][Login][UI] Submissão iniciada.", { email: values.email });
    setError(null);
    setSuccess(null);
    const base = getApiBase();
    const url = joinApi(base, "/auth/login");

    try {
      setLoading(true);
      console.info("[Auth][Login][UI] Enviando requisição de login para API.");
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!r.ok) {
        console.warn("[Auth][Login][UI] Resposta não OK recebida da API.", {
          status: r.status,
        });
        const text = await r.text();
        throw new Error(text || `Falha no login (${r.status})`);
      }
      // Espera um JSON com { access_token }
      const data = await r.json();
      const token: string | undefined = data?.access_token;
      if (!token) throw new Error("Resposta inválida: access_token ausente");

      // Define cookie para o middleware detectar. Obs.: não é HttpOnly (apenas demo).
      const days = 7;
      const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `access_token=${token}; Path=/; Expires=${expires}; SameSite=Lax`;
      // Removido: não exibimos nome do usuário no header

      setSuccess("Login realizado com sucesso. Redirecionando...");
      toast.success("Login realizado com sucesso");
      console.info("[Auth][Login][UI] Login concluído com sucesso. Redirecionando usuário.");
      router.replace(next);
    } catch (e: any) {
      setError(e?.message || "Erro inesperado ao autenticar");
      toast.error(e?.message || "Erro inesperado ao autenticar");
      console.error("[Auth][Login][UI] Falha ao realizar login.", {
        email: values.email,
        error: e,
      });
    } finally {
      setLoading(false);
      console.info("[Auth][Login][UI] Submissão finalizada.", { email: values.email });
    }
  }

  return (
    <div className="container  h-screen flex flex-col items-center justify-center">
      <Card>
        <CardHeader>
          <CardTitle>Entrar</CardTitle>
          <CardDescription>Acesse sua conta para jogar o quiz</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Alerts substituídos por toasts via Sonner */}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="voce@exemplo.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Sua senha" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Entrando..." : "Entrar"}
              </Button>
              <p className="text-sm text-muted-foreground">
                Não tem conta? {" "}
                <Link href="/register" className="text-primary underline-offset-4 hover:underline">
                  Cadastre-se
                </Link>
              </p>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

function LoginFormWithSearchParams() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  return <LoginFormInner next={next} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Carregando...</div>}>
      <LoginFormWithSearchParams />
    </Suspense>
  );
}
