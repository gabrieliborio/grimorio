"use client";

import type { ReactNode } from "react";
import { D, M, R, type Personagem } from "@/lib/rpg";
import { acoes, bonusValido, itemPorId, slotSmite } from "./acoes";
import { BtnRegra, Chip, type Check, Ix } from "./bits";
import { Ico } from "./icons";
import { useStore } from "./store";
import { CardMorte } from "./tela-ficha";
import { MagiaLinha } from "./tela-magias";

const sn = R.sinal;

export const usoRestante = (c: Personagem, k: string) => (k === "cura" ? R.poco(c) - (c.usos.cura ?? 0) : R.usosMax(c, k) - (c.usos[k] || 0));
const chkUso = (c: Personagem, k: string, tipo: "acao" | "bonus" | "reacao"): Check => (usoRestante(c, k) <= 0 ? { ok: false, msg: "Sem usos (veja na aba Habilidades quando voltam)." } : R.verificar(c, tipo));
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

function CardAtaque({ id }: { id: string }) {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const it = itemPorId(c, id), W = it ? R.arma(it.ref) : null, nome = it ? it.nome : "Ataque desarmado";
  const ap = R.ataquePartes(c, it, { mag: ui.mag }), dp = R.danoPartes(c, it, { mag: ui.mag, marcado: ui.alvo.marcado });
  const fixo = dp.fixos.reduce((t, f) => t + Number(f[1]), 0);
  const dano = dp.dados.map((d) => d.dado + (d.tipo !== dp.tipo ? " " + d.tipo : "")).join(" + ") + (dp.fixos.length ? (dp.dados.length ? " " : "") + (fixo >= 0 && dp.dados.length ? "+ " + fixo : String(fixo)) : "");
  const md = R.modoAtaque(c, it, ui.manual || 0, { voto: c.voto && ui.alvo.voto });
  const corpo = !W || W.c;
  const bon = c.emCombate && c.turno.atqBonus && !c.turno.atqBonus.feito ? bonusValido(c, c.turno.atqBonus.tipo, it) : null;
  const origens: ("acao" | "bonus" | "reacao")[] = ["acao", ...(bon ? (["bonus"] as const) : []), ...(c.emCombate && corpo ? (["reacao"] as const) : [])];
  const rot = { acao: atqLabel(c), bonus: "Ataque bônus", reacao: "Ataque com reação" };
  const chk = (o: string): Check => (o === "bonus" && bon && !bon.ok ? (bon as Check) : R.podeAtacar(c, o));
  // um destaque por tela: só a arma principal fica em destaque, e só quando não há um ataque esperando resultado ou dano
  const principal = (c.inv.find((i) => i.tipo === "arma" && i.eq) ?? { id: "des" }).id;
  const notas = ap.notas.concat(dp.notas);
  return (
    <div className="item col">
      <div>
        <b>{nome}</b>{" "}
        <button type="button" className="chip" onClick={() => s.abrirModal(`atq:${id}`)}>Ataque {sn(ap.total)} <Ico n="info" /></button>{" "}
        <button type="button" className="chip" onClick={() => s.abrirModal(`dano:${id}`)}>Dano {dano} {dp.tipo} <Ico n="info" /></button>{" "}
        {md.modo > 0 ? <Chip c="ok">com vantagem</Chip> : md.modo < 0 ? <Chip c="mal">com desvantagem</Chip> : null}
        {(md.vant.length > 0 || md.desv.length > 0) && (
          <div className="peq mut">
            {md.vant.length ? `Vantagem: ${md.vant.join(", ")}. ` : ""}{md.desv.length ? `Desvantagem: ${md.desv.join(", ")}.` : ""}{md.vant.length && md.desv.length ? " Elas se anulam: rolagem normal." : ""} <Ix k="vant" />
          </div>
        )}
        {notas.length > 0 && <div className="peq mut">{notas.join(" · ")}</div>}
        {W && W.vers && it && (
          <button type="button" className="btn peq" onClick={() => A.duasMaos(id)}><Ico n="loop" /> {it.duasMaos ? "usando 2 mãos" : "usando 1 mão"} (trocar)</button>
        )}
      </div>
      <div className="linha">
        {origens.map((o) => (
          <BtnRegra key={o} label={rot[o]} onClick={() => A.atq(id, o)} check={chk(o)} cls={o !== "acao" ? "peq" : id === String(principal) && !passoPendente(c) ? "p" : ""} />
        ))}
      </div>
      <details className="peq">
        <summary>Rolei o d20 na mesa</summary>
        <div style={{ marginTop: 6 }}>
          {origens.map((o, i) => (
            <span key={o}>
              {i > 0 && <br />}
              <span className="mut">{{ acao: "Ação", reacao: "Reação", bonus: "Bônus" }[o]}:</span>{" "}
              <BtnRegra label="Acertei" onClick={() => A.atqMesa(id, o, "hit")} check={chk(o)} cls="peq" />
              <BtnRegra label="Crítico (20)" onClick={() => A.atqMesa(id, o, "crit")} check={chk(o)} cls="peq" />
              <BtnRegra label="Errei" onClick={() => A.atqMesa(id, o, "miss")} check={chk(o)} cls="peq" />
            </span>
          ))}
        </div>
      </details>
    </div>
  );
}

function CardUltimo() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const u = c.turno.ultimo;
  if (!u) return null;
  const it = itemPorId(c, String(u.id)), nome = it ? it.nome : "Ataque desarmado";
  const max = R.espacosMax(c), livres = max.map((m, i) => m - (c.espacosUsados[i] ?? 0));
  const slot = slotSmite(c, ui.smiteSlot); // espaço escolhido (ou o menor livre)
  const ps = R.podeSmite(c), n = slot ? R.smiteDados(slot, ui.mau) * (u.crit ? 2 : 1) : 0;
  return (
    <div className="card info">
      <h3>
        Último ataque: {nome} {u.crit ? <Chip c="ok">Crítico</Chip> : null}
        {u.acertou === false ? <Chip c="mal">errou</Chip> : u.acertou ? <Chip c="ok">acertou</Chip> : null}
      </h3>
      {u.acertou === null && (
        <>
          <p>O total alcançou a CA do alvo? (O Mestre confirma.) <Ix k="ca" /></p>
          <div className="linha">
            <button type="button" className="btn p" onClick={() => A.resultado(true)}>Acertou</button>
            <button type="button" className="btn" onClick={() => A.resultado(false)}>Errou</button>
          </div>
        </>
      )}
      {u.acertou && (
        <>
          <div className="linha">
            <BtnRegra label={u.crit ? "Rolar dano (crítico: dados em dobro)" : "Rolar dano"} onClick={A.dmg} check={R.podeDano(c)} cls="p" /> <Ix k={`dano:${u.id}`} /> {u.crit ? <Ix k="crit" /> : null}
          </div>
          {c.nivel >= 2 && (
            <>
              <div className="sec"><Ico n="flame" /> Destruição Divina <Ix k="smite" /></div>
              {ps.ok ? (
                <>
                  <div className="linha">
                    Espaço:{" "}
                    {max.map((_, i) => (
                      <button key={i} type="button" className={`btn peq ${slot === i + 1 ? "c-petroleo" : ""}`} aria-pressed={slot === i + 1} disabled={!livres[i]} onClick={() => s.atualizarUi({ smiteSlot: i + 1 })}>
                        {i + 1}° ({livres[i]} livre{livres[i] === 1 ? "" : "s"})
                      </button>
                    ))}
                  </div>
                  <div className="linha" style={{ marginTop: 6 }}>
                    <button type="button" className={`btn ${R.podeDano(c).ok ? "" : "p"}`} onClick={A.smite}>Usar Destruição Divina ({n}d8 radiante)</button>
                  </div>
                </>
              ) : (
                <div className="motivo"><Ico n="lock" /> {ps.msg}</div>
              )}
            </>
          )}
          {R.tem(c, "mag") && c.emCombate && !c.turno.derrubou && (
            <div style={{ marginTop: 6 }}>
              <button type="button" className="btn peq" onClick={A.derrubou}>Derrubei o alvo a 0 PV</button> <span className="peq mut">(libera o ataque bônus do Mestre de Armas Grandes)</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface Op { n: string; d?: ReactNode; x?: string; fraco?: boolean; extra?: ReactNode; b?: ReactNode; off?: boolean }

function OpItem({ o }: { o: Op }) {
  return (
    <div className={`item ${o.off ? "off" : ""}`}>
      <div>
        <b>{o.n}</b> {o.x ? <Ix k={o.x} /> : null}
        <div className={`peq ${o.fraco ? "mut" : ""}`}>{o.d}</div>
        {o.extra}
      </div>
      <div className="linha" style={{ justifyContent: "flex-end" }}>{o.b}</div>
    </div>
  );
}

function CuraMaos({ pode1, pode5 }: { pode1: Check; pode5: Check }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  return (
    <div className="linha" style={{ marginTop: 6 }}>
      <input type="number" min={1} max={usoRestante(c, "cura")} placeholder="pontos" value={s.ui.curaPts} onChange={(e) => s.atualizarUi({ curaPts: e.target.value })} aria-label="Pontos de Cura pelas Mãos" />
      <BtnRegra label="Curar outra criatura" onClick={() => A.curaMaos("outro")} check={pode1} cls="peq" />
      <BtnRegra label="Curar a mim" onClick={() => A.curaMaos("eu")} check={pode1} cls="peq" />
      <BtnRegra label="Remover doença/veneno (5)" onClick={() => A.curaMaos("limpar")} check={pode5} cls="peq" />
    </div>
  );
}
export { CuraMaos };

function opcoesAgora(s: ReturnType<typeof useStore>) {
  const A = acoes(s), c = s.C!;
  const o: Record<"acao" | "bonus" | "reacao" | "livre", Op[]> = { acao: [], bonus: [], reacao: [], livre: [] };
  const prep = [...R.magiasJuramento(c), ...c.preparadas].map((n) => R.magia(n)).filter((m): m is NonNullable<typeof m> => !!m);
  o.acao.push({ n: "Atacar", d: `${R.ataques(c)} ataque(s) por ação. Use os botões dos cartões de arma acima.`, x: "ataques" });
  const magAcao = prep.filter((m) => m.t === "ação");
  if (magAcao.length) o.acao.push({ n: "Conjurar uma magia", d: "Gasta a ação e um espaço de magia.", x: "espacos", extra: <details><summary>{magAcao.length} magia(s) preparada(s)</summary>{magAcao.map((m) => <MagiaLinha key={m.n} m={m} />)}</details> });
  o.acao.push({ n: "Cura pelas Mãos", x: "poco", d: <>Poço: <b>{usoRestante(c, "cura")}</b>/{R.poco(c)} pontos. Toque uma criatura (não funciona em mortos-vivos e constructos).</>, extra: <CuraMaos pode1={chkCura(c, 1)} pode5={chkCura(c, 5)} /> });
  o.acao.push({ n: "Sentido Divino", x: "sentido", d: `Detecta celestiais, corruptores e mortos-vivos a 18 m. Usos: ${usoRestante(c, "sentido")}.`, b: <BtnRegra label="Usar" onClick={() => A.usar("sentido", "acao")} check={chkUso(c, "sentido", "acao")} cls="peq" /> });
  if (c.nivel >= 3) {
    R.caracteristicas(c).filter((f) => /^Canalizar:/.test(f.nome)).forEach((f) => {
      const tipo = f.tipo === "bonus" ? "bonus" : "acao";
      (tipo === "bonus" ? o.bonus : o.acao).push({ n: f.nome, x: f.id === "arma-sag" ? "armaSag" : f.id === "voto" ? "voto" : "canalizar", d: <>{f.desc} <b>Usos de Canalizar: {usoRestante(c, "canalizar")}.</b></>, b: <BtnRegra label="Usar" onClick={() => A.usar("canalizar", tipo, f.id)} check={chkUso(c, "canalizar", tipo)} cls="peq" /> });
    });
  }
  if (c.nivel >= 14) o.acao.push({ n: "Toque Purificador", x: "toque", d: `Encerra uma magia sobre um alvo tocado. Usos: ${usoRestante(c, "toque")}.`, b: <BtnRegra label="Usar" onClick={() => A.usar("toque", "acao")} check={chkUso(c, "toque", "acao")} cls="peq" /> });
  if (c.nivel >= 20 && c.juramento) {
    const f = D.juramentos[c.juramento]!.feats.find((x) => x.nv === 20)!;
    o.acao.push({ n: f.nome, d: f.desc, b: <BtnRegra label="Usar" onClick={() => A.usar("capstone", "acao")} check={chkUso(c, "capstone", "acao")} cls="peq" /> });
  }
  const gen: [string, string, string][] = [
    ["disparada", "Disparada", "Ganha mais um deslocamento inteiro neste turno."], ["desengajar", "Desengajar", "Seu movimento não provoca ataques de oportunidade neste turno."],
    ["esquivar", "Esquivar", "Até seu próximo turno: ataques contra você com desvantagem (se você vir o atacante) e vantagem em TR de Destreza."],
    ["ajudar", "Ajudar", "Um aliado ganha vantagem no próximo teste, ou no próximo ataque contra um alvo a até 1,5 m de você."], ["esconder", "Esconder", "Teste de Furtividade (desvantagem com a maioria das armaduras pesadas)."],
    ["procurar", "Procurar", "Teste de Percepção ou Investigação."], ["objeto", "Usar um objeto", "Beber poção, segundo objeto do turno, alavanca…"], ["preparar", "Preparar", "Escolha um gatilho; quando acontecer, você age com a reação."],
  ];
  gen.forEach(([id, n, d]) => o.acao.push({ n, d, fraco: true, b: <BtnRegra label="Fazer" onClick={() => A.generica(id)} check={R.verificar(c, "acao")} cls="peq" /> }));
  o.acao.push({
    n: "Agarrar / Empurrar", d: "Substitui UM dos ataques da ação Atacar. Teste de Atletismo contra Atletismo ou Acrobacia do alvo (até 1 tamanho maior que você).", fraco: true,
    b: <><BtnRegra label="Agarrar" onClick={() => A.manobra("agarrar")} check={R.podeAtacar(c, "acao")} cls="peq" /><BtnRegra label="Empurrar" onClick={() => A.manobra("empurrar")} check={R.podeAtacar(c, "acao")} cls="peq" /></>,
  });
  const magBonus = prep.filter((m) => m.t === "ação bônus");
  if (magBonus.length) o.bonus.push({ n: "Conjurar uma magia (ação bônus)", x: "bonus", d: "Regra: no turno em que fizer isso, você não conjura outra magia.", extra: <details><summary>{magBonus.length} magia(s)</summary>{magBonus.map((m) => <MagiaLinha key={m.n} m={m} />)}</details> });
  R.opcoesAtaqueBonus(c).forEach((x) => {
    const ja = c.turno.atqBonus && c.turno.atqBonus.tipo === x.tipo;
    o.bonus.push({ n: x.nome, d: ja ? 'Liberado: use o botão "Ataque bônus" no cartão da arma.' : x.req, b: ja ? null : <BtnRegra label="Liberar" onClick={() => A.atqBonus(x.tipo)} check={x.ok ? R.verificar(c, "bonus") : { ok: false, msg: x.req }} cls="peq" /> });
  });
  const talB: Record<string, () => Check> = {
    "mestre-escudo": () => (c.turno.atacou ? R.verificar(c, "bonus") : { ok: false, msg: "Só depois de usar a ação Atacar neste turno." }),
    investida: () => (c.turno.disparada ? R.verificar(c, "bonus") : { ok: false, msg: "Só depois de usar a ação Disparada." }),
    "esp-briga": () => R.verificar(c, "bonus"), "esp-besta": () => R.verificar(c, "bonus"),
  };
  c.talentos.filter((id) => talB[id]).forEach((id) => {
    const t = D.talentos.find((x) => x.id === id)!;
    o.bonus.push({ n: t.nome, d: t.desc, b: <BtnRegra label="Usar" onClick={() => A.talentoUso(id + ":bonus")} check={talB[id]!()} cls="peq" /> });
  });
  o.reacao.push({ n: "Ataque de oportunidade", x: "reacao", d: 'Um inimigo que você vê sai do seu alcance: faça um ataque corpo a corpo. Use "Ataque com reação" no cartão da arma. Aceita Destruição Divina.' });
  if (c.estilo === "protecao") o.reacao.push({ n: "Proteção (estilo)", d: "Um inimigo ataca um aliado a até 1,5 m de você: o ataque tem desvantagem.", b: <BtnRegra label="Usar" onClick={() => A.reacaoUso()} check={R.equipados(c, "escudo").length ? R.verificar(c, "reacao") : { ok: false, msg: "Precisa estar com escudo." }} cls="peq" /> });
  if (c.juramento) D.juramentos[c.juramento]!.feats.filter((f) => f.nv <= c.nivel && f.tipo === "reacao" && f.id !== "sentinela").forEach((f) => o.reacao.push({ n: f.nome, d: f.desc }));
  ["sentinela", "conj-guerra", "matador", "haste"].filter((id) => R.tem(c, id)).forEach((id) => { const t = D.talentos.find((x) => x.id === id)!; o.reacao.push({ n: t.nome, d: t.desc + ' Use "Ataque com reação" no cartão da arma.' }); });
  ["mestre-escudo", "duelista-def"].filter((id) => R.tem(c, id)).forEach((id) => { const t = D.talentos.find((x) => x.id === id)!; o.reacao.push({ n: t.nome, d: t.desc, b: <BtnRegra label="Usar" onClick={() => A.talentoUso(id + ":reacao")} check={R.verificar(c, "reacao")} cls="peq" /> }); });
  o.livre.push({ n: "Destruição Divina", x: "smite", d: c.nivel < 2 ? "Chega no nível 2." : 'Depois de acertar um ataque corpo a corpo com arma, aparece no cartão "Último ataque".', off: c.nivel < 2 });
  o.livre.push({ n: "Interagir com 1 objeto", x: "objeto", d: "Sacar ou guardar uma arma, abrir uma porta… (uma vez por turno, de graça).", b: c.emCombate ? <BtnRegra label="Usar" onClick={A.objetoGratis} check={c.turno.objeto ? { ok: false, msg: "Já usada neste turno. Outra interação custa a ação Usar um Objeto." } : { ok: true }} cls="peq" /> : null });
  if (c.juramento === "ancioes" && c.nivel >= 15) o.livre.push({ n: "Sentinela Imortal", d: "Quando cair a 0 PV sem morrer, fique com 1 PV. 1×/descanso longo.", b: <BtnRegra label="Usar" onClick={A.sentinela} check={usoRestante(c, "sentinela") <= 0 ? { ok: false, msg: "Já usado (volta no descanso longo)." } : c.pvAtual !== 0 ? { ok: false, msg: "Só quando você cai a 0 PV." } : { ok: true }} cls="peq" /> });
  return o;
}

export function TelaCombate() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const t = c.turno;
  const o = opcoesAgora(s);
  const conc = c.concentracao ? R.magia(c.concentracao) : null;
  const temMag = R.tem(c, "mag") && R.equipados(c, "arma").some((i) => { const W = R.arma(i.ref); return W && W.pes && W.c; });
  const armas = R.equipados(c, "arma");
  const usado = (k: "acao" | "bonus" | "reacao") => (c.emCombate && t[k] ? <> — <span className="mal">já usada</span></> : null);
  const smMag = c.smitePend ? R.magia(c.smitePend.n) : null;
  const max = R.movMax(c), mult = 1 + (c.condicoes.includes("Caído") ? 1 : 0) + (ui.dificil ? 1 : 0);
  const notasMov = R.deslocPartes(c).notas;
  return (
    <>
      {!c.emCombate ? (
        <div className="card info">
          <h3>Fora de combate <Ix k="combate" /></h3>
          <p className="peq">Quando a luta começar, toque em <b>Iniciar combate</b>. O app rola sua iniciativa e passa a controlar as regras do turno (1 ação, 1 ação bônus, movimento, 1 reação, quantos ataques você tem).</p>
          <button type="button" className="btn p" onClick={A.iniciarCombate}><Ico n="sword" /> Iniciar combate</button>
        </div>
      ) : (
        <div className="card">
          <div className="linha" style={{ justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}><Ico n="sword" /> Rodada {c.rodada} — seu turno</h3>
            <span className="linha">
              <button type="button" className={`btn ${t.acao && !passoPendente(c) ? "p" : ""}`} onClick={A.novoTurno}>Próximo turno</button>
              <button type="button" className="btn peq" onClick={A.encerrarCombate}>Encerrar combate</button>
            </span>
          </div>
          <div className="linha" style={{ marginTop: 8 }}>
            {([["acao", "Ação"], ["bonus", "Ação bônus"], ["reacao", "Reação"]] as const).map(([k, n]) => (
              <span key={k} className="tog-g">
                <button type="button" className={`tog ${t[k] ? "usado" : "livre"}`} title="toque para corrigir" onClick={() => A.tt(k)}>{n}{t[k] ? <> <Ico n="check" /></> : null}</button>
                <Ix k={k} />
              </span>
            ))}
          </div>
          <div className="peq mut">Verde = disponível; afundado e riscado = já usado. O app marca sozinho ao usar; toque para corrigir se algo aconteceu fora do app.</div>
          <div className="sec">Movimento <Ix k="mov" /></div>
          <div className="barra c-oliva"><i style={{ width: `${max ? Math.min(100, (t.mov / max) * 100) : 100}%` }} /></div>
          <div className="linha">
            <span><b>{t.mov}</b> de {max} m usados{t.disparada ? " (com Disparada)" : ""}</span>
            {[1.5, 3, 4.5].map((m) => (
              <BtnRegra key={m} label={`+${m} m`} onClick={() => A.mover(m)} check={max - t.mov >= m * mult ? { ok: true } : { ok: false, msg: max ? `Andar ${m} m custaria ${m * mult} m.` : "Deslocamento 0." }} cls="peq" />
            ))}
            <button type="button" className="btn peq" onClick={A.moverDesfaz} disabled={!t.mov}>Desfazer</button>
            <label className="peq"><input type="checkbox" checked={ui.dificil} onChange={(e) => s.atualizarUi({ dificil: e.target.checked })} /> terreno difícil (custa o dobro)</label>
            {c.condicoes.includes("Caído") && <BtnRegra label={`Levantar (${R.desloc(c) / 2} m)`} onClick={A.levantar} check={R.desloc(c) && max - t.mov >= R.desloc(c) / 2 ? { ok: true } : { ok: false, msg: "Levantar custa metade do deslocamento." }} cls="peq" />}
          </div>
          {(notasMov.length > 0 || c.condicoes.includes("Caído")) && (
            <div className="motivo"><Ico n="lock" /> {notasMov.join(" ")}{c.condicoes.includes("Caído") ? " Caído: você só rasteja (cada metro custa o dobro) até se levantar." : ""}</div>
          )}
        </div>
      )}
      {R.incapacitado(c) && <div className="card aviso"><b><Ico n="lock" /> {R.motivoIncap(c)}</b> Ações, ações bônus e reações estão bloqueadas.</div>}
      {c.pvAtual === 0 && !R.morto(c) && <CardMorte />}
      {c.armaSag && <div className="card magia"><Ico n="spark" /> <b>Arma Sagrada ativa</b>{c.armaSagFim ? ` até a rodada ${c.armaSagFim}` : ""}: + Carisma nos ataques <Ix k="armaSag" /> <button type="button" className="btn peq" onClick={A.armaSagFim}>Encerrar</button></div>}
      {c.voto && <div className="card magia"><Ico n="target" /> <b>Voto de Inimizade ativo</b> <Ix k="voto" /> <button type="button" className="btn peq" onClick={A.votoFim}>Encerrar</button></div>}
      {c.smitePend && smMag && <div className="card magia"><Ico n="flame" /> <b>{c.smitePend.n}</b> pronta: ativa no próximo acerto {smMag.smite!.alvo === "corpo" ? "corpo a corpo" : "com arma"}. <Ix k={`magia:${M.indexOf(smMag)}`} /></div>}

      <h2>Atacar</h2>
      <div className="card">
        <div className="linha peq">
          {c.nivel >= 2 && <label><input type="checkbox" checked={ui.mau} onChange={(e) => s.atualizarUi({ mau: e.target.checked })} /> Alvo é corruptor ou morto-vivo</label>}
          {conc && conc.porAcerto && conc.porAcerto.soAlvo && <label><input type="checkbox" checked={ui.alvo.marcado} onChange={(e) => s.atualizarUi({ alvo: { ...ui.alvo, marcado: e.target.checked } })} /> Alvo marcado (Marca do Caçador)</label>}
          {c.voto && <label><input type="checkbox" checked={ui.alvo.voto} onChange={(e) => s.atualizarUi({ alvo: { ...ui.alvo, voto: e.target.checked } })} /> Alvo do Voto de Inimizade</label>}
          {temMag && <label><input type="checkbox" checked={ui.mag} onChange={(e) => s.atualizarUi({ mag: e.target.checked })} /> Usar −5 no ataque / +10 no dano (arma pesada)</label>}
          <label>
            O Mestre deu:{" "}
            <select value={ui.manual} onChange={(e) => s.atualizarUi({ manual: +e.target.value })}>
              <option value={0}>nada especial</option><option value={1}>vantagem</option><option value={-1}>desvantagem</option>
            </select>
          </label>{" "}
          <Ix k="vant" />
        </div>
        {armas.length ? armas.map((i) => <CardAtaque key={i.id} id={String(i.id)} />) : <p className="mut">Nenhuma arma em mãos. Equipe uma na aba Inventário.</p>}
        <CardAtaque id="des" />
      </div>
      <CardUltimo />

      <h2>O que posso fazer agora</h2>
      <div className="card"><div className="sec" style={{ marginTop: 0 }}>Ação{usado("acao")} <Ix k="acao" /></div>{o.acao.map((x) => <OpItem key={x.n} o={x} />)}</div>
      <div className="card">
        <div className="sec" style={{ marginTop: 0 }}>Ação bônus{usado("bonus")} <Ix k="bonus" /></div>
        {o.bonus.length ? o.bonus.map((x) => <OpItem key={x.n} o={x} />) : <p className="mut peq">Você ainda não tem nenhuma. Ações bônus do paladino vêm de magias (a partir do nível 2), do Voto de Inimizade e de talentos.</p>}
      </div>
      <div className="card"><div className="sec" style={{ marginTop: 0 }}>Reação{usado("reacao")} <Ix k="reacao" /></div>{o.reacao.map((x) => <OpItem key={x.n} o={x} />)}</div>
      <div className="card"><div className="sec" style={{ marginTop: 0 }}>Grátis</div>{o.livre.map((x) => <OpItem key={x.n} o={x} />)}</div>

      <h2>Rolar dados</h2>
      <div className="card linha">
        <input type="text" placeholder="ex.: 2d6+3" value={ui.rolEx} onChange={(e) => s.atualizarUi({ rolEx: e.target.value })} onKeyDown={(e) => e.key === "Enter" && A.rolar()} aria-label="Expressão de dados" />
        <button type="button" className="btn p" onClick={A.rolar}>Rolar</button>
        <span className="peq mut">Aceita 1d20+5, 2d8+3, 4d6...</span>
      </div>
    </>
  );
}
