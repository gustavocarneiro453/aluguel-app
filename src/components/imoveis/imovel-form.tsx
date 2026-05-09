"use client";

import { useActionState } from "react";
import {
  createImovel,
  updateImovel,
  type ActionState,
} from "@/lib/actions/imoveis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { Imovel, ImovelStatus } from "@/types";

const statusOptions: { value: ImovelStatus; label: string }[] = [
  { value: "vago", label: "Vago" },
  { value: "ocupado", label: "Ocupado" },
  { value: "manutencao", label: "Em manutenção" },
];

export function ImovelFormCreate() {
  const [state, formAction] = useActionState(
    createImovel,
    {} as ActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <ImovelFields />
      {state.error ? (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button type="submit" variant="secondary">
          Salvar imóvel
        </Button>
      </div>
    </form>
  );
}

export function ImovelFormEdit({ imovel }: { imovel: Imovel }) {
  const bound = updateImovel.bind(null, imovel.id);
  const [state, formAction] = useActionState(bound, {} as ActionState);

  return (
    <form action={formAction} className="space-y-4">
      <ImovelFields imovel={imovel} />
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

function ImovelFields({ imovel }: { imovel?: Imovel }) {
  return (
    <>
      <div>
        <Label htmlFor="apelido">Apelido do imóvel</Label>
        <Input
          id="apelido"
          name="apelido"
          required
          placeholder='Ex.: "Apto Centro"'
          defaultValue={imovel?.apelido}
        />
      </div>
      <div>
        <Label htmlFor="endereco">Endereço</Label>
        <Input
          id="endereco"
          name="endereco"
          placeholder="Rua, número, complemento"
          defaultValue={imovel?.endereco}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="cidade">Cidade</Label>
          <Input
            id="cidade"
            name="cidade"
            defaultValue={imovel?.cidade}
          />
        </div>
        <div>
          <Label htmlFor="estado">UF</Label>
          <Input
            id="estado"
            name="estado"
            maxLength={2}
            placeholder="SP"
            defaultValue={imovel?.estado}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="valor_aluguel">Valor do aluguel (R$)</Label>
          <Input
            id="valor_aluguel"
            name="valor_aluguel"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={imovel?.valor_aluguel}
          />
        </div>
        <div>
          <Label htmlFor="dia_vencimento">Dia do vencimento</Label>
          <Input
            id="dia_vencimento"
            name="dia_vencimento"
            type="number"
            min={1}
            max={28}
            required
            defaultValue={imovel?.dia_vencimento}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="status">Situação</Label>
        <Select id="status" name="status" defaultValue={imovel?.status ?? "vago"} required>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </div>
    </>
  );
}
