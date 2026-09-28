/**
 * BharatSetu AI - SMS Provider Abstraction
 * 
 * Provides unified interface for SMS dispatch across multiple gateways:
 * - Fast2SMS (Indian Gateway)
 * - MSG91 (Indian Gateway)
 * - Twilio (Global Gateway)
 * - Console/Mock Provider (Local dev & Demo mode)
 * 
 * Credentials are kept strictly server-side and never exposed to the client.
 */

export interface SmsSendResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

export interface SmsProvider {
  name: string;
  sendOtp(mobile: string, otp: string): Promise<SmsSendResult>;
  sendMessage(mobile: string, message: string): Promise<SmsSendResult>;
}

/**
 * Fast2SMS Provider (Indian SMS Gateway)
 * Docs: https://docs.fast2sms.com/
 */
export class Fast2SmsProvider implements SmsProvider {
  name = "fast2sms";
  private apiKey: string;
  private senderId?: string;

  constructor(apiKey?: string, senderId?: string) {
    this.apiKey = apiKey || process.env.SMS_API_KEY || "";
    this.senderId = senderId || process.env.SMS_SENDER_ID || "BHRSTU";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);
    const message = `Your BharatSetu AI verification code is ${otp}. Valid for 5 minutes. Do not share this OTP with anyone for civic security.`;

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
          route: "otp",
          variables_values: otp,
          numbers: cleanNumber
        })
      });

      const data = await response.json();
      if (response.ok && data.return === true) {
        return { success: true, messageId: data.request_id, provider: this.name };
      }
      return { success: false, provider: this.name, error: data.message?.[0] || "Fast2SMS dispatch failed" };
    } catch (err: any) {
      return { success: false, provider: this.name, error: err.message || "Fast2SMS network error" };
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
}

/**
 * MSG91 Provider (Indian Enterprise Gateway)
 */
export class Msg91Provider implements SmsProvider {
  name = "msg91";
  private authKey: string;
  private templateId?: string;

  constructor(authKey?: string, templateId?: string) {
    this.authKey = authKey || process.env.SMS_API_KEY || "";
    this.templateId = templateId || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const cleanNumber = mobile.replace(/\D/g, "").slice(-10);
    if (!this.authKey) {
      return { success: false, provider: this.name, error: "MSG91 Auth Key not configured" };
    }

    try {
      const url = `https://control.msg91.com/api/v5/otp?template_id=${this.templateId}&mobile=91${cleanNumber}&authkey=${this.authKey}&otp=${otp}`;
      const response = await fetch(url, { method: "POST" });
      const data = await response.json();
      if (response.ok && data.type === "success") {
        return { success: true, messageId: data.request_id, provider: this.name };
      }
      return { success: false, provider: this.name, error: data.message || "MSG91 OTP dispatch failed" };
    } catch (err: any) {
      return { success: false, provider: this.name, error: err.message };
    }
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return { success: false, provider: this.name, error: "Generic message requires flow_id on MSG91" };
  }
}

/**
 * Twilio SMS Provider (Global Gateway)
 */
export class TwilioSmsProvider implements SmsProvider {
  name = "twilio";
  private accountSid: string;
  private authToken: string;
  private fromNumber: string;

  constructor(accountSid?: string, authToken?: string, fromNumber?: string) {
    this.accountSid = accountSid || process.env.SMS_API_KEY || "";
    this.authToken = authToken || process.env.SMS_API_SECRET || "";
    this.fromNumber = fromNumber || process.env.SMS_SENDER_ID || "";
  }

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    const formattedMobile = mobile.startsWith("+") ? mobile : `+91${mobile.replace(/\D/g, "").slice(-10)}`;
    const message = `Your BharatSetu AI verification code is ${otp}. Valid for 5 minutes.`;
    return this.sendMessage(formattedMobile, message);
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      return { success: false, provider: this.name, error: "Twilio credentials incomplete" };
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

      const data = await response.json();
      if (response.ok && data.sid) {
        return { success: true, messageId: data.sid, provider: this.name };
      }
      return { success: false, provider: this.name, error: data.message || "Twilio dispatch failed" };
    } catch (err: any) {
      return { success: false, provider: this.name, error: err.message };
    }
  }
}

/**
 * Mock / Console Provider (Safe Local & Demo Gateway)
 * NEVER logs OTP plaintext in production.
 */
export class MockSmsProvider implements SmsProvider {
  name = "mock";

  async sendOtp(mobile: string, otp: string): Promise<SmsSendResult> {
    // In local dev/demo, simulate delivery
    if (process.env.NODE_ENV !== "production") {
      console.log(`[BharatSetu SMS Gateway: Mock] OTP sent to ${mobile.replace(/\d(?=\d{4})/g, "*")}`);
    }
    return {
      success: true,
      messageId: `mock-msg-${Date.now()}`,
      provider: this.name
    };
  }

  async sendMessage(mobile: string, message: string): Promise<SmsSendResult> {
    return {
      success: true,
      messageId: `mock-msg-${Date.now()}`,
      provider: this.name
    };
  }
}

/**
 * Factory function to retrieve the configured SMS provider.
 */
export function getSmsProvider(): SmsProvider {
  const providerType = (process.env.SMS_PROVIDER || "").toLowerCase().trim();

  switch (providerType) {
    case "fast2sms":
      return new Fast2SmsProvider();
    case "msg91":
      return new Msg91Provider();
    case "twilio":
      return new TwilioSmsProvider();
    default:
      return new MockSmsProvider();
  }
}
