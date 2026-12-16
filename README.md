# CoinConnect

Full-stack crowdfunding platform. Connect people, fund ideas, and keep transparent financial records.

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Axios, React Router |
| Backend | Java 17, Spring Boot 3.2, Spring Security + JWT, Spring Data JPA / Hibernate |
| Database | MySQL 8 |
| Build / test | Maven, JUnit 5, Mockito, Postman |
| Deploy | Frontend on Vercel (`frontend/vercel.json`), backend via Docker |

## Quick start

```bash
# 1. database + backend
docker compose up --build        # MySQL on :3306, API on :8080

# 2. frontend
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Seeded admin: `admin@coinconnect.com` / `Admin@12345` (change with `ADMIN_EMAIL`, `ADMIN_PASSWORD`).

See [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) to run without Docker, and the other files in `docs/` for architecture, database design, API and features.

## Repository layout

```
frontend/   React app
backend/    Spring Boot API (controller -> service -> repository -> entity)
database/   schema.sql, seed-data.sql, migrations/V1..V5
docs/       architecture, database, API, features, setup
```
