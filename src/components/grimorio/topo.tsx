"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Emb, Ico } from "./icons";
import { useStore, type Aba } from "./store";

const ABAS: [Aba, string][] = [["ficha", "Ficha"], ["combate", "Combate"], ["magias", "Magias"], ["habil", "Habilidades"], ["inv", "Inventário"], ["desc", "Descanso"], ["nivel", "Subir de nível"], ["ajuda", "Ajuda"]];

export function BotaoTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const [montado, setMontado] = useState(false);
  // padrão do next-themes: o tema real só é conhecido no cliente
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMontado(true), []);
  const escuro = montado && resolvedTheme === "dark";
  return (
    <button type="button" className="icone-btn" aria-label={escuro ? "Usar tema Dia" : "Usar tema Noite"} title="Trocar tema" onClick={() => setTheme(escuro ? "light" : "dark")}>
      <Ico n={escuro ? "sun" : "moon"} />
    </button>
  );
}

export function Topo() {
  const s = useStore(), A = acoes(s), c = s.C, ui = s.ui;
  if (!c) {
    return (
      <header id="topo" className="cabecalho">
        <div className="cabecalho-in">
          <span className="marca"><Emb n="d20" /><b>Grimório</b><span>do Paladino</span></span>
          <div className="acoes"><BotaoTema /></div>
        </div>
      </header>
    );
  }
  return (
    <header id="topo" className="cabecalho">
      <div className="cabecalho-in">
        <span className="marca"><Emb n="d20" /><b>Grimório</b><span>{c.nome} · nível {c.nivel}</span></span>
        <div className="acoes">
          <span className="recurso" title="Pontos de vida"><Emb n="coracao" /><span className="v">{c.pvAtual}/{R.maxPV(c)}</span></span>
          <span className="recurso" title="Classe de Armadura"><Emb n="escudo" /><span className="v">{R.ca(c).valor}</span></span>
          <BotaoTema />
        </div>
      </div>
      <div className="estado">
        {c.emCombate && <span><Ico n="sword" /> rodada {c.rodada}</span>}
        {c.concentracao && <span><Ico n="eye" /> {c.concentracao}</span>}
        {ui.nuvem === "salvando" && <span>☁ salvando…</span>}
        {ui.nuvem === "erro" && <span>⚠ não salvou</span>}
      </div>
      <nav className="abas" role="tablist">
        {ABAS.map(([k, n]) => <button key={k} type="button" className="aba" role="tab" aria-selected={ui.aba === k} onClick={() => A.aba(k)}>{n}</button>)}
      </nav>
    </header>
  );
}
