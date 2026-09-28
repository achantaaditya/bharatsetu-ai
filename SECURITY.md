# BharatSetu AI - Security, Governance & DPDP Compliance 🔒

## 1. Security Principles & Threat Modeling

As a civic infrastructure application handling sensitive citizen grievances and demographic data, BharatSetu AI implements defense-in-depth:

| Threat Category | Potential Risk | Mitigation Implemented in BharatSetu |
|---|---|---|
| **Spoofing** | Impersonation of government officers or citizens | JWT Bearer authentication with cryptographic signing; Bcrypt password hashing (12 rounds). |
| **Tampering** | Altering priority scores or deleting grievance records | Immutable audit logging for every status transition and priority override. |
| **Repudiation** | Denying having closed a complaint or made an assignment | Mandatory officer ID, timestamp, and resolution proof attachment on completion. |
| **Information Disclosure** | Leakage of citizen phone numbers, BPL status, or addresses | Strict API endpoint scoping; demographic details hidden from public view; rate-limiting. |
| **Denial of Service** | Flooding municipal queues with automated spam tickets | Jaccard duplicate detection; mandatory category validation; spatial clustering. |
| **Elevation of Privilege**| Citizen accessing officer or admin queues | Role-based FastAPI dependency injection (`require_roles([...])`). |

---

## 2. Role-Based Access Control (RBAC) Matrix

| Resource / Endpoint | Citizen | Officer | Admin | Super Admin |
|---|:---:|:---:|:---:|:---:|
| **Public Service & Scheme Discovery** | ✅ Read | ✅ Read | ✅ Manage | ✅ Manage |
| **Lodge Grievance** | ✅ Create | ✅ Create | ✅ Create | ✅ Create |
| **View Own Complaints** | ✅ Read | ✅ Read | ✅ Read | ✅ Read |
| **View Department SLA Queue** | ❌ Denied | ✅ Read | ✅ Read | ✅ Read |
| **Update Complaint Status (`IN_PROGRESS` / `RESOLVED`)** | ❌ Denied | ✅ Update | ✅ Update | ✅ Update |
| **Override Complaint Priority** | ❌ Denied | ✅ (Audited) | ✅ (Audited) | ✅ (Audited) |
| **Rate Complaint Resolution** | ✅ Own | ❌ Denied | ❌ Denied | ❌ Denied |
| **User Role Management** | ❌ Denied | ❌ Denied | ✅ Manage | ✅ Manage |
| **Inspect System Audit Logs** | ❌ Denied | ❌ Denied | ✅ Read | ✅ Read |

---

## 3. Digital Personal Data Protection (DPDP) Act 2023 Compliance

BharatSetu AI complies with India's **Digital Personal Data Protection Act (DPDP Act 2023)**:
1. **Purpose Limitation**: Citizen demographic attributes (is_farmer, is_student, income bracket) are processed strictly for calculating welfare scheme eligibility and are never shared with third-party or commercial advertisers.
2. **Data Minimization**: Aadhaar numbers are never collected or stored in plaintext; only verifiable contact identifiers (email, phone) are retained.
3. **Right to Correction**: Citizens have real-time self-service access to update or correct their demographic parameters via `/profile`.
4. **Transparent Consent**: Clear statutory notices explain that demographic data is used for eligibility matching.

---

## 4. Prompt Injection & AI Safety Guardrails

To prevent LLM jailbreaking, prompt manipulation, or hallucinations in administrative contexts:
- **System Prompts with Strict Boundary Instructions**: Prompts restrict the assistant strictly to official government schemes and civic grievance redressal.
- **Statutory Non-Diagnostic Disclaimers**: All healthcare queries automatically append:  
  *“Disclaimer: This information is for general educational awareness and is not a medical diagnosis. Please consult a qualified doctor or primary health center.”*
- **Statutory Non-Financial Advice Disclaimers**: All welfare grant queries append:  
  *“Disclaimer: Scheme details are illustrative based on official public notifications. Sanction is subject to verification by the competent government authority.”*

---

## 5. Tamper-Evident Audit Logging

Every critical event creates an entry in `audit_logs`:
```sql
CREATE TABLE audit_logs (
    id VARCHAR PRIMARY KEY,
    user_id VARCHAR REFERENCES users(id),
    action VARCHAR NOT NULL,       -- e.g., 'STATUS_CHANGE', 'PRIORITY_OVERRIDE'
    entity_type VARCHAR NOT NULL,  -- e.g., 'Complaint'
    entity_id VARCHAR NOT NULL,
    details TEXT,
    ip_address VARCHAR,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```
Audit records cannot be modified or deleted via standard API endpoints.

---

## 6. Vulnerability Disclosure

To report security vulnerabilities in BharatSetu AI, contact the project maintainers via `security@bharatsetu.local`. Reports are acknowledged within 24 hours.
