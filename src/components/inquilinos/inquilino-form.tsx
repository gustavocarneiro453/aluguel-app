"use client";

import { useActionState } from "react";
import {
  createInquilino,
  updateInquilino,
  type ActionState,
} from "@/lib/actions/inquilinos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Imovel, Inquilino } from "@/types";

export function InquilinoFormCreate({
  imoveis,
  defaultImovelId,
}: {
  imoveis: Imovel[];
  defaultImovelId?: string;
}) {
  const [state, formAction] = useActionState(
    createInquilino,
    {} as ActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="imovel_id">Imóvel</Label>
        <select
          id="imovel_id"
          name="imovel_id"
          required
          defaultValue={defaultImovelId ?? ""}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus-visible:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
        >
          <option value="">Selecione</option>
          {imoveis.map((i) => (
            <option key={i.id} value={i.id}>
              {i.apelido}
            </option>
          ))}
        </select>
      </div>
      <InquilinoFields />
      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" variant="secondary">
        Salvar inquilino
      </Button>
    </form>
  );
}

export function InquilinoFormEdit({
  inquilino,
  imovelApelido,
}: {
  inquilino: Inquilino;
  imovelApelido: string;
}) {
  const bound = updateInquilino.bind(null, inquilino.id);
  const [state, formAction] = useActionState(bound, {} as ActionState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="imovel_id" value={inquilino.imovel_id} />
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
        <span className="font-medium text-slate-900">Imóvel:</span>{" "}
        {imovelApelido}
      </div>
      <InquilinoFields inquilino={inquilino} />
      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-emerald-700">Alterações salvas.</p>
      ) : null}
      <Button type="submit" variant="secondary">
        Salvar alterações
      </Button>
    </form>
  );
}

function InquilinoFields({ inquilino }: { inquilino?: Inquilino }) {
  return (
    <>
      <div>
        <Label htmlFor="nome">Nome completo</Label>
        <Input id="nome" name="nome" required defaultValue={inquilino?.nome} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="cpf">CPF (opcional)</Label>
          <Input id="cpf" name="cpf" defaultValue={inquilino?.cpf ?? ""} />
        </div>
        <div>
          <Label htmlFor="telefone">Telefone (WhatsApp)</Label>
          <Input
            id="telefone"
            name="telefone"
            required
            placeholder="11999999999"
            defaultValue={inquilino?.telefone}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="email">E-mail (opcional)</Label>
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={inquilino?.email ?? ""}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="data_entrada">Data de entrada</Label>
          <Input
            id="data_entrada"
            name="data_entrada"
            type="date"
            required
            defaultValue={inquilino?.data_entrada}
          />
        </div>
        <div>
          <Label htmlFor="data_saida">Data de saída (opcional)</Label>
          <Input
            id="data_saida"
            name="data_saida"
            type="date"
            defaultValue={inquilino?.data_saida ?? ""}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="ativo"
          name="ativo"
          type="checkbox"
          defaultChecked={inquilino?.ativo !== false}
          className="size-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
        />
        <Label htmlFor="ativo" className="mb-0">
          Inquilino ativo neste imóvel
        </Label>
      </div>
    </>
  );
}
