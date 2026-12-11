/**
 * BharatSetu AI - Unified Database Layer Facade
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Automatically delegates to Supabase PostgreSQL when credentials are provided,
 * with zero-breakage automatic fallback to high-fidelity in-memory state.
 */

import { isServerSupabaseConfigured } from "../supabase/server";
import {
  IProfilesRepository,
  IComplaintsRepository,
  ISchemesRepository,
  INotificationsRepository,
  IAnalyticsRepository,
  IHealthRepository,
  ILoginAuditRepository,
  RecordLoginInput,
  CreateSessionInput
} from "./types";
import { ResilientHealthRepository, SupabaseHealthRepository } from "./health-repository";
import {
  SupabaseProfilesRepository,
  SupabaseComplaintsRepository,
  SupabaseSchemesRepository,
  SupabaseNotificationsRepository,
  SupabaseAnalyticsRepository,
  SupabaseLoginRepository
} from "./supabase-db";
import {
  ResilientProfilesRepository,
  ResilientComplaintsRepository,
  ResilientSchemesRepository,
  ResilientNotificationsRepository,
  ResilientAnalyticsRepository,
  ResilientLoginRepository
} from "./resilient-db";

const resilientProfiles = new ResilientProfilesRepository();
const resilientComplaints = new ResilientComplaintsRepository();
const resilientSchemes = new ResilientSchemesRepository();
const resilientNotifications = new ResilientNotificationsRepository();
const resilientAnalytics = new ResilientAnalyticsRepository();
const resilientHealth = new ResilientHealthRepository();
const resilientLogin = new ResilientLoginRepository();

const supabaseProfiles = new SupabaseProfilesRepository();
const supabaseComplaints = new SupabaseComplaintsRepository();
const supabaseSchemes = new SupabaseSchemesRepository();
const supabaseNotifications = new SupabaseNotificationsRepository();
const supabaseAnalytics = new SupabaseAnalyticsRepository();
const supabaseHealth = new SupabaseHealthRepository();
const supabaseLogin = new SupabaseLoginRepository();

function useSupabase(): boolean {
  return isServerSupabaseConfigured();
}

export const db = {
  isUsingSupabase: useSupabase,

  profiles: {
    getById: async (id: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.getById(id);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase profiles.getById failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.getById(id);
    },

    getByMobile: async (mobile: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.getByMobile(mobile);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase profiles.getByMobile failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.getByMobile(mobile);
    },

    getByEmail: async (email: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.getByEmail(email);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase profiles.getByEmail failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.getByEmail(email);
    },

    getByEmailOrMobile: async (identifier: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.getByEmailOrMobile(identifier);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase profiles.getByEmailOrMobile failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.getByEmailOrMobile(identifier);
    },

    createOrUpdateProfile: async (data: any) => {
      if (useSupabase()) {
        try {
          return await supabaseProfiles.createOrUpdateProfile(data);
        } catch (e) {
          console.warn("[DB] Supabase createOrUpdateProfile failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.createOrUpdateProfile(data);
    },

    updateProfileDetails: async (id: string, updates: any) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.updateProfileDetails(id, updates);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase updateProfileDetails failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.updateProfileDetails(id, updates);
    },

    verifyPassword: async (identifier: string, plainText: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseProfiles.verifyPassword(identifier, plainText);
          if (res.valid) return res;
        } catch (e) {
          console.warn("[DB] Supabase verifyPassword failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.verifyPassword(identifier, plainText);
    },

    setPassword: async (userIdOrMobile: string, passwordHash: string) => {
      if (useSupabase()) {
        try {
          return await supabaseProfiles.setPassword(userIdOrMobile, passwordHash);
        } catch (e) {
          console.warn("[DB] Supabase setPassword failed, falling back to resilient DB:", e);
        }
      }
      return resilientProfiles.setPassword(userIdOrMobile, passwordHash);
    }
  } as IProfilesRepository,

  complaints: {
    list: async (filter?: any) => {
      if (useSupabase()) {
        try {
          return await supabaseComplaints.list(filter);
        } catch (e) {
          console.warn("[DB] Supabase complaints.list failed, falling back to resilient DB:", e);
        }
      }
      return resilientComplaints.list(filter);
    },

    getByIdOrTicket: async (idOrTicket: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseComplaints.getByIdOrTicket(idOrTicket);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase complaints.getByIdOrTicket failed, falling back to resilient DB:", e);
        }
      }
      return resilientComplaints.getByIdOrTicket(idOrTicket);
    },

    create: async (input: any) => {
      if (useSupabase()) {
        try {
          return await supabaseComplaints.create(input);
        } catch (e) {
          console.warn("[DB] Supabase complaints.create failed, falling back to resilient DB:", e);
        }
      }
      return resilientComplaints.create(input);
    },

    updateStatus: async (complaintId: string, status: any, remarks: string, officerId?: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseComplaints.updateStatus(complaintId, status, remarks, officerId);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase complaints.updateStatus failed, falling back to resilient DB:", e);
        }
      }
      return resilientComplaints.updateStatus(complaintId, status, remarks, officerId);
    },

    addComment: async (complaintId: string, userId: string, comment: string, isInternal?: boolean) => {
      if (useSupabase()) {
        try {
          return await supabaseComplaints.addComment(complaintId, userId, comment, isInternal);
        } catch (e) {
          console.warn("[DB] Supabase complaints.addComment failed, falling back to resilient DB:", e);
        }
      }
      return resilientComplaints.addComment(complaintId, userId, comment, isInternal);
    }
  } as IComplaintsRepository,

  schemes: {
    list: async (filter?: any) => {
      if (useSupabase()) {
        try {
          const res = await supabaseSchemes.list(filter);
          if (res && res.length > 0) return res;
        } catch (e) {
          console.warn("[DB] Supabase schemes.list failed, falling back to resilient DB:", e);
        }
      }
      return resilientSchemes.list(filter);
    },

    getBySlugOrId: async (idOrSlug: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseSchemes.getBySlugOrId(idOrSlug);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase schemes.getBySlugOrId failed, falling back to resilient DB:", e);
        }
      }
      return resilientSchemes.getBySlugOrId(idOrSlug);
    },

    bookmarkScheme: async (userId: string, schemeId: string) => {
      if (useSupabase()) {
        try {
          return await supabaseSchemes.bookmarkScheme(userId, schemeId);
        } catch (e) {
          console.warn("[DB] Supabase bookmarkScheme failed, falling back to resilient DB:", e);
        }
      }
      return resilientSchemes.bookmarkScheme(userId, schemeId);
    },

    getUserBookmarks: async (userId: string) => {
      if (useSupabase()) {
        try {
          return await supabaseSchemes.getUserBookmarks(userId);
        } catch (e) {
          console.warn("[DB] Supabase getUserBookmarks failed, falling back to resilient DB:", e);
        }
      }
      return resilientSchemes.getUserBookmarks(userId);
    }
  } as ISchemesRepository,

  notifications: {
    listForUser: async (userId: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseNotifications.listForUser(userId);
          if (res && res.length > 0) return res;
        } catch (e) {
          console.warn("[DB] Supabase notifications.listForUser failed, falling back to resilient DB:", e);
        }
      }
      return resilientNotifications.listForUser(userId);
    },

    create: async (userId: string, type: string, title: string, message: string, data?: any) => {
      if (useSupabase()) {
        try {
          await supabaseNotifications.create(userId, type, title, message, data);
          return;
        } catch (e) {
          console.warn("[DB] Supabase notifications.create failed, falling back to resilient DB:", e);
        }
      }
      return resilientNotifications.create(userId, type, title, message, data);
    },

    markAsRead: async (notificationId: string, userId: string) => {
      if (useSupabase()) {
        try {
          return await supabaseNotifications.markAsRead(notificationId, userId);
        } catch (e) {
          console.warn("[DB] Supabase notifications.markAsRead failed, falling back to resilient DB:", e);
        }
      }
      return resilientNotifications.markAsRead(notificationId, userId);
    }
  } as INotificationsRepository,

  analytics: {
    getCitizenMetrics: async (userId: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseAnalytics.getCitizenMetrics(userId);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase getCitizenMetrics failed, falling back to resilient DB:", e);
        }
      }
      return resilientAnalytics.getCitizenMetrics(userId);
    },

    getOfficerMetrics: async (officerId?: string) => {
      if (useSupabase()) {
        try {
          const res = await supabaseAnalytics.getOfficerMetrics(officerId);
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase getOfficerMetrics failed, falling back to resilient DB:", e);
        }
      }
      return resilientAnalytics.getOfficerMetrics(officerId);
    },

    getAdminMetrics: async () => {
      if (useSupabase()) {
        try {
          const res = await supabaseAnalytics.getAdminMetrics();
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase getAdminMetrics failed, falling back to resilient DB:", e);
        }
      }
      return resilientAnalytics.getAdminMetrics();
    },

    getImpactMetrics: async () => {
      if (useSupabase()) {
        try {
          const res = await supabaseAnalytics.getImpactMetrics();
          if (res) return res;
        } catch (e) {
          console.warn("[DB] Supabase getImpactMetrics failed, falling back to resilient DB:", e);
        }
      }
      return resilientAnalytics.getImpactMetrics();
    }
  } as IAnalyticsRepository,

  health: {
    listFacilities: async (filter?: any) => {
      if (useSupabase()) {
        try {
          return await supabaseHealth.listFacilities(filter);
        } catch (e) {
          console.warn("[DB] Supabase health.listFacilities fallback:", e);
        }
      }
      return resilientHealth.listFacilities(filter);
    },
    getFacilityById: async (id: string) => {
      if (useSupabase()) {
        try {
          return await supabaseHealth.getFacilityById(id);
        } catch (e) {
          console.warn("[DB] Supabase health.getFacilityById fallback:", e);
        }
      }
      return resilientHealth.getFacilityById(id);
    },
    listJanAushadhi: async (filter?: any) => {
      return resilientHealth.listJanAushadhi(filter);
    },
    listSchemes: async () => {
      return resilientHealth.listSchemes();
    },
    searchSchemes: async (criteria: any) => {
      return resilientHealth.searchSchemes(criteria);
    },
    listServices: async () => {
      return resilientHealth.listServices();
    },
    createGrievance: async (input: any) => {
      if (useSupabase()) {
        try {
          return await supabaseHealth.createGrievance(input);
        } catch (e) {
          console.warn("[DB] Supabase health.createGrievance fallback:", e);
        }
      }
      return resilientHealth.createGrievance(input);
    }
  } as IHealthRepository,

  logins: {
    recordLogin: async (input: RecordLoginInput) => {
      if (useSupabase()) {
        try {
          return await supabaseLogin.recordLogin(input);
        } catch (e) {
          console.warn("[DB] Supabase logins.recordLogin fallback:", e);
        }
      }
      return resilientLogin.recordLogin(input);
    },
    listLoginHistory: async (userIdOrMobile: string, limit?: number) => {
      if (useSupabase()) {
        try {
          const res = await supabaseLogin.listLoginHistory(userIdOrMobile, limit);
          if (res && res.length > 0) return res;
        } catch (e) {
          console.warn("[DB] Supabase logins.listLoginHistory fallback:", e);
        }
      }
      return resilientLogin.listLoginHistory(userIdOrMobile, limit);
    },
    createSession: async (input: CreateSessionInput) => {
      if (useSupabase()) {
        try {
          return await supabaseLogin.createSession(input);
        } catch (e) {
          console.warn("[DB] Supabase logins.createSession fallback:", e);
        }
      }
      return resilientLogin.createSession(input);
    },
    getActiveSessions: async (userId: string) => {
      if (useSupabase()) {
        try {
          return await supabaseLogin.getActiveSessions(userId);
        } catch (e) {
          console.warn("[DB] Supabase logins.getActiveSessions fallback:", e);
        }
      }
      return resilientLogin.getActiveSessions(userId);
    },
    revokeSession: async (sessionIdOrTokenHash: string) => {
      if (useSupabase()) {
        try {
          return await supabaseLogin.revokeSession(sessionIdOrTokenHash);
        } catch (e) {
          console.warn("[DB] Supabase logins.revokeSession fallback:", e);
        }
      }
      return resilientLogin.revokeSession(sessionIdOrTokenHash);
    },
    revokeAllUserSessions: async (userId: string) => {
      if (useSupabase()) {
        try {
          return await supabaseLogin.revokeAllUserSessions(userId);
        } catch (e) {
          console.warn("[DB] Supabase logins.revokeAllUserSessions fallback:", e);
        }
      }
      return resilientLogin.revokeAllUserSessions(userId);
    },
    updateProfileLastLogin: async (userId: string, ip?: string) => {
      if (useSupabase()) {
        try {
          await supabaseLogin.updateProfileLastLogin(userId, ip);
          return;
        } catch (e) {
          console.warn("[DB] Supabase logins.updateProfileLastLogin fallback:", e);
        }
      }
      return resilientLogin.updateProfileLastLogin(userId, ip);
    }
  } as ILoginAuditRepository
};
