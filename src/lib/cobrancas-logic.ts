import type { CobrancaStatus } from "@/types";

/** Data de vencimento YYYY-MM-DD a partir do mês de referência e dia (1–28). */
export function vencimentoFromMesRef(mesReferencia: string, dia: number): string {
  const [y, m] = mesReferencia.split("-").map(Number);
  const day = Math.min(Math.max(dia, 1), 28);
  const mm = String(m).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

/** Atualiza status pendente → atrasado quando vencimento < hoje. */
export function deriveDisplayStatus(
  status: CobrancaStatus,
  vencimentoIso: string,
): CobrancaStatus {
  if (status !== "pendente") return status;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [yy, mm, dd] = vencimentoIso.split("-").map(Number);
  const due = new Date(yy, mm - 1, dd);
  if (due < today) return "atrasado";
  return "pendente";
}
