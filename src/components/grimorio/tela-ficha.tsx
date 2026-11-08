"use client";

import { type ReactNode, useState } from "react";
import { D, R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { BtnRegra, Ix, Painel, Stat } from "./bits";
import { Emb, Ico } from "./icons";
import { useStore } from "./store";
import { Caracteristicas } from "./tela-preparar";

const sn = R.sinal;

function dica(c: NonNullable<ReturnType<typeof useStore>["C"]>): [string, ReactNode] {
  const max = R.maxPV(c);
  if (R.morto(c)) return ["aviso", <><Ico n="skull" /> Seu personagem morreu. Converse com o Mestre: Revivificar (até 1 minuto) ou Reviver os Mortos (até 10 dias) podem trazê-lo de volta.</>];
  if (c.pvAtual === 0) return ["aviso", <>Você está a 0 PV: inconsciente. No início de cada turno seu, faça um teste contra a morte. <Ix k="morte" /></>];
  if (c.xp >= (D.xp[c.nivel] ?? Infinity) && c.nivel < 20) return ["dest", <><Ico n="trophy" /> Você tem XP para subir de nível! Toque no hexágono do nível ou em <b>Subir de nível</b>, logo abaixo.</>];
  if (c.pvAtual < max / 2) return ["aviso", <>PV abaixo da metade. Use <b>Cura pelas Mãos</b> em si mesmo (ação) ou beba uma poção.</>];
  if (c.nivel < 2) return ["info", <>No nível 1 você ainda não tem magias nem Destruição Divina. Ataque com sua arma e use Cura pelas Mãos para levantar aliados.</>];
  const d: ReactNode[] = [
    <>Guarde a <b>Destruição Divina</b> para acertos críticos e inimigos que precisam cair agora.</>,
    <>Aliados a até 3 m de você recebem o bônus da Aura de Proteção (nível 6+). Fique perto deles.</>,
    <>Cura pelas Mãos: gastar só 1 ponto levanta um aliado caído (0 → 1 PV).</>,
    <>Conjure <b>Ajuda</b> de manhã e <b>Bênção</b> no começo das lutas grandes.</>,
    <>Canalizar Divindade volta no descanso curto: use em toda luta importante.</>,
  ];
  return ["info", d[c.nivel % d.length]];
}

export function CardMorte() {
  const s = useStore(), A = acoes(s), c = s.C!, [mesa, setMesa] = useState("");
  const pode = c.morte.s >= 3 ? { ok: false, msg: "Você está estável: não precisa mais rolar." } : c.emCombate && c.turno.morte ? { ok: false, msg: "Você já fez o teste deste turno (é um por turno)." } : { ok: true };
  return (
    <div className="card aviso">
      <h3>Testes contra a morte <Ix k="morte" /></h3>
      <div className="linha">
        Sucessos <span className="pips">{[0, 1, 2].map((i) => <span key={i} className={`pip ${c.morte.s > i ? "ok" : "vazio"}`} />)}</span>
        {" "}Falhas <span className="pips">{[0, 1, 2].map((i) => <span key={i} className={`pip ${c.morte.f > i ? "mal" : "vazio"}`} />)}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <BtnRegra label="Rolar teste contra a morte" onClick={() => A.morte()} check={pode} cls="p" />
      </div>
      {pode.ok && <details className="mesa-d20">
        <summary>Rolei o d20 na mesa</summary>
        <div className="linha" style={{ marginTop: 6 }}>
          <input type="number" min={1} max={20} placeholder="1 a 20" value={mesa} onChange={(e) => setMesa(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (A.morte(+mesa), setMesa(""))} aria-label="Número que saiu no d20" style={{ width: 90 }} />
          <button type="button" className="btn sm" onClick={() => { A.morte(+mesa); setMesa(""); }}>Marcar resultado</button>
        </div>
      </details>}
    </div>
  );
}

export function TelaFicha() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const [dc, dt] = dica(c);
  const ca = R.ca(c), aura = R.aura(c), prox = D.xp[c.nivel], pf = R.proficiencias(c), def = R.defesas(c), escuro = R.visaoEscuro(c);
  return (
    <>
      {dc === "info"
        ? <div className="dica-balao"><span className="hex"><Emb n="escudo" /></span><p className="balao">{dt}</p></div>
        : <div className={`card ${dc}`}>{dt}</div>}

      <div className="so-movel">
        <Painel titulo="Números de combate" cor="petroleo">
          <div className="grade">
            <Stat k="ca" v={ca.valor} rot="Classe de Armadura" s={ca.nome} />
            <Stat k="ini" v={sn(R.iniciativa(c))} rot="Iniciativa" />
            <Stat k="desloc" v={`${R.desloc(c)} m`} rot="Deslocamento" />
            <Stat k="prof" v={sn(R.prof(c.nivel))} rot="Proficiência" />
            {c.nivel >= 2 && <Stat k="cd" v={R.cd(c)} rot="CD das magias" />}
            <Stat k="ataques" v={R.ataques(c)} rot="Ataques por ação" />
            {aura && <Stat k="aura" v={sn(aura.bonus)} rot={`Aura (${aura.alcance} m)`} s="em todos os TR" />}
          </div>
        </Painel>
        <Painel titulo="Atributos e resistências" cor="petroleo">
          <p className="sub peq mut">O número grande é o <b>modificador</b> (o que você soma no d20). Embaixo, o teste de resistência; <b>●</b> = treinado.</p>
          <div className="grade">
            {D.attrs.map(([k, n]) => {
              const sp = R.salvaPartes(c, k), prof = R.salvaProf(c, k);
              return (
                <div key={k} className="attr">
                  <button type="button" onClick={() => s.abrirModal(`attr:${k}`)} aria-label={`${n}: modificador ${sn(R.m(c, k))}, valor ${c.atr[k]}`}>
                    <div className="k">{n}</div><div className="v">{sn(R.m(c, k))}</div><div className="s">valor {c.atr[k]}</div>
                  </button>
                  <button type="button" className={`tr ${prof ? "prof" : ""}`} style={{ width: "100%", border: 0, cursor: "pointer" }} onClick={() => s.abrirModal(`salva:${k}`)}>
                    {prof ? "● " : ""}Resistência <b>{sn(sp.total)}</b>{sp.notas.length ? <> <Ico n="alert" /></> : null}
                  </button>
                </div>
              );
            })}
          </div>
        </Painel>
      </div>

      <div className="colunas iguais">
        <div>
            <Painel titulo="Perícias" cor="petroleo">
              <div className="pericias">
                {D.pericias.map(([id, n, a]) => {
                  const tr = c.pericias.includes(id), desv = R.periciaDesv(c, id);
                  return (
                    <button key={id} type="button" className={`pericia ${tr ? "treinada" : ""}`} onClick={() => s.abrirModal(`per:${id}`)}>
                      <span className="ponto-tr" aria-label={tr ? "treinada" : "não treinada"} />
                      <span className="at">{R.nomeAttr(a).slice(0, 3)}</span>
                      <span className="n">{n}</span>
                      {desv ? <span className="desv" title="Desvantagem agora (toque para ver o motivo)">D</span> : <span className="vazia" />}
                      <span className="b">{sn(R.periciaBonus(c, id))}</span>
                    </button>
                  );
                })}
              </div>
              <p className="peq mut" style={{ margin: "12px 0 0" }}>Ponto cheio = treinada (soma a proficiência). <span className="desv">D</span> = desvantagem agora.</p>
            </Painel>
            <Painel titulo="Sentidos" cor="petroleo" x="passiva">
              <div className="linhas">
                <div className="linha-dado"><span className="v">{R.passiva(c, "percepcao")}</span><span className="n">Percepção passiva</span></div>
                <div className="linha-dado"><span className="v">{R.passiva(c, "investigacao")}</span><span className="n">Investigação passiva</span></div>
                <div className="linha-dado"><span className="v">{R.passiva(c, "intuicao")}</span><span className="n">Intuição passiva</span></div>
                {escuro && <div className="linha-dado"><span className="v"><Ico n="eye" /></span><span className="n">{escuro}</span><Ix k="visao" /></div>}
              </div>
            </Painel>
            <Painel titulo="Anotações" cor="oliva">
              <textarea key={c.notas ?? ""} defaultValue={c.notas ?? ""} onBlur={(e) => A.notas(e.target.value)} placeholder="Nomes de NPCs, pistas, dívidas, o que o Mestre prometeu…" aria-label="Anotações" />
              <p className="peq mut" style={{ margin: "6px 0 0" }}>Salva quando você sai do campo.</p>
            </Painel>
        </div>
        <div>
            <Painel titulo="Condições" cor="lacre" x="condicoes">
              <div className="condicoes">
                {D.condicoes.map(([n]) => (
                  <button key={n} type="button" className="btn sm" aria-pressed={c.condicoes.includes(n)} onClick={() => A.cond(n)}>{n}</button>
                ))}
              </div>
              {c.condicoes.length ? (
                <div className="cond-ativas">{c.condicoes.map((n) => <div key={n} className="peq"><b>{n}:</b> {D.condicoes.find((x) => x[0] === n)?.[1]} <Ix k={`cond:${n}`} /></div>)}</div>
              ) : (
                <p className="peq mut" style={{ margin: "10px 0 0" }}>Marque quando o Mestre disser que você está sob o efeito. O app aplica as regras (desvantagens, deslocamento 0, não poder agir).</p>
              )}
              <div className="linha-dado" style={{ marginTop: 8 }}>
                <span className="n">Exaustão <Ix k="exaustao" /></span>
                <span className="contador">
                  <button type="button" className="btn sm" onClick={() => A.exaustao(-1)} disabled={!c.exaustao} aria-label="Menos exaustão">−</button>
                  <b>{c.exaustao}</b>
                  <button type="button" className="btn sm" onClick={() => A.exaustao(1)} disabled={c.exaustao >= 6} aria-label="Mais exaustão">+</button>
                </span>
              </div>
            </Painel>
            <Painel titulo="Personagem" cor="mostarda">
              <div className="linhas">
                <label className="linha-dado"><span className="n">Nome</span><input key={c.nome} type="text" defaultValue={c.nome} onBlur={(e) => A.nome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="Nome do personagem" /></label>
                <label className="linha-dado"><span className="n">Experiência <Ix k="xp" /></span><input key={c.xp} type="number" min={0} defaultValue={c.xp} onBlur={(e) => A.xp(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="Pontos de experiência" /></label>
              </div>
              <p className="peq mut" style={{ margin: "6px 0 12px" }}>{prox ? `Próximo nível com ${prox.toLocaleString("pt-BR")} XP.` : "Nível máximo."}</p>
              <button type="button" className="btn c-musgo" onClick={() => A.abrirNivel(true)}><Ico n="trophy" /> Subir de nível</button>
            </Painel>
            <Painel titulo="Proficiências e idiomas" cor="oliva" x="profs">
              <dl className="lista-def">
                <div><dt>Armaduras</dt><dd>{pf.armaduras.join(", ")}</dd></div>
                <div><dt>Armas</dt><dd>{pf.armas.join(", ")}</dd></div>
                <div><dt>Ferramentas</dt><dd>{pf.ferramentas.length ? pf.ferramentas.join(", ") : "Nenhuma"}</dd></div>
                <div><dt>Idiomas <Ix k="idiomas" /></dt><dd>{pf.idiomas.join(", ")}</dd></div>
              </dl>
            </Painel>
            <Painel titulo="Defesas" cor="musgo" x="defesas">
              {def.length ? <ul className="lista-simples">{def.map((d) => <li key={d}>{d}</li>)}</ul> : <p className="peq mut">Nenhuma resistência especial ainda.</p>}
            </Painel>
        </div>
      </div>

      <Caracteristicas />
    </>
  );
}
