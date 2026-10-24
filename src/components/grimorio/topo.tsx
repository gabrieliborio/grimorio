"use client";

import { R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Emb, Ico } from "./icons";
import { useStore, type Aba } from "./store";
import { Recursos, usoRestante } from "./recursos";

/** página, nome, emblema e cor do pendão */
const ABAS: [Aba, string, string, string][] = [["jogar", "Jogar", "espada", "lacre"], ["ficha", "Ficha", "escudo", "petroleo"], ["preparar", "Preparar", "tomo", "ametista"], ["ajuda", "Ajuda", "pergaminho", "musgo"]];

/** O app é um livro: as páginas abrem pelos pendões pendurados na borda de cima. O da página aberta desce mais. */
export function Marcadores() {
  const s = useStore(), A = acoes(s), c = s.C, ui = s.ui;
  if (!c) return null;
  return (
    <nav className="pendoes" role="tablist" aria-label="Páginas do grimório">
      <span className="pendoes-vara" aria-hidden="true" />
      {ABAS.map(([k, n, e, cor]) => (
        <button key={k} type="button" className={`pendao-aba c-${cor}`} role="tab" aria-selected={ui.aba === k} onClick={() => A.aba(k)}>
          <span className="pano"><Emb n={e} /><b>{n}</b></span>
        </button>
      ))}
    </nav>
  );
}

/** Aviso de gravação no canto da página. */
export function TituloCapa() {
  const s = useStore(), c = s.C, ui = s.ui;
  const salvo = { salvando: "Salvando…", erro: "Não salvou: faça outra mudança para tentar de novo", ok: "Tudo salvo", "": "" }[ui.nuvem];
  return c && salvo ? <span className={`salvo ${ui.nuvem === "erro" ? "erro" : ""}`} role="status">{ui.nuvem === "erro" ? <Ico n="alert" /> : null}{salvo}</span> : null;
}

/** Celular: o essencial da ficha no alto, acima do livro, em todas as páginas. No desktop isso fica na placa do herói. */
export function BarraHeroi() {
  const s = useStore(), A = acoes(s), c = s.C, ui = s.ui;
  if (!c) return null;
  const max = R.maxPV(c), pct = Math.max(0, Math.min(100, Math.round((c.pvAtual / max) * 100)));
  const espacos = R.espacosMax(c);
  return (
    <div className="barra-heroi">
      <div className="status" aria-label="Recursos do personagem">
        <button type="button" className={`res vida ${pct < 35 ? "baixo" : ""}`} onClick={() => s.atualizarUi({ pvRapido: !ui.pvRapido })} aria-expanded={ui.pvRapido} title="Dano e cura rápidos">
          <span className="t"><span className="rot"><Ico n="heart" /> PV</span><span>{c.pvAtual}/{max}{c.pvTemp ? <span className="temp"> +{c.pvTemp}</span> : null}</span></span>
          <span className="mini"><i style={{ width: `${pct}%` }} /></span>
        </button>
        <button type="button" className="res" onClick={() => s.abrirModal("ca")}><span className="rot"><Ico n="shield" /> CA</span>{R.ca(c).valor}</button>
        <button type="button" className="res" onClick={() => s.atualizarUi({ painelRec: !ui.painelRec })} aria-expanded={ui.painelRec} title="Recursos: toque para ver e corrigir">
          {espacos.length > 0 && <span className="mini-pips" aria-label="Espaços de magia livres">{espacos.flatMap((m, i) => Array.from({ length: m }, (_, j) => <i key={`${i}-${j}`} className={j < m - (c.espacosUsados[i] ?? 0) ? "" : "gasto"} />))}</span>}
          <span className="rot"><Ico n="heart" /></span>{usoRestante(c, "cura")}
          {c.nivel >= 3 && <><span className="rot"><Ico n="flame" /></span>{usoRestante(c, "canalizar")}</>}
        </button>
        <button type="button" className="res nivel" onClick={() => A.abrirNivel(true)} title="Subir de nível"><span className="rot">{c.nome}</span>nível {c.nivel}</button>
        {c.inspiracao && <button type="button" className="res insp" onClick={A.inspiracao} title="Gastar a Inspiração"><Ico n="star" /> Inspiração</button>}
        {c.emCombate && <button type="button" className="res turno" onClick={() => A.aba("jogar")}><Ico n="sword" /> Rodada {c.iniciativa?.rodada ?? c.rodada}</button>}
        {c.concentracao && <button type="button" className="res conc" onClick={() => s.abrirModal("conc")}><Ico n="eye" /> {c.concentracao}</button>}
        {c.condicoes.length > 0 && <button type="button" className="res alerta" onClick={() => A.aba("ficha")}><Ico n="alert" /> {c.condicoes.join(", ")}</button>}
        {c.exaustao > 0 && <button type="button" className="res alerta" onClick={() => s.abrirModal("exaustao")}>Exaustão {c.exaustao}</button>}
      </div>
      {ui.painelRec && <div className="painel-rec"><Recursos /></div>}
      {ui.pvRapido && (
        <div className="pv-rapido">
          <input type="number" min={0} placeholder="valor" inputMode="numeric" value={ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Valor de dano, cura ou PV temporários" autoFocus />
          <button type="button" className="btn c-lacre sm" onClick={A.dano}>Recebi dano</button>
          <button type="button" className="btn sm" onClick={A.cura} disabled={R.morto(c)}>Fui curado</button>
          <button type="button" className="btn sm" onClick={A.temp}>PV temp.</button>
        </div>
      )}
    </div>
  );
}
