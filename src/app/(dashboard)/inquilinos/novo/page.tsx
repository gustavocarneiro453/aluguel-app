import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { InquilinoFormCreate } from "@/components/inquilinos/inquilino-form";
import type { Imovel } from "@/types";

export default async function NovoInquilinoPage({
  searchParams,
}: {
  searchParams: Promise<{ imovel?: string }>;
}) {
  const { imovel: imovelPref } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: imoveis } = await supabase
    .from("imoveis")
    .select("*")
    .eq("proprietario_id", user.id)
    .order("apelido");

  const list = (imoveis ?? []) as Imovel[];

  const defaultImovelId =
    imovelPref && list.some((i) => i.id === imovelPref) ? imovelPref : undefined;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/inquilinos" className="text-sm text-emerald-700 hover:underline">
          ← Inquilinos
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Novo inquilino
        </h1>
      </div>
      <Card>
        <InquilinoFormCreate imoveis={list} defaultImovelId={defaultImovelId} />
      </Card>
    </div>
  );
}
