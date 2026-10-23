# Teste de ponta a ponta (sem tocar no seu Supabase)

Sobe um Supabase **simulado** (auth + PostgREST mínimo, em memória) e dirige o Chrome real:
login, criação do Theryn, dano/cura, falha de gravação, subir ao nível 4, combate com Destruição Divina,
histórico de versões, restaurar, apagar e sair.

```bash
# terminal 1: banco simulado (porta 54321)
node e2e/fake-supabase.mjs

# terminal 2: app apontando para o simulado (use localhost: o dev do Next bloqueia 127.0.0.1)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=fake npm run dev -- -p 3100

# terminal 3: o teste (precisa do Google Chrome instalado; senha do usuário simulado: ok)
node e2e/fluxo.test.mjs
```

Termina com `TUDO OK` ou lista as `FALHA`s. Reinicie o `fake-supabase.mjs` para zerar o banco antes de repetir.
