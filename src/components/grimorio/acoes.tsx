"use client";

import { Fragment, type ReactNode } from "react";
import { D, Ini, M, R, migrar, type Attr, type EscolhasNivel, type Item, type NovoPersonagem, type Personagem } from "@/lib/rpg";
import { Ico } from "./icons";
import { Ix } from "./bits";
import { criaDef, type Aba, type Store } from "./store";

const sn = R.sinal;

/** Quebra uma lista de nós com <br> entre eles. */
function linhas(nodes: ReactNode[]) {
  return nodes.map((n, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {n}
    </Fragment>
  ));
}

export function podeTrocar(c: Personagem) {
  return c.trocaLiberada && !c.emCombate;
}

/** Espaço da Destruição Divina: o escolhido, se ainda estiver livre; senão o menor espaço livre. */
export function slotSmite(c: Personagem, atual: number) {
  const livres = R.espacosMax(c).map((m, i) => m - (c.espacosUsados[i] ?? 0));
  return atual && livres[atual - 1] ? atual : livres.findIndex((x) => x > 0) + 1;
}

export const itemPorId = (c: Personagem, id: string): Item | null => (id === "des" ? null : (c.inv.find((i) => i.id === +id) ?? null));

/** Bônus de ataque extra (ataque bônus liberado por talento ou duas armas) é válido para esta arma? */
export function bonusValido(c: Personagem, tipo: string | null | undefined, it: Item | null) {
  const W = it ? R.arma(it.ref) : null;
  if (tipo === "haste") return W && ["Glaive", "Alabarda", "Bordão"].includes(W.n) ? { ok: true } : { ok: false, msg: "Só com glaive, alabarda ou bordão." };
  if (tipo === "duas") return W && W.c && (W.leve || R.tem(c, "ambidestro")) && !c.turno.armasUsadas.includes(it!.ref) ? { ok: true } : { ok: false, msg: "Precisa ser a outra arma leve, na outra mão." };
  if (tipo === "mag") return !W || W.c ? { ok: true } : { ok: false, msg: "Precisa ser um ataque corpo a corpo." };
  return { ok: false, msg: "Sem ataque bônus." };
}

const cache = new WeakMap<Store, ReturnType<typeof criar>>();
/** Ações do app para um store (mesma instância a cada chamada). */
export function acoes(s: Store) {
  let a = cache.get(s);
  if (!a) {
    a = criar(s);
    cache.set(s, a);
  }
  return a;
}

function criar(s: Store) {
  const ui = s.ui;
  // personagem sempre presente nas ações (as telas só aparecem com personagem)
  const C = () => s.C!;
  const bloq = (r: { msg?: string }) => s.bloq(r);
  const fim = () => s.fim();
  const toast = (n: ReactNode, cor?: string, ic?: string, desfazer?: () => void) => s.toast(n, cor, ic, desfazer);

  /** guarda os PV (e o que o dano mexe) para o Desfazer; devolve o botão do aviso */
  function guardarPv() {
    const c = C();
    ui.pvAntes = { pvAtual: c.pvAtual, pvTemp: c.pvTemp, morte: { ...c.morte }, concentracao: c.concentracao, concFim: c.concFim, cdConc: ui.cdConc };
    const antes = ui.pvAntes;
    return () => {
      const c2 = C();
      c2.pvAtual = antes.pvAtual; c2.pvTemp = antes.pvTemp; c2.morte = { ...antes.morte }; c2.concentracao = antes.concentracao; c2.concFim = antes.concFim; ui.cdConc = antes.cdConc;
      toast(<>Desfeito. PV: <b>{c2.pvAtual}</b>/{R.maxPV(c2)}{c2.pvTemp ? ` (+${c2.pvTemp} temp.)` : ""}.</>, "petroleo", "loop");
      fim();
    };
  }

  /** seu turno começa: ação, ação bônus, movimento e reação voltam (e as durações andam) */
  function comecarMeuTurno() {
    const c = C(), msgs = R.novoTurno(c);
    ui.cdConc = 0;
    toast(<><Ico n="loop" /> Sua vez{c.iniciativa ? ` (rodada ${c.iniciativa.rodada})` : ""}: ação, ação bônus, movimento e reação estão disponíveis de novo.{msgs.length ? <><br />{linhas(msgs)}</> : null}</>);
  }
  /** a vez passou (terminou, caiu ou saiu da lista): se chegou a você, prepara o seu turno */
  function chegouAVez(r: ReturnType<typeof Ini.passarVez> | null) {
    if (!r?.minha) return;
    if (!r.primeira) comecarMeuTurno();
    else {
      // o app deixa atacar antes da sua vez (reação, ou o Mestre pediu): ao chegar, o turno volta zerado, sem contar uma rodada nova
      C().turno = R.turnoVazio();
      toast(<><Ico n="sword" /> Sua vez! Seu turno já está pronto: ação, ação bônus, movimento e reação livres.</>);
    }
  }

  /** verifica a regra do ataque bônus e consome o ataque (ação, bônus ou reação) */
  function comecarAtaque(id: string, origem: string) {
    const c = C(), it = itemPorId(c, id);
    if (origem === "bonus") {
      const v = bonusValido(c, c.turno.atqBonus ? c.turno.atqBonus.tipo : null, it);
      if (!v.ok) {
        bloq(v);
        return null;
      }
    }
    const r = R.iniciarAtaque(c, origem, it);
    if (!r.ok) {
      bloq(r);
      return null;
    }
    return { it, bonusTipo: origem === "bonus" ? c.turno.atqBonus!.tipo : null };
  }

  const A = {
    // ---------- navegação e tema ----------
    aba(k: Aba) {
      ui.aba = k;
      s.render();
      window.scrollTo(0, 0);
    },
    fecharToast() {
      s.toastAberto = false;
      s.render();
    },

    // ---------- PV ----------
    dano() {
      const c = C(), n = parseInt(ui.pvN, 10);
      if (!(n > 0)) return toast("Digite quanto dano você recebeu.", "lacre", "x");
      const desfazer = guardarPv();
      const antes = c.pvAtual, r = R.dano(c, n);
      const m: ReactNode[] = [<>Você recebeu <b>{n}</b> de dano. PV: {antes} → <b>{c.pvAtual}</b>.</>];
      if (r.cdConc) {
        ui.cdConc = r.cdConc;
        ui.ultDano = r.sofrido;
        m.push(<><Ico n="eye" /> Você está concentrado em <b>{c.concentracao}</b>: faça um teste de resistência de Constituição <b>CD {r.cdConc}</b> (10 ou metade do dano, o maior). <Ix k="conc" /></>);
      }
      if (r.perdeuConc) m.push(<>Ao cair inconsciente você perdeu a concentração em {r.perdeuConc}.</>);
      if (r.mortoInstantaneo) m.push(<><Ico n="skull" /> Dano maciço: o dano que passou de 0 PV é igual ou maior que seus PV máximos. Pela regra, você morre na hora (fale com o Mestre).</>);
      else if (r.caiu) m.push(<><Ico n="alert" /> Você caiu a 0 PV! Fica inconsciente e faz testes contra a morte. <Ix k="morte" /></>);
      if (r.falhaMorte) m.push(<><Ico n="alert" /> Sofrer dano a 0 PV conta como uma falha no teste contra a morte (duas, se foi crítico).</>);
      if (r.mortoInstantaneo) c.morte.f = 3;
      toast(linhas(m), "lacre", "heart", desfazer);
      ui.pvN = "";
      fim();
    },
    cura() {
      const c = C(), n = parseInt(ui.pvN, 10);
      if (!(n > 0)) return toast("Digite quantos PV foram curados.", "lacre", "x");
      if (R.morto(c)) return bloq({ msg: "Personagem morto não pode ser curado. Só magias como Revivificar." });
      const desfazer = guardarPv(), antes = c.pvAtual;
      R.cura(c, n);
      toast(<>Você recuperou {c.pvAtual - antes} PV. Agora: <b>{c.pvAtual}</b>/{R.maxPV(c)}{c.pvAtual - antes < n ? " (não passa do máximo)" : ""}.</>, "musgo", "heart", desfazer);
      ui.pvN = "";
      fim();
    },
    temp() {
      const c = C(), n = parseInt(ui.pvN, 10);
      if (!(n > 0)) return toast("Digite quantos PV temporários você ganhou.", "lacre", "x");
      const desfazer = guardarPv(), antes = c.pvTemp;
      c.pvTemp = Math.max(c.pvTemp, n);
      toast(<>PV temporários: {c.pvTemp}. {n < antes ? "Você já tinha mais, então ficou com o maior (eles não se somam)." : ""} <Ix k="temp" /></>, "petroleo", "shield", desfazer);
      ui.pvN = "";
      fim();
    },
    pararConc() {
      R.encerrarConc(C());
      ui.cdConc = 0;
      fim();
    },
    trConc() {
      const c = C(), b = R.salva(c, "con"), d = R.d20(b), cd = ui.cdConc || 10;
      toast(<><Ico n="eye" /> Teste de Constituição: d20 [{d.nat}] {sn(b)} = <b>{d.total}</b> contra CD {cd}: {d.total >= cd ? <><b>manteve</b> a concentração</> : <><b>perdeu</b> a concentração</>}.</>);
      if (d.total < cd) R.encerrarConc(c);
      ui.cdConc = 0;
      fim();
    },
    /** sem número: o app rola; com número: o d20 que saiu na mesa */
    morte(mesa?: number) {
      if (mesa !== undefined && !(Number.isInteger(mesa) && mesa >= 1 && mesa <= 20)) return toast("Digite o número que saiu no d20 (de 1 a 20).", "lacre", "x");
      const c = C(), r = R.testeMorte(c, mesa ? () => (mesa - 0.5) / 20 : undefined);
      if (!r.ok) return bloq(r);
      const t = { vinte: <>→ <b>20 natural!</b> Você volta com 1 PV.</>, um: <>→ <b>1 natural</b>: conta duas falhas.</>, sucesso: <>→ sucesso (10 ou mais).</>, falha: <>→ falha (9 ou menos).</> }[r.res as "vinte" | "um" | "sucesso" | "falha"];
      const m: ReactNode[] = [<><Ico n="skull" /> Teste contra a morte: d20 [{r.d}] {t}</>];
      if (c.morte.s >= 3) m.push(<><Ico n="check" /> Três sucessos: você está <b>estável</b> (inconsciente, mas não morre). Recupera 1 PV em 1d4 horas.</>);
      if (R.morto(c)) m.push(<><Ico n="skull" /> Três falhas: você <b>morreu</b>. Revivificar funciona até 1 minuto depois (diamante de 300 po).</>);
      toast(linhas(m));
      fim();
    },
    cond(nome: string) {
      const c = C(), i = c.condicoes.indexOf(nome);
      if (i >= 0) c.condicoes.splice(i, 1);
      else {
        c.condicoes.push(nome);
        if (R.INCAP.includes(nome) && c.concentracao) {
          toast(`${nome}: você fica incapacitado e perde a concentração em ${c.concentracao}.`);
          R.encerrarConc(c);
        }
      }
      fim();
    },
    exaustao(d: number) {
      const c = C();
      c.exaustao = Math.max(0, Math.min(6, c.exaustao + d));
      if (c.exaustao >= 6) {
        c.morte.f = 3;
        toast(<><Ico n="skull" /> Exaustão nível 6: morte.</>);
      }
      fim();
    },
    xp(v: string) {
      C().xp = Math.max(0, parseInt(v, 10) || 0);
      fim();
    },
    nome(v: string) {
      const c = C();
      c.nome = v.trim() || c.nome;
      fim();
    },
    inspiracao() {
      const c = C();
      c.inspiracao = !c.inspiracao;
      toast(c.inspiracao ? "Inspiração recebida: gaste para ter vantagem numa rolagem." : "Inspiração gasta.", "mostarda", "star");
      fim();
    },
    notas(v: string) {
      const c = C();
      if ((c.notas ?? "") === v) return;
      c.notas = v;
      fim();
    },
    rolar() {
      const ex = ui.rolEx.trim();
      if (!/\d/.test(ex)) return toast("Escreva uma rolagem, por exemplo 2d6+3");
      const r = R.rolar(ex);
      toast(<><Ico n="dice" /> {ex}: {r.partes.map((p, i) => (p.tipo === "dado" ? `${p.txt} [${p.rolls!.join(", ")}]` : p.txt) + (i < r.partes.length - 1 ? " " : ""))} = <b className="dado">{r.total}</b></>);
    },

    // ---------- combate: turno ----------
    iniciarCombate() {
      const c = C();
      R.iniciarCombate(c);
      const ip = R.iniPartes(c), d = R.d20(ip.total);
      Ini.comecar(c, d.total);
      ui.smiteSlot = 0;
      toast(<><Ico n="sword" /> Combate iniciado! Iniciativa: d20 [{d.nat}] {sn(ip.total)} = <b className="dado">{d.total}</b>. Diga ao Mestre e adicione os outros na ordem de iniciativa. <Ix k="ini" /></>);
      fim();
    },
    encerrarCombate() {
      R.encerrarCombate(C());
      C().iniciativa = null;
      toast("Combate encerrado. Concentração e efeitos ativos continuam até acabarem.");
      fim();
    },
    /** Terminar o seu turno (ou passar a vez de outro combatente) e seguir a ordem de iniciativa. */
    novoTurno() {
      const c = C();
      if (!c.iniciativa || c.iniciativa.lista.filter((x) => !x.fora).length <= 1) {
        if (c.iniciativa) c.iniciativa.rodada++;
        comecarMeuTurno();
        return fim();
      }
      chegouAVez(Ini.passarVez(c));
      fim();
    },
    iniAdd(nome: string, ini: string, tipo: "aliado" | "inimigo") {
      const r = Ini.adicionar(C(), nome, parseInt(ini, 10), tipo);
      if (!r.ok) return bloq(r);
      fim();
      return true;
    },
    iniMudar(id: number, v: string) {
      Ini.mudarIni(C(), id, parseInt(v, 10));
      fim();
    },
    iniRemover(id: number) {
      chegouAVez(Ini.remover(C(), id));
      fim();
    },
    iniFora(id: number) {
      chegouAVez(Ini.alternarFora(C(), id));
      fim();
    },
    abrirNivel(aberto: boolean) {
      ui.nivelAberto = aberto;
      if (!aberto) ui.pos = null;
      s.render();
    },
    tt(k: "acao" | "bonus" | "reacao") {
      const c = C();
      if (c.emCombate) {
        c.turno[k] = !c.turno[k];
        fim();
      }
    },
    mover(m: number) {
      const r = R.mover(C(), m, ui.dificil);
      if (!r.ok) return bloq(r);
      fim();
    },
    moverDesfaz() {
      const c = C();
      c.turno.mov = Math.max(0, c.turno.mov - 1.5);
      fim();
    },
    levantar() {
      const r = R.levantar(C());
      if (!r.ok) return bloq(r);
      toast(`Você se levantou${r.custo ? ` (gastou ${r.custo} m)` : ""}.`);
      fim();
    },
    duasMaos(id: string) {
      const r = R.trocarMaos(C(), +id);
      if (!r.ok) return bloq(r);
      fim();
    },
    armaSagFim() {
      const c = C();
      c.armaSag = false;
      c.armaSagFim = null;
      fim();
    },
    votoFim() {
      C().voto = false;
      C().votoFim = null;
      ui.alvo.voto = false;
      fim();
    },
    derrubou() {
      C().turno.derrubou = true;
      fim();
    },
    objetoGratis() {
      C().turno.objeto = true;
      fim();
    },

    // ---------- combate: ataque e dano ----------
    atq(id: string, origem: string) {
      const c = C(), st = comecarAtaque(id, origem);
      if (!st) return;
      const ap = R.ataquePartes(c, st.it, { mag: ui.mag }), md = R.modoAtaque(c, st.it, ui.manual || 0, { voto: c.voto && ui.alvo.voto });
      const d = R.d20(ap.total, md.modo);
      R.registrarAtaque(c, st.it, origem, d, { bonusTipo: st.bonusTipo, mag: ui.mag, marcado: ui.alvo.marcado });
      const dados = d.outro != null ? `[${d.nat}] e [${d.outro}] → ${md.modo > 0 ? "fica o maior" : "fica o menor"}: ${d.nat}` : `[${d.nat}]`;
      toast(
        <>
          <Ico n="sword" /> {st.it ? st.it.nome : "Desarmado"}: d20 {dados}{" "}
          {ap.partes.map(([r, v], i) => (
            <Fragment key={i}>{sn(Number(v))} <span className="mut">({String(r).split(" (")[0]})</span> </Fragment>
          ))}
          = <b className="dado">{d.total}</b>
          <br />
          {d.crit ? <><Ico n="star" /> <b>20 natural: Crítico!</b> Acerta sempre e os dados de dano dobram.</> : d.falha ? <><Ico n="x" /> <b>1 natural:</b> erra sempre.</> : "Acerta se o total for igual ou maior que a CA do alvo. Pergunte ao Mestre."}
        </>,
      );
      fim();
    },
    atqMesa(id: string, origem: string, res: "hit" | "crit" | "miss") {
      const c = C(), st = comecarAtaque(id, origem);
      if (!st) return;
      R.registrarAtaque(c, st.it, origem, { crit: res === "crit", falha: false }, { bonusTipo: st.bonusTipo, mag: ui.mag, marcado: ui.alvo.marcado });
      R.marcarResultado(c, res !== "miss", res === "crit");
      fim();
    },
    resultado(acertou: boolean) {
      const c = C();
      R.marcarResultado(c, acertou, c.turno.ultimo!.crit);
      fim();
    },
    dmg() {
      const c = C(), ok = R.podeDano(c);
      if (!ok.ok) return bloq(ok);
      const u = c.turno.ultimo!, it = itemPorId(c, String(u.id));
      const dp = R.danoPartes(c, it, { mag: u.mag, bonusTipo: u.bonusTipo, marcado: u.marcado });
      const r = R.rolarDano(c, dp, u.crit);
      u.dano = true;
      if (dp.dados.some((d) => d.smite) || (c.smitePend && !R.magia(c.smitePend.n)!.smite!.dado)) c.smitePend = null; // a magia de Destruição foi gasta neste acerto
      const lin: ReactNode[] = r.linhas.map((l) => (
        <>{l.rot}: {l.dado} [{l.rolls.join(", ")}]{l.rerr.length ? <span className="mut"> (rerrolou {l.rerr.join(", ")})</span> : null} = {l.soma} {l.tipo}</>
      )).concat(r.fixos.map(([n, v]) => <>{n}: {sn(Number(v))}</>));
      const tipos = Object.entries(r.porTipo).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(", ");
      toast(
        <>
          <Ico n="sword" /> Dano{u.crit ? " (crítico: dados dobrados)" : ""}: <b className="dado">{r.total}</b> <span className="peq">({tipos})</span>
          <div className="peq">{linhas(lin)}</div>
          {dp.notas.length ? <div className="peq mut">{dp.notas.join(" ")}</div> : null}
        </>,
      );
      fim();
    },
    smite() {
      const c = C();
      ui.smiteSlot = slotSmite(c, ui.smiteSlot); // padrão: menor espaço livre
      const r = R.smite(c, ui.smiteSlot, ui.mau);
      if (!r.ok) return bloq(r);
      toast(<><Ico n="flame" /> Destruição Divina (espaço {ui.smiteSlot}°{r.crit ? ", crítico" : ""}{ui.mau ? ", +1d8 contra o mal" : ""}): {r.n}d8 [{r.rolls!.join(", ")}] = <b className="dado">{r.total}</b> radiante, somado ao dano do ataque. <Ix k="smite" /></>);
      fim();
    },

    // ---------- combate: recursos e ações ----------
    usar(k: string, tipo: "acao" | "bonus" | "reacao", id?: string) {
      const c = C(), r = R.usarRecurso(c, k, tipo);
      if (!r.ok) return bloq(r);
      if (id === "arma-sag") {
        c.armaSag = true;
        c.armaSagFim = c.emCombate ? c.rodada + 10 : null;
        toast(<><Ico n="spark" /> Arma Sagrada ativa por 1 minuto (10 rodadas): +{Math.max(1, R.m(c, "car"))} nos ataques e sua arma vira mágica.</>);
      } else if (id === "voto") {
        c.voto = true;
        c.votoFim = c.emCombate ? c.rodada + 10 : null;
        ui.alvo.voto = true;
        toast(<><Ico n="target" /> Voto de Inimizade: vantagem nos ataques contra esse alvo por 1 minuto (10 rodadas). Marque &quot;Alvo do Voto&quot; ao atacá-lo.</>);
      } else toast(<>Usado. Efeitos com teste de resistência usam sua CD {R.cd(c)}. <Ix k="cd" /></>);
      fim();
    },
    curaMaos(modo: "outro" | "eu" | "limpar") {
      const c = C(), pts = parseInt(ui.curaPts, 10) || 0;
      const r = R.curaPelasMaos(c, pts, modo === "eu", modo === "limpar");
      if (!r.ok) return bloq(r);
      toast(modo === "limpar"
        ? <><Ico n="heart" /> Doença curada ou veneno neutralizado (5 pontos). Poço: {r.rest}.</>
        : <><Ico n="heart" /> Cura pelas Mãos: {pts} PV{modo === "eu" ? " em você" : " na criatura tocada"}. Poço restante: {r.rest}. <span className="peq">Dica: 1 ponto já levanta um aliado caído.</span></>);
      fim();
    },
    generica(id: string) {
      const c = C(), r = R.acaoGenerica(c, id);
      if (!r.ok) return bloq(r);
      const txt = ({ disparada: `Disparada: você pode andar mais ${R.desloc(c)} m neste turno.`, esconder: `Role Furtividade: ${sn(R.periciaBonus(c, "furtividade"))}.`, procurar: `Role Percepção ${sn(R.periciaBonus(c, "percepcao"))} ou Investigação ${sn(R.periciaBonus(c, "investigacao"))}.` } as Record<string, string>)[id] || "Ação registrada.";
      toast(txt);
      fim();
    },
    manobra(tipo: "agarrar" | "empurrar") {
      const c = C(), r = R.iniciarAtaque(c, "acao", null);
      if (!r.ok) return bloq(r);
      const b = R.periciaBonus(c, "atletismo"), d = R.d20(b);
      toast(<><Ico n="arrow" /> {tipo === "agarrar" ? "Agarrar" : "Empurrar"}: Atletismo d20 [{d.nat}] {sn(b)} = <b className="dado">{d.total}</b> contra o Atletismo ou Acrobacia do alvo. {tipo === "empurrar" ? "Se vencer: derrube o alvo ou empurre 1,5 m." : "Se vencer: o alvo fica agarrado (deslocamento 0)."}</>);
      fim();
    },
    atqBonus(tipo: string) {
      const r = R.liberarAtaqueBonus(C(), tipo);
      if (!r.ok) return bloq(r);
      toast('Ataque bônus liberado: use "Ataque bônus" no cartão da arma.');
      fim();
    },
    talentoUso(p: string) {
      const c = C(), [id, tipo] = p.split(":") as [string, "bonus" | "reacao"];
      const r = R.gastar(c, tipo);
      if (!r.ok) return bloq(r);
      toast(D.talentos.find((t) => t.id === id)!.nome + ": usado.");
      fim();
    },
    reacaoUso() {
      const r = R.gastar(C(), "reacao");
      if (!r.ok) return bloq(r);
      toast("Proteção: o ataque contra seu aliado tem desvantagem.");
      fim();
    },
    sentinela() {
      const c = C();
      if (c.pvAtual !== 0 || R.usosMax(c, "sentinela") - (c.usos.sentinela ?? 0) <= 0) return;
      c.usos.sentinela = (c.usos.sentinela ?? 0) + 1;
      c.pvAtual = 1;
      c.morte = { s: 0, f: 0 };
      toast("Sentinela Imortal: você fica com 1 PV.");
      fim();
    },

    // ---------- magias ----------
    abrirCast(idx: number) {
      ui.cast = ui.cast === idx ? null : idx;
      s.render();
    },
    castSlot(idx: number, slot: number) {
      const c = C(), m = M[idx]!;
      const r = R.conjurar(c, m.n, slot);
      if (!r.ok) return bloq(r);
      ui.cast = null;
      const msg: ReactNode[] = [<><Ico n="spark" /> {r.msg}{r.aviso ? <><br />{r.aviso}</> : null}</>];
      if (m.smite) msg.push(<>Agora ataque: o efeito acontece no próximo acerto{m.smite.alvo === "corpo" ? " corpo a corpo." : " com arma."}</>);
      if (m.n === "Curar Ferimentos") msg.push(<>Cura: <b>{slot}d8 {sn(R.m(c, "car"))}</b> PV (1d8 + Carisma, +1d8 por nível acima do 1°).</>);
      if (m.n === "Ajuda") msg.push(<>+{5 * (slot - 1)} PV máximos e atuais em até 3 criaturas por 8 horas.</>);
      if (m.c) msg.push(<><Ico n="eye" /> Concentração: se sofrer dano, teste de Constituição. <Ix k="conc" /></>);
      if (c.emCombate) msg.push(<span className="peq">Gastou sua {m.t === "ação" ? "ação" : "ação bônus"} deste turno.</span>);
      toast(linhas(msg));
      fim();
    },
    prep(idx: number, marcar: boolean) {
      const c = C(), m = M[idx]!;
      if (!podeTrocar(c)) {
        s.render();
        return bloq({ msg: "Você só troca as magias preparadas depois de um descanso longo." });
      }
      if (marcar) {
        if (c.preparadas.length >= R.preparadasMax(c)) {
          s.render();
          return bloq({ msg: `Seu limite é ${R.preparadasMax(c)} magias. Desmarque uma antes.` });
        }
        c.preparadas.push(m.n);
      } else c.preparadas = c.preparadas.filter((n) => n !== m.n);
      fim();
    },
    modoPrep() {
      const c = C();
      if (ui.prep) c.trocaLiberada = false;
      ui.prep = !ui.prep;
      fim();
    },
    liberarTroca() {
      C().trocaLiberada = true;
      ui.prep = true;
      fim();
    },
    slot(nivel: number, i: number) {
      const c = C(), mx = R.espacosMax(c)[nivel - 1] ?? 0, usados = c.espacosUsados[nivel - 1] ?? 0;
      const livre = i < mx - usados; // hexágono cheio = espaço livre
      c.espacosUsados[nivel - 1] = Math.max(0, Math.min(mx, usados + (livre ? 1 : -1)));
      fim();
    },

    // ---------- habilidades ----------
    uso(k: string, j: number) {
      const c = C(), mx = R.usosMax(c, k), us = c.usos[k] || 0, livre = j < mx - us;
      c.usos[k] = Math.max(0, Math.min(mx, us + (livre ? 1 : -1)));
      fim();
    },
    cntAdd(nome: string, max: number, rec: "curto" | "longo") {
      if (!nome.trim() || !(max > 0)) return toast("Dê um nome e uma quantidade.");
      C().contadores.push({ nome: nome.trim(), max, rec, usado: 0 });
      fim();
    },
    cntPip(i: number, j: number) {
      const c = C().contadores[i]!, livre = j < c.max - c.usado;
      c.usado += livre ? 1 : -1;
      fim();
    },
    cntDel(i: number) {
      C().contadores.splice(i, 1);
      fim();
    },

    // ---------- inventário ----------
    moeda(k: "pc" | "pp" | "pe" | "po" | "pl", v: string) {
      const c = C(), n = Math.max(0, parseInt(v, 10) || 0);
      if (k === "po") c.po = n;
      else c.moedas = { ...c.moedas, [k]: n };
      fim();
    },
    invEq(id: number) {
      const r = R.equipar(C(), id);
      if (!r.ok) return bloq(r);
      toast(r.msg);
      fim();
    },
    invQtd(id: number, d: number) {
      const c = C(), it = c.inv.find((i) => i.id === id);
      if (!it) return;
      if (it.qtd + d <= 0 && it.eq) return bloq({ msg: "Guarde (desequipe) o item antes de removê-lo." });
      it.qtd += d;
      if (it.qtd <= 0) c.inv = c.inv.filter((i) => i !== it);
      fim();
    },
    invDel(id: number) {
      const c = C(), it = c.inv.find((i) => i.id === id);
      if (it && it.eq) return bloq({ msg: "Guarde (desequipe) o item antes de removê-lo." });
      c.inv = c.inv.filter((i) => i.id !== id);
      fim();
    },
    invAdd(valor: string, qtdTxt: string) {
      const c = C(), [tipo, nome] = valor.split(":") as [string, string], qtd = Math.max(1, parseInt(qtdTxt, 10) || 1);
      if (tipo === "pacote") D.pacotes[nome]!.forEach((n) => R.addItem(c, { nome: n, tipo: "item" }));
      else if (tipo === "item") R.addItem(c, { nome, tipo: "item", qtd });
      else R.addItem(c, { nome, tipo, ref: tipo === "escudo" ? null : nome, qtd });
      fim();
    },
    invLivre(nome: string, valorTxt = "", notaTxt = "", qtdTxt = "1") {
      const n = nome.trim(), valor = Math.max(0, parseFloat(valorTxt.replace(",", ".")) || 0), nota = notaTxt.trim(), qtd = Math.max(1, parseInt(qtdTxt, 10) || 1);
      if (!n) return bloq({ msg: "Escreva o nome do item." });
      R.addItem(C(), { nome: n, tipo: "item", qtd, valor, nota });
      toast(<><b>{n}</b>{qtd > 1 ? ` ×${qtd}` : ""} guardado na mochila{valor ? `, vale ${valor.toLocaleString("pt-BR")} po` : ""}.</>, "mostarda", "plus");
      fim();
    },

    // ---------- descanso ----------
    gastarDV() {
      const c = C(), r = R.gastarDV(c);
      if (!r.ok) return bloq(r);
      toast(<><Ico n="dice" /> Dado de Vida: d10 [{r.rolagem}] {sn(R.m(c, "con"))} (Constituição) = <b>{r.cura}</b> PV curados. Agora: {c.pvAtual}/{R.maxPV(c)}.</>);
      fim();
    },
    descCurto() {
      const r = R.descansoCurto(C());
      if (!r.ok) return bloq(r);
      toast(<><Ico n="goblet" /> Descanso curto: Canalizar Divindade recuperado.</>);
      fim();
    },
    descLongo() {
      const r = R.descansoLongo(C());
      if (!r.ok) return bloq(r);
      toast(<><Ico n="moon" /> Descanso longo: tudo recuperado! Agora você pode <b>trocar suas magias preparadas</b> (aba Magias) e conjurar <b>Ajuda</b> no grupo.</>);
      fim();
    },

    // ---------- criação ----------
    criaOk() {
      const X = ui.cria!, raca = D.racas.find((r) => r.id === X.racaId)!;
      if (X.pc.length !== 2) return toast("Escolha exatamente 2 perícias do Paladino.");
      if ((raca.livres || 0) !== X.livres.length) return toast(`Escolha ${raca.livres} atributo(s) para o bônus +1 da raça.`);
      if ((raca.extraPer || 0) !== X.pe.length) return toast(`Escolha ${raca.extraPer} perícia(s) extra(s) da raça.`);
      if (raca.talento && !X.tal) return toast("Escolha um talento.");
      const equip: NonNullable<NovoPersonagem["equip"]> = [{ nome: X.a1, tipo: "arma", ref: X.a1, eq: true }];
      if (X.e1 === "A") equip.push({ nome: "Escudo", tipo: "escudo", eq: true });
      else equip.push({ nome: X.a2, tipo: "arma", ref: X.a2, eq: false });
      if (X.e2 === "A") equip.push({ nome: "Azagaia", tipo: "arma", ref: "Azagaia", qtd: 5 });
      else equip.push({ nome: X.as, tipo: "arma", ref: X.as });
      equip.push({ nome: "Cota de Malha", tipo: "armadura", ref: "Cota de Malha", eq: true }, { nome: "Símbolo sagrado", tipo: "item" });
      D.pacotes[X.e3]!.forEach((n) => equip.push({ nome: n, tipo: "item" }));
      const t = D.talentos.find((x) => x.id === X.tal);
      s.C = R.novoPersonagem({
        nome: X.nome.trim() || "Paladino", racaId: X.racaId, antId: X.antId, base: X.base as Record<Attr, number>, livres: X.livres as Attr[],
        periciasClasse: X.pc, periciasExtras: X.pe, talentoId: X.tal || null, talentoAttr: t && t.asi ? ((X.talAttr as Attr) || t.asi[0]!) : null, equip,
      });
      ui.cria = null;
      ui.aba = "jogar";
      fim();
      toast(<>Seu paladino foi criado! Em <b>Jogar</b> está tudo o que você usa na partida. Para escolher magias e equipamento, use <b>Preparar</b>.</>);
    },

    // ---------- subir de nível ----------
    lvSet(k: string, v: string | number | undefined) {
      ui.lv[k] = v;
      s.render();
    },
    lvRolar() {
      ui.lv.hpRoll = 1 + Math.floor(Math.random() * 10);
      s.render();
    },
    fechaPos() {
      ui.pos = null;
      s.render();
    },
    lvConfirma() {
      const c = C(), L = ui.lv, nv = c.nivel + 1, juramento = L.juramento as string | undefined, p = R.previa(c, nv, juramento);
      const e: EscolhasNivel = { juramento: p.juramento ? (juramento ?? null) : null, estilo: p.estilo ? ((L.estilo as string | undefined) ?? null) : null, hp: 6 };
      if (L.hpModo === "rolar") {
        if (!L.hpRoll) return bloq({ msg: "Role o d10 de PV (ou escolha o valor fixo)." });
        e.hp = Number(L.hpRoll);
      }
      if (p.asi) {
        if ((L.asiTipo || "atr") === "atr") {
          if (!L.a) return bloq({ msg: "Escolha o atributo a aumentar." });
          if (L.pts === "11" && !L.b) return bloq({ msg: "Escolha o segundo atributo." });
          e.asi = { tipo: "atr", a: L.a as Attr, b: L.pts === "11" ? (L.b as Attr) : null };
        } else {
          if (!L.tal) return bloq({ msg: "Escolha um talento." });
          const t = D.talentos.find((x) => x.id === L.tal)!;
          e.asi = { tipo: "talento", id: String(L.tal), attr: t.asi ? ((L.talAttr as Attr | undefined) || t.asi.find((x) => c.atr[x] < 20)) ?? null : null };
        }
      }
      const antes = { prep: R.preparadasMax(c), slots: R.espacosMax(c).join() };
      const r = R.subirNivel(c, e);
      if (!r.ok) return bloq(r);
      const passos: ReactNode[] = [];
      const depois = R.preparadasMax(c), slotsTxt = R.espacosMax(c).map((x, i) => `${x}×${i + 1}°`).join(", ");
      if (c.nivel >= 2) passos.push(<>Você pode ter <b>{depois}</b> magias preparadas{depois !== antes.prep ? ` (antes: ${antes.prep})` : ""}. Pela regra, você ajusta a lista ao terminar o próximo descanso longo (se o Mestre deixar antes, use &quot;O Mestre liberou a troca&quot; na aba Magias).</>);
      if (antes.slots !== R.espacosMax(c).join()) passos.push(<>Seus espaços de magia agora: <b>{slotsTxt}</b>.</>);
      if (p.magiasJur.length) passos.push(<>Magias de juramento adicionadas: <b>{p.magiasJur.join(", ")}</b>.</>);
      if (p.feats.length) passos.push(<>Novas habilidades: {p.feats.map((f, i) => <Fragment key={f.nome}>{i > 0 ? ", " : ""}<b>{f.nome}</b></Fragment>)} (veja a aba Habilidades).</>);
      ui.pos = { msg: r.msg, passos };
      ui.lv = {};
      fim();
    },

    // ---------- backup, banco e sessão ----------
    exportar() {
      const c = C(), a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(c, null, 1)], { type: "application/json" }));
      a.download = (c.nome || "paladino").replace(/\W+/g, "-") + ".json";
      a.click();
    },
    async importar(arquivo: File | undefined) {
      if (!arquivo) return;
      try {
        const c = JSON.parse(await arquivo.text()) as Personagem;
        if (!c.atr || !c.nivel) throw new Error("formato");
        s.cancelarGravacao();
        s.C = migrar(c);
        fim();
        toast("Personagem importado.");
      } catch {
        toast("Arquivo inválido.", "lacre", "alert");
      }
    },
    async reiniciar() {
      if (!confirm("Apagar este personagem e criar um novo? Exporte antes se quiser guardar. As versões antigas continuam no histórico do banco.")) return;
      s.cancelarGravacao();
      const resp = await fetch("/api/personagem", { method: "DELETE" });
      if (!resp.ok) return toast("Não consegui apagar no banco.", "lacre", "alert");
      s.C = null;
      ui.cria = criaDef();
      ui.aba = "jogar";
      ui.versoes = null;
      s.render();
    },
    async verVersoes() {
      const resp = await fetch("/api/personagem/versoes");
      if (!resp.ok) return toast("Não consegui ler o histórico.", "lacre", "alert");
      const r = (await resp.json()) as { versoes: NonNullable<typeof ui.versoes>; precisaMigration?: boolean };
      ui.versoes = r.versoes;
      ui.semFavoritas = !!r.precisaMigration;
      s.render();
    },
    /** guarda a ficha como está agora numa versão favorita (com um nome opcional) */
    async guardarFavorita(rotulo: string) {
      await s.gravarAgora(); // o banco precisa ter a ficha de agora, não a de 0,4 s atrás
      const resp = await fetch("/api/personagem/versoes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rotulo }) });
      if (!resp.ok) return toast(((await resp.json().catch(() => null)) as { error?: string } | null)?.error ?? "Não consegui guardar a versão.", "lacre", "alert");
      toast(<><Ico n="star" /> Versão favorita guardada{rotulo.trim() ? `: ${rotulo.trim()}` : ""}. Restaure por Ajuda → Histórico de versões.</>, "mostarda", "star");
      await A.verVersoes();
    },
    async favoritar(id: number, favorita: boolean) {
      const resp = await fetch(`/api/personagem/versoes/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ favorita }) });
      if (!resp.ok) return toast(((await resp.json().catch(() => null)) as { error?: string } | null)?.error ?? "Não consegui marcar.", "lacre", "alert");
      await A.verVersoes();
    },
    async restaurar(id: number) {
      if (!confirm("Voltar o personagem para esta versão? O estado atual vira uma versão no histórico.")) return;
      // ponto de segurança: o estado de agora fica guardado mesmo que já exista uma cópia automática recente
      await s.gravarAgora();
      await fetch("/api/personagem/versoes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ favorita: false, rotulo: "Antes de restaurar" }) }).catch(() => null);
      const resp = await fetch(`/api/personagem/versoes/${id}`);
      if (!resp.ok) return toast("Não consegui restaurar.", "lacre", "alert");
      s.cancelarGravacao();
      s.C = migrar(((await resp.json()) as { dados: Personagem }).dados);
      ui.versoes = null;
      toast("Versão restaurada.");
      fim();
    },
  };
  return A;
}

export type Acoes = ReturnType<typeof acoes>;
export type { Attr };
