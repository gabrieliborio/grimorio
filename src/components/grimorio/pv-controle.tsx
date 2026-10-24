"use client";

import { R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Ix } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";

/** quanto sobra de PV depois do dano (os PV temporários absorvem primeiro) */
const aposDano = (pv: number, temp: number, n: number) => Math.max(0, pv - Math.max(0, n - temp));

/**
 * Dano, cura e PV temporários: um campo, a prévia do resultado e botões que só valem com um número.
 * Vale para a placa do herói (desktop) e a faixa do celular.
 */
export function PvControle() {
  const s = useStore(), A = acoes(s), c = s.C!, n = parseInt(s.ui.pvN, 10), tem = n > 0;
  const max = R.maxPV(c);
  const morto = R.morto(c);
  const prev = !tem ? null : {
    dano: aposDano(c.pvAtual, c.pvTemp, n),
    cura: Math.min(max, c.pvAtual + n),
  };
  const poe = (v: number) => s.atualizarUi({ pvN: String((tem ? n : 0) + v) });
  return (
    <div className="pv-controle">
      <label className="pv-campo">
        <span className="pv-rot">Quanto?</span>
        <input type="number" min={0} inputMode="numeric" placeholder="0" value={s.ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Valor de dano, cura ou PV temporários" />
      </label>
      <div className="pv-atalhos" role="group" aria-label="Somar ao valor">
        {[1, 5, 10].map((v) => <button key={v} type="button" className="pv-atalho" onClick={() => poe(v)}>+{v}</button>)}
        {tem && <button type="button" className="pv-atalho limpar" onClick={() => s.atualizarUi({ pvN: "" })} aria-label="Limpar o valor"><Ico n="x" /></button>}
      </div>
      <div className="pv-botoes">
        <button type="button" className="btn c-lacre" onClick={A.dano} disabled={!tem}><Ico n="heart" /> Dano</button>
        <button type="button" className="btn c-musgo" onClick={A.cura} disabled={!tem || morto}><Ico n="plus" /> Cura</button>
      </div>
      <p className="pv-previa" aria-live="polite">
        {prev ? <><span className="mal">Dano: {c.pvAtual} → <b>{prev.dano}</b></span><span className="bem">Cura: {c.pvAtual} → <b>{prev.cura}</b></span></> : <span>Digite o valor para ver o resultado.</span>}
      </p>
      <div className="pv-temp">
        <button type="button" className="btn sm" onClick={A.temp} disabled={!tem}><Ico n="shield" /> + PV temp.</button>
        {c.pvTemp > 0 && <span className="peq">Você tem <b>{c.pvTemp}</b> temporários.</span>}
        <Ix k="temp" />
      </div>
    </div>
  );
}
