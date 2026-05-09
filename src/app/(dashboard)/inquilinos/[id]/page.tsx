import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { InquilinoFormEdit } from "@/components/inquilinos/inquilino-form";
import type { Inquilino } from "@/types";

export default async function InquilinoDetailPage({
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

  const { data: inquilino, error } = await supabase
    .from("inquilinos")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !inquilino) notFound();

  const { data: imovel } = await supabase
    .from("imoveis")
    .select("apelido, proprietario_id")
    .eq("id", inquilino.imovel_id)
    .single();

  if (!imovel || imovel.proprietario_id !== user.id) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/inquilinos" className="text-sm text-emerald-700 hover:underline">
          ← Inquilinos
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          {inquilino.nome}
        </h1>
      </div>
      <Card>
        <InquilinoFormEdit
          inquilino={inquilino as Inquilino}
          imovelApelido={imovel.apelido}
        />
      </Card>
    </div>
  );
}
