import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCurrencyBRL } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ImovelStatus } from "@/types";

function statusTone(
  s: ImovelStatus,
): "success" | "warning" | "danger" | "neutral" {
  if (s === "ocupado") return "success";
  if (s === "manutencao") return "warning";
  return "neutral";
}

function statusLabel(s: ImovelStatus): string {
  const m: Record<ImovelStatus, string> = {
    ocupado: "Ocupado",
    vago: "Vago",
    manutencao: "Manutenção",
  };
  return m[s];
}

export default async function ImoveisPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: rows } = await supabase
    .from("imoveis")
    .select("*")
    .eq("proprietario_id", user.id)
    .order("apelido");

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
            Imóveis
          </h1>
          <p className="mt-1 text-slate-600">
            Cadastre endereço, valor e dia de vencimento.
          </p>
        </div>
        <Link
          href="/imoveis/novo"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Novo imóvel
        </Link>
      </div>

      <Card className="p-0 overflow-hidden">
        {!rows?.length ? (
          <p className="p-6 text-slate-600">Nenhum imóvel cadastrado.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((imovel) => (
              <li key={imovel.id}>
                <Link
                  href={`/imoveis/${imovel.id}`}
                  className="flex flex-col gap-2 p-4 transition-colors hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{imovel.apelido}</p>
                    <p className="text-sm text-slate-500">
                      {[imovel.cidade, imovel.estado].filter(Boolean).join(" · ") ||
                        "Sem cidade"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusTone(imovel.status as ImovelStatus)}>
                      {statusLabel(imovel.status as ImovelStatus)}
                    </Badge>
                    <span className="text-sm font-medium text-slate-800">
                      {formatCurrencyBRL(Number(imovel.valor_aluguel))}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
