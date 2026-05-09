"use client";

import { deleteImovel } from "@/lib/actions/imoveis";
import { Button } from "@/components/ui/button";

export function DeleteImovelButton({ id }: { id: string }) {
  return (
    <form action={deleteImovel.bind(null, id)}>
      <Button type="submit" variant="danger" className="text-sm">
        Excluir imóvel
      </Button>
    </form>
  );
}
