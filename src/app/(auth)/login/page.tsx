import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { Card } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ cadastro?: string }>;
}) {
  const { cadastro } = await searchParams;
  const mostrarConfirmacaoEmail = cadastro === "confirmar-email";

  return (
    <Card>
      {mostrarConfirmacaoEmail ? (
        <p
          className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
          role="status"
        >
          Conta criada. Abra o e-mail que enviamos e confirme o endereço antes de entrar.
        </p>
      ) : null}
      <div className="mb-6 text-center">
        <Link
          href="/"
          className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900"
        >
          Aluguel App
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-800">
          Entrar na sua conta
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Gerencie cobranças e inquilinos em um só lugar.
        </p>
      </div>
      <LoginForm />
    </Card>
  );
}
