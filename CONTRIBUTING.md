# Contributing to BharatSetu AI 🇮🇳

Thank you for your interest in contributing to **BharatSetu AI** (“Technology that connects every citizen to a better India”), developed for the **PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge**.

## 1. Code of Conduct & Civic Mission

BharatSetu AI is committed to open, transparent, accessible, and ethical civic technology. We adhere to:
- Digital Personal Data Protection (DPDP) principles: minimal collection, explicit consent, no demographic profiling for service denial.
- Non-discrimination: rule-based grievance prioritization based solely on objective civic factors (life safety, recurrence, vulnerability) rather than demographic identity.
- Multilingual accessibility: ensuring Indian regional languages (Hindi, Telugu, and more) have first-class feature parity.

---

## 2. Monorepo Structure

```
bharatsetu-ai/
├── backend/
│   ├── app/
│   │   ├── ai/            # NLU, priority engine, duplicate detector, recommender
│   │   ├── core/          # DB config, security, auth dependencies, error handling
│   │   ├── models/        # SQLAlchemy ORM models
│   │   ├── routers/       # FastAPI REST endpoints
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── scripts/       # Seed script with realistic Indian civic data
│   │   └── services/      # Business logic, audit trail, SLA tracking
│   ├── tests/             # Pytest automated test suite
│   └── alembic/           # Database migration files
├── frontend/
│   ├── app/               # Next.js 14 App Router pages
│   ├── components/        # Reusable civic UI components
│   ├── lib/               # API client, auth context, trilingual language dictionary
│   └── types/             # TypeScript contract types
├── docker-compose.yml     # Multi-container orchestration
└── docs/                  # Architectural and technical documentation
```

---

## 3. Local Development Setup

### Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python app/scripts/seed_data.py
uvicorn app.main:app --reload --port 8000
```

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev -- -p 3000
```

---

## 4. Testing & Quality Standards

Before submitting a Pull Request, ensure all quality gates pass:
```bash
# 1. Run backend tests
cd backend
pytest tests/ -v

# 2. Run frontend build & type check
cd frontend
npm run build
```

---

## 5. Security & Responsible AI Guidelines

- **Never hardcode secrets**: Use `.env` or environment variables for JWT secret keys, DB passwords, and API keys.
- **Maintain statutory disclaimers**: Any healthcare or financial feature must display non-diagnostic / non-financial advisory warnings.
- **Explainable heuristics**: Any modification to priority calculation must retain the human-readable rationale generator.
