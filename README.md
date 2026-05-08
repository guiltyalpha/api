# api

AlphaGuilty's Web3 loyalty platform backend. Users complete on-chain quests within partner projects to earn token / NFT rewards across multiple EVM chains. This is the core API that powers the platform; it talks to the `ui`, `analytics-service`, `websocket-service`, `tg-auth-service`, `tg-verifier-service` and the `postgresql` / `rabbitmq` / `mongodb` infrastructure repos in this org.

## Run locally

```bash
cp .env.example .env
# fill in the env vars

npm install
npm run start:dev        # public API
npm run admin:dev        # admin API
```

Migrations run automatically on boot. To create or revert one manually:

```bash
npm run typeorm -- migration:generate -n 'init'
npm run typeorm -- migration:run
npm run typeorm -- migration:revert
```

## Run with Docker

The compose file expects an external network called `shared_network`:

```bash
docker network create shared_network
docker compose up -d           # api + admin-api
docker compose up -d api       # api only
docker compose up -d admin-api # admin only
```

## Tests

```bash
npm test                       # all
npm test admin/project         # one suite
```

A test database with the same connection options as `.env` is required.

## CI/CD

GitHub Actions config lives in `.github/workflows/`. Build, lint and SonarCloud checks run on pushes to `main` and on pull requests.
