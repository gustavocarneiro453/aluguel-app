import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deriveDisplayStatus } from "@/lib/cobrancas-logic";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import type { CobrancaStatus } from "@/types";

function todayBoundsUtc(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0),
  );
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999),
  );
  return { start: start.toISOString(), end: end.toISOString() };
}

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysUntilDue(vencimentoIso: string): number {
  const due = parseLocalDate(vencimentoIso);
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return Math.round(
    (dueDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000),
  );
}

async function alreadySentToday(
  admin: ReturnType<typeof createAdminClient>,
  cobrancaId: string,
  tipo: string,
  start: string,
  end: string,
): Promise<boolean> {
  const { data } = await admin
    .from("notificacoes")
    .select("id")
    .eq("cobranca_id", cobrancaId)
    .eq("tipo", tipo)
    .gte("enviado_em", start)
    .lte("enviado_em", end)
    .limit(1)
    .maybeSingle();
  return !!data;
}

async function runCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!secret || token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { start, end } = todayBoundsUtc();

  const { data: cobrancas } = await admin
    .from("cobrancas")
    .select(
      "id, imovel_id, valor, vencimento, status, mes_referencia, link_pagamento, inquilino_id",
    )
    .in("status", ["pendente", "atrasado"]);

  const results: { id: string; action: string; ok: boolean }[] = [];

  for (const cob of cobrancas ?? []) {
    const eff = deriveDisplayStatus(
      cob.status as CobrancaStatus,
      cob.vencimento,
    );
    if (eff === "pago" || eff === "cancelado") continue;

    if (!cob.inquilino_id) continue;

    const { data: inq } = await admin
      .from("inquilinos")
      .select("nome, telefone")
      .eq("id", cob.inquilino_id)
      .single();

    if (!inq?.telefone) continue;

    const { data: im } = await admin
      .from("imoveis")
      .select("apelido")
      .eq("id", cob.imovel_id)
      .maybeSingle();

    const apelido = im?.apelido ?? "Imóvel";
    const link = cob.link_pagamento ?? "";
    const valor = Number(cob.valor).toFixed(2);
    const diff = daysUntilDue(cob.vencimento);

    let tipo: "lembrete_vencimento" | "cobranca_atraso" | null = null;
    let texto = "";

    if (diff === 3 || diff === 0) {
      tipo = "lembrete_vencimento";
      if (diff === 3) {
        texto = `Olá ${inq.nome}, falta 3 dias para o vencimento do aluguel do imóvel "${apelido}". Valor: R$ ${valor}. Pagamento: ${link}`;
      } else {
        texto = `Olá ${inq.nome}, hoje é o vencimento do aluguel do imóvel "${apelido}". Valor: R$ ${valor}. Pagamento: ${link}`;
      }
    } else if (diff < 0) {
      const diasAtraso = Math.abs(diff);
      if (diasAtraso === 1 || diasAtraso === 5) {
        tipo = "cobranca_atraso";
        texto = `Olá ${inq.nome}, identificamos atraso (${diasAtraso} dia(s)) no aluguel do imóvel "${apelido}". Valor: R$ ${valor}. Pagamento: ${link}`;
      }
    }

    if (!tipo || !texto) continue;

    if (await alreadySentToday(admin, cob.id, tipo, start, end)) {
      results.push({ id: cob.id, action: tipo + ":skip_dup", ok: true });
      continue;
    }

    const send = await sendWhatsAppMessage({
      telefone: inq.telefone,
      texto,
    });

    await admin.from("notificacoes").insert({
      cobranca_id: cob.id,
      tipo,
      canal: "whatsapp",
      status: send.ok ? "enviado" : "erro",
    });

    results.push({
      id: cob.id,
      action: tipo,
      ok: send.ok,
    });
  }

  return NextResponse.json({ ok: true, results });
}

export async function GET(request: Request) {
  return runCron(request);
}

export async function POST(request: Request) {
  return runCron(request);
}
