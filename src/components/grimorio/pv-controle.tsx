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
      <div className="pv-botoes">
        <button type="button" className="btn c-lacre" onClick={A.dano} disabled={!tem} title="Recebi dano"><Ico n="heart" /> Dano</button>
        <input type="number" min={0} inputMode="numeric" placeholder="PV" value={s.ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Quantos PV: dano, cura ou temporários" />
        <button type="button" className="btn c-musgo" onClick={A.cura} disabled={!tem || morto} title="Fui curado"><Ico n="plus" /> Cura</button>
      </div>
      <div className="pv-extra">
        {[1, 5, 10].map((v) => <button key={v} type="button" className="pv-atalho" onClick={() => poe(v)} aria-label={`Somar ${v} ao valor`}>+{v}</button>)}
        {tem && <button type="button" className="pv-atalho" onClick={() => s.atualizarUi({ pvN: "" })} aria-label="Limpar o valor"><Ico n="x" /></button>}
        <button type="button" className="pv-atalho temp" onClick={A.temp} disabled={!tem} title="Ganhei PV temporários"><Ico n="shield" /> temp.{c.pvTemp > 0 ? ` (${c.pvTemp})` : ""}</button>
        <Ix k="temp" />
      </div>
      {prev && (
        <p className="pv-previa" aria-live="polite"><span className="mal">Dano → <b>{prev.dano}</b></span><span className="bem">Cura → <b>{prev.cura}</b></span></p>
      )}
    </div>
  );
}
