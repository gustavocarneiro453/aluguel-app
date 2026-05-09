import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <p className="font-[family-name:var(--font-syne)] text-4xl font-bold text-slate-900">
        404
      </p>
      <h1 className="mt-2 text-lg font-medium text-slate-700">
        Página não encontrada
      </h1>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Ir para o início
      </Link>
    </div>
  );
}
