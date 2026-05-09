import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { ProfileForm } from "@/components/configuracoes/profile-form";

export default async function ConfiguracoesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, plano, trial_expira_em, telefone, cpf")
    .eq("id", user.id)
    .single();

  const email = user.email ?? "";

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Configurações
        </h1>
        <p className="mt-1 text-slate-600">Conta e plano.</p>
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900">Seus dados</h2>
        <p className="mt-1 text-sm text-slate-600">
          E-mail de login: <strong>{email}</strong> (alteração em breve).
        </p>
        <div className="mt-4">
          <ProfileForm
            defaults={{
              nome: profile?.nome ?? "",
              telefone: profile?.telefone ?? null,
              cpf: profile?.cpf ?? null,
            }}
          />
        </div>
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold text-slate-900">Plano</h2>
        <p className="text-sm text-slate-600">
          Plano atual: <strong>{profile?.plano ?? "trial"}</strong>
        </p>
        {profile?.trial_expira_em ? (
          <p className="text-sm text-slate-600">
            Trial até:{" "}
            {new Date(profile.trial_expira_em).toLocaleDateString("pt-BR")}
          </p>
        ) : null}
        <p className="text-sm text-slate-500">
          Veja preços e condições na página{" "}
          <Link href="/plano" className="font-medium text-emerald-700 underline">
            Plano
          </Link>
          .
        </p>
      </Card>

      <Card className="border-emerald-100 bg-emerald-50/40">
        <h2 className="font-semibold text-emerald-950">Integrações</h2>
        <p className="mt-1 text-sm text-emerald-900">
          Asaas (PIX), webhook e WhatsApp são configurados nas variáveis de
          ambiente do projeto — não armazenamos essas chaves no navegador.
        </p>
      </Card>
    </div>
  );
}
