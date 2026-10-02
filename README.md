# Pogotownik

Welcome to our project for BEST Hacks 2025.

## Team members (twIST)

- [Konrad Guzek](https://github.com/kguzek)
- [Kamil Marczak](https://github.com/qamarq)
- [Michał Gęs](https://github.com/michalges)

## Local database

```bash
docker compose up -d                 # PostGIS on localhost:5434
pg_restore --no-owner -d postgres://postgres:postgres@localhost:5434/postgres <dump>.dmp
pnpm db:migrate
pnpm db:sync-shelters                # imports shelters from gdziesieukryc.pl (KG PSP)
```

Set `DATABASE_URI=postgres://postgres:postgres@localhost:5434/postgres` in `.env.local`.

On server start (`src/instrumentation.ts`) pending migrations are applied and shelters are synced in the background when empty or older than a week, so deployments need no extra steps.
