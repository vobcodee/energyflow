import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Moon, Zap, Activity, Shield } from "lucide-react";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If already logged in, send them straight to the dashboard
  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black text-white p-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-accent/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[250px] h-[250px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-lg text-center space-y-8 z-10">
        {/* Logo and Brand */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold tracking-wider uppercase text-accent animate-pulse">
            <Activity className="w-3.5 h-3.5" /> Circadian Rhythm Tracker
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">
            Energy<span className="text-accent">Flow</span>
          </h1>
          <p className="max-w-md mx-auto text-sm text-gray-400 leading-relaxed">
            Understand your homeostatic sleep pressure, optimize daily peaks, and sync with your circadian rhythm.
          </p>
        </div>

        {/* Feature quick view */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center gap-1.5 text-accent font-semibold text-xs">
              <Zap className="w-3.5 h-3.5" /> Alertness Forecast
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Visualize hourly energy peaks and post-lunch dips.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center gap-1.5 text-accent font-semibold text-xs">
              <Moon className="w-3.5 h-3.5" /> Sleep Analysis
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              AI coaching based on sleep debt and quality metrics.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center gap-1.5 text-accent font-semibold text-xs">
              <Shield className="w-3.5 h-3.5" /> Home Screen PWA
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Install as a native application on iOS or Android.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center gap-1.5 text-accent font-semibold text-xs">
              <Moon className="w-3.5 h-3.5" /> Bedtime Push
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Get notified 30 minutes before your targeted bedtime.
            </p>
          </div>
        </div>

        {/* Call to Actions */}
        <div className="space-y-4 pt-4">
          <Link
            href="/login"
            className="flex items-center justify-center gap-1 w-full py-3.5 px-6 rounded-xl bg-accent hover:bg-accent/90 text-black font-bold text-sm transition-all shadow-[0_4px_25px_rgba(255,138,0,0.3)] hover:shadow-[0_4px_30px_rgba(255,138,0,0.45)]"
          >
            Enter App <ChevronRight className="w-4 h-4" />
          </Link>
          <p className="text-[10px] text-gray-500">
            Secure authentication provided by Supabase.
          </p>
        </div>
      </div>
    </main>
  );
}
