"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp, type AuthActionState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CadastroForm() {
  const [state, formAction] = useActionState(signUp, {} as AuthActionState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="nome">Seu nome</Label>
        <Input id="nome" name="nome" required minLength={2} placeholder="Maria Silva" />
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="seu@email.com"
        />
      </div>
      <div>
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
        />
      </div>
      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" variant="secondary" className="w-full">
        Criar conta
      </Button>
      <p className="text-center text-sm text-slate-600">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
