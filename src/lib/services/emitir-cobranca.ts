import type { SupabaseClient } from "@supabase/supabase-js";
import {
  asaasCreateCustomer,
  asaasCreatePayment,
  AsaasError,
} from "@/lib/asaas";
import { vencimentoFromMesRef } from "@/lib/cobrancas-logic";
import { currentMesReferencia } from "@/lib/utils";

export type EmitirCobrancaResult =
  | { ok: true; cobrancaId: string }
  | { ok: false; error: string; code?: "DUPLICATE" | "NO_INQUILINO" | "ASAAS" };

/**
 * Cria registro de cobrança + cobrança PIX no Asaas para um imóvel no mês informado.
 * `supabase` pode ser o client do usuário (RLS) ou admin (cron/webhook).
 */
export async function emitirCobranca(args: {
  supabase: SupabaseClient;
  imovelId: string;
  mesReferencia?: string;
  proprietarioId: string;
}): Promise<EmitirCobrancaResult> {
  const mes = args.mesReferencia ?? currentMesReferencia();

  const { data: imovel, error: imErr } = await args.supabase
    .from("imoveis")
    .select(
      "id, valor_aluguel, dia_vencimento, proprietario_id, apelido",
    )
    .eq("id", args.imovelId)
    .single();

  if (imErr || !imovel || imovel.proprietario_id !== args.proprietarioId) {
    return { ok: false, error: "Imóvel não encontrado." };
  }

  const { data: inq } = await args.supabase
    .from("inquilinos")
    .select("*")
    .eq("imovel_id", args.imovelId)
    .eq("ativo", true)
    .maybeSingle();

  if (!inq) {
    return { ok: false, error: "Cadastre um inquilino ativo neste imóvel.", code: "NO_INQUILINO" };
  }

  const vencimento = vencimentoFromMesRef(mes, imovel.dia_vencimento);

  let customerId = inq.asaas_customer_id;
  if (!customerId) {
    try {
      const customer = await asaasCreateCustomer({
        name: inq.nome,
        cpfCnpj: inq.cpf?.replace(/\D/g, "") || undefined,
        email: inq.email ?? undefined,
        mobilePhone: inq.telefone.replace(/\D/g, ""),
      });
      customerId = customer.id;

      await args.supabase
        .from("inquilinos")
        .update({ asaas_customer_id: customerId })
        .eq("id", inq.id);
    } catch (e) {
      const msg =
        e instanceof AsaasError ? e.message : "Falha ao integrar com o Asaas.";
      return { ok: false, error: msg, code: "ASAAS" };
    }
  }

  let payment:
    | Awaited<ReturnType<typeof asaasCreatePayment>>
    | undefined;
  try {
    payment = await asaasCreatePayment({
      customer: customerId!,
      billingType: "PIX",
      value: Number(imovel.valor_aluguel),
      dueDate: vencimento,
      description: `Aluguel ${imovel.apelido} — ${mes}`,
      externalReference: `${args.imovelId}:${mes}`,
    });
  } catch (e) {
    const msg =
      e instanceof AsaasError ? e.message : "Falha ao criar cobrança no Asaas.";
    return { ok: false, error: msg, code: "ASAAS" };
  }

  const link =
    payment.invoiceUrl ??
    (payment as { bankSlipUrl?: string }).bankSlipUrl ??
    null;

  const { data: inserted, error: insErr } = await args.supabase
    .from("cobrancas")
    .insert({
      imovel_id: args.imovelId,
      inquilino_id: inq.id,
      mes_referencia: mes,
      valor: Number(imovel.valor_aluguel),
      vencimento,
      status: "pendente",
      asaas_id: payment.id,
      link_pagamento: link,
    })
    .select("id")
    .single();

  if (insErr) {
    if (insErr.code === "23505") {
      return {
        ok: false,
        error: "Já existe cobrança para este imóvel neste mês.",
        code: "DUPLICATE",
      };
    }
    return { ok: false, error: "Não foi possível salvar a cobrança." };
  }

  return { ok: true, cobrancaId: inserted!.id };
}
