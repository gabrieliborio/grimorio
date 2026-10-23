import { abrir } from "./cdp.mjs";
const b = await abrir(+(process.env.LARG || 1000), 900);
const B = "http://localhost:3100";
let falhas = 0;
const ok = (c, m) => { console.log(c ? "ok  " : "FALHA", m); if (!c) falhas++; };
const txt = () => b.js("document.body.innerText");
const aba = async (n) => { await b.clicarTexto(n, ".aba"); await b.esperar(300); };
const banco = async () => (await (await fetch("http://127.0.0.1:54321/__log")).json()).tabelas;
const topo = () => b.js("document.querySelector('#topo .marca span')?.textContent");
const pv = () => b.js("document.querySelector('.res.pv .t > span:last-child').textContent");
const noCard = (h2, t) => b.js(`(()=>{const h=[...document.querySelectorAll('h2')].find(e=>e.textContent.includes(${JSON.stringify(h2)}));const l=[...h.nextElementSibling.querySelectorAll('label')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(t)}));l.click();return true})()`);
try {
  await b.ir(B + "/"); await b.esperar(3500);
  ok((await b.js("location.pathname")) === "/", "abre direto no app (sem login)");
  ok((await txt()).includes("Crie seu Paladino"), "banco vazio abre a criação");
  // cria o Theryn
  await b.digitar("input[placeholder='Nome do personagem']", "Theryn");
  await b.digitar("select[aria-label=Raça]", "meio-elfo"); await b.esperar(300);
  await b.clicarTexto("Força +1", "label"); await b.clicarTexto("Constituição +1", "label");
  await noCard("2. Raça", "Intuição"); await noCard("2. Raça", "Percepção");
  await b.digitar("select[aria-label=Antecedente]", "soldado"); await b.esperar(300);
  for (const [k, v] of [["Força", 15], ["Destreza", 10], ["Constituição", 14], ["Inteligência", 8], ["Sabedoria", 12], ["Carisma", 13]]) await b.digitar(`select[aria-label='Valor base de ${k}']`, String(v));
  await noCard("5. Perícias", "Medicina"); await noCard("5. Perícias", "Persuasão");
  await b.digitar("select[aria-label='Primeira arma']", "Machado de Batalha");
  await b.clicarTexto("Criar meu paladino"); await b.esperar(1500);
  ok((await topo()).includes("Theryn · nível 1"), "personagem criado");
  let t = await banco(); ok(t.rpg_personagens.length === 1 && t.rpg_personagens[0].dados.atr.car === 15, "gravado no banco (CAR 15 = 13+2)");
  ok(t.rpg_personagens[0].dados.pericias.sort().join() === "atletismo,intimidacao,intuicao,medicina,percepcao,persuasao", "6 perícias da ficha");
  // erro de gravação
  await fetch("http://127.0.0.1:54321/__erro?on=1");
  await b.digitar("input[placeholder=valor]", "3"); await b.clicarTexto("Recebi dano"); await b.esperar(1200);
  ok((await txt()).includes("Não consegui salvar"), "falha de gravação avisa na tela");
  ok((await b.js("document.querySelector('.barra-heroi .status').textContent")).includes("não salvou"), "indicador 'não salvou' no topo");
  await fetch("http://127.0.0.1:54321/__erro?on=0");
  await b.digitar("input[placeholder=valor]", "1"); await b.clicarTexto("Fui curado"); await b.esperar(1200);
  t = await banco(); ok(t.rpg_personagens[0].dados.pvAtual === 10, "volta a gravar depois do erro (PV 10 no banco)");
  // sobe até 4 e confere os números da ficha PDF
  for (const [nv, passo] of [[2, async () => { await b.clicarTexto("Duelismo", "label"); }], [3, async () => { await b.clicarTexto("Juramento de Vingança", "label"); }], [4, async () => { await b.clicarTexto("+1 em dois atributos", "label"); await b.digitar("select[aria-label='Primeiro atributo']", "car"); await b.digitar("select[aria-label='Segundo atributo']", "con"); }]]) {
    await aba("Subir de nível"); await passo(); await b.clicarTexto("Subir para o nível " + nv); await b.esperar(500);
  }
  ok((await pv()).endsWith("/40"), "PV máximo 40 como na ficha do PDF");
  ok((await b.js("[...document.querySelectorAll('.res')].find(e=>e.textContent.includes('CA')).textContent.replace(/\\D/g,'')")) === "18", "CA 18");
  await aba("Ficha"); const f = await txt();
  ok(/CD (das )?magias?/.test(f) && /\b13\b/.test(f), "CD das magias 13");
  await aba("Combate"); await b.clicarTexto("Iniciar combate"); await b.esperar(500);
  await b.clicarTexto("Atacar", ".btn"); await b.esperar(600); await b.clicarTexto("Acertou"); await b.clicarTexto("Rolar dano"); await b.esperar(300);
  ok((await txt()).includes("Destruição Divina"), "Destruição Divina oferecida após acerto");
  await b.clicarTexto("Usar Destruição Divina"); await b.esperar(300);
  ok((await txt()).includes("radiante"), "Destruição Divina rolada");
  ok((await txt()).includes("Sem custo") && (await txt()).includes("Habilidades com usos") && (await txt()).includes("Gasta espaço de magia") && (await txt()).includes("Sempre ativo"), "arsenal agrupado por custo + passivas");
  await b.clicarTexto("Cura", ".filtros button"); await b.esperar(200);
  ok((await b.js("[...document.querySelectorAll('.acao-item')].every(e=>e.className.includes('cat-cura'))")), "filtro Cura mostra só itens de cura");
  await b.clicarTexto("Tudo", ".filtros button");
  await b.clicarTexto("Encerrar combate");
  // histórico e restaurar
  await aba("Inventário"); await b.js("[...document.querySelectorAll('.item')].find(e=>e.textContent.includes('Água')||e.textContent.includes('Cobertor')).querySelector('button.mal').click()"); await b.esperar(900);
  await aba("Ajuda"); await b.clicarTexto("Ver versões"); await b.esperar(800);
  ok((await txt()).includes("itens no inventário"), "histórico lista versões");
  const antes = (await banco()).rpg_personagens[0].dados.inv.length;
  b.js("window.confirm=()=>true"); await b.clicarTexto("Restaurar"); await b.esperar(1500);
  const depois = (await banco()).rpg_personagens[0].dados.inv.length;
  ok(depois >= antes, `restaurar devolve itens (${antes} → ${depois})`);
  // apagar e criar outro
  await b.clicarTexto("Apagar e criar outro"); await b.esperar(1200);
  ok((await txt()).includes("Crie seu Paladino") && (await banco()).rpg_personagens.length === 0 && (await banco()).rpg_versoes.length > 0, "apagar volta à criação e mantém o histórico");
} catch (e) { console.log("ERRO", e.message); falhas++; }
console.log("erros JS:", b.erros, "\nlogs:", b.logs.filter((l) => !l.includes("scroll-behavior")).slice(0, 6));
console.log(falhas ? `${falhas} FALHA(S)` : "TUDO OK");
b.fechar();
