import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Eventos comuns do Asaas — normaliza status de pagamento confirmado */
const PAID_EVENTS = new Set([
  "PAYMENT_CONFIRMED",
  "PAYMENT_RECEIVED",
  "PAYMENT_APPROVED_BY_RISK_ANALYSIS",
]);

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET;
  if (secret) {
    const q = new URL(request.url).searchParams.get("token");
    if (q !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const payload = body as {
    event?: string;
    payment?: {
      id?: string;
      status?: string;
      confirmedDate?: string;
      paymentDate?: string;
      customer?: string;
    };
  };

  const event = payload.event ?? "";
  const paymentId = payload.payment?.id;

  if (!paymentId || !PAID_EVENTS.has(event)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const admin = createAdminClient();
  const confirmedAt =
    payload.payment?.confirmedDate ??
    payload.payment?.paymentDate ??
    new Date().toISOString();

  const { data: cobranca, error: findErr } = await admin
    .from("cobrancas")
    .select("id, imovel_id")
    .eq("asaas_id", paymentId)
    .maybeSingle();

  if (findErr || !cobranca) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  await admin
    .from("cobrancas")
    .update({
      status: "pago",
      pago_em: confirmedAt,
    })
    .eq("id", cobranca.id);

  await admin.from("notificacoes").insert({
    cobranca_id: cobranca.id,
    tipo: "confirmacao_pagamento",
    canal: "whatsapp",
    status: "enviado",
  });

  return NextResponse.json({ ok: true });
}
