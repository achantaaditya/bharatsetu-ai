/**
 * Canonical Priority Calculation Engine for BharatSetu AI
 * Phase 13 - Unified Civic Redressal Scoring Algorithm
 * 
 * Used consistently across:
 * - Citizen Complaint Lodging
 * - AI Automated Routing
 * - Officer Dashboard & Queue Sorting
 * - Admin Overrides & Departmental Escalations
 * - Impact & Analytics Metrics
 */

export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface PriorityFactorInput {
  category: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | string;
  isSafetyHazard?: boolean;
  isVulnerableVicinity?: boolean; // near schools, hospitals, childcare, senior care
  isRecurrentIssue?: boolean;     // previously lodged or persistent recurring failure
  isInfrastructureRisk?: boolean; // impacts major roads, bridges, power grid, water pipelines
  affectedScale?: "INDIVIDUAL" | "LOCALITY" | "COMMUNITY" | "LARGE_PUBLIC" | string;
  daysPending?: number;
}

export interface PriorityScoreResult {
  score: number;        // 0 to 100
  priority: PriorityLevel;
  slaHours: number;     // 24, 48, 72, 120
  reason: string;
  factors: {
    factor: string;
    points: number;
    impact: "Low" | "Medium" | "High" | "Critical";
    details: string;
  }[];
}

/**
 * Calculates canonical priority score (0-100) and maps to statutory SLA
 * Tier Thresholds:
 * - 0 - 34:  LOW      (SLA: 120 Hours / 5 Days)
 * - 35 - 59: MEDIUM   (SLA: 72 Hours  / 3 Days)
 * - 60 - 79: HIGH     (SLA: 48 Hours  / 2 Days)
 * - 80 - 100: CRITICAL (SLA: 24 Hours  / 1 Day)
 */
export function calculatePriorityScore(input: PriorityFactorInput): PriorityScoreResult {
  let score = 0;
  const factors: PriorityScoreResult["factors"] = [];
  const reasons: string[] = [];

  const catLower = (input.category || "").toLowerCase();

  // 1. Safety Hazard & Critical Life-Safety Utility
  if (
    input.isSafetyHazard ||
    catLower.includes("electric") ||
    catLower.includes("power") ||
    catLower.includes("fire") ||
    catLower.includes("safety") ||
    catLower.includes("danger")
  ) {
    const pts = 30;
    score += pts;
    factors.push({
      factor: "Life & Public Safety Hazard",
      points: pts,
      impact: "Critical",
      details: "Involves electrical hazard, fire risk, or severe public safety threat (+30)"
    });
    reasons.push("Public safety or electrical danger detected (+30)");
  } else if (
    catLower.includes("water") ||
    catLower.includes("sewage") ||
    catLower.includes("health") ||
    catLower.includes("sanitation")
  ) {
    const pts = 20;
    score += pts;
    factors.push({
      factor: "Public Health & Essential Utility",
      points: pts,
      impact: "High",
      details: "Drinking water contamination, sewage burst, or primary healthcare disruption (+20)"
    });
    reasons.push("Critical public health / drinking water utility (+20)");
  } else if (catLower.includes("road") || catLower.includes("waste") || catLower.includes("traffic")) {
    const pts = 15;
    score += pts;
    factors.push({
      factor: "Civic Infrastructure & Mobility",
      points: pts,
      impact: "Medium",
      details: "Road damage, pothole hazard, or civic sanitation failure (+15)"
    });
    reasons.push("Civic infrastructure and roadway impact (+15)");
  } else {
    const pts = 10;
    score += pts;
    factors.push({
      factor: "Standard Civic Administration",
      points: pts,
      impact: "Low",
      details: "General public administrative grievance (+10)"
    });
  }

  // 2. Reported Severity
  const sev = (input.severity || "MEDIUM").toUpperCase();
  if (sev === "CRITICAL") {
    score += 25;
    factors.push({
      factor: "Reported Incident Severity",
      points: 25,
      impact: "Critical",
      details: "Citizen flagged acute urgent danger (+25)"
    });
    reasons.push("Acute critical incident severity (+25)");
  } else if (sev === "HIGH") {
    score += 15;
    factors.push({
      factor: "Reported Incident Severity",
      points: 15,
      impact: "High",
      details: "Significant functional disruption reported (+15)"
    });
    reasons.push("High incident severity (+15)");
  } else if (sev === "MEDIUM") {
    score += 8;
    factors.push({
      factor: "Reported Incident Severity",
      points: 8,
      impact: "Medium",
      details: "Moderate disturbance to regular routines (+8)"
    });
  } else {
    score += 4;
  }

  // 3. Vulnerability Vicinity (Schools, Hospitals, Senior Homes, Childcare)
  if (input.isVulnerableVicinity) {
    const pts = 15;
    score += pts;
    factors.push({
      factor: "Vulnerability Vicinity",
      points: pts,
      impact: "High",
      details: "Located near school, healthcare clinic, or vulnerable citizen population (+15)"
    });
    reasons.push("Proximity to vulnerable populations (school / hospital vicinity) (+15)");
  }

  // 4. Infrastructure Hazard (Main thoroughfare, high-voltage transformer, major drainage)
  if (input.isInfrastructureRisk) {
    const pts = 15;
    score += pts;
    factors.push({
      factor: "Public Infrastructure Hazard",
      points: pts,
      impact: "High",
      details: "Impacts primary roadway, major water pipeline, or municipal transmission infrastructure (+15)"
    });
    reasons.push("Direct threat to vital shared public infrastructure (+15)");
  }

  // 5. Recurrence & Community Scale
  const scale = (input.affectedScale || "LOCALITY").toUpperCase();
  if (scale === "LARGE_PUBLIC") {
    score += 15;
    factors.push({
      factor: "Population Scale Impact",
      points: 15,
      impact: "High",
      details: "Affects large public mass commuters or regional district (+15)"
    });
    reasons.push("Broad population mass impacted (+15)");
  } else if (scale === "COMMUNITY") {
    score += 10;
    factors.push({
      factor: "Population Scale Impact",
      points: 10,
      impact: "Medium",
      details: "Affects residential community or neighborhood colony (+10)"
    });
    reasons.push("Neighborhood colony impacted (+10)");
  } else if (scale === "LOCALITY") {
    score += 5;
  }

  // Recurrence / repeated issue
  if (input.isRecurrentIssue) {
    score += 10;
    factors.push({
      factor: "Recurrence & Chronic Failure",
      points: 10,
      impact: "Medium",
      details: "Repeated incident or unresolved historical failure in this zone (+10)"
    });
    reasons.push("Chronic / recurring municipal defect (+10)");
  }

  // Aging factor if issue is already pending
  if (input.daysPending && input.daysPending > 3) {
    const agePts = Math.min(20, Math.floor(input.daysPending * 3));
    score += agePts;
    factors.push({
      factor: "Pending Aging Escalation",
      points: agePts,
      impact: "High",
      details: `Escalated due to ${input.daysPending} days without resolution (+${agePts})`
    });
    reasons.push(`Aging escalation: pending for ${input.daysPending} days (+${agePts})`);
  }

  // Clamp score between 0 and 100
  const finalScore = Math.min(100, Math.max(5, score));

  // Canonical Tier Mapping (Phase 13 specification)
  let priority: PriorityLevel = "LOW";
  let slaHours = 120;

  if (finalScore >= 80) {
    priority = "CRITICAL";
    slaHours = 24;
  } else if (finalScore >= 60) {
    priority = "HIGH";
    slaHours = 48;
  } else if (finalScore >= 35) {
    priority = "MEDIUM";
    slaHours = 72;
  } else {
    priority = "LOW";
    slaHours = 120;
  }

  const primaryReason =
    reasons.length > 0
      ? reasons.slice(0, 2).join(", ")
      : `Categorized under ${input.category || "General Administration"} with standard turnaround SLA.`;

  return {
    score: finalScore,
    priority,
    slaHours,
    reason: primaryReason,
    factors
  };
}
