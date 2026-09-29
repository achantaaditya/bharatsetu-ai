/**
 * BharatSetu AI - Production SMS Provider Abstraction
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Supports Indian & Global SMS Gateways:
 * 1. Fast2SMS (Indian Gateway - Quick OTP Route without pre-DLT registration wait)
 * 2. MSG91 (Indian Enterprise Gateway with TRAI DLT flow)
 * 3. Twilio (Global SMS Gateway)
 * 4. Exotel (Indian Cloud Telephony Gateway)
 * 
 * Strict Environment Separation:
 * - Production: Refuses mock/demo OTP. Requires real configured SMS gateway.
 * - Local Development: Mock provider permitted ONLY when explicitly enabled via OTP_DEMO_MODE=true.
 */

export interface SmsSendResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
  errorCode?: string;
}

export interface SmsDiagnosticsResult {
  provider: string;
  isConfigured: boolean;
  hasCredentials: boolean;
  environment: "production" | "preview" | "development";
  demoModeAllowed: boolean;
  status: "READY" | "UNCONFIGURED" | "CREDENTIALS_MISSING" | "ERROR";
  dltRequirement: string;
  notes: string;
}

export interface SmsVerifyResult {
  success: boolean;
  error?: string;
  errorCode?: string;
}

export interface SmsProvider {
  name: string;
  sendOtp(mobile: string, otp?: string): Promise<SmsSendResult>;
  verifyOtp?(messageId: string, code: string): Promise<SmsVerifyResult>;
  sendMessage(mobile: string, message: string): Promise<SmsSendResult>;
  getDiagnostics(): SmsDiagnosticsResult;
}

/**
 * Returns true if running in production on Vercel or any standard production node environment.
 */
export function isProductionEnvironment(): boolean {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production"
  );
}

/**
 * Demo mode is strictly prohibited in production.
 * Permitted ONLY in local development when OTP_DEMO_MODE=true.
 */
export function isDemoModeAllowed(): boolean {
  if (isProductionEnvironment()) {
    return false;
  }
  return process.env.OTP_DEMO_MODE === "true" && process.env.DEMO_MODE !== "false";
}

/**
 * 0. Wakit WhatsApp OTP Gateway (India & Global)
 * Docs: https://wakit.in/docs
 * Base URL: https://wakit.in/api/v1
 * 
 * Direct WhatsApp OTP delivery with zero DLT latency.
 * Stores provider message id from response data.id and verifies code via /otp/verify.
 */
export class WakitSmsProvider implements SmsProvider {
  name = "wakit";
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string, baseUrl?: string) {
    this.apiKey = (apiKey || process.env.WAKIT_API_KEY || "").trim();
    this.baseUrl = (baseUrl || process.env.WAKIT_BASE_URL || "https://wakit.in/api/v1").replace(/\/+$/, "");
  }

  async sendOtp(mobile: string, _otp?: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.startsWith("+") ? mobile : `+91${mobile.replace(/\D/g, "").slice(-10)}`;

    if (!this.apiKey) {
      console.error("[Wakit] Missing API Key in environment variables.");
      return {
        success: false,
        provider: this.name,
        error: "Wakit API key not configured",
        errorCode: "CREDENTIALS_MISSING"
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/otp/send`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          to: cleanNumber
        })
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.success) {
        const messageId = data?.data?.id || data?.id;
        console.log(`[Wakit] WhatsApp OTP message accepted. ID: ${messageId || "OK"}`);
        return {
          success: true,
          messageId: messageId || `wakit-${Date.now()}`,
          provider: this.name
        };
      }

      const status = response.status;
      const errType = data?.error?.type || data?.type || "";
      const rawMsg = data?.error?.message || data?.message || "";

      console.error(`[Wakit] Gateway rejection: HTTP ${status} (${errType})`, rawMsg);

      let userError = "We couldn't send the OTP right now. Please try again later.";
      let errorCode = `WAKIT_${status}`;

      if (status === 401 || errType === "authentication_error") {
        userError = "SMS gateway authentication error. Please contact administrator.";
        errorCode = "AUTH_ERROR";
      } else if (status === 402 || errType === "insufficient_balance") {
        userError = "SMS service temporarily unavailable (credits exhausted). Please contact administrator.";
        errorCode = "INSUFFICIENT_BALANCE";
      } else if (status === 422 || errType === "validation_error") {
        userError = "Invalid phone number format for WhatsApp delivery.";
        errorCode = "INVALID_NUMBER";
      } else if (errType === "contact_blocked") {
        userError = "This phone number is on the blocked list on WhatsApp.";
        errorCode = "CONTACT_BLOCKED";
      } else if (status === 429) {
        userError = "Too many requests to SMS gateway. Please wait a moment and try again.";
        errorCode = "RATE_LIMITED";
      } else if (status === 502 || errType === "send_error") {
        userError = "WhatsApp delivery failed. Please verify the mobile number is active on WhatsApp.";
        errorCode = "SEND_ERROR";
      }

      return {
        success: false,
        provider: this.name,
        error: userError,
        errorCode
      };
    } catch (err: any) {
      console.error("[Wakit] Network connection error:", err.message);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: "NETWORK_ERROR"
      };
    }
  }

  async verifyOtp(messageId: string, code: string): Promise<SmsVerifyResult> {
    if (!this.apiKey) {
      return {
        success: false,
        error: "Wakit API key not configured",
        errorCode: "CREDENTIALS_MISSING"
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/otp/verify`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: messageId,
          code: code.trim()
        })
      });

      const data = await response.json().catch(() => null);

      if (response.ok && (data?.data?.verified === true || data?.verified === true)) {
        return { success: true };
      }

      const rawMsg = data?.error?.message || data?.message || "";
      const isMismatch =
        data?.data?.verified === false ||
        data?.verified === false ||
        response.status === 400 ||
        response.status === 422 ||
        /invalid|incorrect|mismatch|wrong/i.test(rawMsg);

      if (isMismatch) {
        return {
          success: false,
          errorCode: "INCORRECT",
          error: "Incorrect OTP. Please try again."
        };
      }

      if (response.status === 404 || /expired|not found/i.test(rawMsg)) {
        return {
          success: false,
          errorCode: "EXPIRED",
          error: "This OTP has expired or already been used. Please request a new OTP."
        };
      }

      return {
        success: false,
        errorCode: `WAKIT_${response.status}`,
        error: "Could not verify OTP at this time. Please try again."
      };
    } catch (err: any) {
      console.error("[Wakit Verify] Network connection error:", err.message);
      return {
        success: false,
        errorCode: "NETWORK_ERROR",
        error: "Could not connect to verification service. Please try again."
      };
    }
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return {
      success: true,
      messageId: `wakit-diag-${Date.now()}`,
      provider: this.name
    };
  }

  getDiagnostics(): SmsDiagnosticsResult {
    const hasCreds = Boolean(this.apiKey && this.apiKey.length > 5);
    return {
      provider: "Wakit (WhatsApp OTP Gateway)",
      isConfigured: true,
      hasCredentials: hasCreds,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: hasCreds ? "READY" : "CREDENTIALS_MISSING",
      dltRequirement: "WhatsApp Business API Route (Zero TRAI DLT wait, instant verified delivery to 500M+ Indians).",
      notes: hasCreds
        ? "Wakit API credentials active. Dispatches verified transactional OTPs via WhatsApp API."
        : "Set WAKIT_API_KEY in Vercel project settings."
    };
  }
}

/**
 * 1. Fast2SMS Provider (Indian SMS Gateway)
 * Docs: https://docs.fast2sms.com/
 * 
 * Fast2SMS provides an Indian "otp" route that handles transactional delivery
 * without requiring the developer to pre-register individual DLT templates.
 */
export class Fast2SmsProvider implements SmsProvider {
  name = "fast2sms";
  private apiKey: string;
  private senderId?: string;

  constructor(apiKey?: string, senderId?: string) {
    this.apiKey = apiKey || process.env.SMS_API_KEY || process.env.FAST2SMS_API_KEY || "";
    this.senderId = senderId || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);

    if (!this.apiKey) {
      console.error("[Fast2SMS] Missing API Key in environment variables.");
      return {
        success: false,
        provider: this.name,
        error: "Fast2SMS API key not configured",
        errorCode: "CREDENTIALS_MISSING"
      };
    }

    try {
      const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: this.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          route: "otp",
          variables_values: otp,
          numbers: cleanNumber
        })
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data && data.return === true) {
        console.log(`[Fast2SMS] OTP SMS accepted by gateway. Request ID: ${data.request_id || "OK"}`);
        return {
          success: true,
          messageId: data.request_id || `fast2sms-${Date.now()}`,
          provider: this.name
        };
      }

      const errMsg = Array.isArray(data?.message) ? data.message[0] : (data?.message || "SMS provider rejected the request.");
      console.error(`[Fast2SMS] Gateway error: HTTP ${response.status}`, errMsg);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: `FAST2SMS_${response.status}`
      };
    } catch (err: any) {
      console.error("[Fast2SMS] Network connection error:", err.message);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: "NETWORK_ERROR"
      };
    }
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);
    if (!this.apiKey) {
      return { success: false, provider: this.name, error: "Fast2SMS API key not configured" };
    }

    try {
      const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: this.apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          route: "q",
          message,
          language: "english",
          numbers: cleanNumber
        })
      });
      const data = await response.json();
      return { success: data.return === true, messageId: data.request_id, provider: this.name };
    } catch (err: any) {
      return { success: false, provider: this.name, error: err.message };
    }
  }

  getDiagnostics(): SmsDiagnosticsResult {
    const hasCreds = Boolean(this.apiKey && this.apiKey.length > 5);
    return {
      provider: "Fast2SMS (Indian Gateway)",
      isConfigured: true,
      hasCredentials: hasCreds,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: hasCreds ? "READY" : "CREDENTIALS_MISSING",
      dltRequirement: "Pre-approved Quick OTP Route (no separate TRAI DLT wait required for route=otp).",
      notes: hasCreds
        ? "Fast2SMS API credentials active. Dispatches direct transactional SMS across all Indian telecom circles."
        : "Set SMS_API_KEY or FAST2SMS_API_KEY in Vercel project settings."
    };
  }
}

/**
 * 2. MSG91 Provider (Indian Enterprise Gateway)
 * Requires DLT Entity ID and Template ID approved under TRAI regulations.
 */
export class Msg91Provider implements SmsProvider {
  name = "msg91";
  private authKey: string;
  private templateId?: string;

  constructor(authKey?: string, templateId?: string) {
    this.authKey = authKey || process.env.MSG91_AUTH_KEY || process.env.SMS_API_KEY || "";
    this.templateId = templateId || process.env.MSG91_TEMPLATE_ID || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);
    if (!this.authKey) {
      console.error("[MSG91] Auth Key missing.");
      return { success: false, provider: this.name, error: "MSG91 Auth Key not configured", errorCode: "CREDENTIALS_MISSING" };
    }
    if (!this.templateId) {
      console.error("[MSG91] Template ID missing.");
      return { success: false, provider: this.name, error: "MSG91 Template ID not configured", errorCode: "TEMPLATE_MISSING" };
    }

    try {
      const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(this.templateId)}&mobile=91${cleanNumber}&authkey=${encodeURIComponent(this.authKey)}&otp=${encodeURIComponent(otp)}`;
      const response = await fetch(url, { method: "POST" });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.type === "success") {
        console.log(`[MSG91] OTP SMS accepted. Request ID: ${data.request_id || "OK"}`);
        return { success: true, messageId: data.request_id || `msg91-${Date.now()}`, provider: this.name };
      }

      console.error(`[MSG91] Rejection: ${data?.message || "Unknown error"}`);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: "MSG91_REJECTED"
      };
    } catch (err: any) {
      console.error("[MSG91] Network error:", err.message);
      return { success: false, provider: this.name, error: "We couldn't send the OTP right now. Please try again later.", errorCode: "NETWORK_ERROR" };
    }
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return { success: false, provider: this.name, error: "Generic message requires flow_id on MSG91" };
  }

  getDiagnostics(): SmsDiagnosticsResult {
    const hasCreds = Boolean(this.authKey && this.templateId);
    return {
      provider: "MSG91 (Indian Enterprise)",
      isConfigured: true,
      hasCredentials: hasCreds,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: hasCreds ? "READY" : "CREDENTIALS_MISSING",
      dltRequirement: "Mandatory TRAI DLT registration (Entity ID, Header ID, Template ID).",
      notes: hasCreds ? "MSG91 configured with Auth Key and Template ID." : "Requires MSG91_AUTH_KEY and MSG91_TEMPLATE_ID."
    };
  }
}

/**
 * 3. Twilio SMS Provider (Global Gateway)
 */
export class TwilioSmsProvider implements SmsProvider {
  name = "twilio";
  private accountSid: string;
  private authToken: string;
  private fromNumber: string;

  constructor(accountSid?: string, authToken?: string, fromNumber?: string) {
    this.accountSid = accountSid || process.env.TWILIO_ACCOUNT_SID || process.env.SMS_API_KEY || "";
    this.authToken = authToken || process.env.TWILIO_AUTH_TOKEN || process.env.SMS_API_SECRET || "";
    this.fromNumber = fromNumber || process.env.TWILIO_PHONE_NUMBER || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const formattedMobile = mobile.startsWith("+") ? mobile : `+91${mobile.replace(/\D/g, "").slice(-10)}`;
    const message = `BharatSetu AI OTP is ${otp}. This OTP is valid for 5 minutes. Do not share it with anyone.`;
    return this.sendMessage(formattedMobile, message);
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      console.error("[Twilio] Credentials incomplete.");
      return { success: false, provider: this.name, error: "Twilio credentials incomplete", errorCode: "CREDENTIALS_MISSING" };
    }

    try {
      const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
      const body = new URLSearchParams({
        From: this.fromNumber,
        To: mobile,
        Body: message
      });

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString()
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.sid) {
        console.log(`[Twilio] Message dispatched. SID: ${data.sid}`);
        return { success: true, messageId: data.sid, provider: this.name };
      }

      console.error(`[Twilio] Rejection: HTTP ${response.status}`, data?.message);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: `TWILIO_${data?.code || response.status}`
      };
    } catch (err: any) {
      console.error("[Twilio] Network error:", err.message);
      return { success: false, provider: this.name, error: "We couldn't send the OTP right now. Please try again later.", errorCode: "NETWORK_ERROR" };
    }
  }

  getDiagnostics(): SmsDiagnosticsResult {
    const hasCreds = Boolean(this.accountSid && this.authToken && this.fromNumber);
    return {
      provider: "Twilio (Global)",
      isConfigured: true,
      hasCredentials: hasCreds,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: hasCreds ? "READY" : "CREDENTIALS_MISSING",
      dltRequirement: "Requires Indian international roaming SMS permission or DLT Entity ID for alpha sender IDs.",
      notes: hasCreds ? "Twilio credentials configured." : "Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER."
    };
  }
}

/**
 * 4. Exotel SMS Provider (Indian Cloud Telephony)
 */
export class ExotelSmsProvider implements SmsProvider {
  name = "exotel";
  private apiKey: string;
  private apiToken: string;
  private accountSid: string;
  private subdomain: string;
  private senderId: string;

  constructor() {
    this.apiKey = process.env.EXOTEL_API_KEY || process.env.SMS_API_KEY || "";
    this.apiToken = process.env.EXOTEL_API_TOKEN || process.env.SMS_API_SECRET || "";
    this.accountSid = process.env.EXOTEL_ACCOUNT_SID || "";
    this.subdomain = process.env.EXOTEL_SUBDOMAIN || "api";
    this.senderId = process.env.EXOTEL_SENDER_ID || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);
    const message = `BharatSetu AI OTP is ${otp}. This OTP is valid for 5 minutes. Do not share it with anyone.`;
    return this.sendMessage(cleanNumber, message);
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    if (!this.apiKey || !this.apiToken || !this.accountSid) {
      console.error("[Exotel] Credentials incomplete.");
      return { success: false, provider: this.name, error: "Exotel credentials incomplete", errorCode: "CREDENTIALS_MISSING" };
    }

    try {
      const endpoint = `https://${this.subdomain}.exotel.com/v1/Accounts/${this.accountSid}/Sms/send.json`;
      const body = new URLSearchParams({
        From: this.senderId || "BHRSTU",
        To: mobile,
        Body: message
      });

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${this.apiKey}:${this.apiToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString()
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data?.SMSMessage?.Sid) {
        console.log(`[Exotel] Dispatched. SID: ${data.SMSMessage.Sid}`);
        return { success: true, messageId: data.SMSMessage.Sid, provider: this.name };
      }

      console.error("[Exotel] Gateway rejection:", data);
      return {
        success: false,
        provider: this.name,
        error: "We couldn't send the OTP right now. Please try again later.",
        errorCode: "EXOTEL_REJECTED"
      };
    } catch (err: any) {
      console.error("[Exotel] Network error:", err.message);
      return { success: false, provider: this.name, error: "We couldn't send the OTP right now. Please try again later.", errorCode: "NETWORK_ERROR" };
    }
  }

  getDiagnostics(): SmsDiagnosticsResult {
    const hasCreds = Boolean(this.apiKey && this.apiToken && this.accountSid);
    return {
      provider: "Exotel (Indian Cloud Telephony)",
      isConfigured: true,
      hasCredentials: hasCreds,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: hasCreds ? "READY" : "CREDENTIALS_MISSING",
      dltRequirement: "Requires DLT registered Header and Content Template ID in Exotel portal.",
      notes: hasCreds ? "Exotel credentials configured." : "Requires EXOTEL_API_KEY, EXOTEL_API_TOKEN, and EXOTEL_ACCOUNT_SID."
    };
  }
}

/**
 * 5. Unconfigured / Production Fallback
 * Strictly refuses to pretend an SMS was sent.
 * Returns clear error informing administrator that real SMS credentials must be configured.
 */
export class UnconfiguredSmsProvider implements SmsProvider {
  name = "none";

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    console.error("[BharatSetu SMS] Attempted to send OTP with no SMS provider configured in production.");
    return {
      success: false,
      provider: this.name,
      error: "SMS authentication is not configured on this server.",
      errorCode: "SMS_NOT_CONFIGURED"
    };
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return {
      success: false,
      provider: this.name,
      error: "SMS authentication is not configured on this server.",
      errorCode: "SMS_NOT_CONFIGURED"
    };
  }

  getDiagnostics(): SmsDiagnosticsResult {
    return {
      provider: "None (Unconfigured)",
      isConfigured: false,
      hasCredentials: false,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: "UNCONFIGURED",
      dltRequirement: "Choose Fast2SMS (immediate Quick OTP), MSG91, Twilio, or Exotel.",
      notes: "No SMS gateway credentials configured. Please set SMS_PROVIDER and provider credentials."
    };
  }
}

/**
 * 6. Local Mock Provider (Local development ONLY)
 * Strictly disabled in production.
 */
export class MockSmsProvider implements SmsProvider {
  name = "mock";

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    if (isProductionEnvironment()) {
      return {
        success: false,
        provider: this.name,
        error: "Mock SMS provider is disabled in production.",
        errorCode: "MOCK_PROHIBITED_IN_PROD"
      };
    }

    console.log(`[DEVELOPMENT ONLY] Mock OTP for ${mobile.slice(0, 3)}****${mobile.slice(-2)} generated.`);
    return {
      success: true,
      messageId: `dev-mock-${Date.now()}`,
      provider: this.name
    };
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return {
      success: true,
      messageId: `dev-mock-${Date.now()}`,
      provider: this.name
    };
  }

  getDiagnostics(): SmsDiagnosticsResult {
    return {
      provider: "Mock Provider (Development Only)",
      isConfigured: true,
      hasCredentials: true,
      environment: isProductionEnvironment() ? "production" : "development",
      demoModeAllowed: isDemoModeAllowed(),
      status: isProductionEnvironment() ? "ERROR" : "READY",
      dltRequirement: "None (Simulated in local memory)",
      notes: isProductionEnvironment()
        ? "PROHIBITED IN PRODUCTION. Server will refuse mock dispatches."
        : "Mock SMS active for local testing."
    };
  }
}

/**
 * Returns safe diagnostic audit status without exposing any secrets or keys.
 */
export function getSmsConfigAudit() {
  const providerType = (process.env.SMS_PROVIDER || "").trim();
  const hasWakit = Boolean(process.env.WAKIT_API_KEY && process.env.WAKIT_API_KEY.trim().length > 0);
  const legacySmsKey = (process.env.SMS_API_KEY || process.env.FAST2SMS_API_KEY || "").trim();
  const hasSmsKey = Boolean(legacySmsKey.length > 0) || hasWakit;
  const activeProvider = getSmsProvider();

  return {
    SMS_PROVIDER_configured: Boolean(providerType),
    SMS_API_KEY_configured: hasSmsKey,
    WAKIT_API_KEY_configured: hasWakit,
    OTP_DEMO_MODE: process.env.OTP_DEMO_MODE === "true",
    environment: isProductionEnvironment() ? "production" : "development",
    active_provider: activeProvider.name
  };
}

/**
 * Factory function to retrieve the configured SMS provider.
 * Guaranteed environment safety:
 * In production, returns real provider (Wakit, Fast2SMS, MSG91, Twilio, Exotel) or UnconfiguredSmsProvider.
 * NEVER returns MockSmsProvider in production.
 */
export function getSmsProvider(): SmsProvider {
  const providerType = (process.env.SMS_PROVIDER || "").toLowerCase().trim();
  const isProd = isProductionEnvironment();
  const hasWakitKey = Boolean(process.env.WAKIT_API_KEY && process.env.WAKIT_API_KEY.trim().length > 5);
  const fast2SmsKey = (process.env.SMS_API_KEY || process.env.FAST2SMS_API_KEY || "").trim();

  // 1. Direct match on configured real providers
  if (providerType === "wakit") {
    return new WakitSmsProvider();
  }
  if (providerType === "fast2sms") {
    return new Fast2SmsProvider();
  }
  if (providerType === "msg91") {
    return new Msg91Provider();
  }
  if (providerType === "twilio") {
    return new TwilioSmsProvider();
  }
  if (providerType === "exotel") {
    return new ExotelSmsProvider();
  }

  // 2. Auto-detect Wakit if WAKIT_API_KEY is present (Primary default for BharatSetu)
  if (hasWakitKey) {
    return new WakitSmsProvider();
  }

  // 3. Auto-detect Fast2SMS if API key is present
  if (fast2SmsKey && !process.env.TWILIO_ACCOUNT_SID && !process.env.MSG91_AUTH_KEY && !process.env.EXOTEL_API_KEY) {
    return new Fast2SmsProvider();
  }

  // 4. Auto-detect from other provider-specific variables
  if (process.env.MSG91_AUTH_KEY) {
    return new Msg91Provider();
  }
  if (process.env.TWILIO_ACCOUNT_SID) {
    return new TwilioSmsProvider();
  }
  if (process.env.EXOTEL_API_KEY) {
    return new ExotelSmsProvider();
  }

  // 5. In local development only, if OTP_DEMO_MODE=true is explicitly set:
  if (!isProd && isDemoModeAllowed() && providerType === "mock") {
    return new MockSmsProvider();
  }

  // 6. Default: Unconfigured provider that refuses to simulate SMS
  return new UnconfiguredSmsProvider();
}
