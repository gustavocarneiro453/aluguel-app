const BASE =
  process.env.ASAAS_BASE_URL?.replace(/\/$/, "") ?? "https://api.asaas.com/v3";

export class AsaasError extends Error {
  constructor(
    message: string,
    public status?: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = "AsaasError";
  }
}

function authHeaders(): HeadersInit {
  const token = process.env.ASAAS_API_KEY;
  if (!token) throw new AsaasError("ASAAS_API_KEY não configurada.");
  return {
    "Content-Type": "application/json",
    access_token: token,
  };
}

/** Documentação: POST /v3/customers */
export async function asaasCreateCustomer(input: {
  name: string;
  cpfCnpj?: string;
  email?: string;
  mobilePhone?: string;
}): Promise<{ id: string }> {
  const res = await fetch(`${BASE}/customers`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      name: input.name,
      cpfCnpj: input.cpfCnpj,
      email: input.email,
      mobilePhone: input.mobilePhone,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AsaasError(
      (data as { errors?: { description?: string }[] })?.errors?.[0]
        ?.description ?? "Erro ao criar cliente no Asaas.",
      res.status,
      data,
    );
  }
  return data as { id: string };
}

/** POST /v3/payments — PIX ou boleto conforme billingType */
export async function asaasCreatePayment(input: {
  customer: string;
  billingType: "PIX" | "BOLETO" | "UNDEFINED";
  value: number;
  dueDate: string;
  description?: string;
  externalReference?: string;
}): Promise<{
  id: string;
  invoiceUrl?: string;
  bankSlipUrl?: string;
  pixQrCodeId?: string;
}> {
  const res = await fetch(`${BASE}/payments`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      customer: input.customer,
      billingType: input.billingType,
      value: input.value,
      dueDate: input.dueDate,
      description: input.description,
      externalReference: input.externalReference,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AsaasError(
      (data as { errors?: { description?: string }[] })?.errors?.[0]
        ?.description ?? "Erro ao criar cobrança no Asaas.",
      res.status,
      data,
    );
  }
  return data as {
    id: string;
    invoiceUrl?: string;
    bankSlipUrl?: string;
    pixQrCodeId?: string;
  };
}

/** GET /v3/payments/{id} */
export async function asaasGetPayment(id: string): Promise<{
  id: string;
  status: string;
  value: number;
  confirmedDate?: string;
}> {
  const res = await fetch(`${BASE}/payments/${id}`, {
    headers: authHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AsaasError("Erro ao consultar cobrança no Asaas.", res.status, data);
  }
  return data as {
    id: string;
    status: string;
    value: number;
    confirmedDate?: string;
  };
}
