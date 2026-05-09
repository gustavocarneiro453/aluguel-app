import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deriveDisplayStatus } from "@/lib/cobrancas-logic";
import { formatCurrencyBRL, formatDateBR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { NotificarButton } from "@/components/cobrancas/notificar-button";
import type { CobrancaStatus } from "@/types";

function badgeTone(
  s: CobrancaStatus,
): "success" | "warning" | "danger" | "neutral" {
  if (s === "pago") return "success";
  if (s === "atrasado") return "danger";
  if (s === "pendente") return "warning";
  return "neutral";
}

export default async function CobrancaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: cob, error } = await supabase
    .from("cobrancas")
    .select(
      `
      *,
      imoveis ( apelido, proprietario_id )
    `,
    )
    .eq("id", id)
    .single();

  if (error || !cob) notFound();

  const im = cob.imoveis as unknown as {
    apelido: string;
    proprietario_id: string;
  } | null;

  if (!im || im.proprietario_id !== user.id) notFound();

  const eff = deriveDisplayStatus(cob.status as CobrancaStatus, cob.vencimento);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/cobrancas" className="text-sm text-emerald-700 hover:underline">
          ← Cobranças
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          {im.apelido}
        </h1>
        <p className="mt-1 text-slate-600">
          Referência {cob.mes_referencia}
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={badgeTone(eff)}>
            {eff === "pendente"
              ? "Pendente"
              : eff === "pago"
                ? "Pago"
                : eff === "atrasado"
                  ? "Atrasado"
                  : "Cancelado"}
          </Badge>
          <span className="text-xl font-semibold text-slate-900">
            {formatCurrencyBRL(Number(cob.valor))}
          </span>
        </div>
        <p className="text-sm text-slate-600">
          Vencimento: {formatDateBR(cob.vencimento)}
        </p>
        {cob.link_pagamento ? (
          <a
            href={cob.link_pagamento}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex text-sm font-medium text-emerald-700 underline"
          >
            Abrir link de pagamento
          </a>
        ) : null}
      </Card>

      <Card>
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          WhatsApp
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Configure Evolution API ou Z-API nas variáveis de ambiente.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {eff === "pendente" ? (
            <NotificarButton
              cobrancaId={cob.id}
              tipo="lembrete_vencimento"
              label="Lembrete de vencimento"
            />
          ) : null}
          {eff === "atrasado" ? (
            <NotificarButton
              cobrancaId={cob.id}
              tipo="cobranca_atraso"
              label="Cobrar atraso"
            />
          ) : null}
          {eff === "pago" ? (
            <>
              <NotificarButton
                cobrancaId={cob.id}
                tipo="confirmacao_pagamento"
                destino="inquilino"
                label="Confirmar para inquilino"
              />
              <NotificarButton
                cobrancaId={cob.id}
                tipo="confirmacao_pagamento"
                destino="proprietario"
                label="Confirmar para você"
              />
            </>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
