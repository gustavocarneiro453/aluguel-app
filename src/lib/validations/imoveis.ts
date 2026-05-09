import { z } from "zod";

export const imovelSchema = z.object({
  apelido: z.string().min(1, "Informe um apelido."),
  endereco: z.string().optional().default(""),
  cidade: z.string().optional().default(""),
  estado: z.string().max(2).optional().default(""),
  valor_aluguel: z.coerce.number().positive("Valor deve ser maior que zero."),
  dia_vencimento: z.coerce
    .number()
    .int()
    .min(1)
    .max(28, "Dia deve estar entre 1 e 28."),
  status: z.enum(["ocupado", "vago", "manutencao"]),
});
