/**
 * Firebase Admin SDK — server-side only.
 * Used for sending push notifications via FCM.
 * NEVER import this file in client components.
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getMessaging, Message, MulticastMessage } from 'firebase-admin/messaging';

let adminApp: App | undefined;

function getAdminApp(): App | null {
  if (adminApp) return adminApp;
  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return adminApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('[Firebase Admin] Missing credentials. Push notifications will not be sent.');
    return null;
  }

  try {
    adminApp = initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    return adminApp;
  } catch (error) {
    console.warn('[Firebase Admin] Initialization failed:', error);
    return null;
  }
}

export const sendPushNotification = async (
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>,
  link?: string
) => {
  const app = getAdminApp();
  if (!app) {
    return { success: false, error: 'Firebase admin not initialized' };
  }

  try {
    const message: Message = {
      token,
      notification: { title, body },
      data: { ...data, link: link || '' },
      webpush: link ? { fcmOptions: { link } } : undefined,
    };

    const response = await getMessaging(app).send(message);
    return { success: true, response };
  } catch (error: any) {
    console.error('[FCM] Error sending push notification:', error?.code || error?.message);

    if (
      error?.code === 'messaging/registration-token-not-registered' ||
      error?.code === 'messaging/invalid-registration-token'
    ) {
      return { success: false, error: 'invalid-token', token };
    }

    return { success: false, error: error?.message || 'Unknown error' };
  }
};

export const sendMulticastPush = async (
  tokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>,
  link?: string
) => {
  const app = getAdminApp();
  if (!app) {
    return { success: false, error: 'Firebase admin not initialized' };
  }

  if (tokens.length === 0) {
    return { success: true, response: { successCount: 0, failureCount: 0 } };
  }

  try {
    const message: MulticastMessage = {
      tokens,
      notification: { title, body },
      data: { ...data, link: link || '' },
      webpush: link ? { fcmOptions: { link } } : undefined,
    };

    const response = await getMessaging(app).sendEachForMulticast(message);

    // Identify invalid tokens for cleanup
    const invalidTokens: string[] = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success && resp.error) {
        if (
          resp.error.code === 'messaging/registration-token-not-registered' ||
          resp.error.code === 'messaging/invalid-registration-token'
        ) {
          invalidTokens.push(tokens[idx]);
        }
      }
    });

    return { success: true, response, invalidTokens };
  } catch (error: any) {
    console.error('[FCM] Error sending multicast push:', error?.message);
    return { success: false, error: error?.message || 'Unknown error' };
  }
};
