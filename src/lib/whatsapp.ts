export type WhatsAppSendResult =
  | { ok: true; raw?: unknown }
  | { ok: false; error: string };

/**
 * Envio genérico compatível com Evolution API / Z-API (configure URL e corpo conforme seu provedor).
 * Por padrão: POST JSON { number, text } — ajuste se sua instância usar outro formato.
 */
export async function sendWhatsAppMessage(input: {
  telefone: string;
  texto: string;
}): Promise<WhatsAppSendResult> {
  const baseUrl = process.env.WHATSAPP_API_URL?.replace(/\/$/, "");
  const apiKey = process.env.WHATSAPP_API_KEY;
  const instance = process.env.WHATSAPP_INSTANCE;

  if (!baseUrl || !apiKey) {
    return {
      ok: false,
      error: "WHATSAPP_API_URL ou WHATSAPP_API_KEY não configurados.",
    };
  }

  const number = input.telefone.replace(/\D/g, "");
  const url = instance
    ? `${baseUrl}/message/sendText/${instance}`
    : `${baseUrl}/send`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: JSON.stringify({
        number,
        text: input.texto,
      }),
      signal: AbortSignal.timeout(25_000),
    });

    const raw = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        error:
          (raw as { message?: string })?.message ??
          `HTTP ${res.status} ao enviar WhatsApp.`,
      };
    }
    return { ok: true, raw };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Falha de rede.";
    return { ok: false, error: msg };
  }
}
