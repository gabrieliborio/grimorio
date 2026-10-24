"use client";

import { useState } from "react";
import { D, R, type Magia } from "@/lib/rpg";
import { acoes, podeTrocar } from "./acoes";
import { Chip, Ix } from "./bits";
import { catDaFeat, ChipCat } from "./categorias";
import { Ico } from "./icons";
import { useStore, type SubPreparar } from "./store";
import { Indicado, MagiaLinha, TAGS } from "./tela-magias";
import { TelaInv } from "./tela-resto";

const sn = R.sinal;

/** Magias: escolher quais ficam preparadas (conjurar fica em Jogar). */
function PrepararMagias() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  if (c.nivel < 2) return <div className="card info"><h3>Magias chegam no nível 2</h3><p>O paladino começa a conjurar no nível 2. Até lá, use suas armas, Cura pelas Mãos e Sentido Divino.</p></div>;
  const maxP = R.preparadasMax(c), pode = podeTrocar(c);
  const jur = R.magiasJuramento(c).map((n) => R.magia(n)).filter((m): m is Magia => !!m);
  const tags = ["todas", ...Object.keys(TAGS)];
  const lista = R.listaPaladino(c).filter((m) => ui.filtro === "todas" || m.tag === ui.filtro);
  const escolhendo = ui.prep && pode;
  return (
    <div className="colunas">
      <div className="col-fixa">
        <div className="card">
          <h3>Magias preparadas: {c.preparadas.length} de {maxP} <Ix k="prep" /></h3>
          <p className="peq mut">Carisma {sn(R.m(c, "car"))} + metade do nível. A lista só muda depois de um descanso longo; as do juramento ficam sempre preparadas e não contam.</p>
          {pode ? (
            <button type="button" className={`btn ${escolhendo ? "c-musgo" : ""}`} onClick={A.modoPrep}>{escolhendo ? "Concluir escolha" : "Escolher magias"}</button>
          ) : (
            <>
              <div className="motivo"><Ico n="lock" /> {c.emCombate ? "Não dá para trocar magias durante o combate." : "Bloqueada até o próximo descanso longo."}</div>
              {!c.emCombate && <button type="button" className="btn sm" onClick={A.liberarTroca}>O Mestre liberou a troca agora</button>}
            </>
          )}
          {escolhendo && (
            <div className="linha" style={{ marginTop: 12 }}>
              <label>Mostrar:{" "}
                <select value={ui.filtro} onChange={(e) => s.atualizarUi({ filtro: e.target.value })}>{tags.map((t) => <option key={t} value={t}>{t === "todas" ? "Todas" : TAGS[t]}</option>)}</select>
              </label>
              <span className="peq mut"><Indicado /> = boa para iniciantes. {c.preparadas.length >= maxP ? "Limite atingido: desmarque uma para trocar." : `Faltam ${maxP - c.preparadas.length}.`}</span>
            </div>
          )}
        </div>
        {jur.length > 0 && (
          <div className="card">
            <h3>Sempre preparadas (juramento)</h3>
            <p className="peq">{jur.map((m) => m.n).join(", ")}. Conjure em Jogar.</p>
          </div>
        )}
      </div>
      <div>
        {escolhendo ? (
          Array.from({ length: R.maiorEspaco(c) }, (_, k) => k + 1).map((l) => {
            const g = lista.filter((m) => m.l === l);
            return g.length ? <div key={l} className="card"><h3>{l}° nível</h3>{g.map((m) => <MagiaLinha key={m.n} m={m} prep />)}</div> : null;
          })
        ) : (
          <div className="card">
            <h3>Suas magias preparadas</h3>
            {c.preparadas.length
              ? <p>{c.preparadas.join(", ")}. Para conjurar, vá em <button type="button" className="btn sm fantasma" onClick={() => A.aba("jogar")}>Jogar</button></p>
              : <p className="mut">Nenhuma ainda. Sugestão para começar: <Indicado /> Bênção, Escudo da Fé, Curar Ferimentos, Comando.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function Contadores() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const [nome, setNome] = useState(""), [max, setMax] = useState("1"), [rec, setRec] = useState<"longo" | "curto">("longo");
  return (
    <div className="card" style={{ maxWidth: 720 }}>
      <h3>Meus contadores</h3>
      <p className="peq mut">Para coisas da raça, de itens ou do Mestre (poções, sopro de dragão, talento Sortudo). Eles aparecem junto dos recursos da ficha, onde você marca o uso.</p>
      {c.contadores.map((ct, i) => (
        <div key={i} className="item">
          <div><b>{ct.nome}</b> <span className="peq mut">{ct.max}× por descanso {ct.rec}</span></div>
          <button type="button" className="btn sm fantasma" onClick={() => A.cntDel(i)} aria-label={`Remover ${ct.nome}`}><Ico n="x" /></button>
        </div>
      ))}
      <div className="linha" style={{ marginTop: 8 }}>
        <input type="text" placeholder="nome" value={nome} onChange={(e) => setNome(e.target.value)} aria-label="Nome do contador" />
        <input type="number" min={1} value={max} onChange={(e) => setMax(e.target.value)} aria-label="Quantidade" style={{ width: 80 }} />
        <select value={rec} onChange={(e) => setRec(e.target.value as "longo" | "curto")} aria-label="Quando volta"><option value="longo">volta no descanso longo</option><option value="curto">volta no descanso curto</option></select>
        <button type="button" className="btn sm" onClick={() => { A.cntAdd(nome, parseInt(max, 10), rec); setNome(""); setMax("1"); }}>Adicionar</button>
      </div>
    </div>
  );
}

const SUBS: [SubPreparar, string][] = [["magias", "Magias"], ["equip", "Equipamento"], ["contadores", "Contadores"]];

export function TelaPreparar() {
  const s = useStore(), sub = s.ui.sub;
  return (
    <>
      <nav className="sub-abas" role="tablist" aria-label="O que preparar">
        {SUBS.map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={sub === k} onClick={() => s.atualizarUi({ sub: k })}>{n}</button>)}
      </nav>
      {sub === "magias" ? <PrepararMagias /> : sub === "equip" ? <TelaInv /> : <Contadores />}
    </>
  );
}

/** Características da classe, do juramento, raça, talentos e o que vem por aí (parte da Ficha). */
export function Caracteristicas() {
  const s = useStore(), c = s.C!;
  const cs = R.caracteristicas(c), fut = R.futuras(c), raca = R.raca(c), ant = R.ant(c);
  const xmap: Record<string, string> = { sentido: "sentido", cura: "poco", smite: "smite", aura: "aura", extra: "ataques", canalizar: "canalizar", toque: "toque", conjuracao: "prep", "arma-sag": "armaSag", voto: "voto" };
  const ordem: Record<string, number> = { passiva: 0, acao: 1, bonus: 2, reacao: 3, livre: 4, escolha: 5 };
  return (
    <>
      <h2>Características</h2>
      <div className="card">
        {[...cs].sort((a, b) => (ordem[a.tipo] ?? 9) - (ordem[b.tipo] ?? 9)).map((f) => {
          const est = f.id === "estilo" && c.estilo ? D.estilos[c.estilo]! : null;
          return (
            <div key={f.nome} className={`opcao-uso cat-${catDaFeat(f.id, c.estilo)}`}>
              <div className="opcao-txt">
                <div className="opcao-tit"><b>{est ? `${f.nome}: ${est.nome}` : f.nome}</b> {f.id && xmap[f.id] ? <Ix k={xmap[f.id]!} /> : null} <ChipCat cat={catDaFeat(f.id, c.estilo)} />{f.tipo === "passiva" ? <Chip>sempre ativo</Chip> : null}</div>
                <div className="peq">{est ? est.desc : f.desc}</div>
                <div className="peq mut">{f.fonte}, nível {f.nv}</div>
              </div>
            </div>
          );
        })}
      </div>
      <h2>Origem</h2>
      <div className="card">
        <h3>{raca.nome}</h3>
        <ul className="peq">{raca.tracos.map((t) => <li key={t}>{t}</li>)}</ul>
        <h3>Antecedente: {ant.nome.replace(" (recomendado)", "")}</h3>
        <p className="peq"><b>{ant.car}:</b> {ant.cd}</p>
        {c.talentos.length > 0 && (
          <>
            <h3>Talentos</h3>
            {c.talentos.map((id) => { const t = D.talentos.find((x) => x.id === id)!; return <p key={id} className="peq"><b>{t.nome}:</b> {t.desc}</p>; })}
          </>
        )}
      </div>
      {fut.length > 0 && (
        <details className="card vem">
          <summary>Vem por aí ({fut.length} características nos próximos níveis)</summary>
          {fut.map((f) => <p key={f.nome} className="peq"><b>Nível {f.nv}: {f.nome}.</b> {f.desc}</p>)}
        </details>
      )}
    </>
  );
}
