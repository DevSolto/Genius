"use client";

import { useState } from "react";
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
  password: z.string().min(8, { message: "Senha deve ter ao menos 8 caracteres." }),
  isProfessor: z.boolean(),
});

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", isProfessor: false },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setMessage(null);
    setError(null);
    const base = getApiBase();
    const endpoint = values.isProfessor
      ? "/auth/register/admin/professor/create"
      : "/auth/register/student";
    const url = joinApi(base, endpoint);

    try {
      setLoading(true);
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, email: values.email, password: values.password }),
      });

      if (!r.ok) {
        const text = await r.text();
        throw new Error(text || `Falha no registro (${r.status})`);
      }

      setMessage("Conta criada com sucesso! Você já pode fazer login.");
      toast.success("Conta criada com sucesso! Faça login para entrar.");
      form.reset();
    } catch (e: any) {
      setError(e?.message || "Erro inesperado ao registrar");
      toast.error(e?.message || "Erro inesperado ao registrar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container  h-screen flex flex-col items-center justify-center">
      <Card>
        <CardHeader>
          <CardTitle>Criar conta</CardTitle>
          <CardDescription>Preencha seus dados para acessar o quiz</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Alerts substituídos por toasts via Sonner */}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-4">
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

                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4" {...form.register("isProfessor")} />
                  Sou professor
                </label>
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
