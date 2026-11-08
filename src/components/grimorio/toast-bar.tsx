"use client";

import { Ico } from "./icons";
import { acoes } from "./acoes";
import { useStore } from "./store";

/** Barra de retorno inferior (com histórico das últimas mensagens). */
export function ToastBar() {
  const s = useStore(), A = acoes(s);
  if (!s.toastAberto || !s.toasts.length) return null;
  const [atual, ...antes] = s.toasts;
  return (
    <div id="toast" className={`c-${atual!.cor}`} aria-live="polite">
      <div className="in retorno">
        <span className="retorno-ic"><Ico n={atual!.icone} /></span>
        <div className="txt">
          <div>{atual!.node}</div>
          {antes.length > 0 && (
            <details className="hist">
              <summary>anteriores</summary>
              {antes.slice(0, 5).map((t, i) => <div key={i}>{t.node}</div>)}
            </details>
          )}
        </div>
        {atual!.desfazer && <button type="button" className="desfazer" onClick={() => { atual!.desfazer!(); }}><Ico n="loop" /> Desfazer</button>}
        <button type="button" onClick={A.fecharToast}>Fechar</button>
      </div>
    </div>
  );
}
