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

export interface SmsProvider {
  name: string;
  sendOtp(mobile: string, otp: string): Promise<SmsSendResult>;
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
  const apiKey = (process.env.SMS_API_KEY || process.env.FAST2SMS_API_KEY || "").trim();
  const activeProvider = getSmsProvider();

  return {
    SMS_PROVIDER_configured: Boolean(providerType),
    SMS_API_KEY_configured: Boolean(apiKey),
    OTP_DEMO_MODE: process.env.OTP_DEMO_MODE === "true",
    environment: isProductionEnvironment() ? "production" : "development",
    active_provider: activeProvider.name
  };
}

/**
 * Factory function to retrieve the configured SMS provider.
 * Guaranteed environment safety:
 * In production, returns real provider (Fast2SMS, MSG91, Twilio, Exotel) or UnconfiguredSmsProvider.
 * NEVER returns MockSmsProvider in production.
 */
export function getSmsProvider(): SmsProvider {
  const providerType = (process.env.SMS_PROVIDER || "").toLowerCase().trim();
  const isProd = isProductionEnvironment();
  const fast2SmsKey = (process.env.SMS_API_KEY || process.env.FAST2SMS_API_KEY || "").trim();

  // 1. Direct match on configured real providers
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

  // 2. Auto-detect Fast2SMS if API key is present (handles both SMS_API_KEY and FAST2SMS_API_KEY)
  if (fast2SmsKey && !process.env.TWILIO_ACCOUNT_SID && !process.env.MSG91_AUTH_KEY && !process.env.EXOTEL_API_KEY) {
    return new Fast2SmsProvider();
  }

  // 3. Auto-detect from other provider-specific variables
  if (process.env.MSG91_AUTH_KEY) {
    return new Msg91Provider();
  }
  if (process.env.TWILIO_ACCOUNT_SID) {
    return new TwilioSmsProvider();
  }
  if (process.env.EXOTEL_API_KEY) {
    return new ExotelSmsProvider();
  }

  // 4. In local development only, if OTP_DEMO_MODE=true is explicitly set:
  if (!isProd && isDemoModeAllowed() && providerType === "mock") {
    return new MockSmsProvider();
  }

  // 5. Default: Unconfigured provider that refuses to simulate SMS
  return new UnconfiguredSmsProvider();
}
