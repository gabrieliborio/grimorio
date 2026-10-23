-- Um personagem por usuário (o app grava sempre na mesma linha).
-- Rode depois de 001. Se já existir mais de uma linha por usuário, apague as extras antes.
create unique index if not exists rpg_personagens_user_unico on public.rpg_personagens (user_id);
