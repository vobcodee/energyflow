import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logout } from "../(auth)/login/actions";
import {
  Plus,
  LogOut,
  CheckCircle2,
  ChevronRight,
  Moon,
  Sparkles,
  Zap,
} from "lucide-react";
import { calculateEnergyForecast } from "@/lib/energyEngine";
import EnergyChart from "./EnergyChart";
import EnergyGauge from "./EnergyGauge";
import PWAManager from "./PWAManager";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check if user has logged sleep today (since 12:00 AM local time)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const { data: todayLogs } = await supabase
    .from("sleep_logs")
    .select("id, bedtime, wake_time, quality_score, fatigue_level, notes")
    .eq("user_id", user.id)
    .gte("wake_time", todayStart.toISOString())
    .order("wake_time", { ascending: false });

  const hasCheckedInToday = todayLogs && todayLogs.length > 0;
  const latestLog = hasCheckedInToday ? todayLogs[0] : null;

  // Compute energy parameters if checked in
  const forecast = latestLog
    ? calculateEnergyForecast(
        latestLog.bedtime,
        latestLog.wake_time,
        latestLog.quality_score,
        latestLog.fatigue_level
      )
    : null;

  // Format sleep duration helper
  const getSleepDurationMinutes = (bedtimeStr: string, wakeTimeStr: string) => {
    const bedtime = new Date(bedtimeStr);
    const wakeTime = new Date(wakeTimeStr);
    return Math.floor((wakeTime.getTime() - bedtime.getTime()) / 60000);
  };

  const getSleepDurationText = (mins: number) => {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs} hrs ${remMins} mins`;
  };

  // Emojis mapping
  const qualityEmojis = ["", "😭 Awful", "😕 Bad", "🙂 Okay", "😄 Good", "🤩 Amazing"];
  const fatigueEmojis = ["", "🔋 Energized", "⚡ Good", "⚖️ Decent", "🥱 Low Energy", "🪫 Exhausted"];

  // Generate dynamic rules-based AI Sleep Coach comment
  const getAICoachComment = () => {
    if (!latestLog || !forecast) return null;

    const durationMins = getSleepDurationMinutes(latestLog.bedtime, latestLog.wake_time);
    const durationHrs = durationMins / 60;
    const lowestTime = forecast.lowestPoint.time;
    const lowestVal = forecast.lowestPoint.value;
    const highestTime = forecast.highestPoint.time;
    const highestVal = forecast.highestPoint.value;

    let title = "Your Circadian Outlook";
    let message = "";
    let actionItem = "";

    if (durationHrs < 6.5) {
      title = "Sleep Debt Alert";
      message = `Your sleep duration (${getSleepDurationText(durationMins)}) is below the recommended 8 hours. Homeostatic sleep pressure will build up rapidly, causing a sharp alertness drop to ${lowestVal}% at ${lowestTime}.`;
      actionItem = `Consider a 15-20 min power nap before ${lowestTime} to buffer fatigue, and prioritize bright outdoor light right now.`;
    } else if (latestLog.quality_score < 3) {
      title = "Low Sleep Quality";
      message = `Although you slept for ${getSleepDurationText(durationMins)}, your sleep quality was poor. Your peak alertness today is capped at a moderate ${highestVal}% around ${highestTime}.`;
      actionItem = `Avoid caffeine after 2:00 PM today and ensure your bedroom is completely dark tonight to improve sleep architecture.`;
    } else if (lowestVal < 45) {
      title = "Energy Crash Warning";
      message = `Expect a severe energy dip to ${lowestVal}% in the afternoon near ${lowestTime} due to the circadian post-lunch trough.`;
      actionItem = `Schedule heavy-focus work for your peak window around ${highestTime}. Avoid caffeine or heavy sugar during the dip.`;
    } else {
      title = "Optimal Balance";
      message = `Great sleep profile! Your circadian rhythm is well-synchronized. You will reach a peak energy level of ${highestVal}% around ${highestTime}.`;
      actionItem = `Maximize this peak window for creative or complex tasks. Maintain consistency in your bedtime tonight.`;
    }

    return { title, message, actionItem };
  };

  const aiComment = getAICoachComment();

  return (
    <div className="flex min-h-screen flex-col items-center bg-black p-4 md:p-8 text-white">
      <div className="w-full max-w-3xl space-y-6">
        {/* Top Header */}
        <div className="flex justify-between items-center py-4 border-b border-white/10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">
              Energy<span className="text-accent">Flow</span>
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Logged in as {user.email}</p>
          </div>
          <form action={logout}>
            <button className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </form>
        </div>

        {/* Dynamic Area based on Check-In State */}
        {!hasCheckedInToday ? (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/30 to-black border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-accent/10 border border-accent/20 text-accent">
                  <Moon className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-white">Start Your Day Right</h2>
                  <p className="text-sm text-gray-400">
                    You haven't logged your sleep details for today. Fill out your check-in to get today's energy forecast.
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/check-in"
                className="flex items-center justify-between w-full p-4 rounded-xl bg-accent hover:bg-accent/95 text-black font-bold transition-all shadow-[0_4px_20px_rgba(255,138,0,0.25)] group"
              >
                <span className="flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" /> Start Morning Check-In
                </span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            
            <PWAManager />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Checked-In Header Card */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-green-500/20">
              <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
                <CheckCircle2 className="w-4.5 h-4.5" />
                <span>Today's Check-In Complete</span>
              </div>
              <Link
                href="/dashboard/check-in"
                className="text-xs text-gray-400 hover:text-white transition-all flex items-center gap-0.5"
              >
                Log Again <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Core Forecast Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1: circular gauge */}
              {forecast && <EnergyGauge value={forecast.currentValue} />}

              {/* Column 2 & 3: Stats Summary + AI Sleep Coach */}
              <div className="md:col-span-2 flex flex-col justify-between gap-6">
                {/* Stats Grid */}
                {latestLog && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        Sleep Duration
                      </div>
                      <div className="text-sm font-bold text-accent">
                        {getSleepDurationText(
                          getSleepDurationMinutes(latestLog.bedtime, latestLog.wake_time)
                        )}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        Sleep Quality
                      </div>
                      <div className="text-sm font-bold text-white">
                        {qualityEmojis[latestLog.quality_score]}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        Wake Energy
                      </div>
                      <div className="text-sm font-bold text-white">
                        {fatigueEmojis[latestLog.fatigue_level]}
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Sleep Coach Comment Card */}
                {aiComment && (
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-accent/5 to-transparent border border-accent/20 flex-grow flex flex-col justify-center space-y-2">
                    <div className="flex items-center gap-1.5 text-accent">
                      <Sparkles className="w-4 h-4" />
                      <h4 className="text-sm font-extrabold uppercase tracking-wider">
                        AI Coach: {aiComment.title}
                      </h4>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {aiComment.message}
                    </p>
                    <div className="pt-1.5 flex items-start gap-1.5 text-[11px] text-gray-400 font-medium">
                      <Zap className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                      <span>{aiComment.actionItem}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Hourly forecast graph */}
            {forecast && <EnergyChart points={forecast.points} />}

            {/* Peak & Dip Insights details + PWAManager */}
            {forecast && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        Daily Peak Alertness
                      </span>
                      <div className="text-lg font-extrabold text-white">
                        {forecast.highestPoint.value}%
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
                        at {forecast.highestPoint.time}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        Daily Lowest Dip
                      </span>
                      <div className="text-lg font-extrabold text-accent">
                        {forecast.lowestPoint.value}%
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold bg-accent/10 border border-accent/20 text-accent px-2.5 py-1 rounded-lg">
                        at {forecast.lowestPoint.time}
                      </span>
                    </div>
                  </div>
                </div>

                <PWAManager />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
