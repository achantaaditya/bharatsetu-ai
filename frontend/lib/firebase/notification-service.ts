import { db } from '@/lib/db';
import { sendMulticastPush } from './admin';
import { NOTIFICATION_TEMPLATES, NotificationEventType, SupportedLanguage } from './notification-templates';
import { createAdminClient } from '@/lib/supabase/server';

export type NotificationChannel = 'IN_APP' | 'PUSH' | 'EMAIL' | 'SMS';

export interface SendNotificationOptions {
  userId: string;
  eventType: NotificationEventType;
  channels: NotificationChannel[];
  data?: Record<string, string>;
  preferredLanguage?: SupportedLanguage;
}

const replacePlaceholders = (text: string, data?: Record<string, string>): string => {
  if (!data) return text;
  let result = text;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`{${key}}`, 'g'), value);
  }
  return result;
};

// Use the existing Supabase admin client
const getAdminSupabase = () => createAdminClient();

const getUserNotificationPreferences = async (userId: string) => {
  const supabase = getAdminSupabase();
  
  let language: SupportedLanguage = 'en';
  let tokens: string[] = [];

  if (supabase) {
    // Try to get preferred language from user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('preferred_language')
      .eq('id', userId)
      .single();

    language = (profile?.preferred_language as SupportedLanguage) || 'en';

    // Get active push subscriptions
    const { data: subscriptions } = await supabase
      .from('push_subscriptions')
      .select('id, fcm_token')
      .eq('user_id', userId)
      .eq('is_active', true);

    tokens = subscriptions?.map((s: any) => s.fcm_token) || [];
  }

  return { preferredLanguage: language, tokens };
};

const deactivateToken = async (token: string) => {
  const supabase = getAdminSupabase();
  if (!supabase) return;
  await supabase
    .from('push_subscriptions')
    .update({ is_active: false })
    .eq('fcm_token', token);
};

export class NotificationService {
  static async send(options: SendNotificationOptions): Promise<{ results: Record<NotificationChannel, { success: boolean; error?: string }> }> {
    const { userId, eventType, channels, data, preferredLanguage } = options;
    
    const results: Record<string, { success: boolean; error?: string }> = {};

    let lang = preferredLanguage;
    let pushTokens: string[] = [];

    // Need DB lookup if we don't have language and need PUSH or IN_APP, or just need PUSH tokens
    if (!lang || channels.includes('PUSH')) {
      try {
        const prefs = await getUserNotificationPreferences(userId);
        if (!lang) lang = prefs.preferredLanguage;
        pushTokens = prefs.tokens;
      } catch (error) {
        console.error('Failed to get user notification preferences', error);
        lang = 'en'; // fallback
      }
    }

    if (!lang) lang = 'en';

    // Fallback if language is missing
    if (!NOTIFICATION_TEMPLATES[eventType]?.[lang]) {
      lang = 'en';
    }

    const template = NOTIFICATION_TEMPLATES[eventType][lang];
    if (!template) {
      throw new Error(`Template not found for event: ${eventType} and lang: ${lang}`);
    }

    const title = replacePlaceholders(template.title, data);
    const body = replacePlaceholders(template.body, data);
    const link = template.link ? replacePlaceholders(template.link, data) : undefined;

    // 1. IN_APP
    if (channels.includes('IN_APP')) {
      try {
        await db.notifications.create(
          userId,
          eventType as string,
          data?.customTitle || title,
          data?.customBody || body,
          { ...data, link }
        );
        results['IN_APP'] = { success: true };
      } catch (error: any) {
        console.error('Error creating in-app notification:', error);
        results['IN_APP'] = { success: false, error: error.message };
      }
    }

    // 2. PUSH
    if (channels.includes('PUSH')) {
      if (pushTokens.length > 0) {
        try {
          const pushResult = await sendMulticastPush(pushTokens, title, body, data, link);
          if (pushResult.success) {
            results['PUSH'] = { success: true };
            
            // Cleanup invalid tokens
            if (pushResult.invalidTokens && pushResult.invalidTokens.length > 0) {
              for (const token of pushResult.invalidTokens) {
                await deactivateToken(token);
              }
            }
          } else {
            results['PUSH'] = { success: false, error: pushResult.error };
          }
        } catch (error: any) {
          results['PUSH'] = { success: false, error: error.message };
        }
      } else {
        results['PUSH'] = { success: false, error: 'No active push tokens' };
      }
    }

    // 3. EMAIL
    if (channels.includes('EMAIL')) {
      console.log('Email channel not configured. Skipping.', { userId, title, body });
      results['EMAIL'] = { success: false, error: 'Email channel not configured' };
    }

    // 4. SMS
    if (channels.includes('SMS')) {
      console.log('SMS channel not configured. Skipping.', { userId, title, body });
      results['SMS'] = { success: false, error: 'SMS channel not configured' };
    }

    return { results: results as Record<NotificationChannel, { success: boolean; error?: string }> };
  }
}
