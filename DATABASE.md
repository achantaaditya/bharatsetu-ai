# BharatSetu AI - Database Architecture & Schema 🗄️

## 1. Overview

BharatSetu AI uses **SQLAlchemy 2.0 ORM** with **Alembic** migrations. The database architecture is designed with strict relational integrity, indexed foreign keys, and dialect neutrality:
- **Default (Local / Hackathon)**: SQLite (`sqlite:///./bharatsetu.db`) with foreign key constraints enabled via SQLite PRAGMA triggers.
- **Production (Enterprise / Cloud)**: PostgreSQL (`postgresql://user:pass@host:5432/bharatsetu`) supported with zero code modification.

---

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o| PROFILES : "has"
    USERS ||--o{ USER_ROLES : "assigned"
    ROLES ||--o{ USER_ROLES : "belongs"
    ROLES ||--o{ ROLE_PERMISSIONS : "contains"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "defined_in"
    
    DEPARTMENTS ||--o{ SERVICES : "administers"
    SERVICE_CATEGORIES ||--o{ SERVICES : "classifies"
    SERVICES ||--o| SCHEMES : "detailed_as"
    USERS ||--o{ SAVED_SERVICES : "bookmarks"
    SERVICES ||--o{ SAVED_SERVICES : "saved_by"
    
    USERS ||--o{ COMPLAINTS : "files"
    COMPLAINT_CATEGORIES ||--o{ COMPLAINTS : "categorizes"
    COMPLAINTS ||--o{ COMPLAINT_STATUS_HISTORIES : "tracks"
    COMPLAINTS ||--o{ COMPLAINT_ASSIGNMENTS : "assigned_to"
    USERS ||--o{ COMPLAINT_ASSIGNMENTS : "officer"
    COMPLAINTS ||--o{ COMPLAINT_COMMENTS : "has"
    COMPLAINTS ||--o{ COMPLAINT_ATTACHMENTS : "includes"
    COMPLAINTS ||--o| COMPLAINT_FEEDBACKS : "rated_by"
    
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "performed_by"
    USERS ||--o{ AI_CONVERSATIONS : "converses"
    AI_CONVERSATIONS ||--o{ AI_MESSAGES : "contains"
```

---

## 3. Table Catalog & Schema Definitions

### 3.1 Identity & Access Control
- `users`: Core identity table (id, email, hashed_password, full_name, phone_number, is_active, is_verified, created_at, updated_at).
- `roles`: Role definitions (`CITIZEN`, `OFFICER`, `ADMIN`, `SUPER_ADMIN`).
- `permissions`: Granular action rights (`complaint:create`, `complaint:resolve`, `user:manage`, `audit:read`, etc.).
- `user_roles`: Many-to-many join table between `users` and `roles`.
- `profiles`: Extended demographic data for scheme eligibility matching:
  - `state`, `district`, `pin_code`, `address`
  - `preferred_language` (`en`, `hi`, `te`)
  - `is_farmer`, `is_student`, `is_senior_citizen`, `is_bpl`, `is_differently_abled`
  - `annual_income_range`, `occupation`

### 3.2 Civic Services & Welfare Schemes
- `departments`: Government ministries/departments (code, name, state, phone, contact_email).
- `service_categories`: Classification taxonomy (Agriculture, Healthcare, Education, Revenue, Sanitation, Municipal).
- `services`: Public catalog (name, slug, category_id, department_id, description, eligibility_criteria, official_url, is_scheme).
- `schemes`: Specialized welfare details (funding_type, financial_assistance_amount, documents_required, application_steps, deadline).
- `saved_services`: Citizen bookmarks.

### 3.3 Grievances & Resolution Engine
- `complaints`: Core grievance tickets:
  - `ticket_number`: Unique citizen-facing format `BS-YYYY-XXXXX` (e.g. `BS-2026-00042`).
  - `citizen_id`: Foreign key to `users`.
  - `category_id`: Foreign key to `complaint_categories`.
  - `status`: Enum (`SUBMITTED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`, `APPEALED`).
  - `priority`: Enum (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
  - `priority_score`: Integer (0–100) calculated by rule engine.
  - `priority_rationale`: Human-readable explanation of score factors.
  - `sla_hours`: Statutory turnaround deadline (24 to 240 hours).
  - `sla_deadline`: Timestamp when SLA lapses.
  - `resolved_at`: Resolution timestamp.
  - `location_address`, `district`, `state`, `latitude`, `longitude`.
- `complaint_status_histories`: Complete audit history of state changes with officer remarks.
- `complaint_assignments`: Officer assignments with active status flags.
- `complaint_comments`: Internal officer notes and citizen messages.
- `complaint_attachments`: Photos, documents, and resolution proofs.
- `complaint_feedbacks`: Post-resolution citizen satisfaction rating (1–5 stars) and comments.

### 3.4 Audit, Notifications & AI Logs
- `audit_logs`: Immutable security log (`actor_id`, `action`, `entity_type`, `entity_id`, `ip_address`, `details`, `timestamp`).
- `notifications`: Citizen and officer alerts (`title`, `message`, `notification_type`, `link_url`, `is_read`).
- `ai_conversations` & `ai_messages`: NLU interaction transcripts.

---

## 4. Indexing & Optimization Strategy

1. **Composite Search Indexes**:
   - `complaints(status, priority, created_at)`: Powers the urgent officer queue queries.
   - `complaints(citizen_id, status)`: Powers the citizen dashboard.
   - `services(category_id, is_scheme)`: Powers the filtered catalog.
2. **Spatial Lookups**:
   - `complaints(state, district)`: Powers the spatial duplicate detector and district heatmaps.
3. **Unique Constraints**:
   - `users(email)`: Prevents duplicate accounts.
   - `complaints(ticket_number)`: Guarantees unique civic reference IDs.
