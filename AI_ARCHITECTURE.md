# BharatSetu AI - Civic AI Architecture Document 🧠

## 1. The Responsible Civic AI Philosophy

Government and public administration cannot rely on opaque, non-deterministic &quot;black-box&quot; machine learning models to determine whose drinking water gets fixed first or which citizen receives life-saving subsidies.

BharatSetu AI adheres to **4 Core Tenets of Civic AI**:
1. **Explainability First**: Every priority score, categorization, and recommendation must be backed by transparent, human-readable rationale that citizens and officers can inspect.
2. **Zero Algorithmic Bias**: Demographic identity (caste, religion, gender) is strictly prohibited from priority scoring. Prioritization is derived solely from objective civic criteria: life hazard, vulnerability of surroundings (e.g. school/hospital), recurrence, and scale.
3. **Regional Language Parity**: Citizens must not be second-class users simply because they communicate in Hindi or Telugu rather than English.
4. **Resilient Offline Architecture**: The system must remain 100% operational during cloud outages or zero-API-key environments via deterministic heuristics.

---

## 2. Multi-Vector Priority Matrix (0–100)

```mermaid
flowchart LR
    subgraph Inputs
        Cat[Category Base Weight: 10-30]
        Safe[Life Safety Marker: 0-40]
        Vuln[Vulnerability Surroundings: 0-25]
        Rec[Recurrence in Ward: 0-20]
        Scale[Scale of Impact: 0-15]
    end

    subgraph Mathematical Aggregation
        Formula["Score = min(100, Cat + Safe + Vuln + Rec + Scale)"]
    end

    subgraph SLA Tiering
        Crit["CRITICAL (Score >= 80) -> 24h SLA"]
        High["HIGH (Score >= 60) -> 72h SLA"]
        Med["MEDIUM (Score >= 35) -> 120h SLA"]
        Low["LOW (Score < 35) -> 240h SLA"]
    end

    Cat --> Formula
    Safe --> Formula
    Vuln --> Formula
    Rec --> Formula
    Scale --> Formula
    Formula --> Crit
    Formula --> High
    Formula --> Med
    Formula --> Low
```

### Mathematical Scoring Breakdown:
1. **Life Safety Vector ($0 \le S \le 40$)**:
   - Triggers: Exposed electrical wires, drinking water contamination, open manholes, active structural collapse, gas leaks.
2. **Vulnerability Surroundings ($0 \le V \le 25$)**:
   - Triggers: Within 500 meters of a school, hospital, primary healthcare center, or filed by senior citizens / Divyang.
3. **Chronic Recurrence Multiplier ($0 \le R \le 20$)**:
   - Triggers: $\ge 3$ unresolved grievances in the same municipal ward within the preceding 14 days.
4. **Scale of Impact ($0 \le I \le 15$)**:
   - Local household = 0, Street/Lane = 5, Entire Ward/Neighborhood = 15.

---

## 3. Spatial & Semantic Deduplication Engine

Municipal officers often receive hundreds of duplicate complaints for a single burst pipe or broken streetlight. Traditional semantic search is slow and resource-intensive on municipal servers. BharatSetu implements a 2-stage pipeline:

```mermaid
flowchart TD
    New[Citizen Types Complaint] --> Stage1[Stage 1: Spatial & Category Filter]
    Stage1 -->|O(1) Indexed Query| Cand[Active District Candidates]
    Cand --> Stage2[Stage 2: Tokenized Jaccard Similarity]
    Stage2 --> Check{Similarity >= 0.45?}
    Check -->|Yes| Alert[Display Duplicate Modal & Existing Ticket]
    Check -->|No| Allow[Proceed to Submission]
    Alert --> Action[Citizen can Upvote / Track Existing Ticket]
```

### Jaccard Formulation:
$$\text{Sim}(A, B) = \frac{|T(A) \cap T(B)|}{|T(A) \cup T(B)|}$$
Where $T(X)$ represents the sanitized, stemmed set of civic keywords after stripping Indian English/regional stop words.

---

## 4. Multilingual Natural Language Understanding (NLU)

BharatSetu features a trilingual NLU engine:
- **English (`en`)**: Universal fallback and official administrative queries.
- **Hindi (`hi`)**: Devanagari script processing with transliteration normalization (e.g. &quot;पानी की समस्या&quot; -> Category: Water Supply).
- **Telugu (`te`)**: Telugu script processing (e.g. &quot;రైతు భరోసా&quot; -> Intent: Scheme Discovery, Agricultural Department).
- **Simulated Voice Interface**: Text-to-Speech / Speech-to-Text simulation for citizens with varying literacy levels.

---

## 5. Demographic Welfare Scheme Recommender

Matches citizen profile attributes against government eligibility rules:
- **Farmer Profile**: Recommends PM-KISAN, PM Fasal Bima Yojana, and Subsidized Solar Drip Irrigation.
- **Student Profile**: Surfaces National Scholarship Portal, SWAYAM online courses, and PMKVY skill vouchers.
- **Senior Citizens / BPL**: Identifies Ayushman Bharat PM-JAY (₹5 Lakh hospitalization cover) and PM Awas Yojana.
- **Divyang Profile**: Surfaces specialized assistive device subsidies and accessibility grants.

---

## 6. Hybrid AI Provider Architecture

```python
class AIProvider(ABC):
    @abstractmethod
    async def generate_response(self, prompt: str, system_prompt: str) -> str:
        pass

# 1. MockAIProvider: Deterministic, offline, zero-API-cost simulation
# 2. GeminiProvider: Google Gemini 1.5 Flash cloud integration
```
The application dynamically checks `settings.AI_PROVIDER`. If set to `gemini` and `AI_API_KEY` is present, it uses Gemini; otherwise, it effortlessly defaults to the full-featured, deterministic `MockAIProvider` without crashing or throwing 500 errors.
