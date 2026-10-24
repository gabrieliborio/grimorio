// Toda magia, habilidade, talento, raça, antecedente e condição tem a página do livro: npm test
import assert from "node:assert";
import { D } from "./dados.ts";
import { M } from "./magias.ts";
import * as F from "./fontes.ts";

const falta = (nomes: string[], mapa: Record<string, unknown>) => nomes.filter((n) => !mapa[n]);
assert.deepStrictEqual(falta(M.map((m) => m.n), F.FONTE_MAGIA), [], "magias sem fonte");
const feats = [...D.classe, ...Object.values(D.juramentos).flatMap((j) => j.feats)].map((f) => f.id!).filter(Boolean);
assert.deepStrictEqual(falta(feats, F.FONTE_FEAT), [], "características sem fonte");
assert.deepStrictEqual(falta(Object.keys(D.juramentos), F.FONTE_JURAMENTO), [], "juramentos sem fonte");
assert.deepStrictEqual(falta(Object.keys(D.estilos), F.FONTE_ESTILO), [], "estilos sem fonte");
assert.deepStrictEqual(falta(D.talentos.map((t) => t.id), F.FONTE_TALENTO), [], "talentos sem fonte");
assert.deepStrictEqual(falta(D.racas.map((r) => r.id), F.FONTE_RACA), [], "raças sem fonte");
assert.deepStrictEqual(falta(D.antecedentes.map((a) => a.id), F.FONTE_ANTECEDENTE), [], "antecedentes sem fonte");
assert.deepStrictEqual(falta(D.condicoes.map((c) => c[0]), F.FONTE_CONDICAO), [], "condições sem fonte");
assert.deepStrictEqual(D.pericias.filter(([id, , a]) => !F.fontePericia(id, a)).map((p) => p[0]), [], "perícias sem fonte");
console.log("OK: fontes passaram");
