"use client";

import { useTema } from "@/components/theme-provider";
import { R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Emb, Ico } from "./icons";
import { useStore, type Aba } from "./store";
import { Recursos, usoRestante } from "./recursos";

const ABAS: [Aba, string][] = [["jogar", "Jogar"], ["ficha", "Ficha"], ["preparar", "Preparar"], ["ajuda", "Ajuda"]];

export function BotaoTema() {
  const { tema, setTema } = useTema();
  const escuro = tema === "dark";
  return (
    <button type="button" className="icone-btn" aria-label={escuro ? "Usar tema Dia" : "Usar tema Noite"} title="Trocar tema" onClick={() => setTema(escuro ? "light" : "dark")}>
      <Ico n={escuro ? "sun" : "moon"} />
    </button>
  );
}

/** Marca e tema (rola junto com a página). */
export function Topo() {
  const s = useStore(), c = s.C;
  return (
    <header id="topo" className="cabecalho">
      <div className="cabecalho-in">
        <span className="marca"><Emb n="d20" /><b>Grimório</b><span>{c ? `${c.nome} · nível ${c.nivel}` : "do Paladino"}</span></span>
        <div className="acoes"><BotaoTema /></div>
      </div>
    </header>
  );
}

/** Abas + o essencial da ficha, fixo no topo de todas as páginas. Toque num recurso para ver a explicação. */
export function BarraHeroi() {
  const s = useStore(), A = acoes(s), c = s.C, ui = s.ui;
  if (!c) return null;
  const max = R.maxPV(c), pct = Math.max(0, Math.min(100, Math.round((c.pvAtual / max) * 100)));
  const espacos = R.espacosMax(c);
  return (
    <div className="barra-heroi">
      <nav className="abas" role="tablist" aria-label="Seções da ficha">
        {ABAS.map(([k, n]) => <button key={k} type="button" className="aba" role="tab" aria-selected={ui.aba === k} onClick={() => A.aba(k)}>{n}</button>)}
      </nav>
      <div className="status" aria-label="Recursos do personagem">
        <button type="button" className={`res pv ${pct < 35 ? "baixo" : ""}`} onClick={() => s.atualizarUi({ pvRapido: !ui.pvRapido })} aria-expanded={ui.pvRapido} title="Dano e cura rápidos">
          <span className="t"><span className="rot"><Ico n="heart" /> PV</span><span>{c.pvAtual}/{max}{c.pvTemp ? <span className="temp"> +{c.pvTemp}</span> : null}</span></span>
          <span className="mini"><i style={{ width: `${pct}%` }} /></span>
        </button>
        <button type="button" className="res" onClick={() => s.abrirModal("ca")}><span className="rot"><Ico n="shield" /> CA</span>{R.ca(c).valor}</button>
        <button type="button" className="res" onClick={() => s.atualizarUi({ painelRec: !ui.painelRec })} aria-expanded={ui.painelRec} title="Recursos: toque para ver e corrigir">
          {espacos.length > 0 && <span className="mini-pips" aria-label="Espaços de magia livres">{espacos.flatMap((m, i) => Array.from({ length: m }, (_, j) => <i key={`${i}-${j}`} className={j < m - (c.espacosUsados[i] ?? 0) ? "" : "gasto"} />))}</span>}
          <span className="rot"><Ico n="heart" /></span>{usoRestante(c, "cura")}
          {c.nivel >= 3 && <><span className="rot"><Ico n="flame" /></span>{usoRestante(c, "canalizar")}</>}
        </button>
        <button type="button" className="res" onClick={() => A.abrirNivel(true)} title="Subir de nível"><span className="rot">Nível</span>{c.nivel}</button>
        {c.emCombate && <button type="button" className="res turno" onClick={() => A.aba("jogar")}><Ico n="sword" /> Rodada {c.rodada}</button>}
        {c.concentracao && <button type="button" className="res conc" onClick={() => s.abrirModal("conc")}><Ico n="eye" /> {c.concentracao}</button>}
        {c.condicoes.length > 0 && <button type="button" className="res alerta" onClick={() => A.aba("ficha")}><Ico n="alert" /> {c.condicoes.join(", ")}</button>}
        {c.exaustao > 0 && <button type="button" className="res alerta" onClick={() => s.abrirModal("exaustao")}>Exaustão {c.exaustao}</button>}
        {ui.nuvem === "salvando" && <span className="res">☁ salvando…</span>}
        {ui.nuvem === "erro" && <span className="res alerta"><Ico n="alert" /> não salvou</span>}
      </div>
      {ui.painelRec && <div className="painel-rec"><Recursos /></div>}
      {ui.pvRapido && (
        <div className="pv-rapido">
          <input type="number" min={0} placeholder="valor" inputMode="numeric" value={ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Valor de dano, cura ou PV temporários" autoFocus />
          <button type="button" className="btn mal peq" onClick={A.dano}>Recebi dano</button>
          <button type="button" className="btn peq" onClick={A.cura} disabled={R.morto(c)}>Fui curado</button>
          <button type="button" className="btn peq" onClick={A.temp}>PV temp.</button>
        </div>
      )}
    </div>
  );
}
