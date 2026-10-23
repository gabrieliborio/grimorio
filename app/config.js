// Configuração do Supabase. A URL e a chave "anon/publishable" são públicas por desenho:
// quem protege os dados são o login e as regras de segurança (RLS) de ../banco/supabase.sql.
// Nunca coloque aqui a chave "service_role".
window.RPG_CONFIG = {
  url: '',   // ex.: https://xxxxxxxx.supabase.co
  chave: '', // chave anon / publishable do projeto
};
