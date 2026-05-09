"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Início" },
  { href: "/imoveis", label: "Imóveis" },
  { href: "/inquilinos", label: "Inquilinos" },
  { href: "/cobrancas", label: "Cobranças" },
  { href: "/plano", label: "Plano" },
  { href: "/configuracoes", label: "Configurações" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col gap-1 border-b border-sidebar-border bg-sidebar p-4 md:w-56 md:border-b-0 md:border-r md:p-6">
      <div className="mb-6 hidden md:block">
        <Link
          href="/"
          className="font-[family-name:var(--font-syne)] text-xl font-bold tracking-tight text-sidebar-foreground"
        >
          Aluguel App
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">Gestão simples de aluguel</p>
      </div>
      <nav className="flex flex-row flex-wrap gap-2 md:flex-col md:gap-1">
        {links.map((l) => {
          const active =
            l.href === "/"
              ? pathname === "/"
              : pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring ${
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/40"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
