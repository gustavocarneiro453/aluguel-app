import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sendWhatsAppMessage } from "@/lib/whatsapp";

const schema = z.object({
  cobranca_id: z.string().uuid(),
  tipo: z.enum([
    "lembrete_vencimento",
    "cobranca_atraso",
    "confirmacao_pagamento",
  ]),
  destino: z.enum(["inquilino", "proprietario"]).default("inquilino"),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const { data: cobranca, error: cErr } = await supabase
    .from("cobrancas")
    .select(
      "id, valor, vencimento, mes_referencia, link_pagamento, imovel_id, inquilino_id",
    )
    .eq("id", parsed.data.cobranca_id)
    .single();

  if (cErr || !cobranca) {
    return NextResponse.json({ error: "Cobrança não encontrada." }, { status: 404 });
  }

  const { data: imovel, error: iErr } = await supabase
    .from("imoveis")
    .select("apelido, proprietario_id")
    .eq("id", cobranca.imovel_id)
    .single();

  if (iErr || !imovel || imovel.proprietario_id !== user.id) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { data: inq } = cobranca.inquilino_id
    ? await supabase
        .from("inquilinos")
        .select("nome, telefone")
        .eq("id", cobranca.inquilino_id)
        .single()
    : { data: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, telefone")
    .eq("id", imovel.proprietario_id)
    .single();

  const link = cobranca.link_pagamento ?? "";
  let telefone = "";
  let texto = "";

  if (parsed.data.destino === "inquilino" && !inq) {
    return NextResponse.json(
      { error: "Inquilino não encontrado para esta cobrança." },
      { status: 400 },
    );
  }

  if (parsed.data.destino === "inquilino" && inq) {
    telefone = inq.telefone;
    if (parsed.data.tipo === "lembrete_vencimento") {
      texto = `Olá ${inq.nome}, lembrete: o aluguel do imóvel "${imovel.apelido}" vence em ${cobranca.vencimento}. Valor: R$ ${Number(cobranca.valor).toFixed(2)}. Pagamento: ${link}`;
    } else if (parsed.data.tipo === "cobranca_atraso") {
      texto = `Olá ${inq.nome}, identificamos atraso no aluguel do imóvel "${imovel.apelido}". Valor: R$ ${Number(cobranca.valor).toFixed(2)}. Pagamento: ${link}`;
    } else {
      texto = `Olá ${inq.nome}, confirmamos o recebimento referente ao imóvel "${imovel.apelido}". Obrigado!`;
    }
  } else {
    telefone = profile?.telefone ?? "";
    texto = `Pagamento confirmado: imóvel "${imovel.apelido}", referência ${cobranca.mes_referencia}.`;
  }

  if (!telefone) {
    return NextResponse.json(
      { error: "Telefone do destinatário não cadastrado." },
      { status: 400 },
    );
  }

  const send = await sendWhatsAppMessage({ telefone, texto });

  await supabase.from("notificacoes").insert({
    cobranca_id: cobranca.id,
    tipo: parsed.data.tipo,
    canal: "whatsapp",
    status: send.ok ? "enviado" : "erro",
  });

  if (!send.ok) {
    return NextResponse.json(
      { error: send.error ?? "Falha ao enviar." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
