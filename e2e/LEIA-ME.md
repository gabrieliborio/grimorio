# Teste de ponta a ponta (sem tocar no seu Supabase)

Sobe um Supabase **simulado** (auth + PostgREST mínimo, em memória) e dirige o Chrome real:
abertura sem login, criação do Theryn, dano/cura, falha de gravação, subir ao nível 4, combate com Destruição Divina,
histórico de versões, restaurar e apagar.

```bash
# terminal 1: banco simulado (porta 54321)
node e2e/fake-supabase.mjs

# terminal 2: app apontando para o simulado (use localhost: o dev do Next bloqueia 127.0.0.1)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SECRET_KEY=fake RPG_USER_ID=11111111-1111-1111-1111-111111111111 npm run dev -- -p 3100

# terminal 3: o teste (precisa do Google Chrome instalado)
node e2e/fluxo.test.mjs
```

Termina com `TUDO OK` ou lista as `FALHA`s. Reinicie o `fake-supabase.mjs` para zerar o banco antes de repetir.
