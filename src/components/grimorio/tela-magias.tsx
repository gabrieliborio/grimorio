"use client";

import type { ReactNode } from "react";
import { M, R, type Magia } from "@/lib/rpg";
import { acoes } from "./acoes";
import { BtnRegra, Chip, Ix } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";
import { catDaMagia, ChipCat, ChipCusto, ChipEco, type Eco } from "./categorias";

export const TAGS: Record<string, string> = { suporte: "Apoio", dano: "Dano", cura: "Cura", controle: "Controle", defesa: "Defesa", utilidade: "Utilidade", smite: "Destruição (magia)" };

export const Indicado = () => (
  <span className="indicado" title="Indicado para paladinos"><Ico n="star" /><span className="sr">indicado</span></span>
);

/** Botão "Conjurar" (abre a escolha do espaço) ou o motivo de não poder conjurar agora. */
export function ConjurarBotao({ m }: { m: Magia }) {
  const s = useStore(), A = acoes(s), c = s.C!, idx = M.indexOf(m);
  const livres = R.espacosMax(c).map((mx, i) => mx - (c.espacosUsados[i] ?? 0));
  const algum = livres.some((l, i) => i + 1 >= m.l && R.podeConjurar(c, m, i + 1).ok);
  const primeiro = livres.findIndex((l, i) => i + 1 >= m.l && l > 0);
  const motivo = algum ? null : primeiro < 0 ? { ok: false, msg: `Sem espaços de ${m.l}° nível ou maior livres.` } : R.podeConjurar(c, m, Math.max(m.l, primeiro + 1));
  return algum
    ? <button type="button" className={`btn peq ${s.ui.cast === idx ? "" : "p"}`} onClick={() => A.abrirCast(idx)}>{s.ui.cast === idx ? "Fechar" : "Conjurar"}</button>
    : <BtnRegra label="Conjurar" check={motivo!} cls="peq" />;
}

/** Escolha do espaço de magia (aparece depois de tocar em "Conjurar"). */
export function ConjurarEscolha({ m }: { m: Magia }) {
  const s = useStore(), A = acoes(s), c = s.C!, idx = M.indexOf(m);
  if (s.ui.cast !== idx) return null;
  const livres = R.espacosMax(c).map((mx, i) => mx - (c.espacosUsados[i] ?? 0));
  return (
    <>
      {m.c && c.concentracao && c.concentracao !== m.n && (
        <div className="motivo aviso"><Ico n="alert" /> Conjurar {m.n} encerra sua concentração em <b>{c.concentracao}</b> (só dá para manter uma). <Ix k="conc" /></div>
      )}
      <div className="linha" style={{ marginTop: 6 }}>
        Gastar espaço de:{" "}
        {livres.map((l, i) => (i + 1 >= m.l ? <BtnRegra key={i} label={`${i + 1}° (${l} livre${l === 1 ? "" : "s"})`} onClick={() => A.castSlot(idx, i + 1)} check={R.podeConjurar(c, m, i + 1)} cls="peq" /> : null))}{" "}
        <Ix k="espacos" />
      </div>
    </>
  );
}

export const quandoMagia = (m: Magia) => (m.f !== "P" ? ({ D: "Devoção", A: "Anciões", V: "Vingança", AV: "Anciões/Vingança" } as Record<string, string>)[m.f] : "");

export function MagiaLinha({ m, prep = false }: { m: Magia; prep?: boolean }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  const idx = M.indexOf(m), cat = catDaMagia(m.tag), quando = quandoMagia(m);
  let botoes: ReactNode;
  if (prep) {
    const marcada = c.preparadas.includes(m.n), cheio = c.preparadas.length >= R.preparadasMax(c);
    botoes = (
      <label className="linha">
        <input type="checkbox" checked={marcada} disabled={!marcada && cheio} onChange={(e) => A.prep(idx, e.target.checked)} /> Preparar
      </label>
    );
  } else botoes = <ConjurarBotao m={m} />;
  return (
    <div className={`acao-item cat-${cat}`}>
      <div>
        <div className="tit">
          <b>{m.n}</b> <Ix k={`magia:${idx}`} /> {m.rec ? <Indicado /> : null}
          <ChipCat cat={cat} /> <ChipEco eco={ecoDaMagia(m)} /> <ChipCusto tipo="espaco">{m.l}° espaço</ChipCusto>
          {m.c ? <Chip c="magia">Concentração</Chip> : null} {quando ? <Chip>{quando}</Chip> : null}
        </div>
        <div className="peq mut">{m.a} · {m.d}{(R.rodadasDe(m.d) ?? 0) > 1 && (R.rodadasDe(m.d) ?? 0) <= 100 ? ` (${R.rodadasDe(m.d)} rodadas)` : ""}</div>
        <div className="desc">{m.s}</div>
        <ConjurarEscolha m={m} />
      </div>
      <div className="btns">{botoes}</div>
    </div>
  );
}

export const ecoDaMagia = (m: Magia): Eco => (m.t === "ação" ? "acao" : m.t === "ação bônus" ? "bonus" : "fora");
