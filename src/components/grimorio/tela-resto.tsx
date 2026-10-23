"use client";

import { useState, type ReactNode } from "react";
import { D, R, type Attr, type Item } from "@/lib/rpg";
import { acoes } from "./acoes";
import { BtnRegra, Chip, Ix, Stat } from "./bits";
import { CHAVES_SIMPLES } from "./explica";
import { Emb, Ico } from "./icons";
import { useStore } from "./store";

const sn = R.sinal;

// ---------- INVENTÁRIO ----------
function ItemInv({ i }: { i: Item }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  let extra: ReactNode = null;
  if (i.tipo === "arma" && R.arma(i.ref)) {
    const ap = R.ataquePartes(c, i), dp = R.danoPartes(c, i), W = R.arma(i.ref)!;
    extra = (
      <>
        <div className="peq mut">
          Ataque {sn(ap.total)} <Ix k={`atq:${i.id}`} /> · dano {dp.dados[0]?.dado} {sn(dp.fixos.reduce((t, f) => t + Number(f[1]), 0))} {dp.tipo} <Ix k={`dano:${i.id}`} /> · ocupa {R.maosItem(i)} mão(s){W.pes ? " · pesada" : ""}{W.alc ? " · alcance 3 m" : ""}{W.acu ? " · acuidade" : ""}{W.leve ? " · leve" : ""}
        </div>
        {c.estilo === "duelismo" && i.eq && W.c && R.maosItem(i) === 1 && R.equipados(c, "arma").length > 1 && (
          <div className="motivo">Duelismo desligado: você empunha outra arma. Guarde-a para ganhar +2 de dano.</div>
        )}
      </>
    );
  }
  if (i.tipo === "armadura" && R.armadura(i.ref)) {
    const a = R.armadura(i.ref)!;
    extra = <div className="peq mut">Armadura {a.cat} · CA {a.ca}{a.des === "full" ? " + Des" : a.des === "max2" ? " + Des (máx. 2)" : ""}{a.forca ? ` · pede Força ${a.forca}` : ""}</div>;
  }
  if (i.tipo === "escudo") extra = <div className="peq mut">+2 na CA (ocupa uma mão)</div>;
  return (
    <div className="item">
      <div><b>{i.nome}</b> {i.tipo !== "item" ? <Chip>{i.tipo}</Chip> : null}{extra}</div>
      <div className="linha" style={{ justifyContent: "flex-end" }}>
        {["arma", "armadura", "escudo"].includes(i.tipo) && (
          <button type="button" className={`btn peq ${i.eq ? "p" : ""}`} onClick={() => A.invEq(i.id)}>{i.eq ? <>Equipado <Ico n="check" /></> : "Equipar"}</button>
        )}
        <button type="button" className="btn peq" onClick={() => A.invQtd(i.id, -1)} aria-label="Diminuir quantidade">−</button>
        <b>{i.qtd}</b>
        <button type="button" className="btn peq" onClick={() => A.invQtd(i.id, 1)} aria-label="Aumentar quantidade">+</button>
        <button type="button" className="btn peq mal" onClick={() => A.invDel(i.id)} aria-label={`Remover ${i.nome}`}>✕</button>
      </div>
    </div>
  );
}

export function TelaInv() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const ca = R.ca(c);
  const [cat, setCat] = useState("arma:Adaga"), [qtd, setQtd] = useState("1"), [livre, setLivre] = useState("");
  const grupos: [Item["tipo"], string][] = [["arma", "Armas"], ["armadura", "Armaduras"], ["escudo", "Escudos"], ["item", "Itens e equipamento"]];
  return (
    <div className="colunas">
      <div className="col-fixa">
      <div className="grade">
        <Stat k="ca" v={ca.valor} rot="CA atual" s={ca.nome} />
        <div className="stat"><div className="k">Mãos ocupadas</div><div className="v">{R.maosUsadas(c)}/2</div></div>
        <div className="stat">
          <div className="k">Ouro (po)</div>
          <input key={c.po} type="number" defaultValue={c.po} onBlur={(e) => A.po(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} style={{ width: 90, textAlign: "center" }} aria-label="Ouro" />
        </div>
      </div>
      {ca.avisos.length > 0 && <div className="card info peq">{ca.avisos.map((a, i) => <div key={i}>{a}</div>)}</div>}
      <div className="card info peq">
        Regras de equipar: você tem 2 mãos (escudo ocupa 1; armas de duas mãos ocupam 2). Só uma armadura por vez.{" "}
        {c.emCombate ? <><b>Em combate:</b> sacar ou guardar uma arma usa a interação grátis do turno (a segunda custa sua ação); escudo custa 1 ação; armadura não dá para trocar.</> : "Fora de combate, trocar é livre (armadura pesada leva 10 minutos para vestir)."} <Ix k="objeto" />
      </div>
      <h2>Adicionar item</h2>
      <div className="card">
        <div className="linha">
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Item do catálogo">
            <optgroup label="Armas">{D.armas.map((a) => <option key={a.n} value={`arma:${a.n}`}>{a.n} ({a.dano})</option>)}</optgroup>
            <optgroup label="Armaduras">
              {D.armaduras.map((a) => <option key={a.n} value={`armadura:${a.n}`}>{a.n} (CA {a.ca})</option>)}
              <option value="escudo:Escudo">Escudo (+2 CA)</option>
            </optgroup>
            <optgroup label="Pacotes"><option value="pacote:sacerdote">Pacote de sacerdote</option><option value="pacote:aventureiro">Pacote de aventureiro</option></optgroup>
            <optgroup label="Itens comuns">{D.itensComuns.map((n) => <option key={n} value={`item:${n}`}>{n}</option>)}</optgroup>
          </select>
          <input type="number" value={qtd} min={1} onChange={(e) => setQtd(e.target.value)} aria-label="Quantidade" />
          <button type="button" className="btn p" onClick={() => A.invAdd(cat, qtd)}>Adicionar</button>
        </div>
        <div className="linha" style={{ marginTop: 8 }}>
          <input type="text" placeholder="ou digite um item (ex.: Poção de cura)" value={livre} onChange={(e) => setLivre(e.target.value)} aria-label="Item livre" />
          <button type="button" className="btn" onClick={() => { A.invLivre(livre); setLivre(""); }}>Adicionar texto livre</button>
        </div>
      </div>
      </div>
      <div>
      {grupos.map(([t, n]) => {
        const g = c.inv.filter((i) => i.tipo === t);
        return g.length ? <div key={t}><h2>{n}</h2><div className="card">{g.map((i) => <ItemInv key={i.id} i={i} />)}</div></div> : null;
      })}
      </div>
    </div>
  );
}

// ---------- DESCANSO ----------
export function TelaDesc() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const max = R.maxPV(c);
  return (
    <div className="colunas iguais">
      <div className="card">
        <h3>Descanso curto (1 hora)</h3>
        <ul className="peq">
          <li>Recupera <b>Canalizar Divindade</b>{c.contadores.some((x) => x.rec === "curto") ? " e seus contadores de descanso curto" : ""}.</li>
          <li>Você pode gastar <b>Dados de Vida</b> para curar: d10 + Constituição ({sn(R.m(c, "con"))}) cada.</li>
        </ul>
        <p>Dados de Vida disponíveis: <b>{c.nivel - c.dvGastos}</b> de {c.nivel} <Ix k="dv" /> · PV: {c.pvAtual}/{max}</p>
        <div className="linha">
          <BtnRegra label="Gastar 1 Dado de Vida" onClick={A.gastarDV} check={c.emCombate ? { ok: false, msg: "Só durante um descanso curto (fora do combate)." } : c.dvGastos >= c.nivel ? { ok: false, msg: "Sem Dados de Vida sobrando." } : c.pvAtual >= max ? { ok: false, msg: "Seus PV já estão no máximo." } : R.morto(c) ? { ok: false, msg: "Personagem morto." } : { ok: true }} />
          <BtnRegra label="Terminar descanso curto" onClick={A.descCurto} check={c.emCombate ? { ok: false, msg: "Não dá para descansar no meio do combate." } : { ok: true }} />
        </div>
      </div>
      <div className="card">
        <h3>Descanso longo (8 horas)</h3>
        <ul className="peq">
          <li>Recupera <b>todos os PV</b>, <b>todos os espaços de magia</b>, Cura pelas Mãos, Sentido Divino, Canalizar Divindade e outros usos.</li>
          <li>Recupera metade dos seus Dados de Vida; reduz 1 nível de exaustão.</li>
          <li>É o momento de <b>trocar as magias preparadas</b> (aba Magias).</li>
          <li>Só 1 descanso longo por 24 horas.</li>
        </ul>
        <BtnRegra label="Terminar descanso longo" onClick={A.descLongo} cls="p" check={c.emCombate ? { ok: false, msg: "Não dá para descansar no meio do combate." } : R.morto(c) ? { ok: false, msg: "Personagem morto não descansa." } : c.pvAtual === 0 ? { ok: false, msg: "Regra: é preciso ter pelo menos 1 PV no início do descanso longo." } : { ok: true }} />
      </div>
    </div>
  );
}

// ---------- SUBIR DE NÍVEL ----------
const Indicado = () => <span className="indicado" title="Indicado para paladinos"><Ico n="star" /><span className="sr">indicado</span></span>;

function Opcao({ on, off, children }: { on: boolean; off?: boolean; children: ReactNode }) {
  return <label className={`opcao ${on ? "on" : ""} ${off ? "off" : ""}`}>{children}</label>;
}

export function TelaNivel() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui, L = ui.lv;
  const pos = ui.pos && (
    <div className="card dest">
      <h3 className="com-selo"><span className="hex sm"><Emb n="trofeu" /></span> {ui.pos.msg}</h3>
      <ul>{ui.pos.passos.map((x, i) => <li key={i}>{x}</li>)}</ul>
      <div className="linha">
        <button type="button" className="btn p" onClick={() => A.aba("magias")}>Ir para Magias</button>
        <button type="button" className="btn" onClick={A.fechaPos}>Entendi</button>
      </div>
    </div>
  );
  if (c.nivel >= 20) return <>{pos}<div className="card">Você está no nível máximo (20).</div></>;
  if (c.emCombate) return <>{pos}<div className="card aviso"><Ico n="lock" /> Não dá para subir de nível no meio do combate. Encerre o combate na aba Combate.</div></>;
  const nv = c.nivel + 1, need = D.xp[c.nivel] ?? 0;
  const p = R.previa(c, nv, L.juramento as string | undefined);
  let n = 2;
  const tp = (L.asiTipo as string) || "atr", pts = (L.pts as string) || "2", inc = pts === "2" ? 2 : 1;
  const opAttr = (sel: unknown, excl: unknown) =>
    D.attrs.map(([k, nm]) => {
      const nao = c.atr[k] + inc > 20 || k === excl;
      return <option key={k} value={k} disabled={nao}>{nm} ({c.atr[k]} → {Math.min(20, c.atr[k] + inc)}){c.atr[k] + inc > 20 ? " — passaria de 20" : ""}</option>;
    });
  const talSel = D.talentos.find((x) => x.id === L.tal);
  return (
    <div className="colunas">
      <div className="col-fixa">
      {pos}
      <div className={`card ${c.xp >= need ? "dest" : "info"}`}>
        <b>Próximo: nível {nv}.</b> Você tem {c.xp} XP; precisa de {need}.{" "}
        {c.xp >= need ? <><Ico n="check" /> Pode subir!</> : `Ainda faltam ${need - c.xp} XP. (Se o Mestre disser que você subiu, pode continuar mesmo assim.)`}
      </div>
      <h2>O que você ganha</h2>
      <div className="card">
        <ul>
          <li>Pontos de vida: +{L.hpModo === "rolar" ? (L.hpRoll || "?") : 6} + Constituição ({sn(R.m(c, "con"))}) por nível</li>
          {p.prof !== R.prof(c.nivel) && <li>Bônus de proficiência sobe para <b>{sn(p.prof)}</b></li>}
          {p.feats.map((f) => <li key={f.nome}><b>{f.nome}</b> <span className="mut">({f.fonte})</span>: {f.desc}</li>)}
          {p.slotsDepois.join() !== p.slotsAntes.join() && <li>Espaços de magia: <b>{p.slotsDepois.map((x, i) => `${x}×${i + 1}°`).join(", ")}</b> (antes: {p.slotsAntes.length ? p.slotsAntes.map((x, i) => `${x}×${i + 1}°`).join(", ") : "nenhum"})</li>}
          {p.prepDepois !== p.prepAntes && <li>Magias preparadas: <b>{p.prepAntes} → {p.prepDepois}</b></li>}
          {p.magiasJur.length > 0 && <li>Magias do juramento (sempre preparadas): <b>{p.magiasJur.join(", ")}</b></li>}
          {p.novasListas > 0 && <li>Você poderá preparar magias de <b>{p.novasListas}° nível</b>!</li>}
          {nv === 5 && <li>Você passa a atacar <b>2 vezes</b> por ação.</li>}
        </ul>
      </div>

      <div className="card confirmar-nivel"><button type="button" className={`btn ${ui.pos ? "" : "p"}`} onClick={A.lvConfirma}>Subir para o nível {nv}</button></div>
      </div>
      <div>
      <h2>1. Pontos de vida <Ix k="pvnivel" /></h2>
      <div className="card">
        <Opcao on={L.hpModo !== "rolar"}>
          <input type="radio" name="hpm" checked={L.hpModo !== "rolar"} onChange={() => A.lvSet("hpModo", "media")} /> <b>Valor fixo (6)</b> — simples e seguro
        </Opcao>
        <Opcao on={L.hpModo === "rolar"}>
          <input type="radio" name="hpm" checked={L.hpModo === "rolar"} onChange={() => A.lvSet("hpModo", "rolar")} /> <b>Rolar 1d10</b>{" "}
          {L.hpModo === "rolar" && <><button type="button" className="btn peq" onClick={A.lvRolar}>Rolar</button> {L.hpRoll ? <>Resultado: <b>{L.hpRoll}</b></> : null}</>}
        </Opcao>
      </div>

      {p.estilo && (
        <>
          <h2>{n++}. Estilo de Luta</h2>
          <div className="card">
            <p className="peq mut">Escolha 1. Se tiver dúvida, escolha <b>Defesa</b>.</p>
            {Object.entries(D.estilos).map(([k, e]) => (
              <Opcao key={k} on={L.estilo === k}>
                <input type="radio" name="est" checked={L.estilo === k} onChange={() => A.lvSet("estilo", k)} />
                <b>{e.nome}</b><div className="peq">{e.desc}</div><div className="peq mut">Boa se: {e.quando}</div>
              </Opcao>
            ))}
          </div>
        </>
      )}
      {p.juramento && (
        <>
          <h2>{n++}. Juramento Sagrado</h2>
          <div className="card">
            <p className="peq mut">Define sua história e seus poderes. Para iniciantes, <b>Devoção</b> é o mais direto.</p>
            {Object.entries(D.juramentos).map(([k, j]) => (
              <Opcao key={k} on={L.juramento === k}>
                <input type="radio" name="jur" checked={L.juramento === k} onChange={() => A.lvSet("juramento", k)} />
                <b>{j.nome}</b><div className="peq">{j.resumo}</div>
                <div className="peq mut">Magias sempre prontas (nv 3): {j.magias[3]!.join(", ")}</div>
                <div className="peq mut">Dogmas: {j.dogmas.join(" · ")}</div>
              </Opcao>
            ))}
          </div>
        </>
      )}
      {p.asi && (
        <>
          <h2>{n++}. Aumento de atributo ou talento <Ix k="asi" /></h2>
          <div className="card">
            <div className="linha">
              <label><input type="radio" name="asit" checked={tp === "atr"} onChange={() => A.lvSet("asiTipo", "atr")} /> Aumentar atributos</label>
              <label><input type="radio" name="asit" checked={tp === "talento"} onChange={() => A.lvSet("asiTipo", "talento")} /> Escolher um talento</label>
            </div>
            {tp === "atr" ? (
              <>
                <div className="linha" style={{ marginTop: 8 }}>
                  <label><input type="radio" name="pts" checked={pts === "2"} onChange={() => A.lvSet("pts", "2")} /> +2 em um atributo</label>
                  <label><input type="radio" name="pts" checked={pts === "11"} onChange={() => A.lvSet("pts", "11")} /> +1 em dois atributos</label>
                </div>
                <div className="linha" style={{ marginTop: 8 }}>
                  <select value={String(L.a ?? "")} onChange={(e) => A.lvSet("a", e.target.value)} aria-label="Primeiro atributo">
                    <option value="">escolha…</option>{opAttr(L.a, pts === "11" ? L.b : null)}
                  </select>
                  {pts === "11" && (
                    <select value={String(L.b ?? "")} onChange={(e) => A.lvSet("b", e.target.value)} aria-label="Segundo atributo">
                      <option value="">segundo…</option>{opAttr(L.b, L.a)}
                    </select>
                  )}
                </div>
                <p className="peq mut">Sugestão: Força e Carisma primeiro (até 20), depois Constituição. Máximo 20.</p>
              </>
            ) : (
              <>
                <p className="peq mut" style={{ marginTop: 8 }}><Indicado /> = indicado para paladinos. Talentos em cinza: você ainda não cumpre o pré-requisito ou já tem.</p>
                {D.talentos.map((t) => {
                  const ok = R.talentoOk(c, t);
                  return (
                    <Opcao key={t.id} on={L.tal === t.id} off={!ok}>
                      <input type="radio" name="tal" checked={L.tal === t.id} disabled={!ok} onChange={() => A.lvSet("tal", t.id)} />
                      <b>{t.rec ? <><Indicado />{" "}</> : null}{t.nome}</b>{t.pre ? <span className="peq mut"> (pré-requisito: {R.preTexto(t)})</span> : null}
                      <div className="peq">{t.desc}</div>
                      {!ok && <div className="motivo"><Ico n="lock" /> {c.talentos.includes(t.id) ? "Você já tem este talento." : t.asi && t.asi.every((a) => c.atr[a] >= 20) ? "O atributo que ele aumenta já está em 20." : "Pré-requisito não cumprido."}</div>}
                    </Opcao>
                  );
                })}
                {talSel && talSel.asi && talSel.asi.length > 1 && (
                  <div className="linha">
                    +1 em:{" "}
                    <select value={String(L.talAttr ?? talSel.asi.find((x) => c.atr[x] < 20) ?? "")} onChange={(e) => A.lvSet("talAttr", e.target.value)} aria-label="Atributo do talento">
                      {talSel.asi.map((a: Attr) => <option key={a} value={a} disabled={c.atr[a] >= 20}>{R.nomeAttr(a)} ({c.atr[a]})</option>)}
                    </select>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
      </div>
    </div>
  );
}

// ---------- AJUDA ----------
const NOMES_CONTAS: Record<string, string> = {
  pv: "Pontos de vida", ca: "Classe de Armadura", ini: "Iniciativa", desloc: "Deslocamento", prof: "Proficiência", cd: "CD das magias", ataques: "Ataques por ação", aura: "Aura de Proteção",
  prep: "Magias preparadas", espacos: "Espaços de magia", smite: "Destruição Divina", poco: "Cura pelas Mãos", sentido: "Sentido Divino", canalizar: "Canalizar Divindade", conc: "Concentração",
  morte: "Testes contra a morte", acao: "Ação", bonus: "Ação bônus", reacao: "Reação", mov: "Movimento", objeto: "Interação com objeto", vant: "Vantagem e desvantagem", crit: "Crítico",
  combate: "Modo combate", exaustao: "Exaustão", xp: "Experiência", asi: "Aumento de atributo",
};

export function TelaAjuda() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const contas = CHAVES_SIMPLES.filter((k) => k !== "aura" || c.nivel >= 6);
  return (
    <>
      <div className="colunas">
      <div>
      <div className="card info"><h3>Como usar este guia</h3><p>Use a aba <b>Combate</b> durante a luta: ela mostra o que você pode fazer e faz as rolagens por você. A aba <b>Ficha</b> guarda PV e números. Em <b>Magias</b> você vê seus espaços. Tudo é salvo automaticamente no seu banco de dados.</p></div>
      <h2>Seu primeiro combate, passo a passo</h2>
      <div className="card"><ol>{D.primeiroCombate.map((x) => <li key={x}>{x}</li>)}</ol></div>
      <h2>Explicações com as suas contas</h2>
      <div className="card">
        <p className="peq mut">Toque para ver o que é e como o número é calculado com os <b>seus</b> valores. Em todo o app, o símbolo <Ico n="info" /> faz o mesmo.</p>
        <div className="linha">{contas.map((k) => <button key={k} type="button" className="btn peq" onClick={() => s.abrirModal(k)}>{NOMES_CONTAS[k]} ⓘ</button>)}</div>
      </div>
      <h2>Backup</h2>
      <div className="card">
        <p className="peq mut">Seu personagem fica salvo no seu banco de dados (Supabase). O arquivo é uma segunda cópia.</p>
        <div className="linha">
          <button type="button" className="btn" onClick={A.exportar}>Exportar personagem</button>
          <label className="btn">Importar<input type="file" accept="application/json" hidden onChange={(e) => { void A.importar(e.target.files?.[0]); e.target.value = ""; }} /></label>
          <button type="button" className="btn mal" onClick={() => void A.reiniciar()}>Apagar e criar outro</button>
        </div>
      </div>
      <h2>Histórico de versões</h2>
      <div className="card">
        <p className="peq mut">O banco guarda uma cópia do personagem antes das mudanças (no máximo uma a cada 5 minutos). Se apagar algo sem querer, restaure uma versão antiga.</p>
        {!ui.versoes ? (
          <button type="button" className="btn" onClick={() => void A.verVersoes()}>Ver versões</button>
        ) : !ui.versoes.length ? (
          <p className="peq">Ainda não há versões antigas.</p>
        ) : (
          ui.versoes.map((x) => (
            <div key={x.id} className="item">
              <div><b>{new Date(x.criado_em).toLocaleString("pt-BR")}</b><div className="peq mut">nível {x.nivel} · PV {x.pv} · {x.itens} itens no inventário</div></div>
              <button type="button" className="btn peq" onClick={() => void A.restaurar(x.id)}>Restaurar</button>
            </div>
          ))
        )}
      </div>
      </div>
      <div>
      <h2>Glossário</h2>
      <div className="card">{D.glossario.map(([k, v]) => <div key={k} className="item"><div><b>{k}</b><div className="peq">{v}</div></div></div>)}</div>
      <h2>Condições</h2>
      <div className="card">
        <p className="peq mut">Na aba Ficha você marca as condições e o app aplica as regras delas.</p>
        {D.condicoes.map(([k, v]) => <div key={k} className="item"><div><b>{k}</b><div className="peq">{v}</div></div></div>)}
      </div>
      </div>
      </div>
      <p className="peq mut">Regras: Livro do Jogador de D&amp;D 5ª edição (2014). Onde o PDF traduzido tem erros de regra, este guia segue o texto original (ex.: Voto de Inimizade é ação bônus).</p>
    </>
  );
}
