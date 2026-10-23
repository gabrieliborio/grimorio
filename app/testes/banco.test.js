// Teste do armazenamento no banco (Supabase simulado): login, criar, gravar, erro, restaurar.
const out = []; const ok = (c, m) => { if (!c) out.push('FALHA: ' + m); };
window.onerror = (m, s, l) => { out.push('ERRO JS: ' + m + ' linha ' + l); };
const esperar = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  try {
    ok(DB.ativo, 'banco ativo com config');
    await esperar(50);
    ok(ui.login && document.getElementById('app').innerHTML.includes('Entrar no Grimório'), 'sem sessão mostra o login');
    document.getElementById('lg-email').value = 'eu@x.com'; document.getElementById('lg-senha').value = 'errada';
    await A.entrar(); ok(ui.login, 'senha errada continua no login');
    document.getElementById('lg-senha').value = 'ok'; await A.entrar(); await esperar(50);
    ok(!ui.login && !C && document.getElementById('app').innerHTML.includes('Crie seu Paladino'), 'logado sem personagem vai para a criação');
    ui.cria = criaDef(); ui.cria.pc = ['atletismo', 'persuasao']; A.criaOk(); await esperar(600);
    ok(FAKE.rows.length === 1 && FAKE.rows[0].dados.nome === 'Paladino', 'criar grava uma linha');
    ok(!localStorage.getItem(KEY), 'nada do personagem no navegador');
    C.po = 77; fim(); C.po = 78; fim(); await esperar(600);
    ok(FAKE.rows.length === 1 && FAKE.rows[0].dados.po === 78, 'mudança atualiza a mesma linha (sem duplicar)');
    const antes = FAKE.rows[0].dados.inv.length; const item = C.inv.find(i => i.tipo === 'item'); A.invDel(item.id); await esperar(600);
    ok(FAKE.rows[0].dados.inv.length === antes - 1, 'apagar item chega ao banco');
    FAKE.rows[0].dados = JSON.parse(JSON.stringify(FAKE.rows[0].dados)); FAKE.versoes = [{ id: 1, criado_em: new Date().toISOString(), nivel: 1, dados: { ...FAKE.rows[0].dados, inv: [...FAKE.rows[0].dados.inv, { id: 999, nome: 'Perdido', tipo: 'item', qtd: 1 }] } }];
    await A.verVersoes(); ok(ui.versoes && ui.versoes.length === 1, 'lista versões');
    window.confirm = () => true; await A.restaurar('1'); await esperar(600);
    ok(C.inv.some(i => i.nome === 'Perdido') && FAKE.rows[0].dados.inv.some(i => i.nome === 'Perdido'), 'restaurar devolve o item e grava');
    FAKE.erroGravar = true; C.po = 5; fim(); await esperar(600);
    ok(ui.nuvem === 'erro' && document.getElementById('toast').innerHTML.includes('Não consegui salvar'), 'erro de gravação avisa');
    FAKE.erroGravar = false; C.po = 6; fim(); await esperar(600);
    ok(ui.nuvem === 'ok' && FAKE.rows[0].dados.po === 6, 'volta a salvar depois do erro');
    await A.sair(); ok(ui.login && !C, 'sair volta ao login');
    FAKE.erroLer = true; document.getElementById('lg-email').value = 'eu@x.com'; document.getElementById('lg-senha').value = 'ok'; await A.entrar(); await esperar(50);
    ok(ui.erroBanco && document.getElementById('app').innerHTML.includes('Não consegui abrir o banco') && !document.getElementById('app').innerHTML.includes('Crie seu Paladino'), 'falha de leitura NÃO abre a criação (evita duplicar personagem)');
  } catch (e) { out.push('EXCEÇÃO: ' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="resultado">' + out.join('\n') + '\nFIM</pre>');
})();
