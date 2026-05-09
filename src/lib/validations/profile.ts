import { z } from "zod";

export const profileUpdateSchema = z.object({
  nome: z.string().min(2, "Informe seu nome."),
  telefone: z.string().optional(),
  cpf: z.string().optional(),
});
