import { turnoVazio } from "./regras.ts";
import type { Personagem } from "./types.ts";

/** Completa campos que não existiam em versões antigas da ficha salva (e valida o mínimo do formato). */
export function migrar(entrada: Personagem): Personagem {
  const c = entrada as Personagem & Record<string, unknown>;
  c.contadores = c.contadores || [];
  c.condicoes = c.condicoes || [];
  c.salvaExtra = c.salvaExtra || [];
  c.espacosUsados = c.espacosUsados || [0, 0, 0, 0, 0];
  c.idSeq = c.idSeq || 100;
  c.turno = Object.assign(turnoVazio(), c.turno && typeof c.turno.mov === "number" ? c.turno : {});
  (["emCombate", "armaSag", "voto", "trocaLiberada"] as const).forEach((k) => {
    c[k] = !!c[k];
  });
  c.rodada = c.rodada || 0;
  c.concFim = c.concFim || null;
  c.smitePend = c.smitePend || null;
  c.armaSagFim = c.armaSagFim || null;
  c.votoFim = c.votoFim || null;
  c.inspiracao = !!c.inspiracao;
  c.notas = typeof c.notas === "string" ? c.notas : "";
  c.iniciativa = c.emCombate ? c.iniciativa ?? null : null;
  c.v = 2;
  return c;
}
