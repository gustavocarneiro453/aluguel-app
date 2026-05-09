"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cadastroSchema, loginSchema } from "@/lib/validations/auth";

function mapSignUpError(error: { message: string; code?: string }): string {
  const code = error.code ?? "";
  if (
    code === "email_exists" ||
    code === "user_already_exists" ||
    error.message.toLowerCase().includes("already registered")
  ) {
    return "Este e-mail já está cadastrado.";
  }
  if (code === "weak_password") {
    return "Senha fraca. Use mais caracteres ou combine letras e números.";
  }
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit"
  ) {
    return "Limite de envio de e-mails atingido (muitas tentativas). Aguarde cerca de uma hora ou use outro e-mail. No painel do Supabase você pode revisar Authentication → Rate Limits.";
  }
  if (code === "signup_disabled") {
    return "Novos cadastros estão desativados no momento.";
  }
  return "Não foi possível criar a conta. Tente novamente.";
}

export type AuthActionState = {
  error?: string;
  success?: boolean;
};

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors.email?.[0] ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { error: "E-mail ou senha incorretos." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = cadastroSchema.safeParse({
    nome: formData.get("nome"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    const first =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ??
      "Verifique os campos.";
    return { error: first };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { nome: parsed.data.nome },
    },
  });

  if (error) {
    return { error: mapSignUpError(error) };
  }

  revalidatePath("/", "layout");

  // Com confirmação de e-mail ativa no Supabase, não há sessão até clicar no link —
  // enviar para "/" faria o middleware tratar como não logado.
  if (!data.session) {
    redirect("/login?cadastro=confirmar-email");
  }

  redirect("/");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
