export type UserRole = "CITIZEN" | "OFFICER" | "ADMIN" | "SUPER_ADMIN";

export interface Profile {
  id: string;
  user_id: string;
  state?: string;
  district?: string;
  pin_code?: string;
  address?: string;
  preferred_language: string;
  occupation?: string;
  education_level?: string;
  annual_income_range?: string;
  annual_income?: number;
  social_category?: string;
  is_farmer: boolean;
  is_student: boolean;
  is_senior_citizen?: boolean;
  is_bpl?: boolean;
  is_differently_abled?: boolean;
  has_disability?: boolean;
  interests?: string;
  last_login_at?: string;
  last_login_ip?: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  profile?: Profile;
}

export interface Department {
  id: string;
  name: string;
  code?: string;
  description?: string;
  contact_email?: string;
  phone?: string;
  state?: string;
  is_active?: boolean;
  created_at?: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  created_at?: string;
}

export interface Service {
  id: string;
  name: string;
  slug?: string;
  category_id: string;
  department_id?: string;
  description: string;
  eligibility?: string;
  eligibility_summary?: string;
  benefits_summary?: string;
  category_name?: string | ServiceCategory;
  department_name?: string | Department;
  is_online?: boolean;
  required_documents?: string[];
  application_process?: string;
  official_url?: string;
  state?: string;
  district?: string;
  is_active?: boolean;
  is_scheme: boolean;
  tags?: string;
  created_at?: string;
  updated_at?: string;
  category?: ServiceCategory;
  department?: Department;
  is_saved?: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  code?: string;
  ministry?: string;
  category_id?: string;
  department_id?: string;
  objective?: string;
  description?: string;
  financial_outlay?: string;
  benefit_type?: string;
  target_group?: string;
  eligibility_criteria?: string;
  eligibility?: string;
  benefits?: string;
  required_documents?: string[];
  application_steps?: string;
  application_url?: string;
  guidelines_doc?: string;
  official_url?: string;
  state?: string;
  last_verified?: string;
  tags?: string[] | string;
  is_subsidized?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  category?: ServiceCategory | string;
  department?: Department | string;
}

export interface ComplaintCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  default_department_id?: string;
  default_sla_hours: number;
}

export interface ComplaintStatusHistory {
  id: string;
  complaint_id: string;
  from_status?: string;
  to_status: string;
  remarks?: string;
  created_at: string;
  changed_by?: User;
}

export interface ComplaintAssignment {
  id: string;
  complaint_id: string;
  officer_id: string;
  officer?: User;
  department_id?: string;
  remarks?: string;
  is_active: boolean;
  assigned_at: string;
}

export interface ComplaintComment {
  id: string;
  complaint_id: string;
  user_id: string;
  message: string;
  is_internal: boolean;
  created_at: string;
  author?: User;
}

export interface ComplaintAttachment {
  id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size_bytes: number;
  created_at: string;
}

export interface ComplaintFeedback {
  id?: string;
  rating: number;
  comment?: string;
  is_satisfied: boolean;
  created_at?: string;
}

export interface Complaint {
  id: string;
  ticket_number: string;
  citizen_id?: string;
  title: string;
  description: string;
  category_id: string;
  category_name?: string;
  subcategory?: string;
  department_id?: string;
  state: string;
  district: string;
  location_address?: string;
  latitude?: number;
  longitude?: number;
  preferred_language?: string;
  status: "SUBMITTED" | "ACKNOWLEDGED" | "ASSIGNED" | "IN_PROGRESS" | "WAITING_FOR_INFORMATION" | "FIELD_VERIFICATION" | "RESOLVED" | "REJECTED" | "REOPENED" | "CLOSED" | "ESCALATED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  priority_score?: number;
  priority_reason?: string;
  sla_hours: number;
  sla_due_date?: string;
  ai_sentiment?: string;
  ai_confidence?: number;
  duplicate_probability?: number;
  is_duplicate?: boolean;
  duplicate_of_id?: string;
  resolution_notes?: string;
  resolution_proof_url?: string;
  resolved_at?: string;
  closed_at?: string;
  created_at: string;
  updated_at?: string;
  assigned_department_name?: string;
  assigned_officer_name?: string;
  citizen?: User;
  category?: ComplaintCategory;
  department?: Department;
  status_history?: ComplaintStatusHistory[];
  timeline?: any[];
  assignments?: ComplaintAssignment[];
  comments?: ComplaintComment[];
  attachments?: ComplaintAttachment[];
  feedback?: ComplaintFeedback;
}

export interface RecommendedAction {
  label: string;
  action_type: string;
  payload?: any;
}

export interface ServiceRecommendationItem {
  service_id: string;
  name: string;
  category: string;
  department?: string;
  reason: string;
  confidence: number;
  eligibility_hint?: string;
  official_url?: string;
}

export interface AIChatResponse {
  conversation_id: string;
  message: string;
  intent: string;
  category?: string;
  recommended_actions: RecommendedAction[];
  service_recommendations: ServiceRecommendationItem[];
  complaint_prompt?: {
    title: string;
    description: string;
    category_id?: string;
    category_name?: string;
    subcategory?: string;
    suggested_priority?: string;
    priority_score?: number;
    sla_hours?: number;
  };
  sources: string[];
  disclaimer: string;
  is_emergency?: boolean;
  emergency_guidance?: string;
}

export interface Notification {
  id: string;
  user_id?: string;
  title: string;
  message: string;
  type?: string;
  action_url?: string;
  notification_type?: "COMPLAINT_UPDATE" | "ASSIGNMENT" | "RESOLUTION" | "RECOMMENDATION" | "SYSTEM" | "SCHEME_ALERT" | "ANNOUNCEMENT" | string;
  link_url?: string;
  is_read: boolean;
  created_at: string;
}

export interface StatusCount {
  status: string;
  count: number;
  label?: string;
}

export interface CategoryCount {
  category: string;
  count: number;
  percentage?: number;
}

export interface PriorityCount {
  priority: string;
  count: number;
  sla_hours?: number;
  compliance?: number;
}

export interface MonthlyTrend {
  month: string;
  submitted?: number;
  complaints?: number;
  resolved: number;
}

export interface DistrictComplaintStat {
  district: string;
  count: number;
  resolved_count: number;
  pending_count: number;
  latitude: number;
  longitude: number;
}

export interface CitizenAnalytics {
  total_complaints: number;
  active_complaints: number;
  resolved_complaints: number;
  saved_services: number;
  unread_notifications: number;
  avg_resolution_days: number;
  status_distribution: StatusCount[] | any;
  category_distribution: CategoryCount[];
  recent_activity: any[];
}

export interface OfficerAnalytics {
  total_assigned: number;
  assigned_count?: number;
  pending: number;
  in_progress: number;
  resolved: number;
  overdue: number;
  avg_resolution_hours: number;
  sla_compliance_rate: number;
  category_distribution?: CategoryCount[];
  priority_distribution?: PriorityCount[];
  status_distribution?: StatusCount[];
  resolution_trend?: MonthlyTrend[];
}

export interface AdminAnalytics {
  total_citizens?: number;
  total_officers?: number;
  total_complaints: number;
  resolved_complaints?: number;
  pending_complaints?: number;
  total_users?: number;
  overall_resolution_rate?: number;
  avg_resolution_hours?: number;
  sla_compliance_rate?: number;
  ai_categorization_accuracy?: number;
  duplicate_detection_rate?: number;
  status_distribution?: StatusCount[];
  category_distribution?: CategoryCount[];
  department_stats?: any[];
  department_workload?: { department: string; code: string; complaints: number }[];
  district_trends?: DistrictComplaintStat[];
  complaints_over_time?: MonthlyTrend[];
}

export interface ImpactMetrics {
  citizens_served: number;
  issues_reported: number;
  issues_resolved: number;
  services_discovered?: number;
  avg_resolution_days?: number;
  average_resolution_hours?: number;
  sla_compliance_rate?: number;
  satisfaction_score?: number;
  user_satisfaction_percentage?: number;
  active_districts?: number;
  top_resolved_categories?: CategoryCount[];
  category_distribution?: CategoryCount[];
  status_distribution?: StatusCount[];
  priority_distribution?: PriorityCount[];
  monthly_trends?: MonthlyTrend[];
  department_performance?: any[];
  prototype_notice?: string;
}
