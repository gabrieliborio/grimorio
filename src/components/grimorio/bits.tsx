"use client";

import type { ReactNode } from "react";
import { Ico } from "./icons";
import { useStore } from "./store";

/** Botão ⓘ: abre a explicação (modal) da chave. */
export function Ix({ k }: { k: string }) {
  const s = useStore();
  return (
    <button type="button" className="ix" aria-label="O que é isso?" title="O que é isso?" onClick={() => s.abrirModal(k)}>
      <Ico n="info" />
    </button>
  );
}

export function Chip({ c = "", children }: { c?: string; children: ReactNode }) {
  return <span className={`chip ${c}`}>{children}</span>;
}

/** Hexágono de marcador de espaço/uso. */
export function Pip({ cls, onClick }: { cls: string; onClick?: () => void }) {
  return <button type="button" className={`pip ${cls}`} aria-label="marcador" onClick={onClick} />;
}

export interface Check {
  ok: boolean;
  msg?: string;
}
// já aparecem no título da seção
export const REPETIDAS = ["Você já usou sua ação neste turno.", "Você já usou sua ação bônus neste turno."];

/** Botão que fica cinza e mostra o motivo quando a regra não permite. `mudo`: não escreve o motivo embaixo (quando vários botões da linha têm o mesmo motivo, ele aparece uma vez só). */
export function BtnRegra({ label, onClick, check = { ok: true }, cls = "", mudo = false }: { label: ReactNode; onClick?: () => void; check?: Check; cls?: string; mudo?: boolean }) {
  if (check.ok) return <button type="button" className={`btn ${cls}`} onClick={onClick}>{label}</button>;
  return (
    <>
      <button type="button" className={`btn ${cls}`} disabled title={check.msg}>{label}</button>
      {!mudo && !REPETIDAS.includes(check.msg ?? "") && (
        <div className="motivo"><Ico n="lock" /> {check.msg}</div>
      )}
    </>
  );
}

/** Painel de pergaminho com fita no título (design system: .perg.com-fita). A cor da fita segue o significado das cores. */
export function Painel({ titulo, cor = "musgo", x, cls = "", canto, children }: { titulo: ReactNode; cor?: string; x?: string; cls?: string; canto?: ReactNode; children: ReactNode }) {
  return (
    <section className={`perg com-fita painel ${cls}`}>
      <h2 className={`fita c-${cor}`}>{titulo}</h2>
      {(x || canto) && <div className="painel-canto">{canto}{x ? <Ix k={x} /> : null}</div>}
      {children}
    </section>
  );
}

/** Quadro de número que abre a explicação da conta ao tocar. */
export function Stat({ k, v, rot, s }: { k: string; v: ReactNode; rot: ReactNode; s?: ReactNode }) {
  const st = useStore();
  return (
    <button type="button" className="stat" onClick={() => st.abrirModal(k)}>
      <div className="v">{v}</div>
      <div className="k">{rot} <Ico n="info" /></div>
      {s ? <div className="s">{s}</div> : null}
    </button>
  );
}
