"use client";

import { useEffect, useState } from "react";

interface EnergyGaugeProps {
  value: number;
}

export default function EnergyGauge({ value }: EnergyGaugeProps) {
  const [offset, setOffset] = useState(314.16); // Start at full circumference (0%)

  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius; // ~314.16

  useEffect(() => {
    // Animate the stroke-dashoffset when the component mounts or value changes
    const progress = Math.max(0, Math.min(100, value));
    const newOffset = circumference - (progress / 100) * circumference;
    const timer = setTimeout(() => {
      setOffset(newOffset);
    }, 100);
    return () => clearTimeout(timer);
  }, [value, circumference]);

  // Color mapping based on energy value
  const getGlowColorClass = (val: number) => {
    if (val >= 75) return "stroke-accent shadow-accent/50";
    if (val >= 45) return "stroke-accent/80 shadow-accent/30";
    return "stroke-amber-600 shadow-amber-600/30";
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white/5 border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
        Current Energy
      </h3>

      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Glow effect */}
        <div className="absolute inset-2 bg-accent/5 rounded-full blur-xl animate-pulse" />

        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
          {/* Background Track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground Progress */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            className={`transition-all duration-1000 ease-out ${getGlowColorClass(value)}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Inner Label */}
        <div className="absolute text-center">
          <span className="text-3xl font-extrabold tracking-tight text-white font-mono">
            {value}%
          </span>
          <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">
            Alertness
          </span>
        </div>
      </div>
    </div>
  );
}
