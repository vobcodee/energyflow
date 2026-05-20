"use server";

import { createClient } from "@/utils/supabase/server";
import webPush from "web-push";

// Define TypeScript interfaces for readability
interface PushSubscriptionKeys {
  auth: string;
  p256dh: string;
}

interface PushSubscriptionPayload {
  endpoint: string;
  keys: PushSubscriptionKeys;
}

/**
 * Saves or updates a user's web push subscription in Supabase.
 */
export async function savePushSubscription(subscriptionJson: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const subscription = JSON.parse(subscriptionJson) as PushSubscriptionPayload;
  if (!subscription || !subscription.endpoint || !subscription.keys) {
    throw new Error("Invalid subscription object");
  }

  const { endpoint, keys } = subscription;
  const { auth, p256dh } = keys;

  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint,
      keys_auth: auth,
      keys_p256dh: p256dh,
    },
    { onConflict: "user_id, endpoint" }
  );

  if (error) {
    console.error("Error saving push subscription:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Sends a test push notification to all registered subscriptions of the logged-in user.
 */
export async function sendTestNotification() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Fetch all subscriptions for this user
  const { data: subscriptions, error } = await supabase
    .from("push_subscriptions")
    .select("id, endpoint, keys_auth, keys_p256dh")
    .eq("user_id", user.id);

  if (error) {
    console.error("Error fetching subscriptions:", error);
    return { success: false, error: error.message };
  }

  if (!subscriptions || subscriptions.length === 0) {
    return { success: false, error: "No active push subscriptions found. Please enable reminders first." };
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

  if (!vapidPublicKey || !vapidPrivateKey) {
    return { success: false, error: "VAPID keys are not configured on the server." };
  }

  // Set VAPID details
  webPush.setVapidDetails(
    "mailto:support@energyflow.app",
    vapidPublicKey,
    vapidPrivateKey
  );

  const payload = JSON.stringify({
    title: "🌙 Bedtime Wind-Down",
    body: "It's almost your target bedtime! Log your status or start relaxing for better sleep tonight.",
    url: "/dashboard/check-in",
  });

  const results = await Promise.all(
    subscriptions.map(async (sub) => {
      const pushSub = {
        endpoint: sub.endpoint,
        keys: {
          auth: sub.keys_auth,
          p256dh: sub.keys_p256dh,
        },
      };

      try {
        await webPush.sendNotification(pushSub, payload);
        return { id: sub.id, success: true };
      } catch (err: any) {
        console.warn(`Failed to send notification to subscription ${sub.id}:`, err);
        // If the subscription is no longer valid (e.g. code 410 or 404), remove it from the DB
        if (err.statusCode === 410 || err.statusCode === 404) {
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
          console.info(`Removed expired subscription: ${sub.id}`);
        }
        return { id: sub.id, success: false, statusCode: err.statusCode };
      }
    })
  );

  const sentCount = results.filter((r) => r.success).length;

  if (sentCount === 0) {
    return {
      success: false,
      error: "Failed to send notifications. The subscriptions might have expired or were blocked.",
    };
  }

  return { success: true, sentCount };
}
