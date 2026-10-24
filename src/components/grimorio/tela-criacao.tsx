"use client";

import { D, R, type Attr } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Painel } from "./bits";
import { Emb, Ico } from "./icons";
import { useStore, type CriaState } from "./store";

export { criaDef } from "./store";

const sn = R.sinal;
const VALORES = [15, 14, 13, 12, 10, 8];

/** Marca/desmarca um valor numa lista com limite (livres, perícias). */
function alternar(arr: string[], v: string, max: number) {
  const i = arr.indexOf(v);
  if (i >= 0) arr.splice(i, 1);
  else if (arr.length < max) arr.push(v);
}

export function TelaCriacao() {
  const s = useStore(), A = acoes(s), ui = s.ui;
  const X = ui.cria;
  if (!X) return null;
  const raca = D.racas.find((r) => r.id === X.racaId)!, ant = D.antecedentes.find((a) => a.id === X.antId)!;
  const jaTem = new Set([...ant.per, ...(raca.pericias || [])]);
  const final = {} as Record<Attr, number>;
  D.attrs.forEach(([k]) => { final[k] = (X.base[k] ?? 0) + (raca.bonus[k] || 0) + (X.livres.includes(k) ? 1 : 0); });
  const set = <K extends keyof CriaState>(k: K, v: CriaState[K]) =>
    s.editarCria((x) => {
      x[k] = v;
      if (k === "antId") {
        const a = D.antecedentes.find((o) => o.id === v)!;
        x.pc = x.pc.filter((id) => !a.per.includes(id));
        x.pe = x.pe.filter((id) => !a.per.includes(id));
      }
    });
  const tl = D.talentos.filter((t) => !t.pre), talSel = D.talentos.find((x) => x.id === X.tal);
  const marc = D.armas.filter((a) => a.cat === "marcial" && a.c), simp = D.armas.filter((a) => a.cat === "simples" && a.c);
  X.pe.forEach((id) => jaTem.add(id)); // perícias extras da raça também bloqueiam as da classe (usado a partir daqui)
  const periciasExtraDisp = D.pericias.filter(([id]) => !(ant.per.includes(id) || (raca.pericias || []).includes(id)) && !X.pc.includes(id));
  const disp = D.periciasClasse.filter((id) => !jaTem.has(id));

  return (
    <>
      <div className="dica-balao"><span className="hex"><Emb n="escudo" /></span><div className="balao"><h2 className="titulo-cria">Crie seu Paladino</h2><p>Vamos montar sua ficha em poucos passos. Não se preocupe: as sugestões já são boas para quem está começando. Tudo pode ser ajustado depois.</p></div></div>

      <div className="colunas iguais">
      <div>
      <Painel titulo="1. Nome" cor="mostarda"><input type="text" value={X.nome} onChange={(e) => set("nome", e.target.value)} placeholder="Nome do personagem" style={{ width: "100%" }} aria-label="Nome do personagem" /></Painel>

      <Painel titulo="2. Raça" cor="musgo">
        <select value={X.racaId} onChange={(e) => s.editarCria((x) => Object.assign(x, { racaId: e.target.value, livres: [], pe: [], tal: "", talAttr: "" }))} style={{ width: "100%" }} aria-label="Raça">
          {D.racas.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
        </select>
        <ul className="peq">{raca.tracos.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="peq"><b>Bônus de atributo:</b> {Object.entries(raca.bonus).map(([k, n]) => `${R.nomeAttr(k)} +${n}`).join(", ") || "—"}{raca.livres ? ` + ${raca.livres}× (+1) à sua escolha` : ""}</p>
        {raca.livres ? (
          <div className="linha">
            {D.attrs.filter(([k]) => !(raca.excluiLivre || []).includes(k)).map(([k, n]) => (
              <label key={k} className={`chip ${X.livres.includes(k) ? "sel" : ""}`}>
                <input type="checkbox" checked={X.livres.includes(k)} disabled={!X.livres.includes(k) && X.livres.length >= raca.livres!} onChange={() => s.editarCria((x) => alternar(x.livres, k, raca.livres!))} /> {n} +1
              </label>
            ))}
          </div>
        ) : null}
        {raca.extraPer ? (
          <>
            <p className="peq">Escolha {raca.extraPer} perícia(s) extra(s) ({X.pe.length}/{raca.extraPer}):</p>
            <div className="linha">
              {periciasExtraDisp.map(([id, n]) => (
                <label key={id} className={`chip ${X.pe.includes(id) ? "sel" : ""}`}>
                  <input type="checkbox" checked={X.pe.includes(id)} disabled={!X.pe.includes(id) && X.pe.length >= raca.extraPer!} onChange={() => s.editarCria((x) => alternar(x.pe, id, raca.extraPer!))} /> {n}
                </label>
              ))}
            </div>
          </>
        ) : null}
        {raca.talento ? (
          <>
            <p className="peq">Escolha 1 talento (★ = indicado):</p>
            <select value={X.tal} onChange={(e) => set("tal", e.target.value)} style={{ width: "100%" }} aria-label="Talento">
              <option value="">escolha…</option>
              {tl.map((t) => <option key={t.id} value={t.id}>{t.rec ? "★ " : ""}{t.nome}</option>)}
            </select>
            {talSel && <p className="peq">{talSel.desc}</p>}
            {talSel && talSel.asi && talSel.asi.length > 1 && (
              <div className="linha">+1 em:{" "}
                <select value={X.talAttr} onChange={(e) => set("talAttr", e.target.value)} aria-label="Atributo do talento">
                  {talSel.asi.map((a) => <option key={a} value={a}>{R.nomeAttr(a)}</option>)}
                </select>
              </div>
            )}
          </>
        ) : null}
      </Painel>

      <Painel titulo="3. Antecedente" cor="oliva">
        <select value={X.antId} onChange={(e) => set("antId", e.target.value)} style={{ width: "100%" }} aria-label="Antecedente">
          {D.antecedentes.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
        <p className="peq">
          <b>Perícias:</b> {ant.per.map((id) => D.pericias.find((p) => p[0] === id)![1]).join(" e ")}<br />
          <b>{ant.car}:</b> {ant.cd}<br />
          <b>Equipamento:</b> {ant.itens.join(", ")} e {ant.po} po.
        </p>
      </Painel>

      </div>
      <div>
      <Painel titulo="4. Atributos" cor="petroleo">
        <p className="peq mut">Distribua os valores 15, 14, 13, 12, 10 e 8 (cada um só pode ser usado uma vez: escolher um valor já usado troca os dois de lugar). A sugestão foca em Força e Carisma (o ideal do paladino). O bônus da raça é somado depois. O número grande é o valor final; &quot;mod&quot; é o <b>modificador</b> = (valor − 10) ÷ 2, arredondado para baixo: é ele que você soma nas rolagens. O personagem nasce no nível 1: se sua ficha é de nível maior, os aumentos de atributo (nível 4, 8…) entram depois, na aba <b>Subir de nível</b>.</p>
        <div className="grade">
          {D.attrs.map(([k, n]) => (
            <div key={k} className="stat">
              <div className="k">{n}</div>
              <select value={X.base[k]} onChange={(e) => s.editarCria((x) => {
                const novo = +e.target.value, antigo = x.base[k]!, outro = Object.keys(x.base).find((o) => o !== k && x.base[o] === novo);
                if (outro) x.base[outro] = antigo;
                x.base[k] = novo;
              })} aria-label={`Valor base de ${n}`}>
                {VALORES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
              <div className="v">{final[k]}</div>
              <div className="s">mod {sn(R.mod(final[k]))}</div>
            </div>
          ))}
        </div>
      </Painel>

      <Painel titulo="5. Perícias do Paladino" cor="petroleo">
        <p className="peq mut">Escolha 2 ({X.pc.length}/2 escolhidas). Atletismo (Força) é ótima para combate; Persuasão e Intuição ajudam a conversar. Perícias que o antecedente ou a raça já dão ficam bloqueadas (ter duas vezes não soma nada).</p>
        <div className="linha">
          {D.periciasClasse.map((id) => {
            const n = D.pericias.find((p) => p[0] === id)![1], bloq = jaTem.has(id);
            return (
              <label key={id} className={`chip ${X.pc.includes(id) ? "sel" : ""}`} title={D.periciaDesc[id as keyof typeof D.periciaDesc]}>
                <input type="checkbox" checked={X.pc.includes(id)} disabled={bloq || (!X.pc.includes(id) && X.pc.length >= 2)} onChange={() => s.editarCria((x) => alternar(x.pc, id, 2))} /> {n}{bloq ? " (já tem)" : ""}
              </label>
            );
          })}
        </div>
        <ul className="peq">{disp.map((id) => <li key={id}><b>{D.pericias.find((p) => p[0] === id)![1]}:</b> {D.periciaDesc[id as keyof typeof D.periciaDesc]}</li>)}</ul>
      </Painel>

      <Painel titulo="6. Equipamento inicial" cor="lacre">
        <p className="peq mut">Você sempre começa com cota de malha (CA 16) e um símbolo sagrado.</p>
        <div className="sec">Armas</div>
        <label className={`opcao ${X.e1 === "A" ? "on" : ""}`}><input type="radio" name="e1" checked={X.e1 === "A"} onChange={() => set("e1", "A")} /><b>Uma arma marcial + escudo</b> (recomendado: mais defesa)</label>
        <label className={`opcao ${X.e1 === "B" ? "on" : ""}`}><input type="radio" name="e1" checked={X.e1 === "B"} onChange={() => set("e1", "B")} /><b>Duas armas marciais</b></label>
        <div className="linha">
          <select value={X.a1} onChange={(e) => set("a1", e.target.value)} aria-label="Primeira arma">{marc.map((a) => <option key={a.n} value={a.n}>{a.n} ({a.dano})</option>)}</select>
          {X.e1 === "B" && <select value={X.a2} onChange={(e) => set("a2", e.target.value)} aria-label="Segunda arma">{marc.map((a) => <option key={a.n} value={a.n}>{a.n} ({a.dano})</option>)}</select>}
        </div>
        <p className="peq mut">Dica: Espada Longa (1d8, ou 1d10 com 2 mãos) é a escolha clássica. Espada Grande (2d6) causa mais dano, mas não combina com escudo.</p>
        <div className="sec">Arma extra</div>
        <label className={`opcao ${X.e2 === "A" ? "on" : ""}`}><input type="radio" name="e2" checked={X.e2 === "A"} onChange={() => set("e2", "A")} /><b>5 azagaias</b> (para arremessar de longe)</label>
        <label className={`opcao ${X.e2 === "B" ? "on" : ""}`}><input type="radio" name="e2" checked={X.e2 === "B"} onChange={() => set("e2", "B")} /><b>Uma arma simples corpo a corpo</b></label>
        {X.e2 === "B" && <select value={X.as} onChange={(e) => set("as", e.target.value)} aria-label="Arma simples">{simp.map((a) => <option key={a.n} value={a.n}>{a.n} ({a.dano})</option>)}</select>}
        <div className="sec">Pacote</div>
        <label className={`opcao ${X.e3 === "sacerdote" ? "on" : ""}`}><input type="radio" name="e3" checked={X.e3 === "sacerdote"} onChange={() => set("e3", "sacerdote")} /><b>Pacote de sacerdote</b> (velas, incenso, cobertor…)</label>
        <label className={`opcao ${X.e3 === "aventureiro" ? "on" : ""}`}><input type="radio" name="e3" checked={X.e3 === "aventureiro"} onChange={() => set("e3", "aventureiro")} /><b>Pacote de aventureiro</b> (corda, tochas, pé de cabra…)</label>
      </Painel>
      <div className="confirmar-nivel"><button type="button" className="btn c-musgo" onClick={A.criaOk}><Ico n="check" /> Criar meu paladino</button></div>
      </div>
      </div>
    </>
  );
}
