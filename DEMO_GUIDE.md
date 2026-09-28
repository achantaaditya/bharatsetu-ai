# BharatSetu AI - Hackathon Evaluation & Demo Guide 🎯

> **PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge**  
> Complete End-to-End Walkthrough for Judges, Mentors, and Evaluators.

---

## ⚡ The 30-Second Quick Start

1. Ensure the servers are running:
   - Backend: `http://localhost:8000` (FastAPI)
   - Frontend: `http://localhost:3000` (Next.js)
2. Open `http://localhost:3000` in your web browser.
3. Look at the top navigation bar. Notice the **Role Switcher Pills**:
   - `[Citizen]` (Blue pill)
   - `[Officer]` (Amber pill)
   - `[Admin]` (Purple pill)
4. Clicking any pill immediately switches the entire user session, permissions, sidebar, and dashboard without requiring any password typing!

---

## 🧭 Complete 5-Minute Evaluation Walkthrough

```mermaid
journey
    title 5-Minute Hackathon Evaluation Journey
    section Citizen Persona
      Test Trilingual AI Assistant: 5: Citizen
      Lodge Grievance with AI Enrichment: 4: Citizen
      Experience Duplicate Warning: 5: Citizen
    section Officer Persona
      Switch to Officer Console: 5: Officer
      Review SLA Deadline Queue: 4: Officer
      Override Priority with Rationale: 5: Officer
      Resolve Ticket with Proof: 5: Officer
    section Admin Persona
      Inspect City-Wide Analytics: 5: Admin
      Verify Immutable Audit Trail: 5: Admin
    section Public Transparency
      Review Public Impact Observatory: 5: Public
```

---

### Step 1: Citizen Persona – AI Assistant & Trilingual NLU
1. Click **`Citizen`** in the top navigation bar.
2. Click **AI Assistant** in the sidebar or navbar (`/assistant`).
3. **Test Multilingual Capabilities**:
   - In English: Click the prompt pill *“What government schemes are available for farmers?”*
   - In Telugu: Switch language to **తెలుగు** in the navbar dropdown, then click *“రైతులకు పథకాలు”* (Notice the instant native Telugu response!).
   - In Hindi: Switch language to **हिंदी**, then click *“स्वास्थ्य योजनाएं”*.
4. **Test Simulated Voice**: Click the speaker/voice icon at the bottom of the chat to test audio accessibility for rural citizens.
5. Notice how the AI assistant suggests direct action pills, service bookmarks, and a pre-filled complaint prompt.

---

### Step 2: Citizen Persona – Lodging a Grievance with AI Scoring
1. In the sidebar, click **Report an Issue** (`/complaints/new`).
2. Fill in the complaint:
   - **Title**: `Exposed live electrical cable sparking near primary school`
   - **Category**: `Electricity & Power`
   - **Location**: Ward 4, Hyderabad
   - Check the **Vulnerable surroundings** box (School/Hospital).
3. Click **Analyze with AI**:
   - Watch the AI dynamically extract a **Priority Score of 90/100 (CRITICAL)**.
   - Read the explainable rationale: *“High risk to human life from live wiring near educational institution (+40 life safety, +25 vulnerability surroundings)”*.
   - Notice the statutory SLA is set to **24 Hours**.
4. Click **Submit Grievance**:
   - You are redirected to the live ticket page (`/complaints/[id]`) with a unique tracking code (e.g. `BS-2026-00042`).
   - Observe the step-by-step visual lifecycle timeline.

---

### Step 3: Test Spatial Duplicate Detection
1. Go back to `/complaints/new`.
2. Enter a title similar to an existing complaint in the same district, e.g., `Street light not working in Himayatnagar`.
3. Notice how the system displays an amber **Duplicate Grievance Detected** alert modal:
   - Shows the token similarity score ($>0.45$).
   - Shows the existing open ticket number.
   - Provides a one-click button to **View Existing Grievance & Reinforce Priority** rather than creating municipal clutter.

---

### Step 4: Officer Persona – SLA Queue & Resolution Sign-Off
1. In the top navigation bar, click the **`Officer`** pill.
2. You are instantly authenticated as Municipal Officer Suresh Reddy!
3. Visit the **Officer Console** (`/officer/dashboard`):
   - Notice the **SLA Countdown Badges** (Overdue, Critical < 24h, High < 72h).
   - View assigned grievances sorted by priority score.
4. Click on an assigned grievance (`/officer/complaints/[id]`):
   - **Test Priority Override**: Change the priority to `CRITICAL` and type the mandatory inspection rationale. Notice that the system records this in the audit log.
   - **Resolve the Complaint**: Click `Mark as Resolved`, type resolution remarks, and sign off.
   - The ticket timeline updates to `RESOLVED` in real time!

---

### Step 5: Admin Persona – Transparency, Workloads & Audit Logs
1. Click the **`Admin`** pill in the top navigation bar.
2. You are now logged in as System Administrator Lakshmi Narayana!
3. Visit **Admin Dashboard** (`/admin/dashboard`):
   - View city-wide KPI metrics, AI categorization accuracy, duplicate detection rate, and department workload breakdown.
4. Scroll to the **Tamper-Evident System Audit Trail**:
   - View the exact priority override and status change made in Step 4, stamped with timestamp, user ID, and IP address.
5. Check **Citizen Management** (`/admin/users`) to see role assignment controls.

---

### Step 6: Public Impact & Observatory
1. In the navigation, click **Public Impact** (`/impact`).
2. Review the public transparency scorecards:
   - 92% Citizen Satisfaction Score.
   - Category distribution bar charts.
   - Monthly resolution velocity trends.
   - District performance scorecards.
3. Click **Download Open Data (JSON)** to test open-data portability.

---

### Step 7: Viksit Bharat 2047 Innovation Showcase
1. Click **Innovation** in the navigation bar (`/innovation`).
2. Review the detailed technical explanations of the 9 innovation pillars:
   - 5-Factor Priority Matrix formula
   - Spatial Jaccard Deduplication
   - Multilingual NLU architecture
   - DPDP Act compliance and statutory safety guardrails
