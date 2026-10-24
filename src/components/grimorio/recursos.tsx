"use client";

import { R, type Personagem } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Ix } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";

export const usoRestante = (c: Personagem, k: string) => (k === "cura" ? R.poco(c) - (c.usos.cura ?? 0) : R.usosMax(c, k) - (c.usos[k] || 0));

/** Hexágonos de uso: cheio = disponível. Tocar corrige (gasta ou devolve) algo feito fora do app. */
function Pips({ livres, max, cor, rot, onToque }: { livres: number; max: number; cor: "magia" | "uso"; rot: string; onToque: (j: number) => void }) {
  return (
    <span className={`usos usos-${cor}`} role="group" aria-label={`${rot}: ${livres} de ${max} disponíveis`}>
      {Array.from({ length: max }, (_, j) => (
        <button key={j} type="button" className={j < livres ? "" : "gasto"} onClick={() => onToque(j)} aria-label={`${rot} ${j + 1}: ${j < livres ? "disponível (tocar gasta)" : "gasto (tocar devolve)"}`} />
      ))}
    </span>
  );
}

/**
 * Recursos que gastam e voltam no descanso: espaços de magia, Cura pelas Mãos, Canalizar e Sentido.
 * O app gasta sozinho ao usar; tocar num hexágono é só para corrigir.
 */
export function Recursos() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const espacos = R.espacosMax(c), poco = R.poco(c), cura = usoRestante(c, "cura");
  return (
    <div className="recursos" aria-label="Recursos">
      {espacos.map((m, i) => (
        <div key={i} className="rec-linha">
          <span className="rec-nome"><Ico n="spark" /> Espaços {espacos.length > 1 ? `de ${i + 1}°` : "de magia"} <Ix k="espacos" /></span>
          <Pips livres={m - (c.espacosUsados[i] ?? 0)} max={m} cor="magia" rot={`Espaço de ${i + 1}°`} onToque={(j) => A.slot(i + 1, j)} />
        </div>
      ))}
      <div className="rec-linha">
        <span className="rec-nome"><Ico n="heart" /> Cura pelas Mãos <Ix k="poco" /></span>
        <span className="barra c-oliva rec-poco" style={{ ["--p" as string]: `${Math.round((cura / poco) * 100)}%` }}><i /><b>{cura} / {poco}</b></span>
      </div>
      {c.nivel >= 3 && (
        <div className="rec-linha">
          <span className="rec-nome"><Ico n="flame" /> Canalizar Divindade <Ix k="canalizar" /></span>
          <Pips livres={usoRestante(c, "canalizar")} max={R.usosMax(c, "canalizar")} cor="uso" rot="Canalizar" onToque={(j) => A.uso("canalizar", j)} />
        </div>
      )}
      <div className="rec-linha">
        <span className="rec-nome"><Ico n="eye" /> Sentido Divino <Ix k="sentido" /></span>
        <Pips livres={usoRestante(c, "sentido")} max={R.usosMax(c, "sentido")} cor="uso" rot="Sentido Divino" onToque={(j) => A.uso("sentido", j)} />
      </div>
      {c.nivel >= 14 && (
        <div className="rec-linha">
          <span className="rec-nome">Toque Purificador <Ix k="toque" /></span>
          <Pips livres={usoRestante(c, "toque")} max={R.usosMax(c, "toque")} cor="uso" rot="Toque Purificador" onToque={(j) => A.uso("toque", j)} />
        </div>
      )}
      {c.contadores.map((ct, i) => (
        <div key={i} className="rec-linha">
          <span className="rec-nome">{ct.nome}</span>
          <Pips livres={ct.max - ct.usado} max={ct.max} cor="uso" rot={ct.nome} onToque={(j) => A.cntPip(i, j)} />
        </div>
      ))}
    </div>
  );
}
