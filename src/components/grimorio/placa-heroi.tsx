"use client";

import { D, R } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Ico } from "./icons";
import { useStore } from "./store";
import { Recursos } from "./recursos";

const sn = R.sinal;

/**
 * Placa do herói: a ficha resumida pregada ao lado da mesa (desktop).
 * Tudo o que é preciso olhar durante o jogo, sem trocar de aba. Cada número abre a explicação da conta.
 */
export function PlacaHeroi() {
  const s = useStore(), A = acoes(s), c = s.C;
  if (!c) return null;
  const ui = s.ui, max = R.maxPV(c), pct = Math.max(0, Math.min(100, Math.round((c.pvAtual / max) * 100)));
  const raca = R.raca(c), ant = R.ant(c), jur = c.juramento ? D.juramentos[c.juramento]!.nome.replace("Juramento ", "") : null;
  const ca = R.ca(c);
  return (
    <aside className="placa placa-heroi" aria-label="Resumo do personagem">
      <header className="ph-cab">
        <button type="button" className="hex lg ph-nivel" onClick={() => A.abrirNivel(true)} title="Subir de nível">
          <span className="n">{c.nivel}</span>
        </button>
        <div>
          <h2 className="ph-nome">{c.nome}</h2>
          <p className="ph-quem">Paladino {jur ?? "sem juramento"}, nível {c.nivel}<br />{raca.nome}, {ant.nome.replace(" (recomendado)", "")}</p>
        </div>
      </header>

      <section className="ph-pv" aria-label="Pontos de vida">
        <button type="button" className={`barra ${pct < 35 ? "c-lacre" : ""}`} style={{ ["--p" as string]: `${pct}%` }} onClick={() => s.abrirModal("pv")}>
          <i /><b>{c.pvAtual} / {max} PV{c.pvTemp ? ` (+${c.pvTemp} temp.)` : ""}</b>
        </button>
        <div className="ph-pv-acoes">
          <input type="number" min={0} placeholder="valor" inputMode="numeric" value={ui.pvN} onChange={(e) => s.atualizarUi({ pvN: e.target.value })} aria-label="Valor de dano, cura ou PV temporários" />
          <button type="button" className="btn sm c-lacre" onClick={A.dano}>Dano</button>
          <button type="button" className="btn sm" onClick={A.cura} disabled={R.morto(c)}>Cura</button>
          <button type="button" className="btn sm fantasma" onClick={A.temp} title="PV temporários">Temp.</button>
        </div>
      </section>

      <section className="ph-numeros">
        <button type="button" onClick={() => s.abrirModal("ca")}><b>{ca.valor}</b><span>CA</span></button>
        <button type="button" onClick={() => s.abrirModal("ini")}><b>{sn(R.iniciativa(c))}</b><span>Iniciativa</span></button>
        <button type="button" onClick={() => s.abrirModal("desloc")}><b>{R.desloc(c)} m</b><span>Desloc.</span></button>
        <button type="button" onClick={() => s.abrirModal("prof")}><b>{sn(R.prof(c.nivel))}</b><span>Proficiência</span></button>
        <button type="button" onClick={() => s.abrirModal("ataques")}><b>{R.ataques(c)}</b><span>Ataques/ação</span></button>
        {c.nivel >= 2 && <button type="button" onClick={() => s.abrirModal("cd")}><b>{R.cd(c)}</b><span>CD magia</span></button>}
      </section>

      <section className="ph-attrs" aria-label="Atributos">
        {D.attrs.map(([k, n]) => (
          <button key={k} type="button" className={R.salvaProf(c, k) ? "tr-prof" : ""} onClick={() => s.abrirModal(`attr:${k}`)} title={`${n} ${c.atr[k]} · resistência ${sn(R.salva(c, k))}`}>
            <span className="ph-mod">{sn(R.m(c, k))}</span>
            <span className="ph-attr-nome">{n.slice(0, 3)}</span>
            <span className="ph-tr">TR {sn(R.salva(c, k))}</span>
          </button>
        ))}
      </section>

      <section className="ph-recursos">
        <Recursos />
      </section>

      {(c.emCombate || c.concentracao || c.condicoes.length > 0 || c.exaustao > 0) && (
        <section className="ph-estado" aria-label="Estado agora">
          {c.emCombate && <button type="button" className="ph-tag turno" onClick={() => A.aba("jogar")}><Ico n="sword" /> Rodada {c.rodada}</button>}
          {c.concentracao && <button type="button" className="ph-tag conc" onClick={() => s.abrirModal("conc")}><Ico n="eye" /> {c.concentracao}</button>}
          {c.condicoes.map((n) => <button key={n} type="button" className="ph-tag alerta" onClick={() => s.abrirModal(`cond:${n}`)}><Ico n="alert" /> {n}</button>)}
          {c.exaustao > 0 && <button type="button" className="ph-tag alerta" onClick={() => s.abrirModal("exaustao")}>Exaustão {c.exaustao}</button>}
        </section>
      )}
      {ui.nuvem === "erro" && <p className="ph-salvo erro"><Ico n="alert" /> Não salvou. Faça outra mudança para tentar de novo.</p>}
      {ui.nuvem === "salvando" && <p className="ph-salvo">Salvando…</p>}
    </aside>
  );
}
