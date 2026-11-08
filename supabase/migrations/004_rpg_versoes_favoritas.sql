-- Versões favoritas: o jogador marca uma versão (ou guarda a ficha de agora) para poder voltar a ela depois.
-- Rode depois de 001, 002 e 003. As versões que já existem continuam, como não favoritas.
-- Favoritas nunca são apagadas pela limpeza automática (200 últimas) e não contam no intervalo de 5 minutos.

alter table public.rpg_versoes add column if not exists favorita boolean not null default false;
alter table public.rpg_versoes add column if not exists rotulo   text;

create or replace function public.rpg_antes_de_atualizar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- guarda o estado antigo se a última cópia automática tem mais de 5 minutos
  if old.dados is distinct from new.dados
     and not exists (select 1 from public.rpg_versoes v
                     where v.personagem_id = old.id and not v.favorita and v.criado_em > now() - interval '5 minutes') then
    insert into public.rpg_versoes (personagem_id, user_id, nome, nivel, dados)
    values (old.id, old.user_id, old.nome, old.nivel, old.dados);
    delete from public.rpg_versoes
     where personagem_id = old.id
       and not favorita
       and id not in (select id from public.rpg_versoes where personagem_id = old.id and not favorita order by criado_em desc limit 200);
  end if;
  new.atualizado_em := now();
  return new;
end $$;

revoke execute on function public.rpg_antes_de_atualizar() from public, anon, authenticated;
