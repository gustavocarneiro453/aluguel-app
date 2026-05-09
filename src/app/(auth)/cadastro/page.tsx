import Link from "next/link";
import { CadastroForm } from "@/components/auth/cadastro-form";
import { Card } from "@/components/ui/card";

export default function CadastroPage() {
  return (
    <Card>
      <div className="mb-6 text-center">
        <Link
          href="/"
          className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900"
        >
          Aluguel App
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-lg font-semibold text-slate-800">
          Criar conta
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Trial gratuito de 30 dias. Sem cartão agora.
        </p>
      </div>
      <CadastroForm />
    </Card>
  );
}
