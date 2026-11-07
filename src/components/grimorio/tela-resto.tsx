"use client";

import { useState, type ReactNode } from "react";
import { D, R, type Attr, type Item } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Chip, Ix, Painel, Stat } from "./bits";
import { CHAVES_SIMPLES } from "./explica";
import { Emb, Ico } from "./icons";
import { useStore } from "./store";

const sn = R.sinal;

// ---------- INVENTÁRIO ----------
/** emblema do quadrado de inventário pelo tipo e nome do item */
const embItem = (i: Item) =>
  i.tipo === "arma" ? "espada" : i.tipo === "armadura" || i.tipo === "escudo" ? "escudo"
    : /poç|elixir|frasco|óleo/i.test(i.nome) ? "pocao" : /livro|pergaminho|mapa|carta|notas/i.test(i.nome) ? "pergaminho"
      : /chave|pé de cabra|ferramenta/i.test(i.nome) ? "chave" : /símbolo|amuleto|insígnia|anel/i.test(i.nome) ? "estrela" : /moeda|ouro/i.test(i.nome) ? "moeda" : "bau";

function ItemInv({ i }: { i: Item }) {
  const s = useStore(), A = acoes(s), c = s.C!;
  let extra: ReactNode = null;
  if (i.tipo === "arma" && R.arma(i.ref)) {
    const ap = R.ataquePartes(c, i), dp = R.danoPartes(c, i), W = R.arma(i.ref)!;
    extra = (
      <>
        <dl className="arma-dados">
          <div><dt>Acerto</dt><dd><button type="button" className="num" onClick={() => s.abrirModal(`atq:${i.id}`)} title="Como o bônus é calculado">{sn(ap.total)}</button></dd></div>
          <div><dt>Dano</dt><dd><button type="button" className="num" onClick={() => s.abrirModal(`dano:${i.id}`)} title="Como o dano é calculado">{dp.dados[0]?.dado} {sn(dp.fixos.reduce((t, f) => t + Number(f[1]), 0))}</button> <span className="peq mut">{dp.tipo}</span></dd></div>
          <div><dt>Alcance</dt><dd>{R.faixa(W)}</dd></div>
        </dl>
        <div className="peq mut">{R.propriedades(W).join(", ")}. Ocupa {R.maosItem(i)} {R.maosItem(i) === 1 ? "mão" : "mãos"}.</div>
        {c.estilo === "duelismo" && i.eq && W.c && R.maosItem(i) === 1 && R.equipados(c, "arma").length > 1 && (
          <div className="motivo">Duelismo desligado: você empunha outra arma. Guarde-a para ganhar +2 de dano.</div>
        )}
      </>
    );
  }
  if (i.tipo === "armadura" && R.armadura(i.ref)) {
    const a = R.armadura(i.ref)!;
    extra = <div className="peq mut">Armadura {a.cat}, CA {a.ca}{a.des === "full" ? " + Des" : a.des === "max2" ? " + Des (máx. 2)" : ""}{a.forca ? `, pede Força ${a.forca}` : ""}{a.furt ? ", desvantagem em Furtividade" : ""}</div>;
  }
  if (i.tipo === "escudo") extra = <div className="peq mut">+2 na CA (ocupa uma mão)</div>;
  const poc = i.tipo === "item" ? D.pocoes.find((p) => p.n === i.nome) : undefined;
  return (
    <div className={`item-inv ${extra ? "com-extra" : ""}`}>
      <span className={`slot ${i.eq ? "eq" : ""}`} title={i.eq ? "Equipado" : undefined}><Emb n={embItem(i)} />{i.qtd > 1 ? <span className="qtd">{i.qtd}</span> : null}</span>
      <div>
        <b>{i.nome}</b> {i.eq ? <Chip c="sel">equipado</Chip> : null}{i.valor ? <Chip c="valor">{i.valor.toLocaleString("pt-BR")} po{i.qtd > 1 ? ` cada (${(i.valor * i.qtd).toLocaleString("pt-BR")} po)` : ""}</Chip> : null}{extra}
        {poc ? <div className="peq mut nota-item">Poção {poc.r}. {poc.d} Beber ou dar a alguém custa uma ação.</div> : null}
        {i.nota ? <div className="peq mut nota-item">{i.nota}</div> : null}
      </div>
      <div className="acoes-item">
        {["arma", "armadura", "escudo"].includes(i.tipo) && (
          <button type="button" className={`btn sm ${i.eq ? "on" : ""}`} onClick={() => A.invEq(i.id)}>{i.eq ? <>Guardar</> : "Equipar"}</button>
        )}
        <span className="contador">
          <button type="button" className="btn sm" onClick={() => A.invQtd(i.id, -1)} aria-label="Diminuir quantidade">−</button>
          <b>{i.qtd}</b>
          <button type="button" className="btn sm" onClick={() => A.invQtd(i.id, 1)} aria-label="Aumentar quantidade">+</button>
        </span>
        <button type="button" className="btn sm mal" onClick={() => A.invDel(i.id)} aria-label={`Remover ${i.nome}`}><Ico n="x" /></button>
      </div>
    </div>
  );
}

const MOEDAS: ["pc" | "pp" | "pe" | "po" | "pl", string, string][] = [["pc", "PC", "Peças de cobre"], ["pp", "PP", "Peças de prata"], ["pe", "PE", "Peças de electro"], ["po", "PO", "Peças de ouro"], ["pl", "PL", "Peças de platina"]];

export function TelaInv() {
  const s = useStore(), A = acoes(s), c = s.C!;
  const ca = R.ca(c);
  const [cat, setCat] = useState("arma:Adaga"), [qtd, setQtd] = useState("1");
  const [livre, setLivre] = useState(""), [valor, setValor] = useState(""), [nota, setNota] = useState(""), [qtdL, setQtdL] = useState("1");
  const tesouro = R.valorItens(c);
  const grupos: [Item["tipo"], string, string][] = [["arma", "Armas", "lacre"], ["armadura", "Armaduras", "petroleo"], ["escudo", "Escudos", "petroleo"], ["item", "Mochila", "mostarda"]];
  return (
    <div className="colunas">
      <div className="col-fixa">
        <Painel titulo="Em mãos e no corpo" cor="petroleo" x="objeto">
          <div className="resumo-inv">
            <Stat k="ca" v={ca.valor} rot="CA atual" s={ca.nome} />
            <div className="stat"><div className="v">{R.maosUsadas(c)}/2</div><div className="k">Mãos ocupadas</div></div>
          </div>
          <div className="bolsa" role="group" aria-label="Moedas">
            {MOEDAS.map(([k, sigla, nome]) => {
              const v = k === "po" ? c.po : c.moedas?.[k] ?? 0;
              return (
                <label key={k} className={`bolsa-moeda m-${k}`} title={nome}>
                  <span>{sigla}</span>
                  <input key={v} type="number" min={0} inputMode="numeric" defaultValue={v} onBlur={(e) => A.moeda(k, e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label={nome} />
                </label>
              );
            })}
          </div>
          <p className="peq mut bolsa-total"><Emb n="moeda" /> Na bolsa: <b>{R.totalPo(c).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} po</b> ao todo. 10 pc = 1 pp, 10 pp = 1 po, 1 pe = 5 pp, 1 pl = 10 po.</p>
          {tesouro > 0 && <p className="peq tesouro"><Emb n="moeda" /> Itens de valor na mochila: <b>{tesouro.toLocaleString("pt-BR")} po</b> (fora o ouro).</p>}
          {ca.avisos.length > 0 && <div className="card info peq">{ca.avisos.map((a, k) => <div key={k}>{a}</div>)}</div>}
          <p className="peq mut" style={{ margin: "12px 0 0" }}>
            Você tem 2 mãos: escudo ocupa 1, armas de duas mãos ocupam 2. Só uma armadura por vez.{" "}
            {c.emCombate ? <><b>Em combate:</b> sacar ou guardar uma arma usa a interação grátis do turno; escudo custa 1 ação; armadura não dá para trocar.</> : "Fora de combate, trocar é livre (armadura pesada leva 10 minutos para vestir)."}
          </p>
        </Painel>
        <Painel titulo="Adicionar item" cor="musgo">
          <div className="add-item">
            <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Item do catálogo">
              <optgroup label="Armas">{D.armas.map((a) => <option key={a.n} value={`arma:${a.n}`}>{a.n} ({a.dano})</option>)}</optgroup>
              <optgroup label="Armaduras">
                {D.armaduras.map((a) => <option key={a.n} value={`armadura:${a.n}`}>{a.n} (CA {a.ca})</option>)}
                <option value="escudo:Escudo">Escudo (+2 CA)</option>
              </optgroup>
              <optgroup label="Pacotes"><option value="pacote:sacerdote">Pacote de sacerdote</option><option value="pacote:aventureiro">Pacote de aventureiro</option></optgroup>
              <optgroup label="Poções">{D.pocoes.map((p) => <option key={p.n} value={`item:${p.n}`}>{p.n} ({p.r})</option>)}</optgroup>
              <optgroup label="Itens comuns">{D.itensComuns.map((n) => <option key={n} value={`item:${n}`}>{n}</option>)}</optgroup>
            </select>
            <input type="number" value={qtd} min={1} onChange={(e) => setQtd(e.target.value)} aria-label="Quantidade" />
            <button type="button" className="btn c-musgo" onClick={() => A.invAdd(cat, qtd)}>Adicionar</button>
          </div>
        </Painel>
        <Painel titulo="Item que o Mestre deu" cor="mostarda">
          <p className="peq mut">Tesouro, objeto de missão, qualquer coisa que não está no catálogo.</p>
          <form className="add-mestre" onSubmit={(e) => { e.preventDefault(); if (!livre.trim()) return; A.invLivre(livre, valor, nota, qtdL); setLivre(""); setValor(""); setNota(""); setQtdL("1"); }}>
            <label className="rotulo nome"><span>Nome</span><input type="text" placeholder="Cálice de Selenita" value={livre} onChange={(e) => setLivre(e.target.value)} /></label>
            <label className="rotulo"><span>Vale (po)</span><input type="number" min={0} step="any" inputMode="decimal" placeholder="60" value={valor} onChange={(e) => setValor(e.target.value)} /></label>
            <label className="rotulo"><span>Qtd.</span><input type="number" min={1} value={qtdL} onChange={(e) => setQtdL(e.target.value)} /></label>
            <label className="rotulo nota"><span>Anotação (opcional)</span><input type="text" placeholder="Achado na cripta; o Mestre disse que brilha ao luar" value={nota} onChange={(e) => setNota(e.target.value)} /></label>
            <button type="submit" className="btn c-mostarda" disabled={!livre.trim()}><Ico n="plus" /> Guardar na mochila</button>
          </form>
        </Painel>
      </div>
      <div>
        {grupos.map(([t, n, cor]) => {
          const g = c.inv.filter((i) => i.tipo === t);
          return g.length ? <Painel key={t} titulo={n} cor={cor}>{g.map((i) => <ItemInv key={i.id} i={i} />)}</Painel> : null;
        })}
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
        <button type="button" className="btn c-musgo" onClick={() => { A.abrirNivel(false); s.atualizarUi({ sub: "magias" }); A.aba("preparar"); }}>Preparar magias</button>
        <button type="button" className="btn" onClick={() => A.abrirNivel(false)}>Fechar</button>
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
        Você tem {c.xp} XP; o nível {nv} pede {need}.{" "}
        {c.xp >= need ? <><Ico n="check" /> Pode subir!</> : `Ainda faltam ${need - c.xp} XP. (Se o Mestre disser que você subiu, pode continuar mesmo assim.)`}
      </div>
      <Painel titulo="O que você ganha" cor="mostarda">
        <ul className="lista-simples">
          <li>Pontos de vida: +{L.hpModo === "rolar" ? (L.hpRoll || "?") : 6} + Constituição ({sn(R.m(c, "con"))}) por nível</li>
          {p.prof !== R.prof(c.nivel) && <li>Bônus de proficiência sobe para <b>{sn(p.prof)}</b></li>}
          {p.feats.map((f) => <li key={f.nome}><b>{f.nome}</b> <span className="mut">({f.fonte})</span>: {f.desc} {f.id ? <Ix k={`feat:${f.id}`} /> : null}</li>)}
          {p.slotsDepois.join() !== p.slotsAntes.join() && <li>Espaços de magia: <b>{p.slotsDepois.map((x, i) => `${x}×${i + 1}°`).join(", ")}</b> (antes: {p.slotsAntes.length ? p.slotsAntes.map((x, i) => `${x}×${i + 1}°`).join(", ") : "nenhum"})</li>}
          {p.prepDepois !== p.prepAntes && <li>Magias preparadas: <b>{p.prepAntes} → {p.prepDepois}</b></li>}
          {p.magiasJur.length > 0 && <li>Magias do juramento (sempre preparadas): <b>{p.magiasJur.join(", ")}</b></li>}
          {p.novasListas > 0 && <li>Você poderá preparar magias de <b>{p.novasListas}° nível</b>!</li>}
        </ul>
        <div className="confirmar-nivel"><button type="button" className={`btn ${ui.pos ? "" : "c-musgo"}`} onClick={A.lvConfirma}><Ico n="trophy" /> Subir para o nível {nv}</button></div>
      </Painel>
      </div>
      <div>
      <Painel titulo="1. Pontos de vida" cor="lacre" x="pvnivel">
        <Opcao on={L.hpModo !== "rolar"}>
          <input type="radio" name="hpm" checked={L.hpModo !== "rolar"} onChange={() => A.lvSet("hpModo", "media")} /> <b>Valor fixo (6)</b> — simples e seguro
        </Opcao>
        <Opcao on={L.hpModo === "rolar"}>
          <input type="radio" name="hpm" checked={L.hpModo === "rolar"} onChange={() => A.lvSet("hpModo", "rolar")} /> <b>Rolar 1d10</b>{" "}
          {L.hpModo === "rolar" && <><button type="button" className="btn peq" onClick={A.lvRolar}>Rolar</button> {L.hpRoll ? <>Resultado: <b>{L.hpRoll}</b></> : null}</>}
        </Opcao>
      </Painel>

      {p.estilo && (
        <>
          <Painel titulo={`${n++}. Estilo de Luta`} cor="petroleo">
            <p className="peq mut">Escolha 1. Se tiver dúvida, escolha <b>Defesa</b>.</p>
            {Object.entries(D.estilos).map(([k, e]) => (
              <Opcao key={k} on={L.estilo === k}>
                <input type="radio" name="est" checked={L.estilo === k} onChange={() => A.lvSet("estilo", k)} />
                <b>{e.nome}</b> <Ix k={`estilo:${k}`} /><div className="peq">{e.desc}</div><div className="peq mut">Boa se: {e.quando}</div>
              </Opcao>
            ))}
          </Painel>
        </>
      )}
      {p.juramento && (
        <>
          <Painel titulo={`${n++}. Juramento Sagrado`} cor="lacre">
            <p className="peq mut">Define sua história e seus poderes. Para iniciantes, <b>Devoção</b> é o mais direto.</p>
            {Object.entries(D.juramentos).map(([k, j]) => (
              <Opcao key={k} on={L.juramento === k}>
                <input type="radio" name="jur" checked={L.juramento === k} onChange={() => A.lvSet("juramento", k)} />
                <b>{j.nome}</b> <Ix k={`jur:${k}`} /><div className="peq">{j.resumo}</div>
                <div className="peq mut">Magias sempre prontas (nv 3): {j.magias[3]!.join(", ")}</div>
                <div className="peq mut">Dogmas: {j.dogmas.join("; ")}.</div>
              </Opcao>
            ))}
          </Painel>
        </>
      )}
      {p.asi && (
        <>
          <Painel titulo={`${n++}. Atributo ou talento`} cor="mostarda" x="asi">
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
                      <b>{t.rec ? <><Indicado />{" "}</> : null}{t.nome}</b> <Ix k={`tal:${t.id}`} />{t.pre ? <span className="peq mut"> (pré-requisito: {R.preTexto(t)})</span> : null}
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
          </Painel>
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

// artefato privado no claude.ai: abre para quem está logado na conta dona
const GUIA_ESCRITO = "https://claude.ai/artifact/X7b3Jn5QfeeQv6uwcuxuxh";

export function TelaAjuda() {
  const s = useStore(), A = acoes(s), c = s.C!, ui = s.ui;
  const [favNome, setFavNome] = useState("");
  const contas = CHAVES_SIMPLES.filter((k) => k !== "aura" || c.nivel >= 6);
  return (
    <>
      <div className="dica-balao"><span className="hex"><Emb n="chave" /></span><p className="balao">Durante a partida, fique em <b>Jogar</b>: turno, ordem de iniciativa, ataques e tudo o que dá para usar agora. Entre as sessões, use <b>Preparar</b>. Todo <Ico n="info" /> explica a regra com os seus números e diz a página do Livro do Jogador.</p></div>
      <Painel titulo="Seu primeiro combate" cor="lacre" x="combate">
        <div className="tutorial">
          <video controls preload="metadata" poster="/tutorial/capa.jpg" src="/tutorial/guia-de-batalha.mp4" aria-label="Vídeo: guia de batalha do Grimório" />
          <div className="tutorial-txt">
            <p>Em 4 minutos, uma luta inteira do Theryn no app: iniciar o combate, montar a ordem, atacar, usar a Destruição Divina, cair a 0 PV e descansar no fim.</p>
            <div className="botoes">
              <a className="btn c-lacre" href={GUIA_ESCRITO} target="_blank" rel="noopener noreferrer"><Ico n="scroll" /> Ler o guia escrito</a>
            </div>
            <p className="peq mut">O guia tem um print de cada passo e o que fazer quando algo foge do plano.</p>
          </div>
        </div>
        <ol className="passos-ajuda passos-combate">{D.primeiroCombate.map((x) => <li key={x}>{x}</li>)}</ol>
      </Painel>
      <div className="colunas iguais">
        <div>
          <Painel titulo="Regras com as suas contas" cor="petroleo">
            <p className="peq mut">Toque para ver o que é, como o número é calculado com os <b>seus</b> valores e onde está no livro.</p>
            <div className="contas-ajuda">{contas.map((k) => <button key={k} type="button" className="btn sm" onClick={() => s.abrirModal(k)}>{NOMES_CONTAS[k]} <Ico n="info" /></button>)}</div>
          </Painel>
          <Painel titulo="Condições" cor="lacre" x="condicoes">
            <p className="peq mut">Na página Ficha você marca as condições e o app aplica as regras delas.</p>
            {D.condicoes.map(([k, v]) => <div key={k} className="item"><div><b>{k}</b><div className="peq">{v}</div></div><Ix k={`cond:${k}`} /></div>)}
          </Painel>
        </div>
        <div>
          <Painel titulo="Glossário" cor="mostarda">{D.glossario.map(([k, v]) => <div key={k} className="item"><div><b>{k}</b><div className="peq">{v}</div></div></div>)}</Painel>
          <Painel titulo="Guardar uma cópia" cor="musgo">
            <p className="peq mut">Seu personagem fica salvo no seu banco de dados (Supabase). O arquivo é uma segunda cópia.</p>
            <div className="botoes">
              <button type="button" className="btn" onClick={A.exportar}>Exportar personagem</button>
              <label className="btn">Importar<input type="file" accept="application/json" hidden onChange={(e) => { void A.importar(e.target.files?.[0]); e.target.value = ""; }} /></label>
              <button type="button" className="btn mal" onClick={() => void A.reiniciar()}>Apagar e criar outro</button>
            </div>
          </Painel>
          <Painel titulo="Histórico de versões" cor="petroleo">
            <p className="peq mut">Marque uma versão com a estrela para guardar um ponto de volta: ela não é apagada nunca. As cópias automáticas (antes das mudanças, no máximo uma a cada 5 minutos) aparecem abaixo.</p>
            <form className="fav-nova" onSubmit={(e) => { e.preventDefault(); void A.guardarFavorita(favNome); setFavNome(""); }}>
              <input type="text" maxLength={60} placeholder="Nome (ex.: Antes do nível 5)" value={favNome} onChange={(e) => setFavNome(e.target.value)} aria-label="Nome da versão favorita" />
              <button type="submit" className="btn c-mostarda"><Ico n="star" /> Guardar a ficha de agora</button>
            </form>
            {!ui.versoes ? (
              <button type="button" className="btn" onClick={() => void A.verVersoes()}>Ver versões</button>
            ) : (
              <>
                {ui.semFavoritas && <p className="peq motivo"><Ico n="lock" /> Para favoritar, rode a migration 004 no Supabase (veja supabase/LEIA-ME.md). O histórico continua funcionando.</p>}
                {!ui.versoes.length && <p className="peq">Ainda não há versões.</p>}
                {ui.versoes.map((x) => (
                  <div key={x.id} className={`item versao ${x.favorita ? "fav" : ""}`}>
                    <button type="button" className="estrela" aria-pressed={!!x.favorita} disabled={ui.semFavoritas} title={x.favorita ? "Tirar dos favoritos" : "Marcar como favorita"} aria-label={x.favorita ? "Tirar dos favoritos" : "Marcar como favorita"} onClick={() => void A.favoritar(x.id, !x.favorita)}><Ico n="star" /></button>
                    <div>
                      <b>{x.rotulo || new Date(x.criado_em).toLocaleString("pt-BR")}</b>
                      <div className="peq mut">{x.rotulo ? `${new Date(x.criado_em).toLocaleString("pt-BR")}, ` : ""}nível {x.nivel}, PV {x.pv}, {x.itens} itens no inventário</div>
                    </div>
                    <button type="button" className="btn sm" onClick={() => void A.restaurar(x.id)}>Restaurar</button>
                  </div>
                ))}
              </>
            )}
          </Painel>
        </div>
      </div>
      <p className="peq mut">Regras: Livro do Jogador de D&amp;D 5ª edição (2014). As páginas citadas são as do original em inglês (Player&apos;s Handbook); o nome em inglês ajuda a achar o verbete em qualquer edição. Onde o PDF traduzido tem erros de regra, este guia segue o texto original (ex.: Voto de Inimizade é ação bônus).</p>
    </>
  );
}
