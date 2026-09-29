# BharatSetu AI — Firebase Cloud Messaging Setup Guide

## Overview

BharatSetu AI uses **Firebase Cloud Messaging (FCM)** for real-time push notifications.
The app remains hosted on **Vercel** — Firebase is used **only** for push notifications.

## Architecture

```
Vercel Web App (Next.js)
    │
    ├── Frontend: Firebase Client SDK (messaging)
    │   ├── Request notification permission
    │   ├── Generate FCM device token
    │   └── Register service worker
    │
    └── Backend: Firebase Admin SDK (server-side)
        ├── Send push notifications
        ├── Handle invalid tokens
        └── Multicast to multiple devices
```

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → Name: `bharatsetu-ai`
3. Enable Google Analytics if desired
4. Click **Create project**

## 2. Register Web App

1. In Firebase Console → Project Settings → **General**
2. Scroll to "Your apps" → Click **Web** (</> icon)
3. Register app name: `BharatSetu AI Web`
4. Copy the Firebase config values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

## 3. Enable Cloud Messaging

1. In Firebase Console → **Project Settings** → **Cloud Messaging**
2. Under "Web configuration", click **Generate key pair** to create VAPID keys
3. Copy the **Public Key** (this is your VAPID key for the frontend)

## 4. Generate Service Account Credentials

1. In Firebase Console → **Project Settings** → **Service accounts**
2. Click **Generate new private key**
3. Download the JSON file (DO NOT commit this to Git)
4. Extract these values:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`

> ⚠️ **SECURITY**: Never commit the service account JSON file. Never expose `FIREBASE_PRIVATE_KEY` or `FIREBASE_CLIENT_EMAIL` to the browser.

## 5. Configure Environment Variables

### Local Development (`.env.local`)

```env
# Firebase Client (safe for browser)
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=bharatsetu-ai.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=bharatsetu-ai
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=bharatsetu-ai.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_FIREBASE_VAPID_KEY=BLxx...

# Firebase Admin (server-side ONLY — never NEXT_PUBLIC_)
FIREBASE_PROJECT_ID=bharatsetu-ai
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@bharatsetu-ai.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

### Vercel Production

1. Go to Vercel → Project → **Settings** → **Environment Variables**
2. Add all variables listed above
3. For `FIREBASE_PRIVATE_KEY`: paste the entire key including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`, with `\n` for newlines
4. Set scope to **Production** (and optionally Preview)

## 6. Service Worker

The file `public/firebase-messaging-sw.js` handles background push notifications.
It is automatically registered when the user grants notification permission.

### Verification

After deployment, verify the service worker is registered:
1. Open Chrome DevTools → **Application** → **Service Workers**
2. You should see `firebase-messaging-sw.js` registered
3. Status should be "activated and is running"

## 7. Test Push Notifications

### Manual Test (Admin Only)

1. Log in as an ADMIN user
2. Go to the Admin dashboard
3. Use the "Send Test Notification" feature
4. Select a target user
5. Enter title and message
6. Click Send

### API Test

```bash
curl -X POST https://bharatsetu-ai-ten.vercel.app/api/v1/admin/test-notification \
  -H "Content-Type: application/json" \
  -H "Cookie: bharatsetu_token=<admin-jwt-token>" \
  -d '{
    "userId": "<target-user-id>",
    "title": "Test Notification",
    "message": "This is a production notification test."
  }'
```

### Expected Flow

```
Admin sends test notification
    ↓
Backend creates in-app notification record
    ↓
Backend sends FCM push via Firebase Admin SDK
    ↓
Firebase delivers push to user's browser
    ↓
Service worker shows system notification
    ↓
User clicks notification
    ↓
BharatSetu opens at the deep link URL
```

## 8. Troubleshooting

### Notification Permission Denied

If the user denied notification permission:
- They need to manually re-enable it in browser settings
- Chrome: Click lock icon in address bar → Site settings → Notifications → Allow
- Firefox: Click lock icon → Connection not secure → More information → Permissions

### FCM Token Not Generating

1. Check that `NEXT_PUBLIC_FIREBASE_VAPID_KEY` is set correctly
2. Check that the service worker is registered
3. Check browser console for errors
4. Ensure HTTPS is being used (FCM requires secure context)

### Push Not Received

1. Verify the FCM token is stored in `push_subscriptions` table
2. Check that `is_active` is `true` for the token
3. Verify Firebase Admin credentials are correct
4. Check Vercel function logs for errors

### Invalid FCM Token Errors

The system automatically handles invalid tokens:
- When Firebase returns `messaging/registration-token-not-registered`
- The token is marked as `is_active = false` in the database
- No further pushes are attempted to that token

## 9. Database Tables

### `push_subscriptions`

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | References profiles(id) |
| fcm_token | TEXT | FCM device token |
| device_name | TEXT | Device name (optional) |
| platform | TEXT | Platform (web, android, ios) |
| browser | TEXT | Browser name |
| created_at | TIMESTAMPTZ | Created timestamp |
| updated_at | TIMESTAMPTZ | Last updated |
| last_used_at | TIMESTAMPTZ | Last notification sent |
| is_active | BOOLEAN | Whether token is valid |

### `notification_preferences`

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | References profiles(id) |
| push_enabled | BOOLEAN | Push notifications toggle |
| email_enabled | BOOLEAN | Email notifications toggle |
| sms_enabled | BOOLEAN | SMS notifications toggle |
| complaint_updates | BOOLEAN | Complaint event notifications |
| application_updates | BOOLEAN | Application event notifications |
| healthcare_updates | BOOLEAN | Healthcare event notifications |
| service_alerts | BOOLEAN | Service alert notifications |

## 10. Notification Events

| Event | Trigger | Channels |
|-------|---------|----------|
| USER_REGISTERED | After successful registration | IN_APP |
| COMPLAINT_REGISTERED | After complaint creation | IN_APP, PUSH |
| COMPLAINT_ASSIGNED | Officer assigned | IN_APP, PUSH |
| COMPLAINT_IN_PROGRESS | Status → IN_PROGRESS | IN_APP, PUSH |
| COMPLAINT_RESOLVED | Status → RESOLVED | IN_APP, PUSH |
| COMPLAINT_CLOSED | Status → CLOSED | IN_APP, PUSH |
| IMPORTANT_SERVICE_ALERT | Admin broadcast | IN_APP, PUSH |

## 11. Security

- FCM tokens are associated with authenticated users only
- Device registration requires valid JWT session
- Admin test notification requires ADMIN role
- No user IDs accepted from frontend for ownership — always from session
- FCM token format validated (length 20-500 characters)
- Rate limiting via existing API rate limits
