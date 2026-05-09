"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { inquilinoSchema } from "@/lib/validations/inquilinos";

export type ActionState = { error?: string; success?: boolean };

export async function createInquilino(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();

  const parsed = inquilinoSchema.safeParse({
    imovel_id: formData.get("imovel_id"),
    nome: formData.get("nome"),
    cpf: formData.get("cpf") || undefined,
    email: formData.get("email") || "",
    telefone: formData.get("telefone"),
    data_entrada: formData.get("data_entrada"),
    data_saida: formData.get("data_saida") || null,
    ativo: formData.get("ativo") === "on" || formData.get("ativo") === "true",
  });

  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const email =
    parsed.data.email && parsed.data.email.length > 0
      ? parsed.data.email
      : null;

  if (parsed.data.ativo) {
    await supabase
      .from("inquilinos")
      .update({ ativo: false })
      .eq("imovel_id", parsed.data.imovel_id)
      .eq("ativo", true);
  }

  const { error } = await supabase.from("inquilinos").insert({
    imovel_id: parsed.data.imovel_id,
    nome: parsed.data.nome,
    cpf: parsed.data.cpf || null,
    email,
    telefone: parsed.data.telefone,
    data_entrada: parsed.data.data_entrada,
    data_saida: parsed.data.data_saida || null,
    ativo: parsed.data.ativo ?? true,
  });

  if (error) {
    return { error: "Não foi possível salvar o inquilino." };
  }

  await supabase
    .from("imoveis")
    .update({ status: "ocupado" })
    .eq("id", parsed.data.imovel_id);

  revalidatePath("/inquilinos");
  revalidatePath("/imoveis");
  revalidatePath(`/imoveis/${parsed.data.imovel_id}`);
  redirect("/inquilinos");
}

export async function updateInquilino(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();

  const imovelId = String(formData.get("imovel_id") ?? "");
  const parsed = inquilinoSchema.safeParse({
    imovel_id: imovelId,
    nome: formData.get("nome"),
    cpf: formData.get("cpf") || undefined,
    email: formData.get("email") || "",
    telefone: formData.get("telefone"),
    data_entrada: formData.get("data_entrada"),
    data_saida: formData.get("data_saida") || null,
    ativo: formData.get("ativo") === "on" || formData.get("ativo") === "true",
  });

  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const email =
    parsed.data.email && parsed.data.email.length > 0
      ? parsed.data.email
      : null;

  if (parsed.data.ativo) {
    await supabase
      .from("inquilinos")
      .update({ ativo: false })
      .eq("imovel_id", parsed.data.imovel_id)
      .neq("id", id)
      .eq("ativo", true);
  }

  const { error } = await supabase
    .from("inquilinos")
    .update({
      nome: parsed.data.nome,
      cpf: parsed.data.cpf || null,
      email,
      telefone: parsed.data.telefone,
      data_entrada: parsed.data.data_entrada,
      data_saida: parsed.data.data_saida || null,
      ativo: parsed.data.ativo ?? true,
    })
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível atualizar o inquilino." };
  }

  const hasActive = parsed.data.ativo;
  await supabase
    .from("imoveis")
    .update({ status: hasActive ? "ocupado" : "vago" })
    .eq("id", parsed.data.imovel_id);

  revalidatePath("/inquilinos");
  revalidatePath("/imoveis");
  revalidatePath(`/inquilinos/${id}`);
  revalidatePath(`/imoveis/${parsed.data.imovel_id}`);
  return { success: true };
}
