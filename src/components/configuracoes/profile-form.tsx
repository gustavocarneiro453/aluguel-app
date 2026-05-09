"use client";

import { useActionState } from "react";
import {
  updateProfile,
  type ProfileActionState,
} from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({
  defaults,
}: {
  defaults: { nome: string; telefone: string | null; cpf: string | null };
}) {
  const [state, formAction] = useActionState(
    updateProfile,
    {} as ProfileActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="nome">Nome</Label>
        <Input
          id="nome"
          name="nome"
          required
          defaultValue={defaults.nome}
          autoComplete="name"
        />
      </div>
      <div>
        <Label htmlFor="telefone">Telefone (WhatsApp)</Label>
        <Input
          id="telefone"
          name="telefone"
          placeholder="Recebe alertas de pagamento"
          defaultValue={defaults.telefone ?? ""}
          autoComplete="tel"
        />
      </div>
      <div>
        <Label htmlFor="cpf">CPF (opcional)</Label>
        <Input
          id="cpf"
          name="cpf"
          defaultValue={defaults.cpf ?? ""}
          autoComplete="off"
        />
      </div>
      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-emerald-700">Dados salvos.</p>
      ) : null}
      <Button type="submit" variant="secondary">
        Salvar dados
      </Button>
    </form>
  );
}
