import { abrir } from "./cdp.mjs";
const b = await abrir(+(process.env.LARG || 1000), 900);
const B = "http://localhost:3100";
let falhas = 0;
const ok = (c, m) => { console.log(c ? "ok  " : "FALHA", m); if (!c) falhas++; };
const txt = () => b.js("document.body.innerText");
const aba = async (n) => { await b.clicarTexto(n, ".aba-livro"); await b.esperar(300); };
const banco = async () => (await (await fetch("http://127.0.0.1:54321/__log")).json()).tabelas;
const topo = () => b.js("document.querySelector('.ph-nome')?.textContent || document.querySelector('.res.nivel .rot')?.textContent");
const pv = () => b.js("document.querySelector('.res.vida .t > span:last-child').textContent");
const noCard = (h2, t) => b.js(`(()=>{const h=[...document.querySelectorAll('h2')].find(e=>e.textContent.includes(${JSON.stringify(h2)}));const l=[...h.parentElement.querySelectorAll('label')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(t)}));l.click();return true})()`);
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
  // clique de verdade (não .click()) na aba "Ficha": no computador 8 px acima dela (área de toque que passa da aba visível); no celular a faixa fixa do herói cobre essa folga
  await aba("Jogar"); await b.js("window.scrollTo(0,0)"); await b.esperar(300);
  const ponto = await b.js(`(()=>{const r=[...document.querySelectorAll('.aba-livro')].find(e=>e.textContent.includes('Ficha')).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+(window.innerWidth>=1200?-8:4)}})()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await b.cmd("Input.dispatchMouseEvent", { type, x: ponto.x, y: ponto.y, button: "left", clickCount: 1 });
  await b.esperar(500);
  ok(await b.js(`document.querySelector('.aba-livro[aria-selected=true]').textContent.includes('Ficha')`), "clique de verdade perto da aba troca de página");
  await aba("Jogar");
  ok((await topo()) === "Theryn", "personagem criado");
  let t = await banco(); ok(t.rpg_personagens.length === 1 && t.rpg_personagens[0].dados.atr.car === 15, "gravado no banco (CAR 15 = 13+2)");
  ok(t.rpg_personagens[0].dados.pericias.sort().join() === "atletismo,intimidacao,intuicao,medicina,percepcao,persuasao", "6 perícias da ficha");
  // erro de gravação
  // dano e cura: na placa (desktop) ou no painel rápido da barra (celular)
  const desktop = await b.js("getComputedStyle(document.querySelector('.placa-heroi')).display !== 'none'");
  const pvRapido = async (tipo, n) => {
    if (desktop) { await b.digitar(".placa-heroi .pv-controle input", String(n)); await b.clicarTexto(tipo === "dano" ? "Dano" : "Cura", ".placa-heroi .pv-botoes button"); }
    else {
      if (!(await b.js("!!document.querySelector('.pv-rapido')"))) await b.js("document.querySelector('.res.vida').click()");
      await b.esperar(200); await b.digitar(".pv-rapido input", String(n)); await b.clicarTexto(tipo === "dano" ? "Dano" : "Cura", ".pv-rapido .pv-botoes button");
    }
    await b.esperar(1200);
  };
  const subirNivel = async () => { await b.js("(document.querySelector('.placa-heroi .ph-nivel')?.offsetParent ? document.querySelector('.ph-nivel') : [...document.querySelectorAll('.res')].find(e=>/nível \\d/.test(e.textContent))).click()"); await b.esperar(400); };
  await fetch("http://127.0.0.1:54321/__erro?on=1");
  await pvRapido("dano", 3);
  ok((await txt()).includes("Não consegui salvar"), "falha de gravação avisa na tela");
  await fetch("http://127.0.0.1:54321/__erro?on=0");
  await pvRapido("cura", 1);
  t = await banco(); ok(t.rpg_personagens[0].dados.pvAtual === 10, "volta a gravar depois do erro (PV 10 no banco)");
  // desfazer a cura pelo aviso de baixo
  await b.clicarTexto("Desfazer", "#toast button"); await b.esperar(1200);
  t = await banco(); ok(t.rpg_personagens[0].dados.pvAtual === 9, "Desfazer devolve os PV (9 no banco)");
  await pvRapido("cura", 1);
  // sobe até 4 pela janela de subir de nível
  for (const [nv, passo] of [[2, async () => { await b.clicarTexto("Duelismo", "label"); }], [3, async () => { await b.clicarTexto("Juramento de Vingança", "label"); }], [4, async () => { await b.clicarTexto("+1 em dois atributos", "label"); await b.digitar("select[aria-label='Primeiro atributo']", "car"); await b.digitar("select[aria-label='Segundo atributo']", "con"); }]]) {
    await subirNivel(); await passo(); await b.clicarTexto("Subir para o nível " + nv); await b.esperar(500);
    ok((await txt()).includes(`Você agora é nível ${nv}`), `janela confirma o nível ${nv}`);
    await b.clicarTexto("Fechar", "[role=dialog] button"); await b.esperar(300);
  }
  ok((await pv()).endsWith("/40"), "PV máximo 40 como na ficha do PDF");
  ok((await b.js("[...document.querySelectorAll('.res')].find(e=>e.textContent.includes('CA')).textContent.replace(/\\D/g,'')")) === "18", "CA 18");
  ok(/13\s*CD (magia|das magias)/.test(await b.js("document.body.textContent")), "CD das magias 13");
  // combate com ordem de iniciativa
  await aba("Jogar"); await b.clicarTexto("Iniciar combate"); await b.esperar(500);
  ok(await b.js("!!document.querySelector('.ordem-lista')"), "ordem de iniciativa aparece ao iniciar o combate");
  await b.digitar(".ordem-lista .ordem-eu .ordem-ini", "12");
  await b.digitar(".ordem-add input[type=text]", "Goblin"); await b.digitar(".ordem-add input[type=number]", "15"); await b.clicarTexto("Adicionar", ".ordem-add button"); await b.esperar(400);
  ok((await b.js("[...document.querySelectorAll('.ordem-lista li .ordem-nome')].map(e=>e.textContent).join('|')")).startsWith("Goblin"), "Goblin (15) vem antes de você (12)");
  ok((await txt()).includes("vez de Goblin"), "começa a vez do Goblin");
  // ataca antes da sua vez (o app deixa); ao chegar o seu primeiro turno, a ação tem de voltar
  await b.clicarTexto("Acertei", ".arma .btn"); await b.esperar(500);
  ok((await txt()).includes("Você já fez"), "o ataque fora da vez gastou a ação");
  await b.clicarTexto("Goblin terminou"); await b.esperar(500);
  ok((await txt()).includes("sua vez"), "depois do Goblin, é a sua vez");
  ok(await b.js("[...document.querySelectorAll('.arma .botoes .btn')].some(e=>e.textContent.trim()==='Atacar'&&!e.disabled)"), "no seu primeiro turno dá para atacar de novo");
  // d20 rolado pela mesa (acerto garantido): o d20 do app pode dar 1 ou 20, que pulam o passo "Acertou?"
  await b.clicarTexto("Acertei", ".arma .btn"); await b.esperar(600);
  ok(await b.js("!!document.querySelector('.arma.ativa .passos')"), "passos do ataque dentro do cartão da arma");
  await b.clicarTexto("Rolar dano", ".passos button"); await b.esperar(300);
  ok((await txt()).includes("Destruição Divina?"), "Destruição Divina oferecida após acerto");
  await b.clicarTexto("Usar (", ".passos button"); await b.esperar(300);
  ok((await txt()).includes("radiante"), "Destruição Divina rolada");
  const tx = await txt();
  ok(tx.includes("Com a ação") && tx.includes("Com a ação bônus") && tx.includes("Com a reação") && tx.includes("Sempre ativo"), "o que usar agora separado por momento do turno");
  ok(!tx.includes("Último ataque"), "sem cartão separado de último ataque");
  await b.clicarTexto("Cura", ".filtros button"); await b.esperar(200);
  ok((await b.js("[...document.querySelectorAll('.usar .opcao-uso')].every(e=>e.className.includes('cat-cura'))")), "filtro Cura mostra só itens de cura");
  await b.clicarTexto("Tudo", ".filtros button");
  await b.clicarTexto("Terminar meu turno"); await b.esperar(400);
  ok((await txt()).includes("vez de Goblin") && (await txt()).includes("Rodada 2"), "volta ao Goblin na rodada 2");
  await b.clicarTexto("Encerrar combate");
  ok(await b.js("!document.querySelector('.ordem-lista')") && (await txt()).includes("Descanso longo"), "fora de combate: descanso aparece em Jogar");
  // equipamento (Preparar) e histórico
  await aba("Preparar"); await b.clicarTexto("Equipamento", ".sub-abas button");
  await b.js("[...document.querySelectorAll('.item-inv')].find(e=>e.textContent.includes('Água')||e.textContent.includes('Cobertor')).querySelector('button.mal').click()"); await b.esperar(900);
  await b.clicarTexto("Magias", ".sub-abas button");
  ok((await txt()).includes("0 de 5 magias preparadas"), "Preparar → Magias mostra o limite");
  await aba("Ficha");
  await b.js("[...document.querySelectorAll('.caract .opcao-uso')].find(e=>e.textContent.includes('Destruição Divina')).querySelector('.ix').click()"); await b.esperar(400);
  ok((await b.js("document.querySelector('[role=dialog] .fonte')?.textContent||''")).includes("página 85"), "ⓘ da Destruição Divina mostra a página do livro");
  await b.clicarTexto("Entendi", "[role=dialog] button"); await b.esperar(300);
  ok((await txt()).includes("Percepção passiva") && (await txt()).includes("Idiomas") && (await txt()).includes("Comum, Élfico"), "Ficha mostra sentidos, proficiências e idiomas");
  ok((await txt()).includes("Características") && (await txt()).includes("Origem"), "Ficha reúne características e origem");
  // versão favorita: guarda a ficha de agora, muda a ficha e volta para a favorita
  await aba("Ajuda");
  await b.digitar("input[aria-label='Nome da versão favorita']", "Antes do nível 5");
  await b.clicarTexto("Guardar a ficha de agora"); await b.esperar(1500);
  const fav = (await banco()).rpg_versoes.find((v) => v.favorita);
  ok(!!fav && fav.rotulo === "Antes do nível 5", "guarda a ficha de agora como favorita, com nome");
  const nInv = fav.dados.inv.length;
  await aba("Preparar"); await b.clicarTexto("Equipamento", ".sub-abas button"); await b.clicarTexto("Adicionar", ".add-item .btn"); await b.esperar(1200);
  ok((await banco()).rpg_personagens[0].dados.inv.length > nInv, "a ficha mudou depois de guardar a favorita");
  await aba("Ajuda"); b.js("window.confirm=()=>true");
  await b.clicarTexto("Restaurar", ".item.versao.fav button"); await b.esperar(1800);
  ok((await banco()).rpg_personagens[0].dados.inv.length === nInv, "restaurar a favorita devolve a ficha daquele momento");
  ok((await banco()).rpg_versoes.some((v) => !v.favorita && v.rotulo === "Antes de restaurar"), "restaurar guarda antes o estado de agora");
  await aba("Ajuda"); await b.clicarTexto("Ver versões"); await b.esperar(800);
  ok((await txt()).includes("itens no inventário"), "histórico lista versões");
  await b.js("document.querySelector('.item.versao.fav .estrela').click()"); await b.esperar(1000);
  ok(!(await banco()).rpg_versoes.some((v) => v.favorita), "estrela de novo tira dos favoritos");
  const antes = (await banco()).rpg_personagens[0].dados.inv.length;
  b.js("window.confirm=()=>true"); await b.clicarTexto("Restaurar"); await b.esperar(1500);
  const depois = (await banco()).rpg_personagens[0].dados.inv.length;
  ok(depois >= antes, `restaurar devolve itens (${antes} → ${depois})`);
  await b.clicarTexto("Apagar e criar outro"); await b.esperar(1200);
  ok((await txt()).includes("Crie seu Paladino") && (await banco()).rpg_personagens.length === 0 && (await banco()).rpg_versoes.length > 0, "apagar volta à criação e mantém o histórico");
} catch (e) { console.log("ERRO", e.message); falhas++; }
console.log("erros JS:", b.erros, "\nlogs:", b.logs.filter((l) => !l.includes("scroll-behavior")).slice(0, 6));
console.log(falhas ? `${falhas} FALHA(S)` : "TUDO OK");
b.fechar();
