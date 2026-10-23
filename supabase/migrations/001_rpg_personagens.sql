-- Grimório do Paladino · banco de dados (Supabase / Postgres)
-- Tudo o que pertence ao sistema começa com rpg_ (tabelas, funções, gatilhos, políticas).
-- Como usar: Supabase → SQL Editor → cole este arquivo inteiro → Run. Pode rodar de novo sem estragar nada.

-- ---------- tabelas ----------
create table if not exists public.rpg_personagens (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome          text not null,
  nivel         int  not null,
  dados         jsonb not null,            -- a ficha inteira, como o app a entende
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- histórico: cópia do estado ANTES de uma mudança (no máximo 1 a cada 5 minutos, guarda as 200 últimas).
-- Sem chave estrangeira de propósito: apagar o personagem não apaga o histórico.
create table if not exists public.rpg_versoes (
  id             bigint generated always as identity primary key,
  personagem_id  uuid not null,
  user_id        uuid not null,
  nome           text,
  nivel          int,
  dados          jsonb not null,
  criado_em      timestamptz not null default now()
);
create index if not exists rpg_versoes_personagem_idx on public.rpg_versoes (personagem_id, criado_em desc);

-- ---------- segurança: só o dono lê e grava ----------
alter table public.rpg_personagens enable row level security;
alter table public.rpg_versoes     enable row level security;

drop policy if exists rpg_personagens_dono on public.rpg_personagens;
create policy rpg_personagens_dono on public.rpg_personagens
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- o app só LÊ o histórico; quem grava é o gatilho abaixo
drop policy if exists rpg_versoes_leitura on public.rpg_versoes;
create policy rpg_versoes_leitura on public.rpg_versoes
  for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------- gatilhos ----------
create or replace function public.rpg_antes_de_atualizar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- guarda o estado antigo se a última cópia tem mais de 5 minutos
  if old.dados is distinct from new.dados
     and not exists (select 1 from public.rpg_versoes v
                     where v.personagem_id = old.id and v.criado_em > now() - interval '5 minutes') then
    insert into public.rpg_versoes (personagem_id, user_id, nome, nivel, dados)
    values (old.id, old.user_id, old.nome, old.nivel, old.dados);
    delete from public.rpg_versoes
     where personagem_id = old.id
       and id not in (select id from public.rpg_versoes where personagem_id = old.id order by criado_em desc limit 200);
  end if;
  new.atualizado_em := now();
  return new;
end $$;

drop trigger if exists rpg_personagens_antes_de_atualizar on public.rpg_personagens;
create trigger rpg_personagens_antes_de_atualizar
  before update on public.rpg_personagens
  for each row execute function public.rpg_antes_de_atualizar();

-- gatilhos não precisam ser chamados por ninguém de fora
revoke execute on function public.rpg_antes_de_atualizar() from public, anon, authenticated;
