// Ordem de iniciativa: você, aliados e monstros, do maior para o menor.
// Empate: quem entrou primeiro na lista age antes.
import type { Combatente, OrdemIniciativa, Personagem } from "./types.ts";

export const ordenar = (o: OrdemIniciativa): Combatente[] =>
  o.lista.map((x, i) => ({ x, i })).sort((a, b) => b.x.ini - a.x.ini || a.i - b.i).map(({ x }) => x);

/** Começa a ordem com você (iniciativa rolada). */
export function comecar(c: Personagem, minhaIni: number) {
  c.iniciativa = { lista: [{ id: 1, nome: c.nome, ini: minhaIni, tipo: "eu", fora: false }], vez: 1, rodada: 1, seq: 2, primeiraVez: false, passou: false };
}

export function adicionar(c: Personagem, nome: string, ini: number, tipo: "aliado" | "inimigo") {
  const o = c.iniciativa;
  if (!o) return { ok: false as const, msg: "Inicie o combate primeiro." };
  if (!nome.trim()) return { ok: false as const, msg: "Dê um nome (ex.: Goblin 1)." };
  if (!Number.isFinite(ini)) return { ok: false as const, msg: "Digite a iniciativa (o número que a pessoa ou o Mestre rolou)." };
  o.lista.push({ id: o.seq++, nome: nome.trim(), ini, tipo, fora: false });
  // enquanto a ordem está sendo montada (ninguém passou a vez), começa quem tem a maior iniciativa
  if (!o.passou) ajustarInicio(o);
  return { ok: true as const };
}


function ajustarInicio(o: OrdemIniciativa) {
  const primeiro = ordenar(o).find((x) => !x.fora)!;
  o.vez = primeiro.id;
  // se quem começa não é você, seu primeiro turno ainda vai chegar
  o.primeiraVez = primeiro.tipo !== "eu";
}

export function mudarIni(c: Personagem, id: number, ini: number) {
  const o = c.iniciativa, x = o?.lista.find((y) => y.id === id);
  if (!o || !x || !Number.isFinite(ini)) return;
  x.ini = ini;
  if (!o.passou) ajustarInicio(o);
}

/** Tira alguém da ordem. Se era a vez dele, a vez passa (e o resultado volta, para preparar o seu turno se chegou a você). */
export function remover(c: Personagem, id: number): ReturnType<typeof passarVez> | null {
  const o = c.iniciativa;
  if (!o) return null;
  const x = o.lista.find((y) => y.id === id);
  if (!x || x.tipo === "eu") return null;
  const r = o.vez === id ? passarVez(c) : null;
  o.lista = o.lista.filter((y) => y.id !== id);
  return r;
}

/** Marca quem caiu ou saiu (a vez pula). Se estava na vez, a vez passa, como em remover. */
export function alternarFora(c: Personagem, id: number): ReturnType<typeof passarVez> | null {
  const o = c.iniciativa, x = o?.lista.find((y) => y.id === id);
  if (!o || !x || x.tipo === "eu") return null;
  x.fora = !x.fora;
  return x.fora && o.vez === id ? passarVez(c) : null;
}

/**
 * Passa a vez para o próximo da ordem (pulando quem está fora).
 * Devolve se agora é a sua vez e se é o seu PRIMEIRO turno (que já foi preparado ao iniciar o combate).
 */
export function passarVez(c: Personagem): { minha: boolean; primeira: boolean; novaRodada: boolean; quem: Combatente | null } {
  const o = c.iniciativa;
  if (!o) return { minha: true, primeira: false, novaRodada: true, quem: null };
  o.passou = true;
  const ativos = ordenar(o).filter((x) => !x.fora || x.id === o.vez);
  let i = ativos.findIndex((x) => x.id === o.vez);
  let novaRodada = false;
  for (let n = 0; n < ativos.length; n++) {
    i = (i + 1) % ativos.length;
    if (i === 0) novaRodada = true;
    if (!ativos[i]!.fora) break;
  }
  if (novaRodada) o.rodada++;
  const quem = ativos[i]!;
  o.vez = quem.id;
  const minha = quem.tipo === "eu", primeira = minha && o.primeiraVez;
  if (minha) o.primeiraVez = false;
  return { minha, primeira, novaRodada, quem };
}

export const daVez = (c: Personagem) => c.iniciativa?.lista.find((x) => x.id === c.iniciativa!.vez) ?? null;
