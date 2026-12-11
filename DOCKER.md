# TalentGrid Docker Guide

This guide explains how to build, configure, run, and manage **TalentGrid** using Docker and Docker Compose without altering the existing Render (backend) and Vercel (frontend) deployment setups.

---

## 1. Architecture Overview

| Service | Container Name | Base Image | Internal Port | Host Port (Default) | Purpose |
|---|---|---|---|---|---|
| `backend` | `talentgrid-backend` | `node:20-slim` | `5000` | `5000` | Express REST API (`npm start` -> `node src/server.js`) running as non-root `node` user |
| `frontend` | `talentgrid-frontend` | `node:20-alpine` (build) -> `nginx:1.27-alpine` (serve) | `80` | `3000` | Multi-stage Vite production bundle served by Nginx with React Router SPA fallback |

- **Network:** Both containers connect via the `talentgrid-network` bridge network.
- **Database:** TalentGrid uses **MongoDB Atlas** via `MONGODB_URI`, so no local MongoDB container is provisioned.
- **Health Checks:**
  - `backend` exposes `GET /api/health` (checked every 30s).
  - `frontend` waits for `backend` to report `service_healthy` before starting, and checks Nginx readiness on port `80`.

---

## 2. Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) or Docker Engine + Docker Compose v2 plugin (Linux).
- Verify installation:
  ```bash
  docker --version
  docker compose version
  ```
- A **MongoDB Atlas** cluster with Network Access allowing your machine's public IP address.

---

## 3. Environment Configuration

Create a root `.env` file from `.env.example` (Docker Compose automatically loads `.env` from the repository root):

```bash
cp .env.example .env
```

On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

Edit `.env` and fill in your values:

```env
FRONTEND_PORT=3000
BACKEND_PORT=5000

NODE_ENV=production
TRUST_PROXY=1

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/talentgrid?retryWrites=true&w=majority
JWT_ACCESS_SECRET=<strong-random-access-secret>
JWT_REFRESH_SECRET=<distinct-strong-random-refresh-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

COOKIE_SAMESITE=lax
BCRYPT_SALT_ROUNDS=10
CLIENT_URL=http://localhost:3000

VITE_API_BASE_URL=http://localhost:5000/api
```

### Important Security & Runtime Notes
- **Never commit `.env` files.** `.gitignore` and `.dockerignore` exclude `.env` and `.env.*` so secrets are never baked into Docker images or pushed to Git.
- **Distinct JWT secrets in production:** When `NODE_ENV=production`, the backend fails fast at startup if `JWT_ACCESS_SECRET` or `JWT_REFRESH_SECRET` is missing or identical.
- **Build-time frontend API URL:** `VITE_API_BASE_URL` is embedded at Vite build time (`ARG VITE_API_BASE_URL` in `frontend/Dockerfile`). Changing `VITE_API_BASE_URL` requires rebuilding the `frontend` image.
- **Local HTTP cookies:** With `NODE_ENV=production`, auth cookies include the `Secure` attribute. Access the app at `http://localhost:3000` (not `127.0.0.1`) in Chrome, Edge, or Firefox, which treat `http://localhost` as a secure context. If testing over plain HTTP in Safari or `curl` without TLS, set `NODE_ENV=development` in `.env`.

---

## 4. Build and Run Commands

### Build and start all containers
```bash
docker compose up --build
```

Run in detached (background) mode:
```bash
docker compose up --build -d
```

### Check container status and health
```bash
docker compose ps
```

### View container logs
Follow logs for all services:
```bash
docker compose logs -f
```

Follow logs for a single service:
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### Stop and remove containers
```bash
docker compose down
```

### Rebuild after code or environment changes
Rebuild and restart after editing backend or frontend source code (or changing `VITE_API_BASE_URL`):
```bash
docker compose up --build -d
```

Force a clean rebuild without Docker layer cache:
```bash
docker compose build --no-cache
docker compose up -d
```

---

## 5. Local Access URLs

Once `docker compose ps` shows both services healthy:

- **Frontend (React SPA via Nginx):** `http://localhost:3000`
- **Backend API root:** `http://localhost:5000/`
- **Backend Health Check:** `http://localhost:5000/api/health`

---

## 6. Validation & Troubleshooting

- **Validate Compose file syntax:**
  ```bash
  docker compose config
  ```
- **CORS errors in browser:** Ensure `CLIENT_URL` in `.env` matches the exact browser origin (default `http://localhost:3000`).
- **Backend fails to start in production mode:** Check `docker compose logs backend` for missing `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` or invalid `MONGODB_URI`.
- **Atlas connection errors:** Ensure your current IP is whitelisted in MongoDB Atlas Network Access.
