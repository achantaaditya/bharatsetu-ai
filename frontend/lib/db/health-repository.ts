/**
 * BharatSetu AI - Healthcare Repository Implementation
 * Challenge: PS-15: Open Innovation for Viksit Bharat 2047
 */

import {
  HealthFacility,
  JanAushadhiKendra,
  HealthScheme,
  HealthService,
  HealthGrievance,
  IHealthRepository
} from "./types";
import {
  SEED_HEALTH_FACILITIES,
  SEED_JAN_AUSHADHI,
  SEED_HEALTH_SCHEMES,
  SEED_HEALTH_SERVICES
} from "./health-data";
import { createAdminClient } from "../supabase/server";

// In-memory grievance store for resilient operation
const healthGrievancesStore = new Map<string, HealthGrievance>();

export class ResilientHealthRepository implements IHealthRepository {
  async listFacilities(filter?: {
    state?: string;
    district?: string;
    mandal?: string;
    pincode?: string;
    facility_type?: string;
    emergency_available?: boolean;
    search?: string;
  }): Promise<HealthFacility[]> {
    let result = [...SEED_HEALTH_FACILITIES];

    if (filter?.state && filter.state !== "All States" && filter.state !== "All") {
      result = result.filter(
        (f) => f.state.toLowerCase() === filter.state!.toLowerCase()
      );
    }
    if (filter?.district && filter.district !== "All Districts" && filter.district !== "All") {
      result = result.filter(
        (f) => f.district.toLowerCase() === filter.district!.toLowerCase()
      );
    }
    if (filter?.mandal && filter.mandal !== "All") {
      result = result.filter(
        (f) => f.mandal?.toLowerCase() === filter.mandal!.toLowerCase()
      );
    }
    if (filter?.pincode) {
      result = result.filter((f) => f.pincode.startsWith(filter.pincode!));
    }
    if (filter?.facility_type && filter.facility_type !== "All Types" && filter.facility_type !== "All") {
      result = result.filter((f) => f.facility_type === filter.facility_type);
    }
    if (filter?.emergency_available !== undefined) {
      result = result.filter(
        (f) => f.emergency_available === filter.emergency_available
      );
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q) ||
          f.district.toLowerCase().includes(q) ||
          f.pincode.includes(q)
      );
    }

    return result;
  }

  async getFacilityById(id: string): Promise<HealthFacility | null> {
    const facility = SEED_HEALTH_FACILITIES.find((f) => f.id === id);
    return facility || null;
  }

  async listJanAushadhi(filter?: {
    state?: string;
    district?: string;
    pincode?: string;
    search?: string;
  }): Promise<JanAushadhiKendra[]> {
    let result = [...SEED_JAN_AUSHADHI];

    if (filter?.state && filter.state !== "All States" && filter.state !== "All") {
      result = result.filter(
        (k) => k.state.toLowerCase() === filter.state!.toLowerCase()
      );
    }
    if (filter?.district && filter.district !== "All Districts" && filter.district !== "All") {
      result = result.filter(
        (k) => k.district.toLowerCase() === filter.district!.toLowerCase()
      );
    }
    if (filter?.pincode) {
      result = result.filter((k) => k.pincode.startsWith(filter.pincode!));
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (k) =>
          k.name.toLowerCase().includes(q) ||
          k.address.toLowerCase().includes(q) ||
          k.pincode.includes(q) ||
          k.district.toLowerCase().includes(q)
      );
    }

    return result;
  }

  async listSchemes(): Promise<HealthScheme[]> {
    return SEED_HEALTH_SCHEMES;
  }

  async searchSchemes(criteria: {
    age_group?: string;
    gender?: string;
    state?: string;
    district?: string;
    citizen_category?: string;
    income_range?: string;
    is_senior_citizen?: boolean;
    has_disability?: boolean;
  }): Promise<{
    schemes: Array<HealthScheme & { relevanceScore: number; matchReasons: string[] }>;
    disclaimer: string;
  }> {
    const scored = SEED_HEALTH_SCHEMES.map((scheme) => {
      let score = 50; // base score
      const matchReasons: string[] = [];

      // Senior citizen 70+ check
      if (
        (criteria.is_senior_citizen || criteria.age_group === "70+") &&
        scheme.slug === "ayushman-bharat-senior-70-plus"
      ) {
        score += 48;
        matchReasons.push("Universal entitlement for age 70+ citizens without income cap");
      }

      // Universal hospitalization cover (PM-JAY)
      if (scheme.slug === "ayushman-bharat-pmjay") {
        score += 35;
        matchReasons.push("Core national secondary and tertiary hospitalization cover");
        if (criteria.income_range === "below_1l" || criteria.income_range === "1l_3l") {
          score += 10;
          matchReasons.push("Matches income criteria for state priority ration inclusion");
        }
      }

      // Maternal check
      if (
        criteria.gender === "Female" &&
        scheme.slug === "janani-shishu-suraksha-karyakram"
      ) {
        score += 35;
        matchReasons.push("Applies to maternal healthcare and institutional child delivery");
      }

      // Children check
      if (
        (criteria.age_group === "0-5" || criteria.age_group === "6-18") &&
        (scheme.slug === "rashtriya-bal-swasthya-karyakram" ||
          scheme.slug === "mission-indradhanush")
      ) {
        score += 40;
        matchReasons.push("Covers child health screening, corrective surgery, and routine immunizations");
      }

      // Dialysis programme
      if (scheme.slug === "pm-national-dialysis-programme") {
        if (criteria.income_range === "below_1l" || criteria.income_range === "1l_3l") {
          score += 25;
          matchReasons.push("100% free dialysis sessions for low-income and BPL citizens");
        }
      }

      // Nutritional support
      if (scheme.slug === "nikshay-poshan-yojana") {
        score += 20;
        matchReasons.push("National monthly DBT nutritional grant for active respiratory patients");
      }

      return {
        ...scheme,
        relevanceScore: Math.min(score, 99),
        matchReasons
      };
    });

    // Sort by highest relevance score
    scored.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return {
      schemes: scored,
      disclaimer:
        "Potentially relevant welfare schemes based on your profile inputs. Please verify official eligibility on the respective government portal."
    };
  }

  async listServices(): Promise<HealthService[]> {
    return SEED_HEALTH_SERVICES;
  }

  async createGrievance(input: {
    citizen_id: string;
    facility_name: string;
    facility_id?: string;
    category: string;
    severity: string;
    description: string;
    location_address: string;
    latitude?: number | null;
    longitude?: number | null;
    photo_url?: string;
  }): Promise<HealthGrievance> {
    const randomTicket = Math.floor(10000000 + Math.random() * 90000000);
    const ticket_number = `BS-HLTH-2026-${randomTicket}`;

    let priority = "MEDIUM";
    let priority_score = 60;
    let sla_hours = 48;

    const cat = input.category.toLowerCase();
    const sev = input.severity.toUpperCase();

    if (
      cat.includes("ambulance") ||
      cat.includes("doctor unavailable") ||
      sev === "CRITICAL"
    ) {
      priority = "CRITICAL";
      priority_score = 95;
      sla_hours = 12;
    } else if (
      cat.includes("medicine") ||
      cat.includes("equipment") ||
      sev === "HIGH"
    ) {
      priority = "HIGH";
      priority_score = 80;
      sla_hours = 24;
    } else if (cat.includes("sanitation")) {
      priority = "MEDIUM";
      priority_score = 65;
      sla_hours = 48;
    }

    const sla_deadline = new Date(Date.now() + sla_hours * 3600 * 1000).toISOString();

    const grievance: HealthGrievance = {
      id: `hlth-grv-${Date.now()}`,
      ticket_number,
      citizen_id: input.citizen_id,
      facility_name: input.facility_name,
      facility_id: input.facility_id,
      category: input.category,
      severity: input.severity,
      description: input.description,
      location_address: input.location_address,
      latitude: input.latitude,
      longitude: input.longitude,
      photo_url: input.photo_url,
      status: "SUBMITTED",
      priority,
      priority_score,
      sla_hours,
      sla_deadline,
      created_at: new Date().toISOString()
    };

    healthGrievancesStore.set(grievance.id, grievance);
    return grievance;
  }
}

export class SupabaseHealthRepository implements IHealthRepository {
  private fallback = new ResilientHealthRepository();

  async listFacilities(filter?: any): Promise<HealthFacility[]> {
    const supabase = createAdminClient();
    if (!supabase) return this.fallback.listFacilities(filter);

    try {
      let query = supabase.from("health_facilities").select("*");
      if (filter?.state && filter.state !== "All States" && filter.state !== "All") {
        query = query.ilike("state", filter.state);
      }
      if (filter?.district && filter.district !== "All Districts" && filter.district !== "All") {
        query = query.ilike("district", filter.district);
      }
      if (filter?.pincode) {
        query = query.like("pincode", `${filter.pincode}%`);
      }
      if (filter?.facility_type && filter.facility_type !== "All Types" && filter.facility_type !== "All") {
        query = query.eq("facility_type", filter.facility_type);
      }
      if (filter?.emergency_available !== undefined) {
        query = query.eq("emergency_available", filter.emergency_available);
      }

      const { data, error } = await query.order("name", { ascending: true });
      if (error || !data || data.length === 0) {
        return this.fallback.listFacilities(filter);
      }
      return data as HealthFacility[];
    } catch {
      return this.fallback.listFacilities(filter);
    }
  }

  async getFacilityById(id: string): Promise<HealthFacility | null> {
    const supabase = createAdminClient();
    if (!supabase) return this.fallback.getFacilityById(id);

    try {
      const { data, error } = await supabase
        .from("health_facilities")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) return this.fallback.getFacilityById(id);
      return data as HealthFacility;
    } catch {
      return this.fallback.getFacilityById(id);
    }
  }

  async listJanAushadhi(filter?: any): Promise<JanAushadhiKendra[]> {
    return this.fallback.listJanAushadhi(filter);
  }

  async listSchemes(): Promise<HealthScheme[]> {
    return this.fallback.listSchemes();
  }

  async searchSchemes(criteria: any): Promise<any> {
    return this.fallback.searchSchemes(criteria);
  }

  async listServices(): Promise<HealthService[]> {
    return this.fallback.listServices();
  }

  async createGrievance(input: any): Promise<HealthGrievance> {
    const supabase = createAdminClient();
    const resilientGrievance = await this.fallback.createGrievance(input);

    if (supabase) {
      try {
        await supabase.from("health_grievances").insert({
          id: resilientGrievance.id,
          ticket_number: resilientGrievance.ticket_number,
          citizen_id: resilientGrievance.citizen_id,
          facility_name: resilientGrievance.facility_name,
          category: resilientGrievance.category,
          severity: resilientGrievance.severity,
          description: resilientGrievance.description,
          location_address: resilientGrievance.location_address,
          latitude: resilientGrievance.latitude,
          longitude: resilientGrievance.longitude,
          photo_url: resilientGrievance.photo_url,
          status: resilientGrievance.status,
          priority: resilientGrievance.priority,
          priority_score: resilientGrievance.priority_score,
          sla_deadline: resilientGrievance.sla_deadline,
          created_at: resilientGrievance.created_at
        });
      } catch (e) {
        console.warn("[HealthRepository] Supabase health_grievances insert fallback:", e);
      }
    }

    return resilientGrievance;
  }
}
