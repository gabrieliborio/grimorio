// Teste da ordem de iniciativa: npm test
import assert from "node:assert";
import * as R from "./regras.ts";
import * as Ini from "./iniciativa.ts";

const c = R.novoPersonagem({ nome: "Theryn", racaId: "meio-elfo", antId: "soldado", base: { for: 15, des: 10, con: 14, int: 8, sab: 12, car: 13 }, livres: ["for", "con"], periciasClasse: ["medicina", "persuasao"], periciasExtras: ["intuicao", "percepcao"] });
R.iniciarCombate(c);
Ini.comecar(c, 12);
assert.strictEqual(Ini.daVez(c)!.nome, "Theryn", "sozinho, a vez é sua");

// montagem da ordem: quem tem mais iniciativa começa
Ini.adicionar(c, "Goblin", 15, "inimigo");
Ini.adicionar(c, "Lia", 8, "aliado");
Ini.adicionar(c, "Orc", 12, "inimigo"); // empate com você: você entrou antes
assert.deepStrictEqual(Ini.ordenar(c.iniciativa!).map((x) => x.nome), ["Goblin", "Theryn", "Orc", "Lia"]);
assert.strictEqual(Ini.daVez(c)!.nome, "Goblin", "começa a maior iniciativa");
assert.ok(c.iniciativa!.primeiraVez, "seu primeiro turno ainda vai chegar");

// passar a vez: chega a você (primeiro turno já preparado), depois os outros, depois nova rodada
let r = Ini.passarVez(c);
assert.ok(r.minha && r.primeira && !r.novaRodada, "vez do Theryn, primeiro turno");
r = Ini.passarVez(c); assert.strictEqual(r.quem!.nome, "Orc");
Ini.alternarFora(c, c.iniciativa!.lista.find((x) => x.nome === "Lia")!.id); // Lia caiu: pula
r = Ini.passarVez(c);
assert.ok(r.novaRodada && (r.quem!.nome as string) === "Goblin" && c.iniciativa!.rodada === 2, "pula quem está fora e abre a rodada 2");
r = Ini.passarVez(c);
assert.ok(r.minha && !r.primeira, "segundo turno seu: é um turno novo");

// adicionar depois que a luta andou não muda de quem é a vez
Ini.adicionar(c, "Lobo", 20, "inimigo");
assert.strictEqual(Ini.daVez(c)!.nome, "Theryn");
// remover quem está na vez passa a vez
Ini.passarVez(c); assert.strictEqual(Ini.daVez(c)!.nome, "Orc");
Ini.remover(c, Ini.daVez(c)!.id);
assert.ok(Ini.daVez(c)!.nome !== "Orc" && !c.iniciativa!.lista.some((x) => x.nome === "Orc"), "remover a vez atual passa para o próximo");
assert.ok(!Ini.adicionar(c, "", 3, "inimigo").ok, "nome obrigatório");
console.log("OK: iniciativa passou");
