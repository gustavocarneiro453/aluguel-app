import { z } from "zod";

export const inquilinoSchema = z.object({
  imovel_id: z.string().uuid(),
  nome: z.string().min(2, "Informe o nome."),
  cpf: z.string().optional(),
  email: z.preprocess(
    (val) =>
      val === "" || val === undefined || val === null ? undefined : String(val).trim(),
    z.string().email("E-mail inválido.").optional(),
  ),
  telefone: z.string().min(8, "Informe o telefone (WhatsApp)."),
  data_entrada: z.string().min(1),
  data_saida: z.string().optional().nullable(),
  ativo: z.coerce.boolean().optional().default(true),
});
