import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { count } = await supabase
    .from("imoveis")
    .select("*", { count: "exact", head: true })
    .eq("proprietario_id", user.id);

  if (count !== null && count > 0) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Vamos começar
        </h1>
        <p className="mt-2 text-slate-600">
          Cadastre seu primeiro imóvel para liberar cobranças com PIX e lembretes
          no WhatsApp.
        </p>
      </div>
      <Card className="space-y-4">
        <ol className="list-inside list-decimal space-y-2 text-sm text-slate-700">
          <li>Nome e endereço do imóvel (apelido ajuda a reconhecer rápido)</li>
          <li>Valor do aluguel e dia do vencimento</li>
          <li>Depois, cadastre o inquilino com telefone do WhatsApp</li>
        </ol>
        <Link
          href="/imoveis/novo"
          className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Cadastrar primeiro imóvel
        </Link>
      </Card>
    </div>
  );
}
