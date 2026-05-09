import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { deriveDisplayStatus } from "@/lib/cobrancas-logic";
import { formatCurrencyBRL, formatDateBR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CobrancaStatus } from "@/types";

function badgeTone(
  s: CobrancaStatus,
): "success" | "warning" | "danger" | "neutral" {
  if (s === "pago") return "success";
  if (s === "atrasado") return "danger";
  if (s === "pendente") return "warning";
  return "neutral";
}

export default async function CobrancasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: cobrancas } = await supabase
    .from("cobrancas")
    .select(
      `
      id,
      mes_referencia,
      valor,
      vencimento,
      status,
      imoveis ( apelido )
    `,
    )
    .order("mes_referencia", { ascending: false });

  type Row = {
    id: string;
    mes_referencia: string;
    valor: number;
    vencimento: string;
    status: CobrancaStatus;
    imoveis: { apelido: string } | null;
  };

  const rows = (cobrancas ?? []) as unknown as Row[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Cobranças
        </h1>
        <p className="mt-1 text-slate-600">
          PIX via Asaas e status atualizado pelo webhook.
        </p>
      </div>

      <Card className="p-0 overflow-hidden">
        {!rows.length ? (
          <p className="p-6 text-slate-600">
            Nenhuma cobrança ainda. Gere uma na página do imóvel.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((c) => {
              const eff = deriveDisplayStatus(c.status, c.vencimento);
              return (
                <li key={c.id}>
                  <Link
                    href={`/cobrancas/${c.id}`}
                    className="flex flex-col gap-2 p-4 hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {c.imoveis?.apelido ?? "Imóvel"}
                      </p>
                      <p className="text-sm text-slate-500">
                        Ref. {c.mes_referencia} · Vence em{" "}
                        {formatDateBR(c.vencimento)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {formatCurrencyBRL(Number(c.valor))}
                      </span>
                      <Badge tone={badgeTone(eff)}>
                        {eff === "pendente"
                          ? "Pendente"
                          : eff === "pago"
                            ? "Pago"
                            : eff === "atrasado"
                              ? "Atrasado"
                              : "Cancelado"}
                      </Badge>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
