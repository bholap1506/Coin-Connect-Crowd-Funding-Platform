# Setup guide

## Requirements
Java 17, Maven 3.9+, Node 18+, MySQL 8 (or Docker).

## Backend
```bash
cd backend
export DB_URL="jdbc:mysql://localhost:3306/coinconnect?createDatabaseIfNotExist=true&serverTimezone=UTC&allowPublicKeyRetrieval=true&useSSL=false"
export DB_USERNAME=root DB_PASSWORD=root
export JWT_SECRET="a-long-random-secret-of-at-least-32-characters"
mvn spring-boot:run          # add -Dspring-boot.run.profiles=dev for SQL logging
mvn test                     # unit tests
```
Defaults exist for every variable, so `mvn spring-boot:run` works against a local MySQL with user root / password root.

## Frontend
```bash
cd frontend
cp .env.example .env         # set VITE_API_BASE_URL
npm install
npm run dev                  # http://localhost:5173
npm run build
```

## Deployment
- Frontend: import `frontend/` into Vercel, set `VITE_API_BASE_URL` to your API URL.
- Backend: build `backend/Dockerfile` on any container host. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS` (your Vercel URL), `DDL_AUTO=validate`, and strong `ADMIN_PASSWORD`.

## Trying it
1. Register (tick "start campaigns"), create a campaign.
2. Register a second user and donate.
3. Back on the campaign page as the owner, record an expense and watch Remaining change.
