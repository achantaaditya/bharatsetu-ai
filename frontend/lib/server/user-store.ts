import { User, UserRole, Profile } from "@/types";

export interface CitizenRegistrationInput {
  full_name: string;
  mobile: string;
  email?: string;
  state?: string;
  district?: string;
  preferred_language?: string;
  citizen_category?: string;
  is_farmer?: boolean;
  is_student?: boolean;
}

// In-memory persistent user repository for serverless execution
const usersByMobile = new Map<string, User>();
const usersById = new Map<string, User>();
const pendingRegistrations = new Map<string, CitizenRegistrationInput>();

function createProfile(userId: string, data?: Partial<Profile>): Profile {
  return {
    id: `prof-${userId}`,
    user_id: userId,
    state: data?.state || "Telangana",
    district: data?.district || "Hyderabad",
    preferred_language: data?.preferred_language || "en",
    social_category: data?.social_category || "General",
    is_farmer: !!data?.is_farmer,
    is_student: !!data?.is_student,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...data
  };
}

// Seed default personas
const SEED_USERS: User[] = [
  {
    id: "usr-citizen",
    email: "citizen@bharatsetu.gov.in",
    full_name: "Aditya Rao",
    phone_number: "+919876543210",
    phone: "+919876543210",
    role: "CITIZEN",
    is_active: true,
    is_verified: true,
    created_at: "2026-01-01T00:00:00.000Z",
    profile: createProfile("usr-citizen", {
      state: "Telangana",
      district: "Hyderabad",
      preferred_language: "te",
      social_category: "General",
      is_farmer: true,
      is_student: false
    })
  },
  {
    id: "usr-officer",
    email: "officer@bharatsetu.gov.in",
    full_name: "Rajesh Kumar (Nodal Officer)",
    phone_number: "+919876543211",
    phone: "+919876543211",
    role: "OFFICER",
    is_active: true,
    is_verified: true,
    created_at: "2026-01-01T00:00:00.000Z",
    profile: createProfile("usr-officer", {
      state: "Telangana",
      district: "Hyderabad",
      preferred_language: "en"
    })
  },
  {
    id: "usr-admin",
    email: "admin@bharatsetu.gov.in",
    full_name: "Vikram Sethi (Admin)",
    phone_number: "+919876543212",
    phone: "+919876543212",
    role: "ADMIN",
    is_active: true,
    is_verified: true,
    created_at: "2026-01-01T00:00:00.000Z",
    profile: createProfile("usr-admin", {
      state: "National",
      district: "New Delhi",
      preferred_language: "en"
    })
  }
];

// Initialize seeds
for (const u of SEED_USERS) {
  if (u.phone_number) usersByMobile.set(u.phone_number, u);
  usersById.set(u.id, u);
}

export function getUserByMobile(mobile: string): User | null {
  return usersByMobile.get(mobile) || null;
}

export function getUserById(id: string): User | null {
  return usersById.get(id) || null;
}

export function storePendingRegistration(mobile: string, data: CitizenRegistrationInput) {
  pendingRegistrations.set(mobile, data);
}

export function getPendingRegistration(mobile: string): CitizenRegistrationInput | null {
  return pendingRegistrations.get(mobile) || null;
}

export function removePendingRegistration(mobile: string) {
  pendingRegistrations.delete(mobile);
}

/**
 * Creates or updates user account after successful OTP verification.
 */
export function createOrUpdateUserFromMobile(mobile: string, customData?: Partial<CitizenRegistrationInput>): User {
  const existing = usersByMobile.get(mobile);
  if (existing) {
    if (customData?.full_name) existing.full_name = customData.full_name;
    if (customData?.email) existing.email = customData.email;
    return existing;
  }

  const userId = `usr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  const pending = pendingRegistrations.get(mobile) || {};
  const data = { ...pending, ...customData };

  const newUser: User = {
    id: userId,
    email: data.email || `citizen.${mobile.replace(/\D/g, "").slice(-4)}@bharatsetu.in`,
    full_name: data.full_name || "Verified Citizen",
    phone_number: mobile,
    phone: mobile,
    role: "CITIZEN",
    is_active: true,
    is_verified: true,
    created_at: new Date().toISOString(),
    profile: createProfile(userId, {
      state: data.state || "Telangana",
      district: data.district || "Hyderabad",
      preferred_language: data.preferred_language || "en",
      social_category: data.citizen_category || "General Citizen",
      is_farmer: !!data.is_farmer || data.citizen_category === "Farmer",
      is_student: !!data.is_student || data.citizen_category === "Student / Youth"
    })
  };

  usersByMobile.set(mobile, newUser);
  usersById.set(userId, newUser);
  pendingRegistrations.delete(mobile);

  return newUser;
}
