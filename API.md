# BharatSetu AI - REST API Specification 🔌

Base URL: `http://localhost:8000/api/v1`  
Interactive Swagger Documentation: `http://localhost:8000/docs`  
OpenAPI Specification JSON: `http://localhost:8000/openapi.json`

---

## 1. Authentication (`/auth`)

### 1.1 Citizen / Officer / Admin Login
- **Endpoint**: `POST /auth/login`
- **Auth**: None (Public)
- **Request Body**:
```json
{
  "email": "citizen@demo.local",
  "password": "Demo@1234"
}
```
- **Response** (`200 OK`):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsIn...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsIn...",
  "token_type": "bearer",
  "user": {
    "id": "u-cit-001",
    "email": "citizen@demo.local",
    "full_name": "Ramesh Kumar",
    "role": "CITIZEN",
    "profile": {
      "state": "Telangana",
      "district": "Hyderabad",
      "is_farmer": false,
      "is_student": true
    }
  }
}
```

### 1.2 Citizen Registration
- **Endpoint**: `POST /auth/register`
- **Auth**: None (Public)
- **Request Body**:
```json
{
  "email": "priya.sharma@example.com",
  "password": "SecurePassword@123",
  "full_name": "Priya Sharma",
  "phone": "+919876543210",
  "role": "CITIZEN",
  "profile": {
    "state": "Andhra Pradesh",
    "district": "Visakhapatnam",
    "preferred_language": "te",
    "is_student": true
  }
}
```

### 1.3 Refresh Access Token
- **Endpoint**: `POST /auth/refresh`
- **Request Body**: `{ "refresh_token": "..." }`

---

## 2. Public Services & Schemes (`/services`, `/schemes`)

### 2.1 List Public Services
- **Endpoint**: `GET /services`
- **Query Parameters**:
  - `search` (string): Text filter on name/description.
  - `category` (string): Filter by category slug.
  - `state` (string): State jurisdiction.
  - `is_scheme` (bool): Filter welfare schemes vs standard municipal services.

### 2.2 Get Service Details
- **Endpoint**: `GET /services/{id}`

### 2.3 List Government Schemes
- **Endpoint**: `GET /schemes`
- **Query Parameters**:
  - `search` (string)
  - `category_id` (string)

---

## 3. Grievances & Complaints Lifecycle (`/complaints`)

### 3.1 List Grievances
- **Endpoint**: `GET /complaints`
- **Auth**: Bearer Token
- **Query Parameters**:
  - `status`: `SUBMITTED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `REJECTED`, `APPEALED`
  - `priority`: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
  - `category_id`: Category filter
  - `search`: Keyword search in title/description

### 3.2 Lodge New Grievance
- **Endpoint**: `POST /complaints`
- **Auth**: Bearer Token (Citizen / Officer / Admin)
- **Request Body**:
```json
{
  "title": "Severe Water Contamination and Sewage Overflow",
  "description": "Black sewage water is mixing into the drinking pipeline near Government High School.",
  "category_id": "cat-water-01",
  "subcategory": "Pipeline Contamination",
  "state": "Telangana",
  "district": "Hyderabad",
  "address": "Ward 12, Himayatnagar",
  "severity_hint": "HIGH",
  "affected_scale": "NEIGHBORHOOD",
  "public_infra_impact": true,
  "vulnerability_flag": true,
  "preferred_language": "en"
}
```
- **Response** (`201 Created`):
```json
{
  "id": "c-10923",
  "ticket_number": "BS-2026-00042",
  "title": "Severe Water Contamination and Sewage Overflow",
  "status": "SUBMITTED",
  "priority": "CRITICAL",
  "priority_score": 85,
  "priority_rationale": "High health risk from water contamination near educational institution (+40 life safety, +25 vulnerability)",
  "sla_hours": 24,
  "sla_deadline": "2026-09-29T12:00:00Z"
}
```

### 3.3 Update Complaint Status (Officer / Admin)
- **Endpoint**: `PATCH /complaints/{id}/status`
- **Auth**: Bearer Token (`OFFICER`, `ADMIN`, `SUPER_ADMIN`)
- **Request Body**:
```json
{
  "to_status": "RESOLVED",
  "remarks": "Pipeline repaired by zonal engineers; water quality test passed.",
  "proof_attachment_url": "https://storage.bharatsetu.gov/proofs/repair_water_42.jpg"
}
```

### 3.4 Override Complaint Priority (Officer / Admin)
- **Endpoint**: `PATCH /complaints/{id}/priority`
- **Request Body**:
```json
{
  "priority": "CRITICAL",
  "rationale": "Direct escalation upon site inspection by Municipal Commissioner"
}
```

### 3.5 Submit Citizen Satisfaction Feedback
- **Endpoint**: `POST /complaints/{id}/feedback`
- **Request Body**:
```json
{
  "rating": 5,
  "comment": "Quick response within 24 hours. Safe water restored!",
  "is_satisfied": true
}
```

---

## 4. Civic AI & Heuristics (`/ai`)

### 4.1 Citizen AI Chat (Multilingual)
- **Endpoint**: `POST /ai/chat`
- **Request Body**:
```json
{
  "message": "నాకు రైతులకు ఇచ్చే ప్రభుత్వ పథకాలు ఏమిటి?",
  "conversation_id": null,
  "language": "te"
}
```
- **Response** (`200 OK`):
```json
{
  "conversation_id": "conv-9921",
  "message": "నమస్కారం! రైతులకు ముఖ్యమైన కేంద్ర మరియు రాష్ట్ర ప్రభుత్వ పథకాలు ఇక్కడ ఉన్నాయి: 1. PM-KISAN (సంవత్సరానికి ₹6,000 పెట్టుబడి సహాయం), 2. PM ఫసల్ బీమా యోజన...",
  "intent": "SCHEME_DISCOVERY",
  "service_recommendations": [
    {
      "service_id": "srv-pmkisan",
      "name": "PM-KISAN Samman Nidhi",
      "reason": "Direct income support for landholding farmers"
    }
  ],
  "disclaimer": "AI recommendations are for informational guidance."
}
```

### 4.2 Analyze Grievance & Extract Severity
- **Endpoint**: `POST /ai/analyze-complaint`
- **Request Body**: `{ "title": "Broken transformer", "description": "Sparking on road" }`

### 4.3 Detect Spatial & Semantic Duplicates
- **Endpoint**: `POST /ai/detect-duplicate`
- **Request Body**:
```json
{
  "title": "Streetlight not working",
  "description": "Dark street near lane 4",
  "district": "Hyderabad",
  "category_id": "cat-elec-01"
}
```
- **Response**:
```json
{
  "is_duplicate_likely": true,
  "similarity_score": 0.78,
  "existing_complaint": {
    "ticket_number": "BS-2026-00014",
    "title": "Streetlights off for 3 days in lane 4",
    "status": "ASSIGNED"
  }
}
```

---

## 5. Public Impact & Analytics (`/analytics`)

- `GET /analytics/citizen`: Citizen personal metrics.
- `GET /analytics/officer`: Officer workload, SLA compliance %, overdue counts.
- `GET /analytics/admin`: Municipal performance, department breakdown, geographic trends.
- `GET /analytics/impact`: Public transparency metrics, resolutions by sector, satisfaction rate.

---

## 6. Audit & Security Logs (`/audit`)

- `GET /audit/logs`: Query tamper-evident administrative logs (`ADMIN` / `SUPER_ADMIN` only).
- Query params: `action`, `user_id`, `limit`, `skip`.
