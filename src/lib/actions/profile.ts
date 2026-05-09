"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validations/profile";

export type ProfileActionState = { error?: string; success?: boolean };

export async function updateProfile(
  _prev: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada." };

  const parsed = profileUpdateSchema.safeParse({
    nome: formData.get("nome"),
    telefone: formData.get("telefone") || undefined,
    cpf: formData.get("cpf") || undefined,
  });

  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const telefone = parsed.data.telefone?.trim() || null;
  const cpf = parsed.data.cpf?.replace(/\D/g, "") || null;

  const { error } = await supabase
    .from("profiles")
    .update({
      nome: parsed.data.nome.trim(),
      telefone,
      cpf,
    })
    .eq("id", user.id);

  if (error) {
    return { error: "Não foi possível salvar." };
  }

  revalidatePath("/configuracoes");
  revalidatePath("/", "layout");
  return { success: true };
}
