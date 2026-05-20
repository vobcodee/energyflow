"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type SleepLogInput = {
  bedtime: string; // ISO String or parseable date string
  wake_time: string; // ISO String or parseable date string
  quality_score: number; // 1 to 5
  fatigue_level: number; // 1 to 5
  notes?: string;
};

export async function submitSleepLog(data: SleepLogInput) {
  const supabase = await createClient();

  // 1. Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in to submit a sleep log.");
  }

  // 2. Validate inputs
  const bedtimeDate = new Date(data.bedtime);
  const wakeTimeDate = new Date(data.wake_time);

  if (isNaN(bedtimeDate.getTime()) || isNaN(wakeTimeDate.getTime())) {
    return { error: "Invalid date or time provided." };
  }

  if (wakeTimeDate <= bedtimeDate) {
    return { error: "Wake time must be after bedtime." };
  }

  if (data.quality_score < 1 || data.quality_score > 5) {
    return { error: "Sleep quality score must be between 1 and 5." };
  }

  if (data.fatigue_level < 1 || data.fatigue_level > 5) {
    return { error: "Fatigue level must be between 1 and 5." };
  }

  // 3. Insert sleep log
  const { error } = await supabase.from("sleep_logs").insert({
    user_id: user.id,
    bedtime: bedtimeDate.toISOString(),
    wake_time: wakeTimeDate.toISOString(),
    quality_score: data.quality_score,
    fatigue_level: data.fatigue_level,
    notes: data.notes || null,
  });

  if (error) {
    console.error("Error inserting sleep log:", error.message);
    if (error.code === "23505") {
      return { error: "You have already logged a sleep session starting at this bedtime." };
    }
    return { error: "Failed to save sleep log: " + error.message };
  }

  // 4. Revalidate and redirect
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
