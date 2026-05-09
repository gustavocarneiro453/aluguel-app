import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function InquilinosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: rows } = await supabase
    .from("inquilinos")
    .select(
      `
      id,
      nome,
      telefone,
      ativo,
      imoveis ( apelido )
    `,
    )
    .order("nome");

  type Row = {
    id: string;
    nome: string;
    telefone: string;
    ativo: boolean;
    imoveis: { apelido: string } | null;
  };

  const list = (rows ?? []) as unknown as Row[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[family-name:var(--font-syne)] text-2xl font-bold text-slate-900">
            Inquilinos
          </h1>
          <p className="mt-1 text-slate-600">
            Telefone é usado para WhatsApp e cobranças.
          </p>
        </div>
        <Link
          href="/inquilinos/novo"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Novo inquilino
        </Link>
      </div>

      <Card className="p-0 overflow-hidden">
        {!list.length ? (
          <p className="p-6 text-slate-600">Nenhum inquilino cadastrado.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/inquilinos/${r.id}`}
                  className="flex flex-col gap-2 p-4 hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{r.nome}</p>
                    <p className="text-sm text-slate-500">
                      {r.imoveis?.apelido ?? "Imóvel"} · {r.telefone}
                    </p>
                  </div>
                  {r.ativo ? (
                    <Badge tone="success">Ativo</Badge>
                  ) : (
                    <Badge tone="neutral">Inativo</Badge>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
