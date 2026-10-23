"use client";

import type { ReactNode } from "react";
import { D, R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { BtnRegra, Chip, Ix, Stat } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";

const sn = R.sinal;

function dica(c: NonNullable<ReturnType<typeof useStore>["C"]>): [string, ReactNode] {
  const max = R.maxPV(c);
  if (R.morto(c)) return ["aviso", <><Ico n="skull" /> Seu personagem morreu. Converse com o Mestre: Revivificar (até 1 minuto) ou Reviver os Mortos (até 10 dias) podem trazê-lo de volta.</>];
  if (c.pvAtual === 0) return ["aviso", <>Você está a 0 PV: inconsciente. No início de cada turno seu, faça um teste contra a morte. <Ix k="morte" /></>];
  if (c.xp >= (D.xp[c.nivel] ?? Infinity) && c.nivel < 20) return ["dest", <><Ico n="trophy" /> Você tem XP para subir de nível! Abra a aba <b>Subir de nível</b>.</>];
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
  const s = useStore(), A = acoes(s), c = s.C!;
  const pode = c.morte.s >= 3 ? { ok: false, msg: "Você está estável: não precisa mais rolar." } : c.emCombate && c.turno.morte ? { ok: false, msg: "Você já fez o teste deste turno (é um por turno)." } : { ok: true };
  return (
    <div className="card aviso">
      <h3>Testes contra a morte <Ix k="morte" /></h3>
      <div className="linha">
        Sucessos <span className="pips">{[0, 1, 2].map((i) => <span key={i} className={`pip ${c.morte.s > i ? "ok" : "vazio"}`} />)}</span>
        {" "}Falhas <span className="pips">{[0, 1, 2].map((i) => <span key={i} className={`pip ${c.morte.f > i ? "mal" : "vazio"}`} />)}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <BtnRegra label="Rolar teste contra a morte" onClick={A.morte} check={pode} cls="p" />
      </div>
    </div>
  );
}

export function TelaFicha() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const max = R.maxPV(c), pct = Math.max(0, Math.min(100, Math.round((c.pvAtual / max) * 100)));
  const [dc, dt] = dica(c);
  const ca = R.ca(c), aura = R.aura(c), prox = D.xp[c.nivel];
  const raca = R.raca(c), ant = R.ant(c);
  return (
    <>
      <div className={`card ${dc}`}>{dt}</div>
      <div className="colunas">
      <div>
      <div className="card so-movel">
        <div className="linha" style={{ justifyContent: "space-between" }}>
          <div>
            <span className="pv">{c.pvAtual}</span>
            <span className="mut"> / {max} PV</span> <Ix k="pv" /> {c.pvTemp ? <><Chip c="ok">+{c.pvTemp} temporários</Chip><Ix k="temp" /></> : null}
          </div>
          <div className="peq mut">Dados de Vida: {c.nivel - c.dvGastos}/{c.nivel} d10 <Ix k="dv" /></div>
        </div>
        <div className={`barra ${pct < 35 ? "baixo" : ""}`}><i style={{ width: `${pct}%` }} /></div>
        <div className="linha">
          <input type="number" min={0} placeholder="valor" inputMode="numeric" value={ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Valor de dano, cura ou PV temporários" />
          <button type="button" className="btn mal" onClick={A.dano}>Recebi dano</button>
          <button type="button" className="btn" onClick={A.cura} disabled={R.morto(c)}>Fui curado</button>
          <button type="button" className="btn peq" onClick={A.temp}>PV temp.</button>
        </div>
      </div>
      {c.concentracao && (
        <div className="card magia">
          <div className="linha" style={{ justifyContent: "space-between" }}>
            <span><Ico n="eye" /> Concentrado em <b>{c.concentracao}</b> <Ix k="conc" />{c.concFim ? <span className="peq mut"> (até a rodada {c.concFim})</span> : null}</span>
            <span className="linha">
              {ui.cdConc ? <button type="button" className="btn p peq" onClick={A.trConc}>Rolar teste de Con (CD {ui.cdConc})</button> : null}
              <button type="button" className="btn peq" onClick={A.pararConc}>Parar</button>
            </span>
          </div>
        </div>
      )}
      {c.pvAtual === 0 && !R.morto(c) && <CardMorte />}
      <div className="so-movel">
      <h2>Números de combate</h2>
      <div className="grade">
        <Stat k="ca" v={ca.valor} rot="Classe de Armadura" s={ca.nome} />
        <Stat k="ini" v={sn(R.iniciativa(c))} rot="Iniciativa" />
        <Stat k="desloc" v={`${R.desloc(c)} m`} rot="Deslocamento" />
        <Stat k="prof" v={sn(R.prof(c.nivel))} rot="Proficiência" />
        {c.nivel >= 2 && <Stat k="cd" v={R.cd(c)} rot="CD das magias" />}
        <Stat k="ataques" v={R.ataques(c)} rot="Ataques por ação" />
        {aura && <Stat k="aura" v={sn(aura.bonus)} rot={`Aura (${aura.alcance} m)`} s="em todos os TR" />}
      </div>
      </div>
      {ca.avisos.length > 0 && <div className="card info peq">{ca.avisos.map((a, i) => <div key={i}>{a}</div>)}</div>}

      <div className="so-movel">
      <h2>Atributos e resistências</h2>
      <p className="sub">O número grande é o <b>modificador</b> (o que você soma no d20). Embaixo, o teste de resistência; <b>●</b> = treinado.</p>
      <div className="grade">
        {D.attrs.map(([k, n]) => {
          const sp = R.salvaPartes(c, k), prof = R.salvaProf(c, k);
          return (
            <div key={k} className="attr">
              <button type="button" onClick={() => s.abrirModal(`attr:${k}`)} aria-label={`${n}: modificador ${sn(R.m(c, k))}, valor ${c.atr[k]}`}>
                <div className="k">{n}</div><div className="v">{sn(R.m(c, k))}</div><div className="s">valor {c.atr[k]}</div>
              </button>
              <button type="button" className={`tr ${prof ? "prof" : ""}`} style={{ width: "100%", border: 0, cursor: "pointer", background: undefined }} onClick={() => s.abrirModal(`salva:${k}`)}>
                {prof ? "● " : ""}Resistência <b>{sn(sp.total)}</b>{sp.notas.length ? <> <Ico n="alert" /></> : null}
              </button>
            </div>
          );
        })}
      </div>

      </div>
      <h2>Perícias</h2>
      <div className="card">
        <div className="pericias">
          {D.pericias.map(([id, n, a]) => (
            <button key={id} type="button" className={`pericia ${c.pericias.includes(id) ? "treinada" : ""}`} onClick={() => s.abrirModal(`per:${id}`)}>
              <span className="ponto-tr" aria-label={c.pericias.includes(id) ? "treinada" : "não treinada"} />
              <span className="n">{n} <span className="mut peq">({R.nomeAttr(a).slice(0, 3)})</span></span>
              <span className="b">{sn(R.periciaBonus(c, id))}</span>
            </button>
          ))}
        </div>
        <div className="peq mut" style={{ marginTop: 8 }}>Ponto cheio = treinada (soma a proficiência). Percepção passiva: <b>{R.passiva(c, "percepcao")}</b> <Ix k="passiva" /></div>
      </div>

      </div>
      <div>
      <h2>Condições</h2>
      <div className="card">
        <div>
          {D.condicoes.map(([n]) => (
            <button key={n} type="button" className={`btn peq ${c.condicoes.includes(n) ? "on" : ""}`} aria-pressed={c.condicoes.includes(n)} onClick={() => A.cond(n)}>{n}</button>
          ))}
        </div>
        {c.condicoes.length ? (
          <div style={{ marginTop: 8 }}>{c.condicoes.map((n) => <div key={n}><b>{n}:</b> {D.condicoes.find((x) => x[0] === n)?.[1]}</div>)}</div>
        ) : (
          <div className="peq mut" style={{ marginTop: 6 }}>Marque uma condição quando o Mestre disser que você está sob esse efeito. O app aplica as regras dela (desvantagens, deslocamento 0, não poder agir).</div>
        )}
        <div className="linha" style={{ marginTop: 8 }}>
          Exaustão <Ix k="exaustao" />: <button type="button" className="btn peq" onClick={() => A.exaustao(-1)} disabled={!c.exaustao}>−</button>
          <b>{c.exaustao}</b>
          <button type="button" className="btn peq" onClick={() => A.exaustao(1)} disabled={c.exaustao >= 6}>+</button>
        </div>
      </div>

      <h2>Personagem</h2>
      <div className="card">
        <div className="linha">
          XP <Ix k="xp" />: <input key={c.xp} type="number" min={0} defaultValue={c.xp} onBlur={(e) => A.xp(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="Pontos de experiência" />
          <span className="mut peq">{prox ? `Próximo nível: ${prox} XP` : "Nível máximo"}</span>
        </div>
        <div className="linha" style={{ marginTop: 8 }}>
          Nome: <input key={c.nome} type="text" defaultValue={c.nome} onBlur={(e) => A.nome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="Nome do personagem" />
        </div>
        <p className="peq mut">
          {raca.nome} · {ant.nome} · {c.juramento ? D.juramentos[c.juramento]!.nome : "sem juramento ainda (nível 3)"} · estilo: {c.estilo ? <>{D.estilos[c.estilo]!.nome} <Ix k={`estilo:${c.estilo}`} /></> : "—"}
        </p>
      </div>
      </div>
      </div>
    </>
  );
}
