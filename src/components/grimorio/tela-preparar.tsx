"use client";

import { useState } from "react";
import { D, M, R, type Magia } from "@/lib/rpg";
import { acoes, podeTrocar } from "./acoes";
import { Chip, Ix, Painel } from "./bits";
import { catDaFeat, ChipCat } from "./categorias";
import { Emb, Ico } from "./icons";
import { useStore, type SubPreparar } from "./store";
import { Indicado, MagiaLinha, TAGS } from "./tela-magias";
import { TelaInv } from "./tela-resto";

const sn = R.sinal;

/** Magias: escolher quais ficam preparadas (conjurar fica em Jogar). */
function PrepararMagias() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  if (c.nivel < 2) return <Painel titulo="Magias" cor="ametista" x="prep"><div className="cena"><span className="hex lg"><Emb n="tomo" /></span><div><h3>Magias chegam no nível 2</h3><p className="peq">O paladino começa a conjurar no nível 2. Até lá, use suas armas, Cura pelas Mãos e Sentido Divino.</p></div></div></Painel>;
  const maxP = R.preparadasMax(c), pode = podeTrocar(c);
  const jur = R.magiasJuramento(c).map((n) => R.magia(n)).filter((m): m is Magia => !!m);
  const tags = ["todas", ...Object.keys(TAGS)];
  const lista = R.listaPaladino(c).filter((m) => ui.filtro === "todas" || m.tag === ui.filtro);
  const escolhendo = ui.prep && pode;
  return (
    <div className="colunas">
      <div className="col-fixa">
        <Painel titulo="Preparar magias" cor="ametista" x="prep">
          <p className="contagem"><b>{c.preparadas.length}</b> de {maxP} magias preparadas</p>
          <p className="peq mut">Carisma {sn(R.m(c, "car"))} + metade do nível. A lista só muda depois de um descanso longo; as do juramento ficam sempre preparadas e não contam.</p>
          {pode ? (
            <button type="button" className={`btn ${escolhendo ? "c-musgo" : "c-ametista"}`} onClick={A.modoPrep}>{escolhendo ? "Concluir escolha" : "Escolher magias"}</button>
          ) : (
            <>
              <div className="motivo"><Ico n="lock" /> {c.emCombate ? "Não dá para trocar magias durante o combate." : "Bloqueada até o próximo descanso longo."}</div>
              {!c.emCombate && <button type="button" className="btn sm" onClick={A.liberarTroca}>O Mestre liberou a troca agora</button>}
            </>
          )}
          {escolhendo && (
            <div className="linha" style={{ marginTop: 12 }}>
              <label className="marcar">Mostrar
                <select value={ui.filtro} onChange={(e) => s.atualizarUi({ filtro: e.target.value })}>{tags.map((t) => <option key={t} value={t}>{t === "todas" ? "Todas" : TAGS[t]}</option>)}</select>
              </label>
              <span className="peq mut"><Indicado /> = boa para iniciantes. {c.preparadas.length >= maxP ? "Limite atingido: desmarque uma para trocar." : `Faltam ${maxP - c.preparadas.length}.`}</span>
            </div>
          )}
          {jur.length > 0 && (
            <>
              <h3 className="rot-bloco" style={{ marginTop: 16 }}>Sempre preparadas (juramento)</h3>
              <ul className="lista-simples">{jur.map((m) => <li key={m.n}>{m.n} <Ix k={`magia:${M.indexOf(m)}`} /></li>)}</ul>
            </>
          )}
        </Painel>
      </div>
      <div>
        {escolhendo ? (
          Array.from({ length: R.maiorEspaco(c) }, (_, k) => k + 1).map((l) => {
            const g = lista.filter((m) => m.l === l);
            return g.length ? <Painel key={l} titulo={`${l}° nível`} cor="ametista">{g.map((m) => <MagiaLinha key={m.n} m={m} prep />)}</Painel> : null;
          })
        ) : (
          <Painel titulo="Suas magias" cor="ametista">
            {c.preparadas.length
              ? <ul className="lista-simples">{c.preparadas.map((n) => { const m = R.magia(n); return <li key={n}>{n} {m ? <Ix k={`magia:${M.indexOf(m)}`} /> : null}</li>; })}</ul>
              : <p className="mut">Nenhuma ainda. Sugestão para começar: <Indicado /> Bênção, Escudo da Fé, Curar Ferimentos, Comando.</p>}
            <p className="peq mut" style={{ margin: "12px 0 0" }}>Para conjurar, vá à página <b>Jogar</b>.</p>
          </Painel>
        )}
      </div>
    </div>
  );
}

function Contadores() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const [nome, setNome] = useState(""), [max, setMax] = useState("1"), [rec, setRec] = useState<"longo" | "curto">("longo");
  return (
    <div className="colunas iguais">
      <div>
        <Painel titulo="Meus contadores" cor="oliva">
          <p className="peq mut">Para coisas da raça, de itens ou do Mestre (poções, sopro de dragão, talento Sortudo). Eles aparecem junto dos recursos da placa, onde você marca o uso.</p>
          {c.contadores.map((ct, i) => (
            <div key={i} className="item">
              <div><b>{ct.nome}</b> <span className="peq mut">{ct.max}× por descanso {ct.rec}</span></div>
              <button type="button" className="btn sm fantasma" onClick={() => A.cntDel(i)} aria-label={`Remover ${ct.nome}`}><Ico n="x" /></button>
            </div>
          ))}
          <div className="contador-add">
            <input type="text" placeholder="Nome (ex.: Sopro de dragão)" value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome do contador" />
            <input type="number" min={1} value={max} onChange={(e) => setMax(e.target.value)} aria-label="Quantidade" />
            <select value={rec} onChange={(e) => setRec(e.target.value as "longo" | "curto")} aria-label="Quando volta"><option value="longo">volta no descanso longo</option><option value="curto">volta no descanso curto</option></select>
            <button type="button" className="btn sm" onClick={() => { A.cntAdd(nome, parseInt(max, 10), rec); setNome(""); setMax("1"); }}><Ico n="plus" /> Adicionar</button>
          </div>
        </Painel>
      </div>
      <div />
    </div>
  );
}

const SUBS: [SubPreparar, string, string][] = [["magias", "Magias", "wand"], ["equip", "Equipamento", "pouch"], ["contadores", "Contadores", "list"]];

export function TelaPreparar() {
  const s = useStore(), sub = s.ui.sub;
  return (
    <>
      <nav className="sub-abas" role="tablist" aria-label="O que preparar">
        {SUBS.map(([k, n, ic]) => <button key={k} type="button" role="tab" aria-selected={sub === k} onClick={() => s.atualizarUi({ sub: k })}><Ico n={ic} /> {n}</button>)}
      </nav>
      {sub === "magias" ? <PrepararMagias /> : sub === "equip" ? <TelaInv /> : <Contadores />}
    </>
  );
}

/** Características da classe, do juramento, raça, talentos e o que vem por aí (parte da Ficha). Cada uma com ⓘ e a página do livro. */
export function Caracteristicas() {
  const s = useStore(), c = s.C!;
  const cs = R.caracteristicas(c), fut = R.futuras(c), raca = R.raca(c), ant = R.ant(c);
  const xmap: Record<string, string> = { sentido: "sentido", cura: "poco", smite: "smite", aura: "aura", extra: "ataques", canalizar: "canalizar", toque: "toque", conjuracao: "prep", "arma-sag": "armaSag", voto: "voto" };
  const chave = (id?: string) => (!id ? null : id === "estilo" && c.estilo ? `estilo:${c.estilo}` : id === "juramento" && c.juramento ? `jur:${c.juramento}` : xmap[id] ?? `feat:${id}`);
  const ordem: Record<string, number> = { passiva: 0, acao: 1, bonus: 2, reacao: 3, livre: 4, escolha: 5 };
  return (
    <div className="colunas iguais">
      <div>
        <Painel titulo="Características" cor="musgo">
          <div className="caract">
            {[...cs].sort((a, b) => (ordem[a.tipo] ?? 9) - (ordem[b.tipo] ?? 9)).map((f) => {
              const est = f.id === "estilo" && c.estilo ? D.estilos[c.estilo]! : null, k = chave(f.id);
              return (
                <div key={f.nome} className={`opcao-uso cat-${catDaFeat(f.id, c.estilo)}`}>
                  <div className="opcao-txt">
                    <div className="opcao-tit"><b>{est ? `${f.nome}: ${est.nome}` : f.nome}</b> {k ? <Ix k={k} /> : null}</div>
                    <div className="opcao-meta"><ChipCat cat={catDaFeat(f.id, c.estilo)} />{f.tipo === "passiva" ? <Chip>sempre ativo</Chip> : null}<span className="fonte-nv">{f.fonte}, nível {f.nv}</span></div>
                    <div className="peq">{est ? est.desc : f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {fut.length > 0 && (
            <details className="vem">
              <summary>Vem por aí ({fut.length} nos próximos níveis)</summary>
              {fut.map((f) => <p key={f.nome} className="peq"><b>Nível {f.nv}: {f.nome}.</b> {f.desc} {f.id ? <Ix k={`feat:${f.id}`} /> : null}</p>)}
            </details>
          )}
        </Painel>
      </div>
      <div>
        <Painel titulo="Origem" cor="oliva">
          <div className="origem">
            <div>
              <span className="hex sm"><Emb n="estrela" /></span>
              <div>
                <h3>{raca.nome} <Ix k={`raca:${raca.id}`} /></h3>
                <ul className="peq">{raca.tracos.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
            <div>
              <span className="hex sm"><Emb n="bau" /></span>
              <div>
                <h3>Antecedente: {ant.nome.replace(" (recomendado)", "")} <Ix k={`ant:${ant.id}`} /></h3>
                <p className="peq"><b>{ant.car}:</b> {ant.cd}</p>
              </div>
            </div>
            {c.talentos.map((id) => {
              const t = D.talentos.find((x) => x.id === id)!;
              return (
                <div key={id}>
                  <span className="hex sm"><Emb n="trofeu" /></span>
                  <div><h3>Talento: {t.nome} <Ix k={`tal:${id}`} /></h3><p className="peq">{t.desc}</p></div>
                </div>
              );
            })}
          </div>
        </Painel>
      </div>
    </div>
  );
}
