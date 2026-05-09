import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { emitirCobranca } from "@/lib/services/emitir-cobranca";

const bodySchema = z.object({
  imovel_id: z.string().uuid(),
  mes_referencia: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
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

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const result = await emitirCobranca({
    supabase,
    imovelId: parsed.data.imovel_id,
    mesReferencia: parsed.data.mes_referencia,
    proprietarioId: user.id,
  });

  if (!result.ok) {
    const status =
      result.code === "DUPLICATE"
        ? 409
        : result.code === "NO_INQUILINO"
          ? 400
          : 502;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json({ id: result.cobrancaId });
}
