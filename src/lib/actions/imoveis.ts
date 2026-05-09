"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { imovelSchema } from "@/lib/validations/imoveis";

export type ActionState = { error?: string; success?: boolean };

export async function createImovel(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada." };

  const parsed = imovelSchema.safeParse({
    apelido: formData.get("apelido"),
    endereco: formData.get("endereco"),
    cidade: formData.get("cidade"),
    estado: formData.get("estado"),
    valor_aluguel: formData.get("valor_aluguel"),
    dia_vencimento: formData.get("dia_vencimento"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const { error } = await supabase.from("imoveis").insert({
    proprietario_id: user.id,
    ...parsed.data,
    estado: parsed.data.estado?.toUpperCase() ?? "",
  });

  if (error) {
    return { error: "Não foi possível salvar o imóvel." };
  }

  revalidatePath("/");
  revalidatePath("/imoveis");
  redirect("/imoveis");
}

export async function updateImovel(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const parsed = imovelSchema.safeParse({
    apelido: formData.get("apelido"),
    endereco: formData.get("endereco"),
    cidade: formData.get("cidade"),
    estado: formData.get("estado"),
    valor_aluguel: formData.get("valor_aluguel"),
    dia_vencimento: formData.get("dia_vencimento"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const { error } = await supabase
    .from("imoveis")
    .update({
      ...parsed.data,
      estado: parsed.data.estado?.toUpperCase() ?? "",
    })
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível atualizar o imóvel." };
  }

  revalidatePath("/");
  revalidatePath("/imoveis");
  revalidatePath(`/imoveis/${id}`);
  return { success: true };
}

export async function deleteImovel(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("imoveis").delete().eq("id", id);
  if (error) {
    throw new Error("Não foi possível excluir o imóvel.");
  }
  revalidatePath("/");
  revalidatePath("/imoveis");
  redirect("/imoveis");
}
