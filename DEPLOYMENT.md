# BharatSetu AI - Deployment & Infrastructure Guide 🚀

## 1. Deployment Architecture Options

BharatSetu AI is engineered for flexible deployment across edge, container, and cloud environments:

```
┌────────────────────────────────────────────────────────┐
│                   Reverse Proxy (Nginx / Caddy / ALB)   │
│                   Port 80 / 443 (HTTPS)                │
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
        /api/v1/* (Reverse Proxy)         /* (Static & SSR)
               │                          │
┌──────────────▼───────────┐   ┌──────────▼──────────────┐
│  FastAPI Backend Service │   │  Next.js 14 Web App     │
│  Uvicorn (Port 8000)     │   │  Node Runner (Port 3000)│
└──────────────┬───────────┘   └─────────────────────────┘
               │
┌──────────────▼───────────┐
│  Database Layer          │
│  PostgreSQL 15 / SQLite  │
└──────────────────────────┘
```

---

## 2. Docker Compose Deployment (Recommended)

### 2.1 Single-Command Launch
```bash
# Clone the repository
git clone https://github.com/your-org/bharatsetu-ai.git
cd bharatsetu-ai

# Copy environment variables
cp .env.example .env

# Build and start all containers
docker-compose up --build -d
```

### 2.2 Verify Health
```bash
# Inspect container status
docker-compose ps

# View backend logs
docker-compose logs -f backend

# View frontend logs
docker-compose logs -f frontend
```
- Web Application: `http://localhost:3000`
- API Docs: `http://localhost:8000/docs`

---

## 3. Production Cloud Deployment

### 3.1 Google Cloud Run / AWS App Runner (Serverless Containers)
Both backend and frontend can be deployed as independent containerized serverless services:
1. **Backend**:
   - Dockerfile: `Dockerfile.backend`
   - Memory: 1 GB, vCPU: 1
   - Concurrency: 80
   - Set environment variables: `DATABASE_URL` (Cloud SQL PostgreSQL), `JWT_SECRET_KEY`, `AI_PROVIDER=gemini`, `AI_API_KEY`.
2. **Frontend**:
   - Dockerfile: `Dockerfile.frontend`
   - Memory: 512 MB, vCPU: 1
   - Set environment variable: `NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1`.

### 3.2 Railway / Render Single-Repo Setup
- Set root directory to `.`.
- Backend Service:
  - Build Command: `pip install -r backend/requirements.txt`
  - Start Command: `cd backend && alembic upgrade head && python app/scripts/seed_data.py && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Frontend Service:
  - Build Command: `cd frontend && npm install && npm run build`
  - Start Command: `cd frontend && npm start`

---

## 4. Production Environment Checklist

| Variable | Description | Recommended Production Setting |
|---|---|---|
| `APP_ENV` | Application environment | `production` |
| `DEBUG` | FastAPI debug mode | `false` |
| `DATABASE_URL` | Relational database connection string | `postgresql://user:pass@db-host:5432/bharatsetu` |
| `JWT_SECRET_KEY` | Symmetric key for signing JWTs | 64-character random hex string |
| `AI_PROVIDER` | AI subsystem provider | `gemini` (with valid key) or `mock` (resilient offline) |
| `AI_API_KEY` | Google Gemini API key | Secure secret manager reference |
| `CORS_ORIGINS` | Permitted browser origins | `https://bharatsetu.gov.in,https://app.bharatsetu.gov.in` |
| `DEMO_MODE` | Evaluation 1-click pills | `false` in live production |

---

## 5. Nginx Reverse Proxy Configuration Example

```nginx
server {
    listen 80;
    server_name bharatsetu.example.gov.in;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name bharatsetu.example.gov.in;

    ssl_certificate /etc/letsencrypt/live/bharatsetu/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/bharatsetu/privkey.pem;

    # Frontend routes
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # API routes
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
