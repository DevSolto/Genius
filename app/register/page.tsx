"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiBase, joinApi } from "@/lib/api";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1, { message: "Informe seu nome." }),
  email: z.string().email({ message: "Informe um e-mail válido." }),
  password: z
    .string()
    .min(8, { message: "Senha deve ter ao menos 8 caracteres." }),
  role: z.enum(["student", "professor"], {
    required_error: "Selecione o tipo de conta.",
  }),
});

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", role: "student" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    console.info("[Auth][Register][UI] Submissão iniciada.", {
      email: values.email,
      role: values.role,
    });
    setMessage(null);
    setError(null);
    const base = getApiBase();
    const registerPath =
      values.role === "professor"
        ? "/auth/register/admin/professor/create"
        : "/auth/register/student";
    const url = joinApi(base, registerPath);

    try {
      setLoading(true);
      console.info("[Auth][Register][UI] Enviando requisição de cadastro para API.");
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, email: values.email, password: values.password }),
      });

      if (!r.ok) {
        console.warn("[Auth][Register][UI] Resposta não OK recebida no cadastro.", {
          status: r.status,
        });
        const text = await r.text();
        throw new Error(text || `Falha no registro (${r.status})`);
      }

      // Registro ok: realizar login automático e redirecionar para home
      const successMessage =
        values.role === "professor"
          ? "Conta de professor criada! Entrando..."
          : "Conta criada! Entrando...";
      const loginToastMessage =
        values.role === "professor"
          ? "Conta de professor criada! Fazendo login..."
          : "Conta criada! Fazendo login...";
      setMessage(successMessage);
      toast.success(loginToastMessage);
      console.info(
        "[Auth][Register][UI] Cadastro realizado. Iniciando login automático.",
        {
          role: values.role,
        },
      );

      // Login automático com as mesmas credenciais
      const loginUrl = joinApi(base, "/auth/login");
      console.info("[Auth][Register][UI] Enviando requisição de login automático.");
      const lr = await fetch(loginUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      if (!lr.ok) {
        console.warn("[Auth][Register][UI] Falha na resposta do login automático.", {
          status: lr.status,
        });
        const text = await lr.text();
        throw new Error(text || `Conta criada, mas falha no login (${lr.status})`);
      }
      const data = await lr.json();
      const token: string | undefined = data?.access_token;
      if (!token) throw new Error("Conta criada, mas token ausente no login");

      // Define cookie do token (não HttpOnly; middleware consome)
      const days = 7;
      const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `access_token=${token}; Path=/; Expires=${expires}; SameSite=Lax`;
      // Removido: não exibimos nome do usuário no header

      toast.success("Login realizado! Redirecionando...");
      form.reset();
      console.info("[Auth][Register][UI] Login automático concluído. Redirecionando usuário.");
      router.replace("/");
    } catch (e: any) {
      setError(e?.message || "Erro inesperado ao registrar");
      toast.error(e?.message || "Erro inesperado ao registrar");
      console.error("[Auth][Register][UI] Falha no fluxo de cadastro.", {
        email: values.email,
        error: e,
      });
    } finally {
      setLoading(false);
      console.info("[Auth][Register][UI] Submissão finalizada.", {
        email: values.email,
        role: values.role,
      });
    }
  }

  return (
    <div className="container  h-screen flex flex-col items-center justify-center">
      <Card>
        <CardHeader>
          <CardTitle>Criar conta</CardTitle>
          <CardDescription>
            Preencha seus dados e escolha se deseja criar uma conta de aluno ou
            de professor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Alerts substituídos por toasts via Sonner */}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de conta</FormLabel>
                      <FormControl>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <Button
                            type="button"
                            variant={
                              field.value === "student" ? "default" : "outline"
                            }
                            onClick={() => field.onChange("student")}
                            onBlur={field.onBlur}
                            disabled={loading}
                          >
                            Sou aluno(a)
                          </Button>
                          <Button
                            type="button"
                            variant={
                              field.value === "professor"
                                ? "default"
                                : "outline"
                            }
                            onClick={() => field.onChange("professor")}
                            onBlur={field.onBlur}
                            disabled={loading}
                          >
                            Sou professor(a)
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Seu nome" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                        <Input type="password" placeholder="Mínimo de 8 caracteres" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Criando conta..." : "Registrar"}
              </Button>
              <p className="text-sm text-muted-foreground">
                Já tem uma conta? {" "}
                <Link href="/login" className="text-primary underline-offset-4 hover:underline">
                  Entrar
                </Link>
              </p>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
