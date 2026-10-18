import crypto from "crypto";
import { getSmsProvider, isProductionEnvironment, isDemoModeAllowed, getSmsConfigAudit } from "./sms-provider";
import { createAdminClient } from "../supabase/server";

export interface OTPRecord {
  id: string;
  mobile: string;
  otpHash: string;
  salt: string;
  expiresAt: number; // Unix ms
  attempts: number;
  maxAttempts: number;
  verified: boolean;
  createdAt: number; // Unix ms
  lastSentAt: number; // Unix ms
  provider?: string;
  providerMessageId?: string;
}

export interface RateLimitBucket {
  sendTimestamps: number[];
  verifyAttempts: number[];
}

export interface SendOTPResult {
  success: boolean;
  message: string;
  expiresIn: number; // seconds
  resendAfter: number; // seconds
  isDemoMode?: boolean; // Permitted ONLY in local development
}

export interface VerifyOTPResult {
  success: boolean;
  error?: string;
  errorCode?: "INVALID_MOBILE" | "EXPIRED" | "TOO_MANY_ATTEMPTS" | "INCORRECT" | "RATE_LIMITED";
}

// In-memory fallback and performance acceleration cache
const otpStore = new Map<string, OTPRecord>();
const rateLimitStore = new Map<string, RateLimitBucket>();

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes (300s)
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFICATION_ATTEMPTS = 5;
const MAX_SENDS_PER_15MIN = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.ai_SUPABASE_JWT_SECRET ||
  process.env.SUPABASE_JWT_SECRET ||
  "bharatsetu_super_secret_jwt_key_2047_viksit_bharat";

/**
 * Validates and formats an Indian mobile number.
 * Accepts:
 *  - 9848023456
 *  - 09848023456
 *  - 919848023456
 *  - +919848023456
 *  - +91 98480 23456
 * Returns standard +91XXXXXXXXXX or null if invalid.
 */
export function normalizeIndianMobile(raw: string): string | null {
  if (!raw || typeof raw !== "string") return null;
  const digitsOnly = raw.replace(/\D/g, "");
  
  let tenDigit = "";
  if (digitsOnly.length === 10) {
    tenDigit = digitsOnly;
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) {
    tenDigit = digitsOnly.slice(1);
  } else if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    tenDigit = digitsOnly.slice(2);
  } else {
    return null;
  }

  // Must begin with 6, 7, 8, or 9 for valid Indian mobile allocation (DoT standards)
  if (!/^[6-9]\d{9}$/.test(tenDigit)) {
    return null;
  }

  return `+91${tenDigit}`;
}

/**
 * Masks a mobile number for UI privacy.
 * Example: +919848023456 -> +91 XXXXX XXXXX
 */
export function maskMobileNumber(mobile: string): string {
  const normalized = normalizeIndianMobile(mobile);
  if (!normalized) return "+91 XXXXX XXXXX";
  return "+91 XXXXX XXXXX";
}

/**
 * Generates a cryptographically secure 6-digit random OTP.
 * Strictly uses crypto.randomInt (never Math.random).
 */
export function generateSecureOtp(): string {
  const code = crypto.randomInt(100000, 1000000);
  return code.toString();
}

/**
 * Hashes an OTP using salted HMAC-SHA256 before storage.
 */
export function hashOtp(mobile: string, otp: string, salt: string): string {
  return crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${mobile}:${otp}:${salt}`)
    .digest("hex");
}

/**
 * Constant-time comparison between two hex hashes to prevent timing attacks.
 */
export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

/**
 * Rate Limiter for OTP operations.
 */
export function checkRateLimit(key: string, type: "send" | "verify"): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  let bucket = rateLimitStore.get(key);
  if (!bucket) {
    bucket = { sendTimestamps: [], verifyAttempts: [] };
    rateLimitStore.set(key, bucket);
  }

  // Clean old timestamps
  bucket.sendTimestamps = bucket.sendTimestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  bucket.verifyAttempts = bucket.verifyAttempts.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (type === "send") {
    if (bucket.sendTimestamps.length >= MAX_SENDS_PER_15MIN) {
      const oldest = bucket.sendTimestamps[0];
      const retryAfter = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000);
      return { allowed: false, retryAfter: Math.max(retryAfter, 1) };
    }
    bucket.sendTimestamps.push(now);
    return { allowed: true };
  } else {
    if (bucket.verifyAttempts.length >= 10) {
      const oldest = bucket.verifyAttempts[0];
      const retryAfter = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000);
      return { allowed: false, retryAfter: Math.max(retryAfter, 1) };
    }
    bucket.verifyAttempts.push(now);
    return { allowed: true };
  }
}

/**
 * Saves OTP record to Supabase PostgreSQL database `public.otp_verifications`.
 */
async function persistOtpToDatabase(record: OTPRecord): Promise<void> {
  try {
    const supabase = createAdminClient();
    if (!supabase) return;

    await supabase.from("otp_verifications").insert({
      id: record.id.startsWith("otp-") ? crypto.randomUUID() : record.id,
      mobile: record.mobile,
      otp_hash: record.otpHash,
      salt: record.salt,
      expires_at: new Date(record.expiresAt).toISOString(),
      attempts: record.attempts,
      max_attempts: record.maxAttempts,
      verified: false
    });
  } catch (err: any) {
    console.warn("[OTP Database] Non-fatal DB insert fallback to memory store:", err.message);
  }
}

/**
 * Loads the active unverified OTP record for a mobile number from DB or memory cache.
 */
async function fetchActiveOtpRecord(mobile: string): Promise<OTPRecord | null> {
  // Check memory store first
  const mem = otpStore.get(mobile);
  if (mem && !mem.verified) {
    return mem;
  }

  try {
    const supabase = createAdminClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("otp_verifications")
      .select("*")
      .eq("mobile", mobile)
      .eq("verified", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      let provider = (data as any).provider;
      let providerMessageId = (data as any).provider_message_id;

      if (!providerMessageId && typeof data.salt === "string" && data.salt.startsWith("wakit:")) {
        const parts = data.salt.split(":");
        provider = "wakit";
        providerMessageId = parts[1];
      }

      const dbRecord: OTPRecord = {
        id: data.id,
        mobile: data.mobile,
        otpHash: data.otp_hash,
        salt: data.salt,
        expiresAt: new Date(data.expires_at).getTime(),
        attempts: data.attempts || 0,
        maxAttempts: data.max_attempts || MAX_VERIFICATION_ATTEMPTS,
        verified: data.verified || false,
        createdAt: new Date(data.created_at).getTime(),
        lastSentAt: new Date(data.created_at).getTime(),
        provider,
        providerMessageId
      };
      otpStore.set(mobile, dbRecord);
      return dbRecord;
    }
  } catch (err: any) {
    console.warn("[OTP Database] Non-fatal DB fetch fallback to memory store:", err.message);
  }

  return null;
}

/**
 * Updates attempts or verified status in database.
 */
async function updateOtpInDatabase(id: string, updates: { attempts?: number; verified?: boolean }): Promise<void> {
  try {
    const supabase = createAdminClient();
    if (!supabase) return;

    const payload: any = { updated_at: new Date().toISOString() };
    if (updates.attempts !== undefined) payload.attempts = updates.attempts;
    if (updates.verified !== undefined) payload.verified = updates.verified;

    await supabase.from("otp_verifications").update(payload).eq("id", id);
  } catch (err: any) {
    console.warn("[OTP Database] Non-fatal DB update error:", err.message);
  }
}

/**
 * Periodically cleans up expired OTP records and rate limit entries.
 */
export function cleanupExpiredRecords() {
  const now = Date.now();
  for (const [key, record] of Array.from(otpStore.entries())) {
    if (now > record.expiresAt + 60000 || record.verified) {
      otpStore.delete(key);
    }
  }
  for (const [key, bucket] of Array.from(rateLimitStore.entries())) {
    bucket.sendTimestamps = bucket.sendTimestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    bucket.verifyAttempts = bucket.verifyAttempts.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (bucket.sendTimestamps.length === 0 && bucket.verifyAttempts.length === 0) {
      rateLimitStore.delete(key);
    }
  }
}

if (typeof setInterval !== "undefined") {
  setInterval(cleanupExpiredRecords, 2 * 60 * 1000);
}

/**
 * Sends a secure OTP to the specified Indian mobile number.
 */
export async function sendOtp(mobileRaw: string, clientIp = "127.0.0.1"): Promise<SendOTPResult> {
  const mobile = normalizeIndianMobile(mobileRaw);
  if (!mobile) {
    throw new Error("Please enter a valid Indian mobile number.");
  }

  // Rate limiting per mobile & client IP
  const rateMobile = checkRateLimit(`mobile:${mobile}`, "send");
  if (!rateMobile.allowed) {
    throw new Error("Too many OTP requests. Please try again later.");
  }
  const rateIp = checkRateLimit(`ip:${clientIp}`, "send");
  if (!rateIp.allowed) {
    throw new Error("Too many OTP requests. Please try again later.");
  }

  const now = Date.now();
  const existing = otpStore.get(mobile);

  // Enforce 60-second resend cooldown
  if (existing && !existing.verified && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
    const remaining = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    throw new Error(`Please wait ${remaining} seconds before requesting a new OTP.`);
  }

  const isProd = isProductionEnvironment();
  const demoAllowed = isDemoModeAllowed();
  const smsProvider = getSmsProvider();
  const audit = getSmsConfigAudit();

  console.log(
    `[Safe Diagnostic Log] SMS_PROVIDER configured: ${audit.SMS_PROVIDER_configured} | SMS_API_KEY configured: ${audit.SMS_API_KEY_configured} | WAKIT_API_KEY configured: ${audit.WAKIT_API_KEY_configured} | OTP_DEMO_MODE: ${audit.OTP_DEMO_MODE} | environment: production`
  );

  // In production, refuse unconfigured SMS
  if (isProd && smsProvider.name === "none") {
    console.error("[BharatSetu Security] Production rejected OTP send: SMS provider is unconfigured.");
    throw new Error("SMS authentication is not configured on this server. Please contact administrator.");
  }

  // Wakit Provider flow (Provider generates & dispatches OTP via WhatsApp)
  if (smsProvider.name === "wakit") {
    const sendResult = await smsProvider.sendOtp(mobile);
    if (!sendResult.success) {
      console.error(`[SMS Dispatch Error] Provider 'wakit' failed:`, sendResult.error);
      throw new Error(sendResult.error || "We couldn't send the OTP right now. Please try again later.");
    }

    const messageId = sendResult.messageId || `wakit-${Date.now()}`;
    const salt = `wakit:${messageId}:${crypto.randomBytes(8).toString("hex")}`;
    const otpHash = hashOtp(mobile, messageId, salt);

    const record: OTPRecord = {
      id: `otp-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`,
      mobile,
      otpHash,
      salt,
      expiresAt: now + OTP_EXPIRY_MS,
      attempts: 0,
      maxAttempts: MAX_VERIFICATION_ATTEMPTS,
      verified: false,
      createdAt: now,
      lastSentAt: now,
      provider: "wakit",
      providerMessageId: messageId
    };

    otpStore.set(mobile, record);
    await persistOtpToDatabase(record);

    return {
      success: true,
      message: "OTP sent successfully",
      expiresIn: Math.floor(OTP_EXPIRY_MS / 1000), // 300s
      resendAfter: Math.floor(RESEND_COOLDOWN_MS / 1000) // 60s
    };
  }

  // Fallback providers (Fast2SMS / Twilio / MSG91 / Exotel / Mock)
  let otp: string;
  let isDemoActive = false;

  if (!isProd && demoAllowed && smsProvider.name === "mock") {
    // Only in local development with explicit OTP_DEMO_MODE=true
    otp = process.env.DEMO_OTP || "123456";
    isDemoActive = true;
  } else {
    // Production & Staging: ALWAYS random cryptographically secure 6-digit OTP
    otp = generateSecureOtp();
  }

  // Hash OTP with salt before storing
  const salt = crypto.randomBytes(16).toString("hex");
  const otpHash = hashOtp(mobile, otp, salt);

  const record: OTPRecord = {
    id: `otp-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`,
    mobile,
    otpHash,
    salt,
    expiresAt: now + OTP_EXPIRY_MS,
    attempts: 0,
    maxAttempts: MAX_VERIFICATION_ATTEMPTS,
    verified: false,
    createdAt: now,
    lastSentAt: now,
    provider: smsProvider.name
  };

  otpStore.set(mobile, record);
  await persistOtpToDatabase(record);

  // Dispatch OTP via configured SMS Provider
  const sendResult = await smsProvider.sendOtp(mobile, otp);
  if (!sendResult.success) {
    console.error(`[SMS Dispatch Error] Provider '${smsProvider.name}' failed:`, sendResult.error);
    if (!isDemoActive) {
      otpStore.delete(mobile);
      throw new Error(sendResult.error || "We couldn't send the OTP right now. Please try again later.");
    }
  }

  return {
    success: true,
    message: "OTP sent successfully",
    expiresIn: Math.floor(OTP_EXPIRY_MS / 1000), // 300s
    resendAfter: Math.floor(RESEND_COOLDOWN_MS / 1000), // 60s
    // In production, isDemoMode is never sent or true
    ...(!isProd && isDemoActive ? { isDemoMode: true } : {})
  };
}

/**
 * Verifies an OTP submitted for an Indian mobile number.
 */
export async function verifyOtp(
  mobileRaw: string,
  candidateOtp: string,
  clientIp = "127.0.0.1"
): Promise<VerifyOTPResult> {
  const mobile = normalizeIndianMobile(mobileRaw);
  if (!mobile) {
    return {
      success: false,
      errorCode: "INVALID_MOBILE",
      error: "Please enter a valid Indian mobile number."
    };
  }

  // Check rate limit on verify attempts
  const rateLimit = checkRateLimit(`verify:${mobile}`, "verify");
  if (!rateLimit.allowed) {
    return {
      success: false,
      errorCode: "RATE_LIMITED",
      error: "Too many verification attempts. Please request a new OTP."
    };
  }

  const record = await fetchActiveOtpRecord(mobile);
  const now = Date.now();

  if (!record || record.verified) {
    return {
      success: false,
      errorCode: "EXPIRED",
      error: "This OTP has expired. Please request a new OTP."
    };
  }

  // Check expiration (5 minutes)
  if (now > record.expiresAt) {
    otpStore.delete(mobile);
    await updateOtpInDatabase(record.id, { verified: true });
    return {
      success: false,
      errorCode: "EXPIRED",
      error: "This OTP has expired. Please request a new OTP."
    };
  }

  // Check maximum attempts
  if (record.attempts >= record.maxAttempts) {
    otpStore.delete(mobile);
    await updateOtpInDatabase(record.id, { verified: true });
    return {
      success: false,
      errorCode: "TOO_MANY_ATTEMPTS",
      error: "Too many verification attempts. Please request a new OTP."
    };
  }

  // Increment attempts
  record.attempts += 1;
  await updateOtpInDatabase(record.id, { attempts: record.attempts });

  const candidateClean = (candidateOtp || "").trim();
  if (candidateClean.length !== 6 || !/^\d{6}$/.test(candidateClean)) {
    return {
      success: false,
      errorCode: "INCORRECT",
      error: "Incorrect OTP. Please try again."
    };
  }

  const isWakit = record.provider === "wakit" || Boolean(record.providerMessageId);

  if (isWakit && record.providerMessageId) {
    const smsProvider = getSmsProvider();
    if (typeof smsProvider.verifyOtp === "function") {
      const wakitRes = await smsProvider.verifyOtp(record.providerMessageId, candidateClean);
      if (!wakitRes.success) {
        if (record.attempts >= record.maxAttempts) {
          otpStore.delete(mobile);
          await updateOtpInDatabase(record.id, { verified: true });
          return {
            success: false,
            errorCode: "TOO_MANY_ATTEMPTS",
            error: "Too many verification attempts. Please request a new OTP."
          };
        }
        return {
          success: false,
          errorCode: (wakitRes.errorCode as any) || "INCORRECT",
          error: wakitRes.error || "Incorrect OTP. Please try again."
        };
      }
    }
  } else {
    const candidateHash = hashOtp(mobile, candidateClean, record.salt);
    const isValid = timingSafeEqualHex(candidateHash, record.otpHash);

    if (!isValid) {
      if (record.attempts >= record.maxAttempts) {
        otpStore.delete(mobile);
        await updateOtpInDatabase(record.id, { verified: true });
        return {
          success: false,
          errorCode: "TOO_MANY_ATTEMPTS",
          error: "Too many verification attempts. Please request a new OTP."
        };
      }
      return {
        success: false,
        errorCode: "INCORRECT",
        error: "Incorrect OTP. Please try again."
      };
    }
  }

  // Mark verified and invalidate record
  record.verified = true;
  otpStore.delete(mobile);
  await updateOtpInDatabase(record.id, { verified: true });

  return { success: true };
}

/**
 * Creates a cryptographically signed JWT access token using HMAC-SHA256.
 */
export function signSessionToken(payload: {
  userId: string;
  role: string;
  mobile?: string;
  email?: string;
  name?: string;
}, expiresInSeconds = 24 * 60 * 60): string {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const b64Header = Buffer.from(JSON.stringify(header)).toString("base64url");
  const b64Body = Buffer.from(JSON.stringify(body)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${b64Header}.${b64Body}`)
    .digest("base64url");

  return `${b64Header}.${b64Body}.${signature}`;
}

/**
 * Verifies a JWT access token. Returns payload or null.
 */
export function verifySessionToken(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [b64Header, b64Body, signature] = parts;

    const expectedSig = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${b64Header}.${b64Body}`)
      .digest("base64url");

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(b64Body, "base64url").toString());
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
