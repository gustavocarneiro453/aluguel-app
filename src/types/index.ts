export type Plano = "trial" | "basico" | "premium";

export type ImovelStatus = "ocupado" | "vago" | "manutencao";

export type CobrancaStatus = "pendente" | "pago" | "atrasado" | "cancelado";

export type NotificacaoTipo =
  | "lembrete_vencimento"
  | "cobranca_atraso"
  | "confirmacao_pagamento";

export interface Profile {
  id: string;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  plano: Plano;
  trial_expira_em: string | null;
  asaas_customer_id: string | null;
  created_at: string;
}

export interface Imovel {
  id: string;
  proprietario_id: string;
  apelido: string;
  endereco: string;
  cidade: string;
  estado: string;
  valor_aluguel: number;
  dia_vencimento: number;
  status: ImovelStatus;
  created_at: string;
}

export interface Inquilino {
  id: string;
  imovel_id: string;
  nome: string;
  cpf: string | null;
  email: string | null;
  telefone: string;
  data_entrada: string;
  data_saida: string | null;
  ativo: boolean;
  asaas_customer_id: string | null;
  created_at: string;
}

export interface Cobranca {
  id: string;
  imovel_id: string;
  inquilino_id: string | null;
  mes_referencia: string;
  valor: number;
  vencimento: string;
  status: CobrancaStatus;
  asaas_id: string | null;
  link_pagamento: string | null;
  pago_em: string | null;
  created_at: string;
}

export interface NotificacaoRow {
  id: string;
  cobranca_id: string;
  tipo: NotificacaoTipo;
  canal: string;
  enviado_em: string;
  status: string;
}
