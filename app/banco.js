// Armazenamento do personagem no Supabase (tabelas rpg_personagens e rpg_versoes, ver ../banco/supabase.sql).
// Sem config.js preenchido, DB.ativo é false e o app usa o navegador (só para testes e uso local).
const DB = (() => {
  const cfg = window.RPG_CONFIG || {};
  const ativo = !!(cfg.url && cfg.chave && window.supabase);
  const sb = ativo ? window.supabase.createClient(cfg.url, cfg.chave) : null;
  let id = null, timer = null, gravando = false, sujo = false;
  const msg = e => (e && e.message) || String(e);

  async function enviar() {
    if (gravando) { sujo = true; return; } // a gravação em curso reenvia ao terminar
    if (!C) return;
    gravando = true; sujo = false; ui.nuvem = 'salvando'; topo();
    try {
      const campos = { nome: C.nome, nivel: C.nivel, dados: C };
      let r = id ? await sb.from('rpg_personagens').update(campos).eq('id', id).select('id') : { data: [] };
      if (r.error) throw r.error;
      if (!r.data.length) { // ainda não existe (primeira gravação ou apagado em outro aparelho)
        r = await sb.from('rpg_personagens').insert(campos).select('id');
        if (r.error) throw r.error;
      }
      id = r.data[0].id; ui.nuvem = 'ok';
    } catch (e) {
      sujo = true; ui.nuvem = 'erro';
      toast(`⚠️ Não consegui salvar no banco: ${esc(msg(e))}. As mudanças continuam na tela; faça outra mudança ou recarregue depois de voltar a conexão.`);
    }
    gravando = false; topo();
    if (sujo && ui.nuvem === 'ok') enviar();
  }

  return {
    ativo,
    agendar() { clearTimeout(timer); timer = setTimeout(enviar, 400); },
    async sessao() { const { data } = await sb.auth.getSession(); return !!data.session; },
    async entrar(email, senha) { const { error } = await sb.auth.signInWithPassword({ email, password: senha }); if (error) throw error; },
    async sair() { clearTimeout(timer); await sb.auth.signOut(); id = null; },
    async carregar() { // o personagem mais recente, ou null se ainda não existe
      const { data, error } = await sb.from('rpg_personagens').select('id,dados').order('atualizado_em', { ascending: false }).limit(1);
      if (error) throw error;
      id = data[0] ? data[0].id : null;
      return data[0] ? data[0].dados : null;
    },
    async apagar() { clearTimeout(timer); if (id) { const { error } = await sb.from('rpg_personagens').delete().eq('id', id); if (error) throw error; } id = null; },
    async versoes() {
      if (!id) return [];
      const { data, error } = await sb.from('rpg_versoes').select('id,criado_em,nivel,dados').eq('personagem_id', id).order('criado_em', { ascending: false }).limit(30);
      if (error) throw error;
      return data;
    },
    async versao(vid) { const { data, error } = await sb.from('rpg_versoes').select('dados').eq('id', vid).single(); if (error) throw error; return data.dados; },
  };
})();
