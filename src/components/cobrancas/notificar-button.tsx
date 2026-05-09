"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function NotificarButton({
  cobrancaId,
  tipo,
  destino = "inquilino",
  label,
}: {
  cobrancaId: string;
  tipo: "lembrete_vencimento" | "cobranca_atraso" | "confirmacao_pagamento";
  destino?: "inquilino" | "proprietario";
  label: string;
}) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/notificacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cobranca_id: cobrancaId, tipo, destino }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg((data as { error?: string }).error ?? "Falha ao enviar.");
        return;
      }
      setMsg("Enviado.");
    } catch {
      setMsg("Erro de rede.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variant="outline"
        className="text-xs"
        disabled={loading}
        onClick={onClick}
      >
        {loading ? "Enviando…" : label}
      </Button>
      {msg ? <p className="text-xs text-slate-600">{msg}</p> : null}
    </div>
  );
}
