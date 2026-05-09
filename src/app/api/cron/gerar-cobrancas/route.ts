import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emitirCobranca } from "@/lib/services/emitir-cobranca";
import { currentMesReferencia } from "@/lib/utils";

/**
 * Vercel Cron (GET) ou chamada manual POST com Authorization: Bearer CRON_SECRET.
 * Marca cobranças pendentes vencidas como atrasadas e tenta gerar cobrança do mês atual para imóveis ocupados.
 */
async function runCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!secret || token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  await admin
    .from("cobrancas")
    .update({ status: "atrasado" })
    .eq("status", "pendente")
    .lt("vencimento", today);

  const mes = currentMesReferencia();

  const { data: imoveis } = await admin
    .from("imoveis")
    .select("id, proprietario_id")
    .eq("status", "ocupado");

  const results: { imovel_id: string; ok: boolean; error?: string }[] = [];

  for (const row of imoveis ?? []) {
    const r = await emitirCobranca({
      supabase: admin,
      imovelId: row.id,
      mesReferencia: mes,
      proprietarioId: row.proprietario_id,
    });

    if (r.ok) {
      results.push({ imovel_id: row.id, ok: true });
    } else if (r.code === "DUPLICATE") {
      results.push({ imovel_id: row.id, ok: true });
    } else {
      results.push({
        imovel_id: row.id,
        ok: false,
        error: r.error,
      });
    }
  }

  return NextResponse.json({ mes, results });
}

export async function GET(request: Request) {
  return runCron(request);
}

export async function POST(request: Request) {
  return runCron(request);
}
