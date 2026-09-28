/**
 * BharatSetu AI - Supabase Realtime Client Utilities
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Subscribes to PostgreSQL Change Data Capture (CDC) events for live grievance progress
 * and instant citizen notifications.
 */

import { getBrowserClient } from "./client";
import { ComplaintTable, NotificationTable } from "./schema";

export type RealtimeSubscriptionStatus = "SUBSCRIBED" | "TIMED_OUT" | "CLOSED" | "CHANNEL_ERROR" | "FALLBACK_POLLING";

export function subscribeToComplaint(
  complaintId: string,
  onUpdate: (updatedComplaint: Partial<ComplaintTable>) => void
) {
  const supabase = getBrowserClient();
  if (!supabase) {
    return {
      unsubscribe: () => {},
      status: "FALLBACK_POLLING" as RealtimeSubscriptionStatus
    };
  }

  const channel = supabase
    .channel(`complaint_${complaintId}`)
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "complaints",
        filter: `id=eq.${complaintId}`
      },
      (payload) => {
        if (payload.new) {
          onUpdate(payload.new as ComplaintTable);
        }
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      supabase.removeChannel(channel);
    },
    status: "SUBSCRIBED" as RealtimeSubscriptionStatus
  };
}

export function subscribeToUserNotifications(
  userId: string,
  onNotification: (notification: NotificationTable) => void
) {
  const supabase = getBrowserClient();
  if (!supabase) {
    return {
      unsubscribe: () => {},
      status: "FALLBACK_POLLING" as RealtimeSubscriptionStatus
    };
  }

  const channel = supabase
    .channel(`user_notifications_${userId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`
      },
      (payload) => {
        if (payload.new) {
          onNotification(payload.new as NotificationTable);
        }
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      supabase.removeChannel(channel);
    },
    status: "SUBSCRIBED" as RealtimeSubscriptionStatus
  };
}
