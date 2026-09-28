from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class StatusCount(BaseModel):
    status: str
    count: int

class CategoryCount(BaseModel):
    category: str
    count: int

class PriorityCount(BaseModel):
    priority: str
    count: int

class MonthlyTrend(BaseModel):
    month: str
    submitted: int
    resolved: int

class DistrictComplaintStat(BaseModel):
    district: str
    count: int
    resolved_count: int
    pending_count: int
    latitude: float
    longitude: float

class CitizenAnalyticsResponse(BaseModel):
    total_complaints: int
    active_complaints: int
    resolved_complaints: int
    saved_services: int
    unread_notifications: int
    avg_resolution_days: float
    status_distribution: List[StatusCount]
    category_distribution: List[CategoryCount]
    recent_activity: List[Dict[str, Any]]

class OfficerAnalyticsResponse(BaseModel):
    total_assigned: int
    pending: int
    in_progress: int
    resolved: int
    overdue: int
    avg_resolution_hours: float
    sla_compliance_rate: float
    category_distribution: List[CategoryCount]
    priority_distribution: List[PriorityCount]
    status_distribution: List[StatusCount]
    resolution_trend: List[MonthlyTrend]

class AdminAnalyticsResponse(BaseModel):
    total_citizens: int
    total_officers: int
    total_complaints: int
    resolved_complaints: int
    pending_complaints: int
    avg_resolution_hours: float
    sla_compliance_rate: float
    ai_categorization_accuracy: float
    duplicate_detection_rate: float
    status_distribution: List[StatusCount]
    category_distribution: List[CategoryCount]
    department_workload: List[Dict[str, Any]]
    district_trends: List[DistrictComplaintStat]
    complaints_over_time: List[MonthlyTrend]

class ImpactMetricsResponse(BaseModel):
    citizens_served: int
    issues_reported: int
    issues_resolved: int
    services_discovered: int
    avg_resolution_days: float
    user_satisfaction_percentage: float
    active_districts: int
    top_resolved_categories: List[CategoryCount]
    prototype_notice: str = "Demo / Prototype Data for Viksit Bharat 2047 Innovation Challenge"
