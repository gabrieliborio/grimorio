-- O Grimório não tem login nem usuário: o servidor acessa o banco com a chave secreta.
-- Esta migration tira o "dono" das tabelas e garante UMA ÚNICA linha de personagem.
-- Rode depois de 001 e 002. Os dados que já existirem são mantidos.

alter table public.rpg_personagens drop constraint if exists rpg_personagens_user_id_fkey;
alter table public.rpg_personagens alter column user_id drop not null;
alter table public.rpg_personagens alter column user_id drop default;
alter table public.rpg_versoes alter column user_id drop not null;

-- 002 (um por usuário) deixa de fazer sentido sem usuário: no lugar, um índice que só permite uma linha no total
drop index if exists public.rpg_personagens_user_unico;
create unique index if not exists rpg_personagens_linha_unica on public.rpg_personagens ((true));

-- As regras de RLS continuam ligadas: com user_id nulo, a chave pública (anon) não enxerga nada.
-- Só o servidor do app (chave secreta) lê e grava.
