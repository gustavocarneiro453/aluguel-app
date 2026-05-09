import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveDisplayStatus } from "@/lib/cobrancas-logic";
import {
  currentMesReferencia,
  formatCurrencyBRL,
  formatDateBR,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GerarCobrancaButton } from "@/components/cobrancas/gerar-cobranca-button";
import type { CobrancaStatus } from "@/types";

function badgeTone(
  s: CobrancaStatus,
): "success" | "warning" | "danger" | "neutral" {
  if (s === "pago") return "success";
  if (s === "atrasado") return "danger";
  if (s === "pendente") return "warning";
  return "neutral";
}

function labelStatus(s: CobrancaStatus): string {
  const map: Record<CobrancaStatus, string> = {
    pendente: "Pendente",
    pago: "Pago",
    atrasado: "Atrasado",
    cancelado: "Cancelado",
  };
  return map[s] ?? s;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { count: imovelCount } = await supabase
    .from("imoveis")
    .select("*", { count: "exact", head: true })
    .eq("proprietario_id", user.id);

  if (imovelCount === 0) {
    redirect("/onboarding");
  }

  const mes = currentMesReferencia();

  const { data: profile } = await supabase
    .from("profiles")
    .select("plano, trial_expira_em")
    .eq("id", user.id)
    .single();

  const { data: imoveis } = await supabase
    .from("imoveis")
    .select("id, apelido, status, valor_aluguel, dia_vencimento")
    .eq("proprietario_id", user.id)
    .order("apelido");

  const ids = (imoveis ?? []).map((i) => i.id);
  let cobrancas: {
    id: string;
    imovel_id: string;
    valor: number;
    vencimento: string;
    status: CobrancaStatus;
    mes_referencia: string;
    link_pagamento: string | null;
  }[] = [];

  if (ids.length) {
    const { data } = await supabase
      .from("cobrancas")
      .select(
        "id, imovel_id, valor, vencimento, status, mes_referencia, link_pagamento",
      )
      .eq("mes_referencia", mes)
      .in("imovel_id", ids);
    cobrancas = (data ?? []) as typeof cobrancas;
  }

  const porImovel = new Map(cobrancas.map((c) => [c.imovel_id, c]));

  let totalEsperado = 0;
  let totalRecebido = 0;
  let totalAtrasado = 0;

  for (const c of cobrancas) {
    const eff = deriveDisplayStatus(c.status, c.vencimento);
    const val = Number(c.valor);
    totalEsperado += val;
    if (eff === "pago") totalRecebido += val;
    if (eff === "atrasado") totalAtrasado += val;
  }

  const trialExpired =
    profile?.plano === "trial" &&
    profile.trial_expira_em &&
    new Date(profile.trial_expira_em) < new Date();

  const atrasosDestaque = cobrancas.filter(
    (c) => deriveDisplayStatus(c.status, c.vencimento) === "atrasado",
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Visão geral
        </h1>
        <p className="mt-1 text-slate-600">
          Mês de referência: <strong>{mes}</strong>
        </p>
      </div>

      {trialExpired ? (
        <div
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="status"
        >
          Seu período de trial terminou.{" "}
          <Link href="/configuracoes" className="font-medium underline">
            Veja planos
          </Link>{" "}
          para continuar usando todos os recursos.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-200">
          <p className="text-sm font-medium text-slate-600">Total esperado</p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold text-slate-900">
            {formatCurrencyBRL(totalEsperado)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cobranças registradas neste mês
          </p>
        </Card>
        <Card className="border-emerald-100 bg-emerald-50/50">
          <p className="text-sm font-medium text-emerald-900">Recebido</p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold text-emerald-800">
            {formatCurrencyBRL(totalRecebido)}
          </p>
        </Card>
        <Card className="border-red-100 bg-red-50/50">
          <p className="text-sm font-medium text-red-900">Em atraso</p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold text-red-800">
            {formatCurrencyBRL(totalAtrasado)}
          </p>
        </Card>
      </div>

      {atrasosDestaque.length > 0 ? (
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-950"
          role="alert"
        >
          <strong>Inadimplência:</strong> você tem {atrasosDestaque.length}{" "}
          cobrança(s) em atraso neste mês. Envie um lembrete em{" "}
          <Link href="/cobrancas" className="underline">
            Cobranças
          </Link>
          .
        </div>
      ) : null}

      <Card>
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            Imóveis e pagamento do mês
          </h2>
          <Link
            href="/imoveis/novo"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            + Cadastrar imóvel
          </Link>
        </div>

        {!imoveis?.length ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-slate-700">
              Comece cadastrando seu primeiro imóvel.
            </p>
            <Link
              href="/imoveis/novo"
              className="mt-3 inline-block text-sm font-semibold text-emerald-700 underline"
            >
              Cadastrar imóvel
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {imoveis.map((imovel) => {
              const cob = porImovel.get(imovel.id);
              const eff = cob
                ? deriveDisplayStatus(cob.status, cob.vencimento)
                : null;
              return (
                <li
                  key={imovel.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <Link
                      href={`/imoveis/${imovel.id}`}
                      className="font-medium text-slate-900 hover:text-emerald-800"
                    >
                      {imovel.apelido}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Vencimento dia {imovel.dia_vencimento} ·{" "}
                      {formatCurrencyBRL(Number(imovel.valor_aluguel))}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{imovel.status}</Badge>
                    {cob && eff ? (
                      <Badge tone={badgeTone(eff)}>{labelStatus(eff)}</Badge>
                    ) : (
                      <Badge tone="warning">Sem cobrança no mês</Badge>
                    )}
                    {cob?.link_pagamento ? (
                      <a
                        href={cob.link_pagamento}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-emerald-700 underline"
                      >
                        Link de pagamento
                      </a>
                    ) : null}
                    {imovel.status === "ocupado" && !cob ? (
                      <GerarCobrancaButton imovelId={imovel.id} />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          Próximos vencimentos (este mês)
        </h2>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          {cobrancas
            .filter((c) => deriveDisplayStatus(c.status, c.vencimento) === "pendente")
            .sort((a, b) => a.vencimento.localeCompare(b.vencimento))
            .map((c) => {
              const im = imoveis?.find((i) => i.id === c.imovel_id);
              return (
                <li key={c.id} className="flex justify-between gap-2">
                  <span>{im?.apelido ?? "Imóvel"}</span>
                  <span className="text-slate-500">
                    Vence em {formatDateBR(c.vencimento)}
                  </span>
                </li>
              );
            })}
          {cobrancas.filter(
            (c) => deriveDisplayStatus(c.status, c.vencimento) === "pendente",
          ).length === 0 ? (
            <li className="text-slate-500">Nenhuma cobrança pendente.</li>
          ) : null}
        </ul>
      </Card>
    </div>
  );
}
