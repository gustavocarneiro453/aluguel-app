import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function PlanoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("plano, trial_expira_em")
    .eq("id", user.id)
    .single();

  const trialExpirado =
    profile?.plano === "trial" &&
    profile.trial_expira_em &&
    new Date(profile.trial_expira_em) < new Date();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Plano e preços
        </h1>
        <p className="mt-2 text-slate-600">
          Cobrança simples: um valor por imóvel ativo, sem taxas escondidas.
        </p>
      </div>

      {trialExpirado ? (
        <div
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          role="alert"
        >
          Seu trial de 30 dias terminou. Escolha um plano para continuar com
          automação completa, ou use{" "}
          <Link href="/configuracoes" className="font-medium underline">
            configurações
          </Link>{" "}
          para atualizar seus dados.
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="relative border-emerald-200 pt-10 ring-2 ring-emerald-600/20">
          <Badge tone="success" className="absolute right-4 top-4">
            Recomendado
          </Badge>
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold text-slate-900">
            Aluguel App
          </h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            R$49
            <span className="text-base font-normal text-slate-600">/mês por imóvel</span>
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>Cobrança PIX (Asaas)</li>
            <li>Lembretes por WhatsApp</li>
            <li>Dashboard de inadimplência</li>
          </ul>
          <p className="mt-6 text-xs text-slate-500">
            Pagamento via checkout será integrado em breve. Por enquanto, use o
            app no período de trial ou entre em contato com o suporte.
          </p>
        </Card>

        <Card>
          <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold text-slate-900">
            Trial
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {profile?.trial_expira_em
              ? `Válido até ${new Date(profile.trial_expira_em).toLocaleDateString("pt-BR")}`
              : "30 dias gratuitos para testar."}
          </p>
          <p className="mt-4 text-sm text-slate-600">
            Durante o trial você tem acesso às mesmas funções do plano pago.
          </p>
        </Card>
      </div>

      <Card className="border-slate-200 bg-slate-50">
        <p className="text-sm text-slate-700">
          Dúvidas sobre cobrança ou contrato? Volte ao{" "}
          <Link href="/" className="font-medium text-emerald-800 underline">
            início
          </Link>{" "}
          ou abra{" "}
          <Link href="/configuracoes" className="font-medium text-emerald-800 underline">
            configurações
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
