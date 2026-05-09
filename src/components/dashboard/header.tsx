import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

export async function Header() {
  return (
    <header className="flex items-center justify-between border-b border-border bg-background px-4 py-3 md:px-8">
      <div className="font-[family-name:var(--font-syne)] text-lg font-semibold text-foreground md:hidden">
        Aluguel App
      </div>
      <form action={signOut} className="ml-auto">
        <Button type="submit" variant="outline" className="text-sm">
          Sair
        </Button>
      </form>
    </header>
  );
}
