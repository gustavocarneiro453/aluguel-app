import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatCurrencyBRL } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { ImovelFormEdit } from "@/components/imoveis/imovel-form";
import { DeleteImovelButton } from "@/components/imoveis/delete-imovel-button";
import { GerarCobrancaButton } from "@/components/cobrancas/gerar-cobranca-button";
import type { Imovel } from "@/types";

export default async function ImovelDetailPage({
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

  const { data: imovel, error } = await supabase
    .from("imoveis")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !imovel) notFound();

  const { data: inquilinos } = await supabase
    .from("inquilinos")
    .select("id, nome, ativo")
    .eq("imovel_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div>
        <Link href="/imoveis" className="text-sm text-emerald-700 hover:underline">
          ← Imóveis
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          {imovel.apelido}
        </h1>
        <p className="mt-1 text-slate-600">
          {formatCurrencyBRL(Number(imovel.valor_aluguel))} · Vencimento dia{" "}
          {imovel.dia_vencimento}
        </p>
      </div>

      <Card>
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          Editar dados
        </h2>
        <div className="mt-4">
          <ImovelFormEdit imovel={imovel as Imovel} />
        </div>
      </Card>

      <Card>
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
          Cobrança PIX
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Gera cobrança no Asaas com PIX para o inquilino ativo.
        </p>
        <div className="mt-4">
          <GerarCobrancaButton imovelId={imovel.id} />
        </div>
      </Card>

      <Card>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-900">
            Inquilinos neste imóvel
          </h2>
          <Link
            href={`/inquilinos/novo?imovel=${imovel.id}`}
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            + Inquilino
          </Link>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {!inquilinos?.length ? (
            <li className="text-slate-500">Nenhum inquilino cadastrado.</li>
          ) : (
            inquilinos.map((i) => (
              <li key={i.id}>
                <Link
                  href={`/inquilinos/${i.id}`}
                  className="text-emerald-800 hover:underline"
                >
                  {i.nome}
                </Link>
                {i.ativo ? (
                  <span className="ml-2 text-xs text-emerald-700">(ativo)</span>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </Card>

      <div className="border-t border-slate-200 pt-6">
        <DeleteImovelButton id={imovel.id} />
      </div>
    </div>
  );
}
