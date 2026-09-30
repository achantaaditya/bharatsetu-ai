/**
 * BharatSetu AI — Explainable 4-Factor Priority Engine
 * 
 * Mathematical Specification (PS-15):
 * Total Priority Score = Safety (0-40) + Vulnerability (0-25) + Recurrence (0-20) + Public Health (0-15)
 * Maximum = 100.
 * 
 * Tier Thresholds:
 * - 80 – 100: CRITICAL (AI-recommended SLA: 24 Hours)
 * - 60 – 79:  HIGH     (AI-recommended SLA: 48 Hours)
 * - 35 – 59:  MEDIUM   (AI-recommended SLA: 72 Hours)
 * - 0  – 34:  LOW      (AI-recommended SLA: 120 Hours)
 * 
 * Terminology:
 * Uses "AI-recommended SLA (Prototype)" — SLA targets are algorithmically calculated
 * based on civic urgency, life-safety risk, and municipal service guidelines.
 */

export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface PriorityThresholds {
  critical: number; // default 80
  high: number;     // default 60
  medium: number;   // default 35
}

export const DEFAULT_THRESHOLDS: PriorityThresholds = {
  critical: 80,
  high: 60,
  medium: 35
};

export interface PriorityFactorInput {
  category: string;
  title?: string;
  description?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | string;
  isSafetyHazard?: boolean;
  isVulnerableVicinity?: boolean; // Near school, hospital, daycare, senior home
  isRecurrentIssue?: boolean;     // Previously lodged or recurring chronic issue
  isPublicHealthRisk?: boolean;   // Contaminated water, sewage overflow, garbage hazard
  isInfrastructureRisk?: boolean; // Bridges, transformers, main transit roads
  affectedScale?: "INDIVIDUAL" | "LOCALITY" | "COMMUNITY" | "LARGE_PUBLIC" | string;
  daysPending?: number;
  thresholds?: PriorityThresholds;
}

export interface FactorBreakdownItem {
  key: "safety" | "vulnerability" | "recurrence" | "publicHealth";
  name: string;
  points: number;
  maxPoints: number;
  impact: "None" | "Low" | "Medium" | "High" | "Critical";
  explanation: string;
}

export interface PriorityScoreResult {
  score: number;        // strictly 0 to 100
  priority: PriorityLevel;
  slaHours: number;     // 24, 48, 72, 120
  slaLabel: string;     // "AI-recommended SLA: 24 Hours"
  reason: string;
  factors: {
    safety: number;         // 0 to 40
    vulnerability: number;  // 0 to 25
    recurrence: number;     // 0 to 20
    publicHealth: number;   // 0 to 15
  };
  breakdown: FactorBreakdownItem[];
  // Backwards compatibility for existing views
  factorList: {
    factor: string;
    points: number;
    impact: string;
    details: string;
  }[];
}

/**
 * Calculates the canonical Explainable 4-Factor Priority Score.
 * Guarantees output between 0 and 100 with zero ambiguity.
 */
export function calculatePriorityScore(input: PriorityFactorInput): PriorityScoreResult {
  const thresholds = input.thresholds || DEFAULT_THRESHOLDS;
  const text = `${input.title || ""} ${input.description || ""} ${input.category || ""}`.toLowerCase();
  const cat = (input.category || "").toLowerCase();
  const sev = (input.severity || "MEDIUM").toUpperCase();

  // -------------------------------------------------------------
  // FACTOR 1: Safety Risk (0 to 40 Points)
  // -------------------------------------------------------------
  let safety = 0;
  let safetyExplanation = "No severe life-safety risk detected (+0)";
  let safetyImpact: FactorBreakdownItem["impact"] = "None";

  const hasAcuteSafetyKeywords =
    text.includes("live wire") ||
    text.includes("sparking") ||
    text.includes("electric shock") ||
    text.includes("open manhole") ||
    text.includes("deep trench") ||
    text.includes("bridge collapse") ||
    text.includes("fire") ||
    text.includes("gas leak") ||
    text.includes("cylinder");

  const hasModerateSafetyKeywords =
    text.includes("pothole") ||
    text.includes("dark stretch") ||
    text.includes("street light") ||
    text.includes("broken road") ||
    text.includes("fallen tree") ||
    text.includes("traffic signal") ||
    text.includes("caving");

  if (input.isSafetyHazard || hasAcuteSafetyKeywords || (cat.includes("safety") && sev === "CRITICAL")) {
    safety = 40;
    safetyExplanation = "Acute life-safety hazard: active electrical, open trench, fire, or immediate physical peril (+40)";
    safetyImpact = "Critical";
  } else if (hasModerateSafetyKeywords || input.isInfrastructureRisk || sev === "HIGH" || cat.includes("safety")) {
    safety = 25;
    safetyExplanation = "Significant public safety hazard: road disruption, unlit stretch, or dangerous obstacle (+25)";
    safetyImpact = "High";
  } else if (sev === "MEDIUM" || cat.includes("road") || cat.includes("electricity")) {
    safety = 12;
    safetyExplanation = "Moderate mobility or safety inconvenience under standard conditions (+12)";
    safetyImpact = "Medium";
  } else {
    safety = 4;
    safetyExplanation = "Minor baseline civic safety consideration (+4)";
    safetyImpact = "Low";
  }

  // -------------------------------------------------------------
  // FACTOR 2: Vulnerability Vicinity (0 to 25 Points)
  // -------------------------------------------------------------
  let vulnerability = 0;
  let vulnExplanation = "Standard civic zone without high vulnerability density (+0)";
  let vulnImpact: FactorBreakdownItem["impact"] = "None";

  const hasVulnerabilityKeywords =
    text.includes("school") ||
    text.includes("hospital") ||
    text.includes("clinic") ||
    text.includes("anganwadi") ||
    text.includes("child") ||
    text.includes("senior") ||
    text.includes("elderly") ||
    text.includes("handicap") ||
    text.includes("patient") ||
    text.includes("nursing");

  const isHighCommuterDensity =
    input.affectedScale === "LARGE_PUBLIC" ||
    text.includes("bus stand") ||
    text.includes("railway") ||
    text.includes("metro") ||
    text.includes("market") ||
    text.includes("bazaar");

  if (input.isVulnerableVicinity || hasVulnerabilityKeywords) {
    vulnerability = 25;
    vulnExplanation = "Located in high vulnerability vicinity: immediate proximity to school, hospital, or senior care (+25)";
    vulnImpact = "Critical";
  } else if (isHighCommuterDensity || input.affectedScale === "COMMUNITY") {
    vulnerability = 15;
    vulnExplanation = "High-density public gathering node: market, transit hub, or community colony (+15)";
    vulnImpact = "High";
  } else if (input.affectedScale === "LOCALITY") {
    vulnerability = 10;
    vulnExplanation = "Standard residential locality (+10)";
    vulnImpact = "Medium";
  } else {
    vulnerability = 0;
    vulnExplanation = "Individual or low-density footprint (+0)";
    vulnImpact = "None";
  }

  // -------------------------------------------------------------
  // FACTOR 3: Recurrence & Aging (0 to 20 Points)
  // -------------------------------------------------------------
  let recurrence = 0;
  let recExplanation = "First-time registered occurrence (+0)";
  let recImpact: FactorBreakdownItem["impact"] = "None";

  const hasChronicKeywords =
    text.includes("again") ||
    text.includes("chronic") ||
    text.includes("repeated") ||
    text.includes("frequent") ||
    text.includes("every day") ||
    text.includes("not fixed") ||
    text.includes("pending for") ||
    text.includes("months") ||
    text.includes("weeks");

  if (input.isRecurrentIssue || hasChronicKeywords) {
    recurrence = 20;
    recExplanation = "Chronic/recurrent defect: previously reported and unresolved repeat occurrence (+20)";
    recImpact = "High";
  } else if (input.daysPending && input.daysPending > 3) {
    const agePts = Math.min(20, Math.max(5, Math.floor(input.daysPending * 4)));
    recurrence = agePts;
    recExplanation = `Aging SLA escalation: grievance pending for ${input.daysPending} days without resolution (+${agePts})`;
    recImpact = agePts >= 15 ? "High" : "Medium";
  } else {
    recurrence = 0;
    recExplanation = "Newly lodged ticket with clean SLA timeline (+0)";
    recImpact = "None";
  }

  // -------------------------------------------------------------
  // FACTOR 4: Public Health & Environmental Disruption (0 to 15 Points)
  // -------------------------------------------------------------
  let publicHealth = 0;
  let healthExplanation = "No acute public health or hygiene contamination (+0)";
  let healthImpact: FactorBreakdownItem["impact"] = "None";

  const hasAcuteHealthKeywords =
    text.includes("drinking water") ||
    text.includes("contamination") ||
    text.includes("sewage") ||
    text.includes("overflow") ||
    text.includes("drainage") ||
    text.includes("dengue") ||
    text.includes("malaria") ||
    text.includes("stench") ||
    text.includes("garbage dump") ||
    text.includes("toxic");

  const isHealthCategory =
    cat.includes("water") ||
    cat.includes("drainage") ||
    cat.includes("sanitation") ||
    cat.includes("waste") ||
    cat.includes("health") ||
    cat.includes("environment");

  if (input.isPublicHealthRisk || input.isInfrastructureRisk || (isHealthCategory && hasAcuteHealthKeywords)) {
    publicHealth = 15;
    healthExplanation = "Acute public infrastructure or health peril: infrastructure breakdown or disease/contamination vector (+15)";
    healthImpact = "Critical";
  } else if (isHealthCategory || hasAcuteHealthKeywords) {
    publicHealth = 10;
    healthExplanation = "Significant public health/sanitation disruption: uncollected waste or drain blockage (+10)";
    healthImpact = "Medium";
  } else if (text.includes("clean") || text.includes("dust") || text.includes("litter")) {
    publicHealth = 5;
    healthExplanation = "Minor environmental or aesthetic sanitation concern (+5)";
    healthImpact = "Low";
  } else {
    publicHealth = 0;
    healthExplanation = "No public health vector involved (+0)";
    healthImpact = "None";
  }

  // -------------------------------------------------------------
  // TOTAL SCORE & TIER MAPPING
  // -------------------------------------------------------------
  const rawSum = safety + vulnerability + recurrence + publicHealth;
  const score = Math.min(100, Math.max(0, rawSum));

  let priority: PriorityLevel = "LOW";
  let slaHours = 120;

  if (score >= thresholds.critical) {
    priority = "CRITICAL";
    slaHours = 24;
  } else if (score >= thresholds.high) {
    priority = "HIGH";
    slaHours = 48;
  } else if (score >= thresholds.medium) {
    priority = "MEDIUM";
    slaHours = 72;
  } else {
    priority = "LOW";
    slaHours = 120;
  }

  const breakdown: FactorBreakdownItem[] = [
    {
      key: "safety",
      name: "Life & Physical Safety",
      points: safety,
      maxPoints: 40,
      impact: safetyImpact,
      explanation: safetyExplanation
    },
    {
      key: "vulnerability",
      name: "Vulnerability Vicinity",
      points: vulnerability,
      maxPoints: 25,
      impact: vulnImpact,
      explanation: vulnExplanation
    },
    {
      key: "recurrence",
      name: "Recurrence & Chronic Aging",
      points: recurrence,
      maxPoints: 20,
      impact: recImpact,
      explanation: recExplanation
    },
    {
      key: "publicHealth",
      name: "Public Health & Hygiene",
      points: publicHealth,
      maxPoints: 15,
      impact: healthImpact,
      explanation: healthExplanation
    }
  ];

  const primaryReasons = breakdown
    .filter((b) => b.points > 0)
    .sort((a, b) => b.points - a.points)
    .map((b) => `${b.name} (+${b.points})`);

  const reason =
    primaryReasons.length > 0
      ? primaryReasons.slice(0, 2).join(", ")
      : "Standard civic routing with baseline turnaround SLA.";

  const factorList = breakdown.map((b) => ({
    factor: b.name,
    points: b.points,
    impact: b.impact,
    details: b.explanation
  }));

  return {
    score,
    priority,
    slaHours,
    slaLabel: `AI-recommended SLA: ${slaHours} Hours`,
    reason,
    factors: {
      safety,
      vulnerability,
      recurrence,
      publicHealth
    },
    breakdown,
    factorList
  };
}
