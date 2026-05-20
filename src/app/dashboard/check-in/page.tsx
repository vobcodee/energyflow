"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeft,
  Check,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { submitSleepLog } from "./actions";

// Helpers to set initial dates
const getInitialTimes = () => {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const formatLocalISO = (date: Date, hours: number) => {
    const d = new Date(date);
    d.setHours(hours, 0, 0, 0);
    const tzOffset = d.getTimezoneOffset() * 60000; // offset in milliseconds
    const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  return {
    bedtime: formatLocalISO(yesterday, 23), // Yesterday at 11:00 PM
    wakeTime: formatLocalISO(now, 7), // Today at 7:00 AM
  };
};

export default function CheckInPage() {
  const { bedtime: initBedtime, wakeTime: initWakeTime } = getInitialTimes();

  // Form State
  const [bedtime, setBedtime] = useState(initBedtime);
  const [wakeTime, setWakeTime] = useState(initWakeTime);
  const [qualityScore, setQualityScore] = useState<number | null>(null);
  const [fatigueLevel, setFatigueLevel] = useState<number | null>(null);
  const [notes, setNotes] = useState("");

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0); // -1 for back, 1 for forward
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Calculate sleep duration in hours and minutes
  const calculateDuration = () => {
    const start = new Date(bedtime);
    const end = new Date(wakeTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;

    const diffMs = end.getTime() - start.getTime();
    if (diffMs <= 0) return null;

    const totalMinutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMinutes / 6000);
    const mins = totalMinutes % 60;
    return { hours, mins, totalMinutes };
  };

  const duration = calculateDuration();

  const handleNext = () => {
    setValidationError(null);

    if (step === 1) {
      if (!bedtime || !wakeTime) {
        setValidationError("Please fill out both bedtime and wake-up time.");
        return;
      }
      const start = new Date(bedtime);
      const end = new Date(wakeTime);
      if (end <= start) {
        setValidationError("Wake-up time must be after bedtime.");
        return;
      }
    }

    if (step === 2 && qualityScore === null) {
      setValidationError("Please select your sleep quality.");
      return;
    }

    if (step === 3 && fatigueLevel === null) {
      setValidationError("Please select your current fatigue level.");
      return;
    }

    setDirection(1);
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setValidationError(null);
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (qualityScore === null || fatigueLevel === null) return;

    setServerError(null);
    startTransition(async () => {
      try {
        const res = await submitSleepLog({
          bedtime,
          wake_time: wakeTime,
          quality_score: qualityScore,
          fatigue_level: fatigueLevel,
          notes: notes.trim(),
        });

        if (res?.error) {
          setServerError(res.error);
        }
      } catch (err: any) {
        setServerError(err.message || "An unexpected error occurred.");
      }
    });
  };

  // Animation configuration
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -100 : 100,
      opacity: 0,
    }),
  };

  const stepsList = [
    { num: 1, label: "Sleep Time" },
    { num: 2, label: "Quality" },
    { num: 3, label: "Fatigue" },
    { num: 4, label: "Notes" },
  ];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-black text-white md:p-8">
      <div className="w-full max-w-lg space-y-6">
        
        {/* Top Progress & Title */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Morning Check-In</h1>
            <span className="text-xs text-gray-400 font-mono">Step {step} of 4</span>
          </div>

          {/* Progress Indicator */}
          <div className="relative flex justify-between items-center w-full">
            <div className="absolute left-0 right-0 h-1 bg-white/10 -z-10 rounded-full" />
            <div
              className="absolute left-0 h-1 bg-accent -z-10 rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />
            {stepsList.map((s) => (
              <div key={s.num} className="flex flex-col items-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 ${
                    step >= s.num
                      ? "bg-accent border-accent text-black shadow-[0_0_12px_rgba(255,138,0,0.5)]"
                      : "bg-black border-white/20 text-gray-500"
                  }`}
                >
                  {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                </div>
                <span
                  className={`text-[10px] mt-1.5 font-medium transition-colors duration-300 ${
                    step >= s.num ? "text-accent" : "text-gray-500"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <div className="relative overflow-hidden rounded-2xl bg-white/5 border border-white/10 p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl min-h-[380px] flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full flex-grow flex flex-col justify-center"
            >
              {/* STEP 1: SLEEP TIME */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-white">When did you sleep?</h2>
                    <p className="text-sm text-gray-400">Specify your bedtime and wake-up time.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-accent" /> Bedtime
                      </label>
                      <input
                        type="datetime-local"
                        value={bedtime}
                        onChange={(e) => setBedtime(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 py-3 px-4 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent font-sans transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-accent" /> Wake-Up Time
                      </label>
                      <input
                        type="datetime-local"
                        value={wakeTime}
                        onChange={(e) => setWakeTime(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/5 py-3 px-4 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent font-sans transition-all"
                      />
                    </div>
                  </div>

                  {/* Sleep Duration Display */}
                  {duration && (
                    <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 flex justify-between items-center">
                      <span className="text-sm text-gray-300 font-medium">Calculated Sleep:</span>
                      <span className="text-lg font-bold text-accent">
                        {Math.floor(duration.totalMinutes / 60)}h {duration.totalMinutes % 60}m
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: SLEEP QUALITY */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-white">How was your sleep?</h2>
                    <p className="text-sm text-gray-400">Rate your overall sleep quality.</p>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { val: 1, emoji: "😭", label: "Awful" },
                      { val: 2, emoji: "😕", label: "Bad" },
                      { val: 3, emoji: "🙂", label: "Okay" },
                      { val: 4, emoji: "😄", label: "Good" },
                      { val: 5, emoji: "🤩", label: "Amazing" },
                    ].map((q) => (
                      <button
                        key={q.val}
                        type="button"
                        onClick={() => setQualityScore(q.val)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                          qualityScore === q.val
                            ? "bg-accent border-accent text-black scale-105 shadow-[0_0_15px_rgba(255,138,0,0.3)]"
                            : "bg-white/5 border-white/10 hover:border-white/20 text-gray-300"
                        }`}
                      >
                        <span className="text-3xl mb-1">{q.emoji}</span>
                        <span className="text-[10px] font-bold tracking-tight">{q.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: FATIGUE LEVEL */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-white">Current Energy Level?</h2>
                    <p className="text-sm text-gray-400">How fatigued or energized do you feel right now?</p>
                  </div>

                  <div className="space-y-3">
                    {[
                      { val: 1, emoji: "🔋", label: "Energized", desc: "Full battery, completely refreshed" },
                      { val: 2, emoji: "⚡", label: "Good", desc: "Feeling fine, ready for tasks" },
                      { val: 3, emoji: "⚖️", label: "Decent", desc: "Neutral energy levels" },
                      { val: 4, emoji: "🥱", label: "Low Energy", desc: "Feeling sluggish or a bit sleepy" },
                      { val: 5, emoji: "🪫", label: "Exhausted", desc: "Completely drained, heavy fatigue" },
                    ].map((f) => (
                      <button
                        key={f.val}
                        type="button"
                        onClick={() => setFatigueLevel(f.val)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                          fatigueLevel === f.val
                            ? "bg-accent border-accent text-black scale-[1.02] shadow-[0_0_15px_rgba(255,138,0,0.3)]"
                            : "bg-white/5 border-white/10 hover:border-white/20 text-white"
                        }`}
                      >
                        <span className="text-2xl">{f.emoji}</span>
                        <div>
                          <div className="font-bold text-sm">{f.label}</div>
                          <div
                            className={`text-xs ${
                              fatigueLevel === f.val ? "text-black/80" : "text-gray-400"
                            }`}
                          >
                            {f.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: NOTES */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-white">Any notes? (Optional)</h2>
                    <p className="text-sm text-gray-400">Mention any factors that affected your sleep.</p>
                  </div>

                  <div className="space-y-2">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. drank coffee after 6pm, noisy neighborhood, woke up twice..."
                      rows={5}
                      maxLength={500}
                      className="w-full rounded-xl border border-white/10 bg-white/5 py-3 px-4 text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent font-sans transition-all resize-none text-sm"
                    />
                    <div className="text-right text-xs text-gray-500 font-mono">
                      {notes.length}/500
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Validation & Server Error Display */}
          {(validationError || serverError) && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{validationError || serverError}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isPending}
                className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-gray-400 hover:text-white border border-white/10 bg-white/5 disabled:opacity-50 transition-all font-medium text-sm"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div /> // Spacer
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-xl bg-white text-black hover:bg-white/95 font-semibold text-sm transition-all"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isPending}
                className="flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-accent text-black hover:bg-accent/95 disabled:opacity-50 font-bold text-sm shadow-[0_0_15px_rgba(255,138,0,0.3)] transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    Complete Check-In <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
