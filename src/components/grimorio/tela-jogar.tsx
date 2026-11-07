"use client";

import { useState, type ReactNode } from "react";
import { D, Ini, M, R, type Personagem } from "@/lib/rpg";
import { acoes, bonusValido, itemPorId, slotSmite } from "./acoes";
import { BtnRegra, Chip, type Check, Ix, Painel, REPETIDAS } from "./bits";
import { CATS, catDaFeat, catDaMagia, ORDEM_CATS, type Cat } from "./categorias";
import { Emb, Ico } from "./icons";
import { EspadasCruzadas, Fogueira } from "./ilustracoes";
import { usoRestante } from "./recursos";
import { useStore } from "./store";
import { CardMorte } from "./tela-ficha";
import { ConjurarBotao, ConjurarEscolha, ecoDaMagia } from "./tela-magias";

export { usoRestante };
const sn = R.sinal;
/** primeira frase: o efeito em uma linha (o texto completo fica no ⓘ) */
const curto = (t: string) => t.split(/(?<=[.!])\s/)[0]!;

const chkUso = (c: Personagem, k: string, tipo: "acao" | "bonus" | "reacao"): Check => (usoRestante(c, k) <= 0 ? { ok: false, msg: "Sem usos: voltam no descanso." } : R.verificar(c, tipo));
export const chkCura = (c: Personagem, n: number): Check => (usoRestante(c, "cura") < n ? { ok: false, msg: `Seu poço tem ${usoRestante(c, "cura")} ponto(s).` } : R.verificar(c, "acao"));

const atqLabel = (c: Personagem) => {
  if (!c.emCombate) return "Atacar";
  const t = c.turno, n = R.ataques(c);
  if (t.ataquesRest > 0) return `Atacar (ataque ${n - t.ataquesRest + 1} de ${n})`;
  return n > 1 && !t.atacou ? `Atacar (ataque 1 de ${n})` : "Atacar";
};
const passoPendente = (c: Personagem) => {
  const u = c.turno.ultimo;
  return !!u && (u.acertou === null || (u.acertou && R.podeDano(c).ok));
};

// ---------- turno e ordem de iniciativa ----------
const LADO: Record<string, [string, string]> = { eu: ["estrela", "c-mostarda"], aliado: ["escudo", "c-musgo"], inimigo: ["espada", "c-lacre"] };

function OrdemIniciativa() {
  const s = useStore(), A = acoes(s), c = s.C!, o = c.iniciativa;
  const [nome, setNome] = useState(""), [ini, setIni] = useState(""), [tipo, setTipo] = useState<"inimigo" | "aliado">("inimigo");
  if (!o) return null;
  const add = () => { if (A.iniAdd(nome, ini, tipo)) { setNome(""); setIni(""); } };
  return (
    <div className="ordem">
      <h3 className="rot-bloco">Ordem de iniciativa <Ix k="ini" /></h3>
      <ol className="ordem-lista">
        {Ini.ordenar(o).map((x) => {
          const [emb, cor] = LADO[x.tipo]!, vez = x.id === o.vez;
          return (
            <li key={x.id} className={`ordem-${x.tipo} ${vez ? "vez" : ""} ${x.fora ? "fora" : ""}`} aria-current={vez ? "step" : undefined}>
              <span className={`hex sm ${cor}`}><Emb n={emb} /></span>
              <span className="ordem-txt">
                <span className="ordem-nome">{x.tipo === "eu" ? "Você" : x.nome}</span>
                <span className="ordem-lado">{vez ? "na vez agora" : x.fora ? "fora da luta (a vez pula)" : { eu: "seu personagem", aliado: "aliado", inimigo: "inimigo" }[x.tipo]}</span>
              </span>
              {x.tipo !== "eu" && (
                <span className="ordem-btns">
                  <button type="button" className="btn sm fantasma" onClick={() => A.iniFora(x.id)} title={x.fora ? "Voltou para a luta" : "Caiu ou saiu da luta: a vez pula"}>{x.fora ? "Voltar" : "Fora"}</button>
                  <button type="button" className="btn sm fantasma" onClick={() => A.iniRemover(x.id)} aria-label={`Remover ${x.nome}`}><Ico n="x" /></button>
                </span>
              )}
              <input type="number" className="ordem-ini" value={x.ini} onChange={(e) => A.iniMudar(x.id, e.target.value)} aria-label={`Iniciativa de ${x.nome}`} />
            </li>
          );
        })}
      </ol>
      <div className="ordem-add">
        <input type="text" placeholder="Quem entra na luta? (ex.: Goblin 1)" value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} aria-label="Nome" />
        <input type="number" placeholder="Ini." value={ini} onChange={(e) => setIni(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} aria-label="Iniciativa" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as "inimigo" | "aliado")} aria-label="Lado"><option value="inimigo">Inimigo</option><option value="aliado">Aliado</option></select>
        <button type="button" className="btn sm" onClick={add}><Ico n="plus" /> Adicionar</button>
      </div>
    </div>
  );
}

function Descanso() {
  const s = useStore(), A = acoes(s), c = s.C!, max = R.maxPV(c);
  return (
    <div className="cena">
      <Fogueira />
      <div>
        <h3>Hora de descansar? <Ix k="descLongo" /></h3>
        <p className="peq mut">Curto (1 hora): gaste Dados de Vida e recupere Canalizar Divindade. Longo (8 horas): volta tudo.</p>
        <div className="botoes">
          <BtnRegra label={`Gastar Dado de Vida (${c.nivel - c.dvGastos} de ${c.nivel})`} onClick={A.gastarDV} check={c.dvGastos >= c.nivel ? { ok: false, msg: "Sem Dados de Vida sobrando." } : c.pvAtual >= max ? { ok: false, msg: "Seus PV já estão no máximo." } : R.morto(c) ? { ok: false, msg: "Personagem morto." } : { ok: true }} cls="sm" />
          <button type="button" className="btn sm" onClick={A.descCurto}>Descanso curto</button>
          <BtnRegra label="Descanso longo" onClick={A.descLongo} cls="sm c-petroleo" check={R.morto(c) ? { ok: false, msg: "Personagem morto não descansa." } : c.pvAtual === 0 ? { ok: false, msg: "É preciso ter pelo menos 1 PV para o descanso longo." } : { ok: true }} />
          <Ix k="dv" />
        </div>
      </div>
    </div>
  );
}

function CardTurno() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui, t = c.turno;
  if (!c.emCombate) {
    return (
      <Painel titulo="Fora de combate" cor="musgo" cls="turno-painel">
        <div className="cenas">
          <div className="cena">
            <EspadasCruzadas />
            <div>
              <h3>Começou uma luta? <Ix k="combate" /></h3>
              <p className="peq mut">O app passa a controlar a ordem de iniciativa, sua ação, ação bônus, reação e movimento.</p>
              <button type="button" className="btn c-lacre" onClick={A.iniciarCombate}><Ico n="sword" /> Iniciar combate</button>
            </div>
          </div>
          <Descanso />
        </div>
      </Painel>
    );
  }
  const vez = Ini.daVez(c), minha = !vez || vez.tipo === "eu";
  const max = R.movMax(c), mult = 1 + (c.condicoes.includes("Caído") ? 1 : 0) + (ui.dificil ? 1 : 0);
  return (
    <Painel titulo={<>Rodada {c.iniciativa?.rodada ?? c.rodada}: {minha ? "sua vez" : <>vez de {vez!.nome}</>}</>} cor={minha ? "petroleo" : "lacre"} cls="turno-painel"
      canto={<><button type="button" className="btn c-musgo" onClick={A.novoTurno}>{minha ? "Terminar meu turno" : `${vez!.nome} terminou`}</button><button type="button" className="btn sm fantasma" onClick={A.encerrarCombate}>Encerrar combate</button></>}>
      <div className="turno-corpo">
        <div>
          <h3 className="rot-bloco">Seu turno <Ix k="acao" /></h3>
          <div className="turno-grade">
            {([["acao", "Ação", "sword"], ["bonus", "Ação bônus", "spark"], ["reacao", "Reação", "loop"]] as const).map(([k, n, ic]) => (
              <button key={k} type="button" className={`tog ${t[k] ? "usado" : "livre"}`} title="O app marca sozinho; toque só para corrigir" onClick={() => A.tt(k)}>
                <Ico n={ic} /><span>{n}</span><small>{t[k] ? "usada" : "livre"}</small>
              </button>
            ))}
          </div>
          <div className="mov">
            <span className="rot-bloco">Movimento <Ix k="mov" /></span>
            <div className="barra c-oliva" style={{ ["--p" as string]: `${max ? Math.min(100, ((max - t.mov) / max) * 100) : 0}%` }}><i /><b>{max - t.mov} de {max} m livres</b></div>
            <div className="botoes">
              {[1.5, 3, 4.5].map((m) => <BtnRegra key={m} label={`+${m} m`} onClick={() => A.mover(m)} check={max - t.mov >= m * mult ? { ok: true } : { ok: false, msg: max ? `Andar ${m} m custaria ${m * mult} m.` : "Deslocamento 0." }} cls="sm" mudo />)}
              <button type="button" className="btn sm" onClick={A.moverDesfaz} disabled={!t.mov}>Desfazer</button>
              <label className="marcar"><input type="checkbox" checked={ui.dificil} onChange={(e) => s.atualizarUi({ dificil: e.target.checked })} /> Terreno difícil</label>
              {c.condicoes.includes("Caído") && <BtnRegra label={`Levantar (${R.desloc(c) / 2} m)`} onClick={A.levantar} check={R.desloc(c) && max - t.mov >= R.desloc(c) / 2 ? { ok: true } : { ok: false, msg: "Levantar custa metade do deslocamento." }} cls="sm" />}
            </div>
            {max - t.mov < 1.5 * mult && <div className="motivo"><Ico n="lock" /> {max ? `Sem movimento para mais 1,5 m neste turno (${max - t.mov} m livres${mult > 1 ? ", e cada 1,5 m custa " + 1.5 * mult + " m" : ""}).` : "Deslocamento 0: você não pode andar agora."}</div>}
            {R.deslocPartes(c).notas.length > 0 && <div className="motivo"><Ico n="lock" /> {R.deslocPartes(c).notas.join(" ")}</div>}
          </div>
        </div>
        <OrdemIniciativa />
      </div>
    </Painel>
  );
}

// ---------- ataque em passos dentro do cartão da arma ----------
function PassosAtaque() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui, u = c.turno.ultimo!;
  const max = R.espacosMax(c), livres = max.map((m, i) => m - (c.espacosUsados[i] ?? 0));
  const slot = slotSmite(c, ui.smiteSlot), ps = R.podeSmite(c), n = slot ? R.smiteDados(slot, ui.mau) * (u.crit ? 2 : 1) : 0, dano = R.podeDano(c);
  return (
    <ol className="passos">
      <li className={u.acertou === null ? "atual" : "feito"}>
        {u.acertou === null ? (
          <><span className="passo-txt">Alcançou a CA do alvo? <Ix k="ca" /></span><div className="passo-botoes"><button type="button" className="btn sm c-musgo" onClick={() => A.resultado(true)}>Acertou</button><button type="button" className="btn sm" onClick={() => A.resultado(false)}>Errou</button></div></>
        ) : u.acertou ? <>Acertou{u.crit ? " com crítico" : ""}.</> : <>Errou.</>}
      </li>
      {u.acertou && (
        <li className={dano.ok ? "atual" : "feito"}>
          {dano.ok ? <><span className="passo-txt">Dano da arma <Ix k={`dano:${u.id}`} /></span><div className="passo-botoes"><button type="button" className="btn sm c-musgo" onClick={A.dmg}>{u.crit ? "Rolar dano (dados em dobro)" : "Rolar dano"}</button></div>{R.tem(c, "atacante-bestial") && <div className="lembrete peq"><Ico n="star" /> <b>Atacante Bestial:</b> rolando na mesa, role os dados da arma duas vezes e fique com o maior (uma vez por turno). <Ix k="tal:atacante-bestial" /></div>}</> : <>Dano rolado.</>}
        </li>
      )}
      {u.acertou && c.nivel >= 2 && (
        <li className={ps.ok ? "atual" : u.smite ? "feito" : "pulado"}>
          {ps.ok ? (
            <>
              <span className="passo-txt">Destruição Divina? <Ix k="smite" /></span>
              <div className="passo-botoes">
                {max.length > 1 && <span className="passo-espacos" role="group" aria-label="Círculo do espaço">{max.map((_, i) => (
                  <button key={i} type="button" className="btn sm" aria-pressed={slot === i + 1} disabled={!livres[i]} onClick={() => s.atualizarUi({ smiteSlot: i + 1 })}>{i + 1}°</button>
                ))}</span>}
                <button type="button" className="btn sm c-ametista" onClick={A.smite}><Ico n="flame" /> Usar ({n}d8 radiante, 1 espaço)</button>
              </div>
            </>
          ) : u.smite ? <>Destruição Divina usada.</> : <span>Sem Destruição Divina: {ps.msg.charAt(0).toLowerCase() + ps.msg.slice(1)}</span>}
        </li>
      )}
      {u.acertou && R.tem(c, "mag") && c.emCombate && !c.turno.derrubou && (
        <li><button type="button" className="btn sm fantasma" onClick={A.derrubou}>Derrubei o alvo a 0 PV</button> <span className="peq mut">(libera o ataque bônus do Mestre de Armas Grandes)</span></li>
      )}
    </ol>
  );
}

function CardArma({ id }: { id: string }) {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const it = itemPorId(c, id), W = it ? R.arma(it.ref) : null, nome = it ? it.nome : "Ataque desarmado";
  const ap = R.ataquePartes(c, it, { mag: ui.mag }), dp = R.danoPartes(c, it, { mag: ui.mag, marcado: ui.alvo.marcado });
  const fixo = dp.fixos.reduce((t, f) => t + Number(f[1]), 0);
  const dano = dp.dados.map((d) => d.dado + (d.tipo !== dp.tipo ? " " + d.tipo : "")).join(" + ") + (dp.fixos.length ? (dp.dados.length ? " " : "") + (fixo >= 0 && dp.dados.length ? "+ " + fixo : String(fixo)) : "");
  const md = R.modoAtaque(c, it, ui.manual || 0, { voto: c.voto && ui.alvo.voto });
  const bon = c.emCombate && c.turno.atqBonus && !c.turno.atqBonus.feito ? bonusValido(c, c.turno.atqBonus.tipo, it) : null;
  const rot = { acao: atqLabel(c), bonus: "Ataque bônus", reacao: "Com a reação" };
  const chk = (o: string): Check => (o === "bonus" && bon && !bon.ok ? (bon as Check) : R.podeAtacar(c, o));
  // ação e reação gastas valem para todas as armas: o motivo aparece uma vez só, no alto do painel
  const origens = (["acao", ...(bon ? ["bonus"] : []), ...(c.emCombate && (!W || W.c) ? ["reacao"] : [])] as ("acao" | "bonus" | "reacao")[]).filter((o) => o === "bonus" || chk(o).ok);
  const principal = String((c.inv.find((i) => i.tipo === "arma" && i.eq) ?? { id: "des" }).id);
  const u = c.turno.ultimo, ativo = !!u && String(u.id) === id;
  const notas = ap.notas.concat(dp.notas).filter((n) => !/^Dano de [a-zà-ú]+\.$/.test(n)), props = W ? R.propriedades(W) : ["Soco, chute ou cabeçada"];
  return (
    <div className={`arma ${ativo ? "ativa" : ""}`}>
      <span className="slot">{W ? <Emb n="espada" /> : <Ico n="target" />}</span>
      <div className="arma-corpo">
        <div className="arma-cab">
          <b>{nome}</b>
          {md.modo > 0 ? <Chip c="ok">com vantagem</Chip> : md.modo < 0 ? <Chip c="mal">com desvantagem</Chip> : null}
          {W && W.vers && it && <button type="button" className="btn sm fantasma" onClick={() => A.duasMaos(id)} title="Trocar o jeito de empunhar"><Ico n="loop" /> {it.duasMaos ? "2 mãos" : "1 mão"}</button>}
        </div>
        <dl className="arma-dados">
          <div><dt>Acerto</dt><dd><button type="button" className="num" onClick={() => s.abrirModal(`atq:${id}`)} title="Como o bônus é calculado">{sn(ap.total)}</button></dd></div>
          <div><dt>Dano</dt><dd><button type="button" className="num" onClick={() => s.abrirModal(`dano:${id}`)} title="Como o dano é calculado">{dano}</button> <span className="peq mut">{dp.tipo}</span></dd></div>
          <div><dt>Alcance</dt><dd>{R.faixa(W ?? undefined)}</dd></div>
        </dl>
        <div className="arma-props peq mut">{props.join(", ")}</div>
        {(md.vant.length > 0 || md.desv.length > 0 || notas.length > 0) && (
          <ul className="arma-notas peq">{[md.vant.length ? `Vantagem: ${md.vant.join(", ")}` : "", md.desv.length ? `Desvantagem: ${md.desv.join(", ")}` : "", ...notas].filter(Boolean).map((n) => <li key={n}>{n}</li>)}</ul>
        )}
        {origens.length > 0 && <div className="botoes">
          {origens.map((o) => <BtnRegra key={o} label={rot[o]} onClick={() => A.atq(id, o)} check={chk(o)} cls={o !== "acao" ? "sm" : id === principal && !passoPendente(c) ? "c-musgo" : ""} />)}
        </div>}
        {!passoPendente(c) && origens.some((o) => chk(o).ok) && <details className="mesa-d20">
          <summary>Rolei o d20 na mesa</summary>
          <div className="mesa-grade">
            {origens.filter((o) => chk(o).ok).map((o) => (
              <div key={o} className="mesa-linha">
                <span className="mut">{{ acao: "Ação", reacao: "Reação", bonus: "Bônus" }[o]}</span>
                <button type="button" className="btn sm" onClick={() => A.atqMesa(id, o, "hit")}>Acertei</button>
                <button type="button" className="btn sm" onClick={() => A.atqMesa(id, o, "crit")}>Crítico</button>
                <button type="button" className="btn sm" onClick={() => A.atqMesa(id, o, "miss")}>Errei</button>
              </div>
            ))}
          </div>
        </details>}
        {ativo && <PassosAtaque />}
      </div>
    </div>
  );
}


// ---------- o que usar agora, por momento do turno ----------
type Eco = "acao" | "bonus" | "reacao" | "acerto";
interface Opcao {
  id: string;
  n: string;
  cat: Cat;
  eco: Eco;
  /** só quando custa algo além do momento do turno */
  custo?: ReactNode;
  curto: string;
  x?: string;
  ok: Check;
  b?: ReactNode;
  extra?: ReactNode;
  basica?: boolean;
  conc?: boolean;
  rec?: boolean;
}

export function CuraMaos({ pode1, pode5 }: { pode1: Check; pode5: Check }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  return (
    <div className="linha" style={{ marginTop: 6 }}>
      <input type="number" min={1} max={usoRestante(c, "cura")} placeholder="pontos" value={s.ui.curaPts} onChange={(e) => s.atualizarUi({ curaPts: e.target.value })} aria-label="Pontos de Cura pelas Mãos" style={{ width: 90 }} />
      <BtnRegra label="Em outra criatura" onClick={() => A.curaMaos("outro")} check={pode1} cls="sm" />
      <BtnRegra label="Em mim" onClick={() => A.curaMaos("eu")} check={pode1} cls="sm" />
      <BtnRegra label="Doença/veneno (5)" onClick={() => A.curaMaos("limpar")} check={pode5} cls="sm" />
    </div>
  );
}

function opcoes(s: ReturnType<typeof useStore>): Opcao[] {
  const A = acoes(s), c = s.C!, out: Opcao[] = [];
  const add = (o: Opcao) => out.push(o);
  const acao = R.verificar(c, "acao"), bonus = R.verificar(c, "bonus"), reacao = R.verificar(c, "reacao");

  // magias preparadas e do juramento (custo: espaço)
  const livres = R.espacosMax(c).reduce((t, m, i) => t + m - (c.espacosUsados[i] ?? 0), 0);
  [...R.magiasJuramento(c), ...c.preparadas].map((n) => R.magia(n)).filter((m): m is NonNullable<typeof m> => !!m).forEach((m) => {
    const eco = ecoDaMagia(m);
    if (eco === "fora" || eco === "livre") return; // leva minutos: não é de combate
    const idx = M.indexOf(m), pode = [1, 2, 3, 4, 5].map((sl) => R.podeConjurar(c, m, sl)).find((r) => r.ok) ?? R.podeConjurar(c, m, m.l);
    add({ id: "mag-" + m.n, n: m.n, cat: catDaMagia(m.tag), eco, custo: <>{m.l}° espaço · {livres} livre{livres === 1 ? "" : "s"}</>, curto: curto(m.s), x: `magia:${idx}`, ok: pode, conc: m.c, rec: m.rec, b: <ConjurarBotao m={m} />, extra: <ConjurarEscolha m={m} /> });
  });
  // habilidades com usos
  add({ id: "cura", n: "Cura pelas Mãos", cat: "cura", eco: "acao", custo: <>Poço {usoRestante(c, "cura")}/{R.poco(c)}</>, curto: "Toque: cure quantos pontos quiser (1 ponto já levanta um aliado caído).", x: "poco", ok: chkCura(c, 1), rec: true, extra: <CuraMaos pode1={chkCura(c, 1)} pode5={chkCura(c, 5)} /> });
  add({ id: "sentido", n: "Sentido Divino", cat: "utilidade", eco: "acao", custo: <>{usoRestante(c, "sentido")}/{R.usosMax(c, "sentido")} usos</>, curto: "Sente celestiais, corruptores e mortos-vivos a 18 m.", x: "sentido", ok: chkUso(c, "sentido", "acao"), b: <BtnRegra label="Usar" onClick={() => A.usar("sentido", "acao")} check={chkUso(c, "sentido", "acao")} cls="sm" /> });
  if (c.nivel >= 3) R.caracteristicas(c).filter((f) => /^Canalizar:/.test(f.nome)).forEach((f) => {
    const tipo = f.tipo === "bonus" ? "bonus" : "acao", ck = chkUso(c, "canalizar", tipo);
    add({ id: f.id ?? f.nome, n: f.nome.replace("Canalizar: ", ""), cat: catDaFeat(f.id), eco: tipo, custo: <>Canalizar {usoRestante(c, "canalizar")}/1</>, curto: curto(f.desc), x: f.id === "voto" ? "voto" : f.id === "arma-sag" ? "armaSag" : `feat:${f.id}`, ok: ck, rec: f.id === "voto", b: <BtnRegra label="Usar" onClick={() => A.usar("canalizar", tipo, f.id)} check={ck} cls="sm" /> });
  });
  if (c.nivel >= 14) add({ id: "toque", n: "Toque Purificador", cat: "defesa", eco: "acao", custo: <>{usoRestante(c, "toque")} usos</>, curto: "Encerra uma magia sobre um alvo tocado.", x: "toque", ok: chkUso(c, "toque", "acao"), b: <BtnRegra label="Usar" onClick={() => A.usar("toque", "acao")} check={chkUso(c, "toque", "acao")} cls="sm" /> });
  if (c.nivel >= 20 && c.juramento) { const f = D.juramentos[c.juramento]!.feats.find((x) => x.nv === 20)!; add({ id: "capstone", n: f.nome, cat: catDaFeat(f.id), eco: "acao", custo: <>1×/descanso longo</>, curto: curto(f.desc), x: `feat:${f.id}`, ok: chkUso(c, "capstone", "acao"), b: <BtnRegra label="Usar" onClick={() => A.usar("capstone", "acao")} check={chkUso(c, "capstone", "acao")} cls="sm" /> }); }
  // sem custo
  const pm = R.podeAtacar(c, "acao");
  add({ id: "manobra", n: "Agarrar ou Empurrar", cat: "controle", eco: "acao", curto: "No lugar de um ataque: Atletismo contra o alvo.", x: "acaoc:manobra", ok: pm, b: <><button type="button" className="btn sm" disabled={!pm.ok} onClick={() => A.manobra("agarrar")}>Agarrar</button><button type="button" className="btn sm" disabled={!pm.ok} onClick={() => A.manobra("empurrar")}>Empurrar</button></> });
  const gen: [string, string, string][] = [
    ["esquivar", "Esquivar", "Até seu próximo turno, ataques contra você têm desvantagem."], ["ajudar", "Ajudar", "Um aliado ganha vantagem no próximo teste ou ataque."],
    ["disparada", "Disparada", "Ganha mais um deslocamento inteiro."], ["desengajar", "Desengajar", "Seu movimento não provoca ataques de oportunidade."],
    ["esconder", "Esconder", "Teste de Furtividade."], ["procurar", "Procurar", "Teste de Percepção ou Investigação."],
    ["objeto", "Usar um objeto", "Beber poção, segundo objeto do turno…"], ["preparar", "Preparar", "Escolha um gatilho e aja com a reação."],
  ];
  gen.forEach(([id, n, d]) => add({ id, n, cat: catDaFeat(id), eco: "acao", curto: d, x: `acaoc:${id}`, ok: acao, basica: !["esquivar", "ajudar"].includes(id), b: <BtnRegra label="Fazer" onClick={() => A.generica(id)} check={acao} cls="sm" /> }));
  if (c.emCombate) add({ id: "objeto-gratis", n: "Interagir com 1 objeto (grátis)", cat: "utilidade", eco: "acao", curto: "Sacar ou guardar arma, abrir porta: uma vez por turno, sem gastar a ação.", x: "objeto", basica: true, ok: c.turno.objeto ? { ok: false, msg: "Já usada neste turno." } : { ok: true }, b: <BtnRegra label="Usar" onClick={A.objetoGratis} check={c.turno.objeto ? { ok: false, msg: "Já usada neste turno." } : { ok: true }} cls="sm" /> });
  R.opcoesAtaqueBonus(c).forEach((x) => {
    const ja = !!(c.turno.atqBonus && c.turno.atqBonus.tipo === x.tipo), ck = x.ok ? bonus : { ok: false, msg: x.req };
    add({ id: "atqb-" + x.tipo, n: x.nome, cat: "ataque", eco: "bonus", curto: ja ? 'Liberado: use "Ataque bônus" no cartão da arma.' : x.req, x: x.tipo === "duas" ? undefined : `tal:${x.tipo}`, ok: ja ? { ok: true } : ck, b: ja ? null : <BtnRegra label="Liberar" onClick={() => A.atqBonus(x.tipo)} check={ck} cls="sm" /> });
  });
  const talB: Record<string, () => Check> = {
    "mestre-escudo": () => (c.turno.atacou ? bonus : { ok: false, msg: "Só depois de usar a ação Atacar." }),
    investida: () => (c.turno.disparada ? bonus : { ok: false, msg: "Só depois da Disparada." }), "esp-briga": () => bonus, "esp-besta": () => bonus,
  };
  c.talentos.filter((id) => talB[id]).forEach((id) => { const t = D.talentos.find((x) => x.id === id)!, ck = talB[id]!(); add({ id: "tal-" + id, n: t.nome, cat: "ataque", eco: "bonus", curto: curto(t.desc), x: `tal:${id}`, ok: ck, b: <BtnRegra label="Usar" onClick={() => A.talentoUso(id + ":bonus")} check={ck} cls="sm" /> }); });
  // ao acertar: não gastam ação, aparecem no passo do ataque
  if (c.nivel >= 2) add({ id: "smite", n: "Destruição Divina", cat: "ataque", eco: "acerto", custo: <>1 espaço · {livres} livre{livres === 1 ? "" : "s"}</>, curto: "Acertou corpo a corpo: +2d8 radiante com espaço de 1° (+1d8 por nível acima, +1d8 contra morto-vivo ou corruptor; dobra no crítico). O botão aparece depois do Acertou.", x: "smite", ok: livres ? { ok: true } : { ok: false, msg: "Sem espaços de magia: voltam no descanso longo." }, rec: true });
  if (R.tem(c, "atacante-bestial")) add({ id: "bestial", n: "Atacante Bestial", cat: "ataque", eco: "acerto", custo: <>1×/turno</>, curto: "Ao rolar o dano da arma, role os dados dela duas vezes e fique com o maior. Só os dados da arma: a Destruição Divina não entra.", x: "tal:atacante-bestial", ok: { ok: true } });
  // reações
  add({ id: "oportunidade", n: "Ataque de oportunidade", cat: "ataque", eco: "reacao", curto: 'Inimigo sai do seu alcance: use "Com a reação" no cartão da arma.', x: "acaoc:oportunidade", ok: reacao });
  if (c.estilo === "protecao") { const ck = R.equipados(c, "escudo").length ? reacao : { ok: false, msg: "Precisa estar com escudo." }; add({ id: "protecao", n: "Proteção (estilo)", cat: "defesa", eco: "reacao", curto: "O ataque contra um aliado a 1,5 m tem desvantagem.", x: "estilo:protecao", ok: ck, b: <BtnRegra label="Usar" onClick={() => A.reacaoUso()} check={ck} cls="sm" /> }); }
  if (c.juramento) D.juramentos[c.juramento]!.feats.filter((f) => f.nv <= c.nivel && f.tipo === "reacao" && f.id !== "sentinela").forEach((f) => add({ id: f.id ?? f.nome, n: f.nome, cat: catDaFeat(f.id), eco: "reacao", curto: curto(f.desc), x: `feat:${f.id}`, ok: reacao }));
  ["mestre-escudo", "duelista-def"].filter((id) => R.tem(c, id)).forEach((id) => { const t = D.talentos.find((x) => x.id === id)!; add({ id: "talr-" + id, n: t.nome, cat: "defesa", eco: "reacao", curto: curto(t.desc), x: `tal:${id}`, ok: reacao, b: <BtnRegra label="Usar" onClick={() => A.talentoUso(id + ":reacao")} check={reacao} cls="sm" /> }); });
  if (c.juramento === "ancioes" && c.nivel >= 15) { const ck = usoRestante(c, "sentinela") <= 0 ? { ok: false, msg: "Já usado (volta no descanso longo)." } : c.pvAtual !== 0 ? { ok: false, msg: "Só quando você cai a 0 PV." } : { ok: true }; add({ id: "sentinela", n: "Sentinela Imortal", cat: "defesa", eco: "reacao", custo: <>1×/descanso longo</>, curto: "Ao cair a 0 PV sem morrer, fique com 1 PV.", x: "feat:sentinela", ok: ck, b: <BtnRegra label="Usar" onClick={A.sentinela} check={ck} cls="sm" /> }); }
  return out;
}

function LinhaOpcao({ o }: { o: Opcao }) {
  return (
    <div className={`opcao-uso cat-${o.cat}`}>
      <div className="opcao-txt">
        <div className="opcao-tit">
          <Ico n={CATS[o.cat].ico} /> <b>{o.n}</b>
          {o.rec ? <span className="indicado" title="Indicado para paladinos"><Ico n="star" /><span className="sr">indicado</span></span> : null}
          {o.x ? <Ix k={o.x} /> : null}
        </div>
        {(o.custo || o.conc) && (
          <div className="opcao-meta">
            {o.custo ? <span className="custo">{o.custo}</span> : null}
            {o.conc ? <span className="custo conc" title="Concentração: só uma por vez">Concentração</span> : null}
          </div>
        )}
        <div className="peq">{o.curto}</div>
        {o.ok.ok ? o.extra : <div className="motivo"><Ico n="lock" /> {o.ok.msg}</div>}
      </div>
      {o.ok.ok && o.b ? <div className="opcao-btns">{o.b}</div> : null}
    </div>
  );
}

function UsarAgora() {
  const s = useStore(), c = s.C!, filtro = s.ui.filtroCat, t = c.turno;
  const todas = opcoes(s), vis = todas.filter((o) => filtro === "todas" || o.cat === filtro);
  const conta = (k: Cat) => todas.filter((o) => o.cat === k).length;
  const passivas = R.caracteristicas(c).filter((f) => f.tipo === "passiva").map((f) => (f.id === "estilo" && c.estilo ? D.estilos[c.estilo]!.nome : f.nome));
  const COLS: [Exclude<Eco, "acerto">, string, string][] = [["acao", "Com a ação", "sword"], ["bonus", "Com a ação bônus", "spark"], ["reacao", "Com a reação", "loop"]];
  // duas colunas de altura parecida: a ação (a lista mais longa) | quando acertar, ação bônus e reação empilhadas
  const acerto = vis.filter((o) => o.eco === "acerto");
  const blocoAcerto = acerto.length > 0 && (
    <div className="usar-acerto">
      <h3><span className="hex sm c-lacre"><Ico n="flame" /></span> Quando acertar <span className="peq mut">sem gastar ação</span></h3>
      {acerto.map((o) => <LinhaOpcao key={o.id} o={o} />)}
    </div>
  );
  const DICA: Record<string, string> = { bonus: "antes de atacar", acao: "o ataque", reacao: "fora do seu turno" };
  return (
    <Painel titulo="O que usar agora" cor="musgo" cls="usar">
      <div className="filtros" role="group" aria-label="Mostrar só uma finalidade">
        <button type="button" aria-pressed={filtro === "todas"} onClick={() => s.atualizarUi({ filtroCat: "todas" })}>Tudo</button>
        {ORDEM_CATS.filter((k) => conta(k)).map((k) => (
          <button key={k} type="button" className={`cat-${k}`} aria-pressed={filtro === k} onClick={() => s.atualizarUi({ filtroCat: filtro === k ? "todas" : k })} title={CATS[k].dica}><Ico n={CATS[k].ico} /> {CATS[k].nome}</button>
        ))}
      </div>
      <div className="usar-cols">
        {(() => { const blocos = COLS.map(([eco, tit, ic]) => {
          const doTipo = vis.filter((o) => o.eco === eco), ja = c.emCombate && t[eco];
          const disp = doTipo.filter((o) => o.ok.ok && !o.basica), basicas = doTipo.filter((o) => o.ok.ok && o.basica), indisp = doTipo.filter((o) => !o.ok.ok);
          return (
            <div key={eco} className={`usar-col ${ja ? "gasta" : ""}`}>
              <h3><span className={`hex sm ${ja ? "" : "c-musgo"}`}><Ico n={ic} /></span> {tit} <span className="peq mut dica-eco">{DICA[eco]}</span> <span className={`estado-eco ${ja ? "usada" : "livre"}`}>{ja ? "usada" : "livre"}</span> <Ix k={eco} /></h3>
              {disp.map((o) => <LinhaOpcao key={o.id} o={o} />)}
              {!disp.length && <p className="peq mut vazio-filtro">{ja ? "Já usada neste turno." : "Nada disponível agora."}</p>}
              {basicas.length > 0 && (
                <details className="mais">
                  <summary>Ações básicas ({basicas.length})</summary>
                  {basicas.map((o) => <LinhaOpcao key={o.id} o={o} />)}
                </details>
              )}
              {indisp.length > 0 && !ja && (
                <details className="mais">
                  <summary>Indisponíveis agora ({indisp.length})</summary>
                  {indisp.map((o) => <LinhaOpcao key={o.id} o={o} />)}
                </details>
              )}
            </div>
          );
        }); return <>{blocos[0]}<div className="usar-pilha">{blocoAcerto}{blocos[1]}{blocos[2]}</div></>; })()}
      </div>
      {passivas.length > 0 && <p className="sempre peq"><Ico n="shield" /> <b>Sempre ativo:</b> {passivas.join(", ")}. O app já soma nos números; detalhes na Ficha.</p>}
    </Painel>
  );
}

export function TelaJogar() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const conc = c.concentracao ? R.magia(c.concentracao) : null;
  const temMag = R.tem(c, "mag") && R.equipados(c, "arma").some((i) => { const W = R.arma(i.ref); return W && W.pes && W.c; });
  const armas = R.equipados(c, "arma");
  const smMag = c.smitePend ? R.magia(c.smitePend.n) : null;
  const resta = (fim: number | null) => { const n = fim ? fim - c.rodada : 0; return n > 0 ? ` · ${n === 1 ? "última rodada" : `faltam ${n} rodadas`} (${R.tempoDe(n)})` : ""; };
  // por que sumiu o botão de atacar das armas (incapacitado já tem aviso próprio; "já usou sua ação" já aparece no turno)
  const travas = !c.emCombate || R.incapacitado(c) ? [] : [...new Set((["acao", "reacao"] as const).flatMap((o) => { const k = R.podeAtacar(c, o); return k.ok || REPETIDAS.includes(k.msg) ? [] : [k.msg]; }))];
  return (
    <>
      <CardTurno />
      {R.incapacitado(c) && <div className="card aviso"><b><Ico n="lock" /> {R.motivoIncap(c)}</b> Ações, ações bônus e reações estão bloqueadas.</div>}
      {c.pvAtual === 0 && !R.morto(c) && <CardMorte />}
      {(c.concentracao || c.armaSag || c.voto || c.smitePend) && (
        <div className="efeitos" aria-label="Efeitos ativos">
          {c.concentracao && <span className="efeito"><Ico n="eye" /> Concentrado em <b>{c.concentracao}</b>{resta(c.concFim)} <Ix k="conc" />{ui.cdConc ? <button type="button" className="btn sm c-ametista" onClick={A.trConc}>Teste de Con (CD {ui.cdConc})</button> : null}<button type="button" className="btn sm fantasma" onClick={A.pararConc}>Parar</button></span>}
          {c.armaSag && <span className="efeito"><Ico n="spark" /> <b>Arma Sagrada</b>{resta(c.armaSagFim)} <Ix k="armaSag" /><button type="button" className="btn sm fantasma" onClick={A.armaSagFim}>Encerrar</button></span>}
          {c.voto && <span className="efeito"><Ico n="target" /> <b>Voto de Inimizade</b>: vantagem contra o alvo{resta(c.votoFim)} <Ix k="voto" /><button type="button" className="btn sm fantasma" onClick={A.votoFim}>Encerrar</button></span>}
          {c.smitePend && smMag && <span className="efeito"><Ico n="flame" /> <b>{c.smitePend.n}</b> pronta para o próximo acerto <Ix k={`magia:${M.indexOf(smMag)}`} /></span>}
        </div>
      )}
      <Painel titulo="Atacar" cor="lacre" cls="atacar" x="crit">
        <div className="atacar-barra">
          <div className="opcoes-alvo">
            {c.nivel >= 2 && <label className="marcar"><input type="checkbox" checked={ui.mau} onChange={(e) => s.atualizarUi({ mau: e.target.checked })} /> Alvo é corruptor ou morto-vivo</label>}
            {conc && conc.porAcerto && conc.porAcerto.soAlvo && <label className="marcar"><input type="checkbox" checked={ui.alvo.marcado} onChange={(e) => s.atualizarUi({ alvo: { ...ui.alvo, marcado: e.target.checked } })} /> Alvo marcado</label>}
            {c.voto && <label className="marcar"><input type="checkbox" checked={ui.alvo.voto} onChange={(e) => s.atualizarUi({ alvo: { ...ui.alvo, voto: e.target.checked } })} /> Alvo do Voto</label>}
            {temMag && <label className="marcar"><input type="checkbox" checked={ui.mag} onChange={(e) => s.atualizarUi({ mag: e.target.checked })} /> −5 no ataque / +10 no dano</label>}
            <label className="marcar">O Mestre deu
              <select value={ui.manual} onChange={(e) => s.atualizarUi({ manual: +e.target.value })}><option value={0}>nada especial</option><option value={1}>vantagem</option><option value={-1}>desvantagem</option></select>
              <Ix k="vant" />
            </label>
          </div>
          <div className="rolar">
            <span className="hex sm"><Emb n="d20" /></span>
            <input type="text" placeholder="ex.: 2d6+3" value={ui.rolEx} onChange={(e) => s.atualizarUi({ rolEx: e.target.value })} onKeyDown={(e) => e.key === "Enter" && A.rolar()} aria-label="Rolagem de dados (ex.: 1d20+5)" />
            <button type="button" className="btn sm" onClick={A.rolar}>Rolar dados</button>
          </div>
        </div>
        {travas.map((m) => <div key={m} className="motivo"><Ico n="lock" /> {m}</div>)}
        <div className="armas-lista">
          {armas.length ? armas.map((i) => <CardArma key={i.id} id={String(i.id)} />) : <p className="mut peq">Nenhuma arma em mãos. Equipe uma em Preparar, na parte de Equipamento.</p>}
          <CardArma id="des" />
        </div>
      </Painel>
      <UsarAgora />
    </>
  );
}
