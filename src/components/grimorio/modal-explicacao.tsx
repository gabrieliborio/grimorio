"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogDescription, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { R } from "@/lib/rpg";
import { explicar, fmt } from "./explica";
import { Emb } from "./icons";
import { useStore } from "./store";

/** Janela de explicação (botões ⓘ): o que é, como o número é calculado com os valores do personagem e como usar. */
export function ModalExplicacao() {
  const s = useStore();
  const e = s.modal && s.C ? explicar(s.modal, s.C, s.ui) : null;
  const fechar = () => s.fecharModal();
  const c = e?.conta;
  return (
    <Dialog open={!!e} onOpenChange={(aberto) => !aberto && fechar()}>
      <DialogPortal>
        <DialogOverlay className="overlay-couro" />
        <DialogPrimitive.Content
          className="perg caixa-modal fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0"
          aria-describedby={undefined}
        >
          {e && (
            <>
              <DialogPrimitive.Title asChild><h3>{e.t}</h3></DialogPrimitive.Title>
              <DialogDescription asChild><p className="text-base" style={{ color: "var(--perg-ink)" }}>{e.o}</p></DialogDescription>
              {c && c.partes.length > 0 && (
                <>
                  <div className="sec">{c.soLista ? "Detalhes" : "Como é calculado"}</div>
                  <table className={`conta${c.soLista ? " lista" : ""}`}>
                    <tbody>
                      {c.partes.map(([r, v], i) => <tr key={i}><td>{r}</td><td className="v">{fmt(v)}</td></tr>)}
                      {!c.soLista && c.total !== "" && (
                        <tr className="tot"><td>Total</td><td className="v">{typeof c.total === "number" && !e.unid ? R.sinal(c.total) : c.total + (e.unid ?? "")}</td></tr>
                      )}
                    </tbody>
                  </table>
                </>
              )}
              {c && c.notas.length > 0 && <ul className="peq">{c.notas.map((n, i) => <li key={i}>{n}</li>)}</ul>}
              {e.uso && <div className="card info peq"><b>Na prática:</b> {e.uso}</div>}
              {e.fonte && (
                <p className="fonte">
                  <span className="hex sm"><Emb n="tomo" /></span>
                  <span><b>No livro:</b> Livro do Jogador, {e.fonte.cap}. No original em inglês: “{e.fonte.en}”, página {e.fonte.p}.</span>
                </p>
              )}
              <div className="linha" style={{ justifyContent: "flex-end", marginTop: 12 }}>
                <button type="button" className="btn p" onClick={fechar} autoFocus>Entendi</button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
