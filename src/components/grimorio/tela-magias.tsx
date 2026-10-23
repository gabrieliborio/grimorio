"use client";

import { useState, type ReactNode } from "react";
import { D, M, R, type Magia } from "@/lib/rpg";
import { acoes, podeTrocar } from "./acoes";
import { BtnRegra, Chip, Ix, Pip } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";
import { catDaFeat, catDaMagia, ChipCat, ChipCusto, ChipEco, type Eco } from "./categorias";
import { chkCura, CuraMaos, usoRestante } from "./tela-combate";

const sn = R.sinal;
const TAGS: Record<string, string> = { suporte: "Apoio", dano: "Dano", cura: "Cura", controle: "Controle", defesa: "Defesa", utilidade: "Utilidade", smite: "Destruição (magia)" };

const Indicado = () => (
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
        <div className="peq mut">{m.a} · {m.d}</div>
        <div className="desc">{m.s}</div>
        <ConjurarEscolha m={m} />
      </div>
      <div className="btns">{botoes}</div>
    </div>
  );
}

export const ecoDaMagia = (m: Magia): Eco => (m.t === "ação" ? "acao" : m.t === "ação bônus" ? "bonus" : "fora");

export function TelaMagias() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  if (c.nivel < 2) {
    return (
      <div className="card info">
        <h3>Magias chegam no nível 2</h3>
        <p>O paladino começa a conjurar no nível 2. Até lá, use suas armas, Cura pelas Mãos e Sentido Divino. Quando subir de nível, esta aba mostrará seus espaços e as magias que você pode preparar.</p>
      </div>
    );
  }
  const max = R.espacosMax(c), maxP = R.preparadasMax(c), pode = podeTrocar(c);
  const jur = R.magiasJuramento(c).map((n) => R.magia(n)).filter((m): m is Magia => !!m);
  const pre = c.preparadas.map((n) => R.magia(n)).filter((m): m is Magia => !!m);
  const tags = ["todas", ...Object.keys(TAGS)];
  const lista = R.listaPaladino(c).filter((m) => ui.filtro === "todas" || m.tag === ui.filtro);
  return (
    <div className="colunas">
      <div className="col-fixa">
      <div className="card">
        <h3>Espaços de magia <Ix k="espacos" /></h3>
        <p className="peq mut">Hexágono cheio = espaço livre; vazado = gasto. O app gasta sozinho quando você conjura ou usa a Destruição Divina; toque num hexágono só para corrigir algo feito fora do app. Voltam no descanso longo.</p>
        {max.map((m, i) => {
          const livres = m - (c.espacosUsados[i] ?? 0);
          return (
            <div key={i} className="linha" style={{ margin: "6px 0" }}>
              <b style={{ width: 70 }}>{i + 1}° nível</b>
              <span className="pips">{Array.from({ length: m }, (_, j) => <Pip key={j} cls={j < livres ? "magia" : "magia usado"} onClick={() => A.slot(i + 1, j)} />)}</span>
              <span className="mut">{livres}/{m} livres</span>
            </div>
          );
        })}
      </div>
      {c.concentracao && <div className="card magia"><Ico n="eye" /> Concentrado em <b>{c.concentracao}</b> <Ix k="conc" /> <button type="button" className="btn peq" onClick={A.pararConc}>Parar</button></div>}
      {c.emCombate && <div className="card info peq"><Ico n="sword" /> Em combate: conjurar gasta a ação ou a ação bônus do turno, e magias que levam 1 minuto ou mais ficam bloqueadas. <Ix k="bonus" /></div>}

      <h2>Magias preparadas <span className="mut peq">{c.preparadas.length}/{maxP}</span> <Ix k="prep" /></h2>
      <div className="card">
        <p className="peq mut">Você prepara até {maxP} magias (Carisma {sn(R.m(c, "car"))} + metade do nível). Só pode trocar a lista ao terminar um descanso longo. As magias do juramento ficam sempre preparadas e não contam.</p>
        {pode ? (
          <button type="button" className={`btn ${ui.prep ? "p" : ""}`} onClick={A.modoPrep}>{ui.prep ? "Concluir escolha" : "Escolher magias preparadas"}</button>
        ) : (
          <>
            <div className="motivo"><Ico n="lock" /> {c.emCombate ? "Não dá para trocar magias durante o combate." : "A troca de magias está bloqueada até o próximo descanso longo."}</div>
            {!c.emCombate && <button type="button" className="btn peq" onClick={A.liberarTroca}>O Mestre liberou a troca agora</button>}
          </>
        )}
      </div>
      </div>
      <div>
      <h2>{ui.prep && pode ? "Escolher magias" : "Prontas para conjurar"}</h2>
      {ui.prep && pode ? (
        <div className="card">
          <div className="linha">
            Filtrar:{" "}
            <select value={ui.filtro} onChange={(e) => s.atualizarUi({ filtro: e.target.value })}>
              {tags.map((t) => <option key={t} value={t}>{t === "todas" ? "Todas" : TAGS[t]}</option>)}
            </select>
            <span className="peq mut"><Indicado /> = boa para iniciantes. {c.preparadas.length >= maxP ? <b>Limite atingido</b> : `Faltam ${maxP - c.preparadas.length}.`}{c.preparadas.length >= maxP ? ": desmarque uma para escolher outra." : ""}</span>
          </div>
          {Array.from({ length: R.maiorEspaco(c) }, (_, k) => k + 1).map((l) => {
            const g = lista.filter((m) => m.l === l);
            return g.length ? <div key={l}><div className="sec">{l}° nível</div>{g.map((m) => <MagiaLinha key={m.n} m={m} prep />)}</div> : null;
          })}
          <p className="peq mut">Você só pode preparar magias de níveis em que tem espaços (até {R.maiorEspaco(c)}° agora).</p>
        </div>
      ) : (
        <div className="card">
          {pre.length ? pre.map((m) => <MagiaLinha key={m.n} m={m} />) : (
            <p className="mut">Nenhuma magia preparada. Depois do próximo descanso longo, escolha até {maxP}. Sugestão: <Indicado /> Bênção, Escudo da Fé, Curar Ferimentos, Comando.</p>
          )}
        </div>
      )}
      {jur.length > 0 && (
        <>
          <h2>Magias do juramento (sempre preparadas)</h2>
          <div className="card">{jur.map((m) => <MagiaLinha key={m.n} m={m} />)}</div>
        </>
      )}
      </div>
    </div>
  );
}

function RecursoCard({ nome, k, desc, x }: { nome: string; k: string; desc: string; x?: string }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  const mx = R.usosMax(c, k), us = c.usos[k] || 0;
  return (
    <div className="item">
      <div><b>{nome}</b> {x ? <Ix k={x} /> : null}<div className="peq mut">{desc}</div></div>
      <div><span className="pips">{Array.from({ length: mx }, (_, j) => <Pip key={j} cls={j < mx - us ? "" : "usado"} onClick={() => A.uso(k, j)} />)}</span></div>
    </div>
  );
}

function NovoContador() {
  const s = useStore(), A = acoes(s);
  const [nome, setNome] = useState(""), [max, setMax] = useState("1"), [rec, setRec] = useState<"longo" | "curto">("longo");
  return (
    <div className="linha" style={{ marginTop: 8 }}>
      <input type="text" placeholder="nome" value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome do contador" />
      <input type="number" min={1} value={max} onChange={(e) => setMax(e.target.value)} aria-label="Quantidade" />
      <select value={rec} onChange={(e) => setRec(e.target.value as "longo" | "curto")} aria-label="Quando volta">
        <option value="longo">descanso longo</option><option value="curto">descanso curto</option>
      </select>
      <button type="button" className="btn" onClick={() => { A.cntAdd(nome, parseInt(max, 10), rec); setNome(""); setMax("1"); }}>Adicionar</button>
    </div>
  );
}

export function TelaHabil() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const cs = R.caracteristicas(c), fut = R.futuras(c), raca = R.raca(c), ant = R.ant(c);
  const grupos: [string, string][] = [["acao", "Ações"], ["bonus", "Ação bônus"], ["reacao", "Reações"], ["livre", "Livres"], ["passiva", "Passivas (funcionam sozinhas)"]];
  const xmap: Record<string, string> = { sentido: "sentido", cura: "poco", smite: "smite", aura: "aura", extra: "ataques", canalizar: "canalizar", toque: "toque", conjuracao: "prep", "arma-sag": "armaSag", voto: "voto" };
  return (
    <div className="colunas">
      <div className="col-fixa">
      <h2>Recursos (o que gasta e volta)</h2>
      <div className="card">
        <div className="item">
          <div>
            <b>Cura pelas Mãos</b> <Ix k="poco" />
            <div className="peq mut">Poço de {R.poco(c)} pontos (nível × 5). {c.emCombate ? "Em combate gasta sua ação." : ""}</div>
            <CuraMaos pode1={chkCura(c, 1)} pode5={chkCura(c, 5)} />
          </div>
          <div className="c"><div className="pv">{usoRestante(c, "cura")}</div><div className="peq mut">de {R.poco(c)}</div></div>
        </div>
        <RecursoCard nome="Sentido Divino" k="sentido" desc="Volta no descanso longo. Use pela aba Combate (gasta a ação)." x="sentido" />
        {c.nivel >= 3 && <RecursoCard nome="Canalizar Divindade" k="canalizar" desc="Volta no descanso curto ou longo. Use pela aba Combate." x="canalizar" />}
        {c.nivel >= 14 && <RecursoCard nome="Toque Purificador" k="toque" desc="Volta no descanso longo." x="toque" />}
        {c.nivel >= 15 && c.juramento === "ancioes" && <RecursoCard nome="Sentinela Imortal" k="sentinela" desc="Ao cair a 0 PV, fica com 1 PV. Volta no descanso longo." />}
        {c.nivel >= 20 && c.juramento && <RecursoCard nome={D.juramentos[c.juramento]!.feats.find((f) => f.nv === 20)!.nome} k="capstone" desc="Transformação final do juramento. Volta no descanso longo." />}
        <p className="peq mut">Os hexágonos são marcados sozinhas quando você usa pela aba Combate. Toque só para corrigir algo feito fora do app.</p>
      </div>

      <h2>Meus contadores</h2>
      <div className="card">
        <p className="peq mut">Para coisas da raça, de itens ou do Mestre (ex.: poção, sopro de dragão, talento Sortudo).</p>
        {c.contadores.map((ct, i) => (
          <div key={i} className="item">
            <div><b>{ct.nome}</b> <span className="peq mut">volta no descanso {ct.rec}</span></div>
            <div className="linha">
              <span className="pips">{Array.from({ length: ct.max }, (_, j) => <Pip key={j} cls={j < ct.max - ct.usado ? "" : "usado"} onClick={() => A.cntPip(i, j)} />)}</span>
              <button type="button" className="btn peq" onClick={() => A.cntDel(i)} aria-label={`Remover ${ct.nome}`}>✕</button>
            </div>
          </div>
        ))}
        <NovoContador />
      </div>

      </div>
      <div>
      <h2>Suas habilidades</h2>
      {grupos.map(([t, nome]) => {
        const g = cs.filter((f) => f.tipo === t || (t === "passiva" && f.tipo === "escolha"));
        if (!g.length) return null;
        return (
          <div key={t} className="card">
            <div className="sec" style={{ marginTop: 0 }}>{nome} {t === "acao" || t === "bonus" || t === "reacao" ? <Ix k={t} /> : null}</div>
            {g.map((f) => (
              <div key={f.nome} className="item">
                <div>
                  <b>{f.nome}</b> {f.id && xmap[f.id] ? <Ix k={xmap[f.id]!} /> : null} <ChipCat cat={catDaFeat(f.id, c.estilo)} /> <Chip>nível {f.nv}</Chip> <span className="peq mut">{f.fonte}</span>
                  <div className="peq">{f.desc}</div>
                  {f.id === "estilo" && c.estilo ? <div className="peq"><b>{D.estilos[c.estilo]!.nome}:</b> {D.estilos[c.estilo]!.desc}</div> : null}
                </div>
              </div>
            ))}
          </div>
        );
      })}

      <h2>Raça e antecedente</h2>
      <div className="card">
        <b>{raca.nome}</b>
        <ul>{raca.tracos.map((t) => <li key={t}>{t}</li>)}</ul>
        <b>Antecedente: {ant.nome}</b> — {ant.car}
        <div className="peq">{ant.cd}</div>
      </div>
      {c.talentos.length > 0 && (
        <>
          <h2>Talentos</h2>
          <div className="card">
            {c.talentos.map((id) => {
              const t = D.talentos.find((x) => x.id === id)!;
              return <div key={id} className="item"><div><b>{t.nome}</b><div className="peq">{t.desc}</div></div></div>;
            })}
          </div>
        </>
      )}
      {fut.length > 0 && (
        <>
          <h2>Vem por aí</h2>
          <div className="card">
            {fut.map((f) => <div key={f.nome} className="item off"><div><b>{f.nome}</b> <Chip>nível {f.nv}</Chip><div className="peq">{f.desc}</div></div></div>)}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
