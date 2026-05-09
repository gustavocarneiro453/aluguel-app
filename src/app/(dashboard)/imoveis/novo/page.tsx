import Link from "next/link";
import { Card } from "@/components/ui/card";
import { ImovelFormCreate } from "@/components/imoveis/imovel-form";

export default function NovoImovelPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/imoveis" className="text-sm text-emerald-700 hover:underline">
          ← Voltar
        </Link>
        <h1 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
          Novo imóvel
        </h1>
        <p className="mt-1 text-slate-600">
          Use um apelido fácil de lembrar, como “Apto Centro”.
        </p>
      </div>
      <Card>
        <ImovelFormCreate />
      </Card>
    </div>
  );
}
