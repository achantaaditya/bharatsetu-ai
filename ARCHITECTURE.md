# BharatSetu AI - System Architecture Document 📐

## 1. Architectural Overview

BharatSetu AI is architected as a **modular monolith** with clear domain boundaries, designed for rapid hackathon demonstration while ensuring zero friction when decoupling into event-driven microservices at scale.

```mermaid
graph TB
    subgraph "Presentation Layer (Client)"
        UI[Next.js 14 App Router]
        I18N[Trilingual Engine EN/HI/TE]
        State[Auth & Session Store]
        Charts[Recharts Visualization]
    end

    subgraph "API Gateway & Security Layer"
        FastAPI[FastAPI Application :8000]
        CORS[CORS Middleware]
        AuthGuard[JWT RBAC Dependencies]
        RateLimit[Rate Limiting & Validation]
    end

    subgraph "Domain Service Layer"
        CompService[Complaint Lifecycle Service]
        PrioService[Priority Rule Engine]
        DedupService[Spatial Deduplication Service]
        SchemeService[Demographic Recommender]
        AuditService[Security Audit Service]
        NotifService[Notification Dispatcher]
    end

    subgraph "AI & Intelligence Subsystem"
        IntentEngine[Regex / Keyword Intent Classifier]
        LLMAdapter[LLM Provider Adapter]
        Gemini[Google Gemini API]
        MockAI[Deterministic Civic Mock]
    end

    subgraph "Persistence Layer"
        ORM[SQLAlchemy 2.0 ORM]
        DB[(SQLite / PostgreSQL)]
        Alembic[Alembic Migration Engine]
    end

    UI -->|HTTPS / JSON| FastAPI
    FastAPI --> AuthGuard
    AuthGuard --> CompService
    AuthGuard --> SchemeService
    CompService --> PrioService
    CompService --> DedupService
    CompService --> AuditService
    CompService --> NotifService
    CompService --> ORM
    SchemeService --> LLMAdapter
    LLMAdapter --> IntentEngine
    LLMAdapter --> Gemini
    LLMAdapter --> MockAI
    ORM --> DB
```

---

## 2. Component Breakdown

### 2.1 Frontend Architecture (`/frontend`)
- **Framework**: Next.js 14.2 with App Router and React Server Components / Client Component boundaries.
- **Styling**: Tailwind CSS configured with a specialized Indian civic palette:
  - Deep Bharat Navy (`#003366`)
  - Saffron accent (`#FF9933`)
  - Ashoka Green (`#138808`)
  - Royal Blue (`#0055A5`)
- **Multilingual System (`/lib/language-context.tsx`)**:
  - Context-driven reactive translation engine for English (`en`), Hindi (`hi`), and Telugu (`te`).
  - Fallback mechanisms for unlocalized dynamic backend strings.
- **Role-Based Routing**:
  - Citizen pages: `/dashboard`, `/complaints`, `/assistant`, `/services`, etc.
  - Officer pages: `/officer/dashboard`, `/officer/complaints`, `/officer/complaints/[id]`.
  - Admin pages: `/admin/dashboard`, `/admin/users`, `/admin/services`, `/admin/analytics`.

### 2.2 Backend Architecture (`/backend`)
- **FastAPI Core**:
  - Async request handling for low-latency operations.
  - Dependency Injection pattern (`Depends(get_db)`, `Depends(get_current_user)`, `Depends(require_roles([...]))`).
- **Data Layer**:
  - SQLAlchemy 2.0 ORM with typed mapping.
  - Automatic foreign key constraint enforcement on SQLite (`PRAGMA foreign_keys=ON`).
  - Production-ready PostgreSQL migration path with zero code changes.
- **Database Migrations (`alembic/`)**:
  - Versioned relational schema tracking.
  - Idempotent upgrade and downgrade capabilities.

---

## 3. Civic Intelligence Subsystem (`/backend/app/ai`)

```mermaid
sequenceDiagram
    autonumber
    actor Citizen
    participant FE as Frontend Portal
    participant API as Complaint API
    participant AI as Complaint Analyzer
    participant Prio as Rule-Based Priority Engine
    participant DB as Relational Database

    Citizen->>FE: Enters complaint text & location
    FE->>API: POST /api/v1/ai/analyze-complaint
    API->>AI: Extract sentiment, severity & keywords
    AI-->>API: Extracted categories & life-safety markers
    API->>Prio: Calculate 0-100 Priority Score
    Prio-->>API: Score, Tier (HIGH/CRITICAL), SLA & Rationale
    API-->>FE: Live enrichment preview to citizen
    Citizen->>FE: Confirms submission
    FE->>API: POST /api/v1/complaints
    API->>DB: Persist complaint & status history
    API-->>Citizen: Ticket generated (e.g. BS-2026-00042)
```

---

## 4. Security & RBAC Architecture

The platform enforces 4 distinct hierarchical roles:
1. `CITIZEN`: Can lodge grievances, view own complaints, view public schemes, manage own profile, and rate resolved complaints.
2. `OFFICER`: Can view assigned department grievances, update status transitions (`IN_PROGRESS`, `RESOLVED`, `REJECTED`), upload resolution proofs, and override priority with audited rationale.
3. `ADMIN`: Can manage users, alter user roles, assign officers to complaints, manage departments and services, and inspect system audit logs.
4. `SUPER_ADMIN`: Full access to system configuration, database seeding, and global parameters.

---

## 5. Scaling Strategy for 100M+ Citizens

To scale BharatSetu to pan-India volume:
1. **Database Layer**: Migrate SQLite to Amazon Aurora PostgreSQL / Google Cloud SQL with read replicas for public service lookups.
2. **Caching**: Redis caching for public services, schemes, and category listings (95% read traffic).
3. **Queue & Workers**: Celery / RabbitMQ / Redis Streams for asynchronous notification dispatch, PDF generation, and image compression.
4. **Edge Deployment**: Next.js CDN edge deployment (Cloudflare / Vercel / AWS CloudFront) for sub-50ms static asset delivery across rural and urban telecom circles.
